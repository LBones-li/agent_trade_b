"""
工作流服务层
"""
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session

from app.models.workflow import Workflow, WorkflowExecution
from app.models.base import WorkflowStatus
from app.core.exceptions import NotFoundException, ValidationException


class WorkflowService:
    @staticmethod
    def list_workflows(db: Session, user_id: int, status: str = None) -> List[Workflow]:
        query = db.query(Workflow).filter(Workflow.user_id == user_id)
        if status:
            query = query.filter(Workflow.status == status)
        return query.order_by(Workflow.created_at.desc()).all()

    @staticmethod
    def get_workflow(db: Session, workflow_id: str, user_id: int) -> Workflow:
        workflow = db.query(Workflow).filter(
            Workflow.id == workflow_id,
            Workflow.user_id == user_id,
        ).first()
        if not workflow:
            raise NotFoundException("Workflow", workflow_id)
        return workflow

    @staticmethod
    def create_workflow(db: Session, user_id: int, data: dict) -> Workflow:
        workflow = Workflow(user_id=user_id, **data)
        db.add(workflow)
        db.commit()
        db.refresh(workflow)
        return workflow

    @staticmethod
    def update_workflow(db: Session, workflow_id: str, user_id: int, data: dict) -> Workflow:
        workflow = WorkflowService.get_workflow(db, workflow_id, user_id)
        for key, value in data.items():
            if value is not None:
                setattr(workflow, key, value)
        db.commit()
        db.refresh(workflow)
        return workflow

    @staticmethod
    def delete_workflow(db: Session, workflow_id: str, user_id: int):
        workflow = WorkflowService.get_workflow(db, workflow_id, user_id)
        db.delete(workflow)
        db.commit()

    @staticmethod
    def list_executions(db: Session, workflow_id: str = None, status: str = None) -> List[WorkflowExecution]:
        query = db.query(WorkflowExecution)
        if workflow_id:
            query = query.filter(WorkflowExecution.workflow_id == workflow_id)
        if status:
            query = query.filter(WorkflowExecution.status == status)
        return query.order_by(WorkflowExecution.started_at.desc()).all()

    @staticmethod
    def get_execution(db: Session, execution_id: str) -> WorkflowExecution:
        execution = db.query(WorkflowExecution).filter(WorkflowExecution.id == execution_id).first()
        if not execution:
            raise NotFoundException("Execution", execution_id)
        return execution
