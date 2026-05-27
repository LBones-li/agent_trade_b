"""
统计服务层
"""
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.database import Customer, OutreachLog, Conversation, StatsDaily


class StatsService:
    """统计业务逻辑服务"""

    @staticmethod
    def get_or_create_daily_stats(
        db: Session,
        user_id: int,
        date
    ) -> StatsDaily:
        """获取或创建每日统计"""
        from datetime import datetime as dt

        if hasattr(date, 'hour'):
            date_start = date.replace(hour=0, minute=0, second=0, microsecond=0)
        else:
            date_start = dt.combine(date, dt.min.time())

        stats = db.query(StatsDaily).filter(
            StatsDaily.user_id == user_id,
            StatsDaily.date >= date_start,
            StatsDaily.date < date_start + timedelta(days=1)
        ).first()

        if not stats:
            stats = StatsDaily(user_id=user_id, date=date_start)
            db.add(stats)
            try:
                db.commit()
                db.refresh(stats)
            except Exception:
                db.rollback()
                stats = db.query(StatsDaily).filter(
                    StatsDaily.user_id == user_id,
                    StatsDaily.date >= date_start,
                    StatsDaily.date < date_start + timedelta(days=1)
                ).first()
                if not stats:
                    raise

        return stats

    @staticmethod
    def get_dashboard_stats(db: Session, user_id: int) -> Dict[str, Any]:
        """获取仪表板统计"""
        today = datetime.utcnow().date()
        week_ago = (datetime.utcnow() - timedelta(days=7)).date()
        month_ago = (datetime.utcnow() - timedelta(days=30)).date()

        today_stats = StatsService.get_or_create_daily_stats(db, user_id, today)
        week_stats = StatsService.get_or_create_daily_stats(db, user_id, week_ago)
        month_stats = StatsService.get_or_create_daily_stats(db, user_id, month_ago)

        total_messages = today_stats.emails_sent + today_stats.whatsapp_sent
        conversion_rate = (
            (today_stats.converted_customers / total_messages * 100)
            if total_messages > 0 else 0
        )

        return {
            "today": today_stats,
            "week": week_stats,
            "month": month_stats,
            "conversion_rate": conversion_rate,
            "avg_response_time": 2.5,  # TODO: Calculate real value
        }

    @staticmethod
    def get_trends(
        db: Session,
        user_id: int,
        days: int = 30
    ) -> List[Dict[str, Any]]:
        """获取趋势数据"""
        end_date = datetime.utcnow().date()
        start_date = (datetime.utcnow() - timedelta(days=days)).date()

        stats = db.query(StatsDaily).filter(
            StatsDaily.user_id == user_id,
            StatsDaily.date >= start_date,
            StatsDaily.date <= end_date
        ).order_by(StatsDaily.date).all()

        return [
            {
                "date": s.date.isoformat(),
                "new_customers": s.new_customers,
                "emails_sent": s.emails_sent,
                "whatsapp_sent": s.whatsapp_sent,
                "emails_replied": s.emails_replied,
                "conversions": s.converted_customers,
            }
            for s in stats
        ]

    @staticmethod
    def get_stats_by_platform(
        db: Session,
        user_id: int,
        days: int = 30
    ) -> List[Dict[str, Any]]:
        """按平台获取统计"""
        start_date = datetime.utcnow() - timedelta(days=days)

        platform_stats = db.query(
            Customer.platform,
            func.count(Customer.id).label("count")
        ).filter(
            Customer.user_id == user_id,
            Customer.created_at >= start_date
        ).group_by(Customer.platform).all()

        return [
            {"platform": stat.platform, "count": stat.count}
            for stat in platform_stats
        ]

    @staticmethod
    def get_stats_by_country(
        db: Session,
        user_id: int,
        days: int = 30
    ) -> List[Dict[str, Any]]:
        """按国家获取统计"""
        start_date = datetime.utcnow() - timedelta(days=days)

        country_stats = db.query(
            Customer.country,
            func.count(Customer.id).label("count")
        ).filter(
            Customer.user_id == user_id,
            Customer.created_at >= start_date
        ).group_by(Customer.country).all()

        country_stats = sorted(
            country_stats, key=lambda x: x.count, reverse=True
        )

        return [
            {"country": stat.country or "Unknown", "count": stat.count}
            for stat in country_stats[:20]
        ]

    @staticmethod
    def get_conversion_funnel(
        db: Session,
        user_id: int,
        days: int = 30
    ) -> Dict[str, Any]:
        """获取转化漏斗数据"""
        start_date = datetime.utcnow() - timedelta(days=days)

        total_customers = db.query(func.count(Customer.id)).filter(
            Customer.user_id == user_id,
            Customer.created_at >= start_date
        ).scalar()

        contacted = db.query(
            func.count(OutreachLog.id.distinct())
        ).filter(
            OutreachLog.user_id == user_id,
            OutreachLog.created_at >= start_date,
            OutreachLog.status.in_(["sent", "delivered", "opened", "replied"])
        ).scalar()

        engaged = db.query(
            func.count(Conversation.id.distinct())
        ).filter(
            Conversation.user_id == user_id,
            Conversation.created_at >= start_date
        ).scalar()

        converted = db.query(func.count(Customer.id)).filter(
            Customer.user_id == user_id,
            Customer.created_at >= start_date,
            Customer.status == "converted"
        ).scalar()

        return {
            "stages": [
                {"name": "Total Customers", "value": total_customers},
                {"name": "Contacted", "value": contacted},
                {"name": "Engaged", "value": engaged},
                {"name": "Converted", "value": converted},
            ],
            "conversion_rates": [
                {
                    "stage": "Contacted",
                    "rate": (contacted / total_customers * 100) if total_customers > 0 else 0
                },
                {
                    "stage": "Engaged",
                    "rate": (engaged / contacted * 100) if contacted > 0 else 0
                },
                {
                    "stage": "Converted",
                    "rate": (converted / engaged * 100) if engaged > 0 else 0
                },
            ],
        }
