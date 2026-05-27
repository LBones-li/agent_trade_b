"""
外联服务层
"""
from typing import List, Optional, Dict, Any
from datetime import datetime
from sqlalchemy.orm import Session

from app.models.outreach import OutreachLog
from app.models.base import OutreachStatus


class OutreachService:
    """外联业务逻辑服务"""

    @staticmethod
    def list_outreach_logs(
        db: Session,
        customer_id: Optional[int] = None,
        channel: Optional[str] = None,
        status: Optional[str] = None,
        limit: int = 50
    ) -> List[OutreachLog]:
        """列出外联记录"""
        query = db.query(OutreachLog)

        if customer_id:
            query = query.filter(OutreachLog.customer_id == customer_id)
        if channel:
            query = query.filter(OutreachLog.channel == channel)
        if status:
            query = query.filter(OutreachLog.status == status)

        return query.order_by(OutreachLog.created_at.desc()).limit(limit).all()

    @staticmethod
    def get_outreach_log(db: Session, log_id: str, user_id: Optional[int] = None) -> Optional[OutreachLog]:
        """获取外联记录"""
        query = db.query(OutreachLog).filter(OutreachLog.id == log_id)
        if user_id is not None:
            query = query.filter(OutreachLog.user_id == user_id)
        return query.first()

    @staticmethod
    def create_outreach_log(
        db: Session,
        user_id: int,
        customer_id: int,
        channel: str,
        content: str,
        **kwargs
    ) -> OutreachLog:
        """创建外联记录"""
        log = OutreachLog(
            user_id=user_id,
            customer_id=customer_id,
            channel=channel,
            content=content,
            status=OutreachStatus.PENDING,
            **kwargs
        )
        db.add(log)
        try:
            db.commit()
        except Exception:
            db.rollback()
            raise
        db.refresh(log)
        return log

    @staticmethod
    def update_outreach_status(
        db: Session,
        log_id: str,
        status: str,
        user_id: Optional[int] = None,
        **kwargs
    ) -> OutreachLog:
        """更新外联状态"""
        query = db.query(OutreachLog).filter(OutreachLog.id == log_id)
        if user_id is not None:
            query = query.filter(OutreachLog.user_id == user_id)
        log = query.first()
        if not log:
            raise ValueError(f"Outreach log {log_id} not found")

        log.status = status

        # Update timestamps based on status
        now = datetime.utcnow()
        if status == OutreachStatus.SENT:
            log.sent_at = now
        elif status == OutreachStatus.DELIVERED:
            log.delivered_at = now
        elif status == OutreachStatus.OPENED:
            log.opened_at = now
        elif status == OutreachStatus.REPLIED:
            log.replied_at = now

        for key, value in kwargs.items():
            if hasattr(log, key):
                setattr(log, key, value)

        try:
            db.commit()
        except Exception:
            db.rollback()
            raise
        db.refresh(log)
        return log

    @staticmethod
    def get_outreach_stats(
        db: Session,
        user_id: int,
        customer_id: Optional[int] = None,
        days: int = 30
    ) -> Dict[str, Any]:
        """获取外联统计"""
        from sqlalchemy import func
        from datetime import timedelta

        start_date = datetime.utcnow() - timedelta(days=days)
        query = db.query(OutreachLog).filter(
            OutreachLog.user_id == user_id,
            OutreachLog.created_at >= start_date
        )

        if customer_id:
            query = query.filter(OutreachLog.customer_id == customer_id)

        total = query.count()

        # By status
        by_status = db.query(
            OutreachLog.status,
            func.count(OutreachLog.id).label("count")
        ).filter(
            OutreachLog.user_id == user_id,
            OutreachLog.created_at >= start_date
        )
        if customer_id:
            by_status = by_status.filter(OutreachLog.customer_id == customer_id)
        by_status = by_status.group_by(OutreachLog.status).all()

        # By channel
        by_channel = db.query(
            OutreachLog.channel,
            func.count(OutreachLog.id).label("count")
        ).filter(
            OutreachLog.user_id == user_id,
            OutreachLog.created_at >= start_date
        )
        if customer_id:
            by_channel = by_channel.filter(OutreachLog.customer_id == customer_id)
        by_channel = by_channel.group_by(OutreachLog.channel).all()

        return {
            "total": total,
            "by_status": {s.status: s.count for s in by_status},
            "by_channel": {c.channel: c.count for c in by_channel},
        }
