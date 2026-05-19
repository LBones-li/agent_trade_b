"""
TaskQueue model
"""
from datetime import datetime
import uuid
from sqlalchemy import Column, Integer, String, Text, DateTime, Enum, JSON, Index
from sqlalchemy.dialects.postgresql import UUID

from app.db import Base
from app.models.base import TaskStatus


class TaskQueue(Base):
    __tablename__ = "task_queue"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    task_type = Column(String(50))
    payload_json = Column(JSON)
    status = Column(Enum(TaskStatus), default=TaskStatus.PENDING)

    priority = Column(Integer, default=0)

    scheduled_at = Column(DateTime, default=datetime.utcnow)
    executed_at = Column(DateTime)
    completed_at = Column(DateTime)

    retry_count = Column(Integer, default=0)
    max_retries = Column(Integer, default=3)
    retry_after = Column(DateTime)

    worker_id = Column(String(100))
    celery_task_id = Column(String(255), index=True)

    error_msg = Column(Text)
    error_stack = Column(Text)

    depends_on = Column(JSON)

    result_json = Column(JSON)

    created_at = Column(DateTime, default=datetime.utcnow)

    __table_args__ = (
        Index('idx_task_type_status', 'task_type', 'status'),
        Index('idx_task_scheduled', 'scheduled_at'),
        Index('idx_task_celery_id', 'celery_task_id'),
    )
