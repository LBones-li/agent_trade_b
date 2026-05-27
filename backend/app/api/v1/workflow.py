"""
工作流相关API
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
import json

from app.db import get_db
from app.models import database as models
from app.models.schemas import (
    WorkflowCreate, WorkflowUpdate, WorkflowResponse, WorkflowExecuteRequest,
    ExecutionResponse, ExecutionInterruptRequest
)
from app.core.agent import get_agent
from app.core.workflow_engine import WorkflowDefinition, StepDefinition, StepCondition, Transition
from app.services.workflow_service import WorkflowService
from app.api.v1.auth import get_current_active_user

router = APIRouter()


@router.get("", response_model=List[WorkflowResponse])
async def list_workflows(
    status: Optional[str] = None,
    current_user: models.User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """列出所有工作流"""
    return WorkflowService.list_workflows(db, current_user.id, status)


@router.post("", response_model=WorkflowResponse)
async def create_workflow(
    workflow: WorkflowCreate,
    current_user: models.User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """创建工作流"""
    # Build workflow definition
    steps = [
        StepDefinition(
            name=s.name,
            skill_name=s.skill_name,
            config=s.config,
            condition=StepCondition(s.condition),
            condition_expression=s.condition_expression,
            retry_on_failure=s.retry_on_failure,
            max_retries=s.max_retries,
            timeout=s.timeout,
            on_failure_action=s.on_failure_action,
        )
        for s in workflow.steps
    ]

    transitions = [
        Transition(
            from_step=t.from_step,
            to_step=t.to_step,
            condition=t.condition,
        )
        for t in workflow.transitions
    ]

    definition = WorkflowDefinition(
        name=workflow.name,
        description=workflow.description,
        version=workflow.version,
        steps=steps,
        transitions=transitions,
        variables=workflow.variables,
    )

    db_workflow = WorkflowService.create_workflow(
        db,
        user_id=current_user.id,
        name=workflow.name,
        description=workflow.description,
        status=models.WorkflowStatus.DRAFT,
        config_json=definition.to_dict(),
        variables=workflow.variables,
        tags=workflow.tags,
        version=workflow.version,
    )

    # Register in agent
    agent = get_agent()
    agent.register_workflow(definition)

    return db_workflow


@router.get("/{workflow_id}", response_model=WorkflowResponse)
async def get_workflow(
    workflow_id: str,
    current_user: models.User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """获取工作流详情"""
    workflow = WorkflowService.get_workflow(db, workflow_id, current_user.id)
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    return workflow


@router.put("/{workflow_id}", response_model=WorkflowResponse)
async def update_workflow(
    workflow_id: str,
    workflow_update: WorkflowUpdate,
    current_user: models.User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """更新工作流"""
    workflow = WorkflowService.get_workflow(db, workflow_id, current_user.id)
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")

    update_data = workflow_update.model_dump(exclude_unset=True)

    # Rebuild definition if steps or transitions changed
    if "steps" in update_data or "transitions" in update_data:
        current_config = workflow.config_json or {}
        steps_data = update_data.get("steps", current_config.get("steps", []))
        transitions_data = update_data.get("transitions", current_config.get("transitions", []))

        steps = [
            StepDefinition(
                name=s["name"],
                skill_name=s["skill_name"],
                config=s.get("config", {}),
                condition=s.get("condition", "always"),
                condition_expression=s.get("condition_expression"),
                retry_on_failure=s.get("retry_on_failure", True),
                max_retries=s.get("max_retries", 3),
                timeout=s.get("timeout"),
                on_failure_action=s.get("on_failure_action"),
            )
            for s in steps_data
        ]

        transitions = [
            Transition(
                from_step=t["from_step"],
                to_step=t["to_step"],
                condition=t.get("condition"),
            )
            for t in transitions_data
        ]

        definition = WorkflowDefinition(
            name=workflow.name,
            description=workflow.description,
            version=workflow.version,
            steps=steps,
            transitions=transitions,
            variables=update_data.get("variables", current_config.get("variables", {})),
        )

        update_data["config_json"] = definition.to_dict()

    # Remove nested objects that aren't direct model fields
    for key in ["steps", "transitions"]:
        update_data.pop(key, None)

    try:
        workflow = WorkflowService.update_workflow(
            db, workflow_id, current_user.id, **update_data
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

    return workflow


@router.delete("/{workflow_id}")
async def delete_workflow(
    workflow_id: str,
    current_user: models.User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """删除工作流"""
    if not WorkflowService.delete_workflow(db, workflow_id, current_user.id):
        raise HTTPException(status_code=404, detail="Workflow not found")

    return {"message": "Workflow deleted"}


@router.post("/{workflow_id}/execute")
async def execute_workflow(
    workflow_id: str,
    request: WorkflowExecuteRequest,
    current_user: models.User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """执行工作流"""
    workflow = WorkflowService.get_workflow(db, workflow_id, current_user.id)
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")

    # Create execution record
    execution = WorkflowService.create_execution(db, workflow_id, request.input_data)

    agent = get_agent()

    def persist_status(exec_obj):
        """Persist execution status changes to database"""
        try:
            WorkflowService.update_execution_status(
                db,
                str(execution.id),
                exec_obj.status.value,
                current_step=exec_obj.current_step,
                completed_steps=exec_obj.completed_steps,
                failed_steps=exec_obj.failed_steps,
                error_msg=exec_obj.error_message,
                finished_at=exec_obj.completed_at,
            )
        except Exception:
            import logging
            logging.getLogger(__name__).exception("Failed to persist execution status for %s", execution.id)

    async def execution_generator():
        try:
            async for update in agent.execute_workflow(
                workflow.name,
                request.input_data,
                current_user.id,
                on_status_change=persist_status,
            ):
                yield f"data: {json.dumps(update)}\n\n"
        except Exception as e:
            import logging
            logging.getLogger(__name__).error("Workflow execution failed: %s", e, exc_info=True)
            yield f"data: {json.dumps({'type': 'error', 'error': 'Workflow execution failed'})}\n\n"

    return StreamingResponse(
        execution_generator(),
        media_type="text/event-stream"
    )


@router.get("/executions/{execution_id}", response_model=ExecutionResponse)
async def get_execution(
    execution_id: str,
    current_user: models.User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """获取执行状态"""
    execution = WorkflowService.get_execution(db, execution_id, user_id=current_user.id)
    if not execution:
        raise HTTPException(status_code=404, detail="Execution not found")
    return execution


def _verify_execution_ownership(db: Session, execution_id: str, user_id: int):
    """验证执行记录归属"""
    execution = WorkflowService.get_execution(db, execution_id, user_id=user_id)
    if not execution:
        raise HTTPException(status_code=404, detail="Execution not found")
    return execution


@router.post("/executions/{execution_id}/interrupt")
async def interrupt_execution(
    execution_id: str,
    request: ExecutionInterruptRequest,
    current_user: models.User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """中断/接管执行"""
    _verify_execution_ownership(db, execution_id, current_user.id)
    agent = get_agent()
    return await agent.handle_interrupt(execution_id, request.action, request.data)


@router.post("/executions/{execution_id}/pause")
async def pause_execution(
    execution_id: str,
    current_user: models.User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """暂停执行"""
    _verify_execution_ownership(db, execution_id, current_user.id)
    agent = get_agent()
    agent.pause_execution(execution_id)
    return {"message": "Execution paused"}


@router.post("/executions/{execution_id}/resume")
async def resume_execution(
    execution_id: str,
    current_user: models.User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """恢复执行"""
    _verify_execution_ownership(db, execution_id, current_user.id)
    agent = get_agent()
    agent.resume_execution(execution_id)
    return {"message": "Execution resumed"}


@router.post("/executions/{execution_id}/cancel")
async def cancel_execution(
    execution_id: str,
    current_user: models.User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """取消执行"""
    _verify_execution_ownership(db, execution_id, current_user.id)
    agent = get_agent()
    agent.cancel_execution(execution_id)
    return {"message": "Execution cancelled"}
