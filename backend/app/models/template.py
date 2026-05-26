"""
Template model
"""
from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey, JSON, Float

from app.db import Base


class Template(Base):
    __tablename__ = "templates"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    description = Column(Text)
    template_type = Column(String(20))
    language = Column(String(10), default="en")
    category = Column(String(50))

    subject_template = Column(String(255))
    body_template = Column(Text)
    variables = Column(JSON, default=list)

    use_count = Column(Integer, default=0)
    success_rate = Column(Float)

    is_active = Column(Boolean, default=True)

    user_id = Column(Integer, ForeignKey("users.id"))
    is_default = Column(Boolean, default=False)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
