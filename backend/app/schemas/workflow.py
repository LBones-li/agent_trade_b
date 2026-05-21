"""
工作流相关 Schema
"""
from datetime import datetime
from typing import Optional, List, Dict, Any
from uuid import UUID
from pydantic import BaseModel, Field, ConfigDict

from app.models.base import WorkflowStatus as WorkflowStatusEnum, ExecutionStatus as ExecutionStatusEnum


class StepDefinitionSchema(BaseModel):
    name: str
    skill_name: str
    config: Dict[str, Any] = Field(default_factory=dict)
    condition: str = "always"
    condition_expression: Optional[str] = None
    retry_on_failure: bool = True
    max_retries: int = Field(default=3, ge=0)
    timeout: Optional[int] = Field(None, ge=1)
    on_failure_action: Optional[str] = Field(None, pattern="^(skip|stop|continue)$")


class TransitionSchema(BaseModel):
    from_step: str
    to_step: str
    condition: Optional[str] = None


class WorkflowCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = None
    steps: List[StepDefinitionSchema] = Field(default_factory=list)
    transitions: List[TransitionSchema] = Field(default_factory=list)
    variables: Dict[str, Any] = Field(default_factory=dict)
    tags: List[str] = Field(default_factory=list)
    version: str = "1.0.0"


class WorkflowUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    description: Optional[str] = None
    steps: Optional[List[StepDefinitionSchema]] = None
    transitions: Optional[List[TransitionSchema]] = None
    variables: Optional[Dict[str, Any]] = None
    tags: Optional[List[str]] = None
    status: Optional[WorkflowStatusEnum] = None
    version: Optional[str] = None


class WorkflowResponse(BaseModel):
    id: UUID
    name: str
    description: Optional[str]
    status: WorkflowStatusEnum
    version: str
    tags: List[str]
    variables: Dict[str, Any]
    config_json: Dict[str, Any]
    user_id: int

    model_config = ConfigDict(from_attributes=True)


class WorkflowExecuteRequest(BaseModel):
    workflow_id: str
    input_data: Dict[str, Any] = Field(default_factory=dict)


class ExecutionResponse(BaseModel):
    id: UUID
    workflow_id: UUID
    status: ExecutionStatusEnum
    current_step: Optional[str]
    started_at: Optional[datetime]
    finished_at: Optional[datetime]
    error_msg: Optional[str]
    completed_steps: List[str]
    failed_steps: List[str]
    metrics: Dict[str, Any]

    model_config = ConfigDict(from_attributes=True)


class ExecutionInterruptRequest(BaseModel):
    action: str = Field(..., pattern="^(pause|resume|cancel|takeover|update_state)$")
    data: Optional[Dict[str, Any]] = None
