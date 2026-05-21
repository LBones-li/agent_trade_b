"""
客户相关 Schema
"""
from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from enum import Enum


class IntentLevelEnum(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    VERY_HIGH = "very_high"


class CustomerStatusEnum(str, Enum):
    NEW = "new"
    CONTACTED = "contacted"
    ENGAGED = "engaged"
    CONVERTED = "converted"
    LOST = "lost"


class AccountTypeEnum(str, Enum):
    CREATOR = "creator"
    BRAND = "brand"
    MCN = "mcn"
    RETAILER = "retailer"


class CustomerCreate(BaseModel):
    username: Optional[str] = None
    platform: Optional[str] = None
    email: Optional[EmailStr] = None
    whatsapp: Optional[str] = None
    phone: Optional[str] = None
    country: Optional[str] = None
    category: Optional[str] = None
    subcategory: Optional[str] = None
    follower_count: Optional[int] = Field(None, ge=0)
    account_type: Optional[AccountTypeEnum] = None
    website: Optional[str] = None
    company_name: Optional[str] = None
    job_title: Optional[str] = None
    tags: List[str] = Field(default_factory=list)
    source_data: Optional[Dict[str, Any]] = None
    notes: Optional[str] = None


class CustomerUpdate(BaseModel):
    email: Optional[EmailStr] = None
    whatsapp: Optional[str] = None
    phone: Optional[str] = None
    country: Optional[str] = None
    category: Optional[str] = None
    subcategory: Optional[str] = None
    follower_count: Optional[int] = Field(None, ge=0)
    account_type: Optional[AccountTypeEnum] = None
    website: Optional[str] = None
    company_name: Optional[str] = None
    job_title: Optional[str] = None
    status: Optional[CustomerStatusEnum] = None
    intent_level: Optional[IntentLevelEnum] = None
    tags: Optional[List[str]] = None
    notes: Optional[str] = None
    custom_fields: Optional[Dict[str, Any]] = None


class CustomerResponse(BaseModel):
    id: int
    username: Optional[str] = None
    platform: Optional[str] = None
    email: Optional[str] = None
    whatsapp: Optional[str] = None
    phone: Optional[str] = None
    country: Optional[str] = None
    category: Optional[str] = None
    subcategory: Optional[str] = None
    follower_count: Optional[int] = None
    account_type: Optional[str] = None
    website: Optional[str] = None
    company_name: Optional[str] = None
    job_title: Optional[str] = None
    status: str = "new"
    intent_level: Optional[str] = None
    tags: List[str] = Field(default_factory=list)
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

    @classmethod
    def model_validate(cls, obj, **kwargs):
        # Map tags_json -> tags for response
        if hasattr(obj, 'tags_json'):
            obj_dict = {c.name: getattr(obj, c.name) for c in obj.__table__.columns}
            obj_dict['tags'] = obj_dict.pop('tags_json', []) or []
            return cls(**obj_dict)
        return super().model_validate(obj, **kwargs)


class CustomerListResponse(BaseModel):
    items: List[CustomerResponse]
    total: int
    page: int
    page_size: int
