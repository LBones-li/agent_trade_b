"""
Customer model
"""
from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, Enum, JSON, Float, Index, UniqueConstraint, ForeignKey
from sqlalchemy.orm import relationship

from app.db import Base
from app.models.base import IntentLevel


class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True)
    username = Column(String(100))
    platform = Column(String(50))
    email = Column(String(255), index=True)
    whatsapp = Column(String(20))
    phone = Column(String(20))
    country = Column(String(10), index=True)
    category = Column(String(50))
    subcategory = Column(String(50))
    follower_count = Column(Integer)
    account_type = Column(String(20))
    intent_level = Column(Enum(IntentLevel))
    tags_json = Column(JSON, default=list)
    source_data_json = Column(JSON)
    contact_info = Column(JSON)
    social_links = Column(JSON)
    website = Column(String(255))
    company_name = Column(String(100))
    job_title = Column(String(100))

    status = Column(String(20), default="new")
    first_contacted_at = Column(DateTime)
    last_contacted_at = Column(DateTime)
    last_replied_at = Column(DateTime)

    notes = Column(Text)
    custom_fields = Column(JSON, default=dict)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    conversations = relationship("Conversation", back_populates="customer", cascade="all, delete-orphan")
    outreach_logs = relationship("OutreachLog", back_populates="customer", cascade="all, delete-orphan")

    __table_args__ = (
        Index('idx_customer_platform_status', 'platform', 'status'),
        Index('idx_customer_country_category', 'country', 'category'),
        UniqueConstraint('username', 'platform', name='uq_customer_username_platform'),
    )
