"""
Skill 相关 Schema
"""
from typing import List, Dict, Any, Optional
from pydantic import BaseModel


class SkillMetadataResponse(BaseModel):
    name: str
    display_name: str
    description: str
    category: str
    version: str
    config_schema: Dict[str, Any]
    input_schema: Dict[str, Any]
    output_schema: Dict[str, Any]
    timeout: int
    retry_count: int


class SkillListResponse(BaseModel):
    skills: List[SkillMetadataResponse]
    categories: List[str]


class SkillExecuteRequest(BaseModel):
    input_data: Dict[str, Any] = {}
    config: Optional[Dict[str, Any]] = None


class SkillExecuteResponse(BaseModel):
    success: bool
    skill_name: str
    output: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    execution_time: float


class SkillConfigUpdate(BaseModel):
    config: Dict[str, Any]


class SkillStatusResponse(BaseModel):
    name: str
    enabled: bool
    config: Dict[str, Any]
