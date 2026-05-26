"""
工作流服务层
"""
from typing import List, Optional, Dict, Any
from uuid import UUID
from sqlalchemy.orm import Session

from app.models.workflow import Workflow, WorkflowExecution
from app.models.base import WorkflowStatus, ExecutionStatus


class WorkflowService:
    """工作流业务逻辑服务"""

    @staticmethod
    def list_workflows(
        db: Session,
        user_id: int,
        status: Optional[str] = None
    ) -> List[Workflow]:
        """列出工作流"""
        query = db.query(Workflow).filter(Workflow.user_id == user_id)
        if status:
            query = query.filter(Workflow.status == status)
        return query.order_by(Workflow.created_at.desc()).all()

    @staticmethod
    def get_workflow(db: Session, workflow_id: str, user_id: int) -> Optional[Workflow]:
        """获取工作流"""
        try:
            wf_id = UUID(workflow_id) if isinstance(workflow_id, str) else workflow_id
        except ValueError:
            return None
        return db.query(Workflow).filter(
            Workflow.id == wf_id,
            Workflow.user_id == user_id,
        ).first()

    @staticmethod
    def create_workflow(db: Session, user_id: int, **kwargs) -> Workflow:
        """创建工作流"""
        workflow = Workflow(user_id=user_id, **kwargs)
        db.add(workflow)
        try:
            db.commit()
        except Exception:
            db.rollback()
            raise
        db.refresh(workflow)
        return workflow

    @staticmethod
    def update_workflow(db: Session, workflow_id: str, user_id: int, **kwargs) -> Workflow:
        """更新工作流"""
        workflow = WorkflowService.get_workflow(db, workflow_id, user_id)
        if not workflow:
            raise ValueError(f"Workflow {workflow_id} not found")

        for key, value in kwargs.items():
            if value is not None:
                setattr(workflow, key, value)

        try:
            db.commit()
        except Exception:
            db.rollback()
            raise
        db.refresh(workflow)
        return workflow

    @staticmethod
    def delete_workflow(db: Session, workflow_id: str, user_id: int) -> bool:
        """删除工作流"""
        workflow = WorkflowService.get_workflow(db, workflow_id, user_id)
        if not workflow:
            return False

        db.delete(workflow)
        try:
            db.commit()
        except Exception:
            db.rollback()
            raise
        return True

    @staticmethod
    def list_executions(
        db: Session,
        workflow_id: Optional[str] = None,
        status: Optional[str] = None
    ) -> List[WorkflowExecution]:
        """列出执行记录"""
        query = db.query(WorkflowExecution)
        if workflow_id:
            try:
                wf_id = UUID(workflow_id) if isinstance(workflow_id, str) else workflow_id
            except ValueError:
                return []
            query = query.filter(WorkflowExecution.workflow_id == wf_id)
        if status:
            query = query.filter(WorkflowExecution.status == status)
        return query.order_by(WorkflowExecution.started_at.desc()).all()

    @staticmethod
    def get_execution(db: Session, execution_id: str, user_id: Optional[int] = None) -> Optional[WorkflowExecution]:
        """获取执行记录（可选：验证工作流归属）"""
        try:
            exec_id = UUID(execution_id) if isinstance(execution_id, str) else execution_id
        except ValueError:
            return None
        query = db.query(WorkflowExecution).filter(WorkflowExecution.id == exec_id)
        if user_id:
            query = query.join(Workflow).filter(Workflow.user_id == user_id)
        return query.first()

    @staticmethod
    def create_execution(
        db: Session,
        workflow_id: str,
        input_data: Optional[Dict] = None
    ) -> WorkflowExecution:
        """创建执行记录"""
        try:
            wf_id = UUID(workflow_id) if isinstance(workflow_id, str) else workflow_id
        except ValueError:
            wf_id = workflow_id
        execution = WorkflowExecution(
            workflow_id=wf_id,
            status=ExecutionStatus.PENDING,
            input_data=input_data or {}
        )
        db.add(execution)
        try:
            db.commit()
        except Exception:
            db.rollback()
            raise
        db.refresh(execution)
        return execution

    @staticmethod
    def update_execution_status(
        db: Session,
        execution_id: str,
        status: str,
        **kwargs
    ) -> WorkflowExecution:
        """更新执行状态"""
        try:
            exec_id = UUID(execution_id) if isinstance(execution_id, str) else execution_id
        except ValueError:
            exec_id = execution_id
        execution = db.query(WorkflowExecution).filter(
            WorkflowExecution.id == exec_id
        ).first()

        if not execution:
            raise ValueError(f"Execution {execution_id} not found")

        execution.status = status
        for key, value in kwargs.items():
            if hasattr(execution, key):
                setattr(execution, key, value)

        try:
            db.commit()
        except Exception:
            db.rollback()
            raise
        db.refresh(execution)
        return execution
