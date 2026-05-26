"""
Workflow and WorkflowExecution models
"""
from datetime import datetime
import uuid
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Enum, JSON, Index
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID

from app.db import Base
from app.models.base import WorkflowStatus, ExecutionStatus


class Workflow(Base):
    __tablename__ = "workflows"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(100), nullable=False, index=True)
    description = Column(Text)
    status = Column(Enum(WorkflowStatus), default=WorkflowStatus.DRAFT)
    config_json = Column(JSON)
    variables = Column(JSON, default=dict)
    user_id = Column(Integer, ForeignKey("users.id"))
    version = Column(String(20), default="1.0.0")
    tags = Column(JSON, default=list)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="workflows")
    executions = relationship("WorkflowExecution", back_populates="workflow", cascade="all, delete-orphan")

    __table_args__ = (
        Index('idx_workflow_user_status', 'user_id', 'status'),
    )


class WorkflowExecution(Base):
    __tablename__ = "workflow_executions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    workflow_id = Column(UUID(as_uuid=True), ForeignKey("workflows.id"))
    status = Column(Enum(ExecutionStatus), default=ExecutionStatus.PENDING)
    current_step = Column(String(100))
    context_json = Column(JSON)
    error_msg = Column(Text)
    error_stack = Column(Text)
    input_data = Column(JSON)
    output_data = Column(JSON)
    started_at = Column(DateTime, default=datetime.utcnow)
    finished_at = Column(DateTime)
    completed_steps = Column(JSON, default=list)
    failed_steps = Column(JSON, default=list)
    paused_steps = Column(JSON, default=list)
    metrics = Column(JSON, default=dict)

    workflow = relationship("Workflow", back_populates="executions")

    __table_args__ = (
        Index('idx_execution_workflow_status', 'workflow_id', 'status'),
        Index('idx_execution_started_at', 'started_at'),
    )
