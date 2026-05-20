"""
Skill管理相关API
"""
from typing import Dict, Any
from uuid import uuid4
from fastapi import APIRouter, Depends, HTTPException

from app.core.skill_base import SkillRegistry
from app.core.context import ExecutionContext
from app.schemas.skill import (
    SkillMetadataResponse, SkillListResponse,
    SkillExecuteRequest, SkillExecuteResponse,
    SkillConfigUpdate, SkillStatusResponse
)
from app.models.database import User
from app.api.v1.auth import get_current_active_user

router = APIRouter()

# In-memory skill config and enabled state (per-session)
_skill_configs: Dict[str, Dict[str, Any]] = {}
_skill_enabled: Dict[str, bool] = {}


@router.get("", response_model=SkillListResponse)
async def list_skills(
    category: str = None,
    current_user: User = Depends(get_current_active_user)
):
    """列出所有可用的Skills"""
    skills = SkillRegistry.list_all()
    categories = SkillRegistry.get_categories()

    # Filter by category if specified
    if category:
        skills = {
            name: skill_class
            for name, skill_class in skills.items()
            if skill_class.category == category
        }

    # Build response
    skill_metadata = []
    for name, skill_class in skills.items():
        skill_metadata.append({
            "name": skill_class.name,
            "display_name": skill_class.display_name,
            "description": skill_class.description,
            "category": skill_class.category,
            "version": skill_class.version,
            "config_schema": skill_class.config_schema,
            "input_schema": skill_class.input_schema,
            "output_schema": skill_class.output_schema,
            "timeout": skill_class.timeout,
            "retry_count": skill_class.retry_count,
        })

    return SkillListResponse(
        skills=skill_metadata,
        categories=sorted(categories)
    )


@router.get("/categories/list")
async def list_categories(
    current_user: User = Depends(get_current_active_user)
):
    """列出所有Skill分类"""
    categories = SkillRegistry.get_categories()

    return {
        "categories": sorted(categories)
    }


@router.get("/{skill_name}", response_model=SkillMetadataResponse)
async def get_skill(
    skill_name: str,
    current_user: User = Depends(get_current_active_user)
):
    """获取Skill详情"""
    skill_class = SkillRegistry.get(skill_name)

    if not skill_class:
        raise HTTPException(status_code=404, detail=f"Skill '{skill_name}' not found")

    return {
        "name": skill_class.name,
        "display_name": skill_class.display_name,
        "description": skill_class.description,
        "category": skill_class.category,
        "version": skill_class.version,
        "config_schema": skill_class.config_schema,
        "input_schema": skill_class.input_schema,
        "output_schema": skill_class.output_schema,
        "timeout": skill_class.timeout,
        "retry_count": skill_class.retry_count,
    }


@router.post("/{skill_name}/execute", response_model=SkillExecuteResponse)
async def execute_skill(
    skill_name: str,
    request: SkillExecuteRequest,
    current_user: User = Depends(get_current_active_user)
):
    """执行Skill"""
    skill_class = SkillRegistry.get(skill_name)
    if not skill_class:
        raise HTTPException(status_code=404, detail=f"Skill '{skill_name}' not found")

    # Check if skill is enabled
    if not _skill_enabled.get(skill_name, True):
        raise HTTPException(status_code=400, detail=f"Skill '{skill_name}' is disabled")

    # Create skill instance with config
    config = request.config or _skill_configs.get(skill_name, {})
    skill = SkillRegistry.create_instance(skill_name, config)

    # Create execution context
    context = ExecutionContext(
        workflow_id=f"skill_{skill_name}",
        execution_id=str(uuid4()),
        user_id=current_user.id,
        input_data=request.input_data
    )

    try:
        output = await skill.run(context)
        return SkillExecuteResponse(
            success=True,
            skill_name=skill_name,
            output=output,
            execution_time=skill.get_execution_time()
        )
    except Exception as e:
        return SkillExecuteResponse(
            success=False,
            skill_name=skill_name,
            error=str(e),
            execution_time=skill.get_execution_time()
        )


@router.get("/{skill_name}/config", response_model=SkillStatusResponse)
async def get_skill_config(
    skill_name: str,
    current_user: User = Depends(get_current_active_user)
):
    """获取Skill配置"""
    skill_class = SkillRegistry.get(skill_name)
    if not skill_class:
        raise HTTPException(status_code=404, detail=f"Skill '{skill_name}' not found")

    return SkillStatusResponse(
        name=skill_name,
        enabled=_skill_enabled.get(skill_name, True),
        config=_skill_configs.get(skill_name, skill_class.default_config)
    )


@router.put("/{skill_name}/config", response_model=SkillStatusResponse)
async def update_skill_config(
    skill_name: str,
    update: SkillConfigUpdate,
    current_user: User = Depends(get_current_active_user)
):
    """更新Skill配置"""
    skill_class = SkillRegistry.get(skill_name)
    if not skill_class:
        raise HTTPException(status_code=404, detail=f"Skill '{skill_name}' not found")

    _skill_configs[skill_name] = update.config

    return SkillStatusResponse(
        name=skill_name,
        enabled=_skill_enabled.get(skill_name, True),
        config=update.config
    )


@router.post("/{skill_name}/enable")
async def enable_skill(
    skill_name: str,
    current_user: User = Depends(get_current_active_user)
):
    """启用Skill"""
    skill_class = SkillRegistry.get(skill_name)
    if not skill_class:
        raise HTTPException(status_code=404, detail=f"Skill '{skill_name}' not found")

    _skill_enabled[skill_name] = True

    return {"message": f"Skill '{skill_name}' enabled", "enabled": True}


@router.post("/{skill_name}/disable")
async def disable_skill(
    skill_name: str,
    current_user: User = Depends(get_current_active_user)
):
    """禁用Skill"""
    skill_class = SkillRegistry.get(skill_name)
    if not skill_class:
        raise HTTPException(status_code=404, detail=f"Skill '{skill_name}' not found")

    _skill_enabled[skill_name] = False

    return {"message": f"Skill '{skill_name}' disabled", "enabled": False}
