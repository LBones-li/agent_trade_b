"""
Skill configuration persistence model
"""
from datetime import datetime
from sqlalchemy import Column, Integer, String, Boolean, JSON, DateTime, UniqueConstraint

from app.db import Base


class SkillConfig(Base):
    __tablename__ = "skill_configs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    skill_name = Column(String(100), nullable=False, index=True)
    user_id = Column(Integer, nullable=False, index=True)
    enabled = Column(Boolean, default=True)
    config = Column(JSON, default=dict)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    __table_args__ = (
        UniqueConstraint('skill_name', 'user_id', name='uq_skill_user'),
    )
