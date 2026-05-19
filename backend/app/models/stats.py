"""
StatsDaily model
"""
from datetime import datetime
from sqlalchemy import Column, Integer, DateTime, ForeignKey, UniqueConstraint

from app.db import Base


class StatsDaily(Base):
    __tablename__ = "stats_daily"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    date = Column(DateTime, index=True)

    new_customers = Column(Integer, default=0)
    active_customers = Column(Integer, default=0)
    converted_customers = Column(Integer, default=0)

    emails_sent = Column(Integer, default=0)
    whatsapp_sent = Column(Integer, default=0)
    emails_opened = Column(Integer, default=0)
    emails_replied = Column(Integer, default=0)

    new_conversations = Column(Integer, default=0)
    active_conversations = Column(Integer, default=0)
    ai_handled = Column(Integer, default=0)
    manual_takeovers = Column(Integer, default=0)

    workflows_executed = Column(Integer, default=0)
    workflows_completed = Column(Integer, default=0)
    workflows_failed = Column(Integer, default=0)

    __table_args__ = (
        UniqueConstraint('user_id', 'date', name='uq_stats_user_date'),
    )
