"""
Skill 相关 Schema
"""
from typing import List, Dict, Any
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
