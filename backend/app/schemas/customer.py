"""
客户相关 Schema
"""
from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field, EmailStr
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
    username: Optional[str]
    platform: Optional[str]
    email: Optional[str]
    whatsapp: Optional[str]
    phone: Optional[str]
    country: Optional[str]
    category: Optional[str]
    subcategory: Optional[str]
    follower_count: Optional[int]
    account_type: Optional[str]
    website: Optional[str]
    company_name: Optional[str]
    job_title: Optional[str]
    status: str
    intent_level: Optional[str]
    tags: List[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class CustomerListResponse(BaseModel):
    items: List[CustomerResponse]
    total: int
    page: int
    page_size: int
