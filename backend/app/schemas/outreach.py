"""
触达相关 Schema
"""
from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field, ConfigDict
from enum import Enum


class OutreachStatusEnum(str, Enum):
    PENDING = "pending"
    SCHEDULED = "scheduled"
    SENT = "sent"
    DELIVERED = "delivered"
    OPENED = "opened"
    REPLIED = "replied"
    FAILED = "failed"
    BOUNCED = "bounced"


class OutreachCreate(BaseModel):
    customer_id: int
    channel: str = Field(..., pattern="^(email|whatsapp)$")
    subject: Optional[str] = None
    content: str
    template_id: Optional[str] = None
    account_id: Optional[int] = None
    scheduled_at: Optional[datetime] = None


class OutreachResponse(BaseModel):
    id: str
    customer_id: int
    channel: str
    status: str
    subject: Optional[str]
    template_id: Optional[str]
    scheduled_at: Optional[datetime]
    sent_at: Optional[datetime]
    delivered_at: Optional[datetime]
    opened_at: Optional[datetime]
    replied_at: Optional[datetime]
    error_msg: Optional[str]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class BulkOutreachRequest(BaseModel):
    customer_ids: List[int]
    channel: str = Field(..., pattern="^(email|whatsapp)$")
    template_id: Optional[str] = None
    schedule: Optional[Dict[str, Any]] = None
