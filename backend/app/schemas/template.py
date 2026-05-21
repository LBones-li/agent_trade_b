"""
模板相关 Schema
"""
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field, ConfigDict


class TemplateCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = None
    template_type: str = Field(..., pattern="^(email|whatsapp)$")
    language: str = "en"
    category: str
    subject_template: Optional[str] = None
    body_template: str
    variables: List[str] = Field(default_factory=list)


class TemplateUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    description: Optional[str] = None
    subject_template: Optional[str] = None
    body_template: Optional[str] = None
    variables: Optional[List[str]] = None
    is_active: Optional[bool] = None


class TemplateResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    template_type: str
    language: str
    category: str
    subject_template: Optional[str]
    body_template: str
    variables: List[str]
    use_count: int
    success_rate: Optional[float]
    is_active: bool
    is_default: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
