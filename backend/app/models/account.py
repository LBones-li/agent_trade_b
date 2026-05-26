"""
Account model for email/WhatsApp credentials
"""
from datetime import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, JSON, Index, UniqueConstraint

from app.db import Base


class Account(Base):
    __tablename__ = "accounts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    account_type = Column(String(20))
    name = Column(String(100))
    email = Column(String(255))
    phone_number = Column(String(20))

    credentials_json = Column(JSON)

    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    last_used = Column(DateTime)

    daily_limit = Column(Integer, default=100)
    today_sent = Column(Integer, default=0)
    last_reset = Column(DateTime, default=datetime.utcnow)

    labels = Column(JSON, default=list)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    __table_args__ = (
        Index('idx_account_user_type', 'user_id', 'account_type'),
        UniqueConstraint('email', 'account_type', name='uq_account_email_type'),
    )
