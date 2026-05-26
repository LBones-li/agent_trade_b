"""
OutreachLog model
"""
from datetime import datetime
import uuid
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Enum, JSON, Float, Index
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID

from app.db import Base
from app.models.base import OutreachStatus


class OutreachLog(Base):
    __tablename__ = "outreach_logs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(Integer, ForeignKey("users.id"), index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"))
    channel = Column(String(50))
    status = Column(Enum(OutreachStatus), default=OutreachStatus.PENDING)

    message_id = Column(String(255))
    subject = Column(String(255))
    content = Column(Text)
    template_id = Column(String(100))

    account_id = Column(Integer)
    account_type = Column(String(20))

    scheduled_at = Column(DateTime)
    sent_at = Column(DateTime)

    delivered_at = Column(DateTime)
    opened_at = Column(DateTime)
    clicked_at = Column(DateTime)
    replied_at = Column(DateTime)
    bounced_at = Column(DateTime)

    error_msg = Column(Text)
    retry_count = Column(Integer, default=0)
    max_retries = Column(Integer, default=3)

    cost = Column(Float, default=0.0)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    customer = relationship("Customer", back_populates="outreach_logs")

    __table_args__ = (
        Index('idx_outreach_customer_status', 'customer_id', 'status'),
        Index('idx_outreach_channel_status', 'channel', 'status'),
        Index('idx_outreach_scheduled', 'scheduled_at'),
    )
