"""
账号相关 Schema
"""
from datetime import datetime
from typing import Optional, Dict, Any
from pydantic import BaseModel, Field, EmailStr, ConfigDict


class AccountCreate(BaseModel):
    account_type: str = Field(..., pattern="^(gmail|outlook|whatsapp_business)$")
    name: str = Field(..., min_length=1, max_length=100)
    email: Optional[EmailStr] = None
    phone_number: Optional[str] = None
    credentials: Dict[str, Any]
    daily_limit: int = Field(default=100, ge=1, le=1000)


class AccountUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    is_active: Optional[bool] = None
    daily_limit: Optional[int] = Field(None, ge=1, le=1000)
    credentials: Optional[Dict[str, Any]] = None


class AccountResponse(BaseModel):
    id: int
    account_type: str
    name: str
    email: Optional[str]
    phone_number: Optional[str]
    is_active: bool
    is_verified: bool
    daily_limit: int
    today_sent: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
