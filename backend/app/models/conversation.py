"""
Conversation and Message models
"""
from datetime import datetime
import uuid
from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, ForeignKey, Enum, JSON, Float, Index
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID

from app.db import Base
from app.models.base import ConversationStatus


class Conversation(Base):
    __tablename__ = "conversations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(Integer, ForeignKey("users.id"), index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"))
    platform = Column(String(50))
    platform_conversation_id = Column(String(255))
    status = Column(Enum(ConversationStatus), default=ConversationStatus.ACTIVE)

    intent_level_json = Column(JSON, default=dict)
    current_intent = Column(String(50))
    intent_confidence = Column(Float, default=0.0)

    summary = Column(Text)
    tags = Column(JSON, default=list)
    custom_fields = Column(JSON, default=dict)

    ai_handled = Column(Boolean, default=False)
    manual_takeover = Column(Boolean, default=False)
    takeover_reason = Column(Text)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    last_message_at = Column(DateTime)

    customer = relationship("Customer", back_populates="conversations")
    messages = relationship("Message", back_populates="conversation", cascade="all, delete-orphan")

    __table_args__ = (
        Index('idx_conversation_customer_status', 'customer_id', 'status'),
        Index('idx_conversation_platform_id', 'platform', 'platform_conversation_id'),
    )


class Message(Base):
    __tablename__ = "messages"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    conversation_id = Column(UUID(as_uuid=True), ForeignKey("conversations.id"))
    role = Column(String(20))
    content = Column(Text)
    platform_message_id = Column(String(255))

    ai_generated = Column(Boolean, default=False)
    ai_confidence = Column(Float)
    intent_detected = Column(String(50))
    suggested_actions = Column(JSON, default=list)

    sent_at = Column(DateTime, default=datetime.utcnow)
    read_at = Column(DateTime)
    failed_at = Column(DateTime)
    error_message = Column(Text)

    attachments = Column(JSON, default=list)

    conversation = relationship("Conversation", back_populates="messages")

    __table_args__ = (
        Index('idx_message_conversation_sent', 'conversation_id', 'sent_at'),
    )
