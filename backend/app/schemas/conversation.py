"""
对话相关 Schema
"""
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field, ConfigDict
from enum import Enum


class ConversationStatusEnum(str, Enum):
    ACTIVE = "active"
    PAUSED = "paused"
    CLOSED = "closed"
    ARCHIVED = "archived"


class ConversationCreate(BaseModel):
    customer_id: int
    platform: str
    platform_conversation_id: Optional[str] = None


class ConversationResponse(BaseModel):
    id: str
    customer_id: int
    platform: str
    status: str
    current_intent: Optional[str]
    intent_confidence: float
    ai_handled: bool
    manual_takeover: bool
    created_at: datetime
    updated_at: datetime
    last_message_at: Optional[datetime]

    model_config = ConfigDict(from_attributes=True)


class MessageCreate(BaseModel):
    conversation_id: str
    role: str = Field(..., pattern="^(user|system|assistant)$")
    content: str
    platform_message_id: Optional[str] = None
    ai_generated: bool = False
    intent_detected: Optional[str] = None
    suggested_actions: List[str] = Field(default_factory=list)
    attachments: List[str] = Field(default_factory=list)


class MessageResponse(BaseModel):
    id: str
    conversation_id: str
    role: str
    content: str
    platform_message_id: Optional[str]
    ai_generated: bool
    sent_at: datetime
    read_at: Optional[datetime]
    intent_detected: Optional[str]
    suggested_actions: List[str]
    attachments: List[str]

    model_config = ConfigDict(from_attributes=True)


class ConversationWithMessagesResponse(ConversationResponse):
    messages: List[MessageResponse]
