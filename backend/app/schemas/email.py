"""
邮件相关 Schema
"""
from typing import Optional, List, Dict
from pydantic import BaseModel, Field, EmailStr


class EmailRecipient(BaseModel):
    email: EmailStr
    variables: Optional[Dict[str, str]] = None


class EmailSendRequest(BaseModel):
    to: EmailStr
    subject: str = Field(..., min_length=1, max_length=500)
    body: str = Field(..., min_length=1)
    html: Optional[str] = None
    from_email: Optional[EmailStr] = None
    reply_to: Optional[EmailStr] = None
    service_type: str = Field(default="smtp", pattern="^(smtp|gmail|outlook)$")


class EmailBulkSendRequest(BaseModel):
    recipients: List[EmailRecipient] = Field(..., min_length=1, max_length=100)
    subject: str = Field(..., min_length=1, max_length=500)
    body: str = Field(..., min_length=1)
    html: Optional[str] = None
    service_type: str = Field(default="smtp", pattern="^(smtp|gmail|outlook)$")


class EmailResponse(BaseModel):
    success: bool
    to: Optional[str] = None
    sent_at: Optional[str] = None
    error: Optional[str] = None
    message_id: Optional[str] = None


class EmailBulkResponse(BaseModel):
    total: int
    success_count: int
    failed_count: int
    results: List[EmailResponse]
