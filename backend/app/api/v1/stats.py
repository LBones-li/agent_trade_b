"""
统计相关API
"""
from datetime import datetime
from typing import List
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db import get_db
from app.models.database import User
from app.models.schemas import StatsResponse, DashboardStats
from app.services.stats_service import StatsService
from app.api.v1.auth import get_current_active_user

router = APIRouter()


@router.get("/dashboard", response_model=DashboardStats)
async def get_dashboard_stats(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """获取仪表板统计数据"""
    data = StatsService.get_dashboard_stats(db, current_user.id)

    def to_response(s) -> StatsResponse:
        return StatsResponse.model_validate(s, from_attributes=True)

    return DashboardStats(
        today=to_response(data["today"]),
        week=to_response(data["week"]),
        month=to_response(data["month"]),
        conversion_rate=data["conversion_rate"],
        avg_response_time=data["avg_response_time"],
    )


@router.get("/daily", response_model=StatsResponse)
async def get_daily_stats(
    date: datetime = Query(None, description="Date (defaults to today)"),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """获取指定日期的统计"""
    target_date = date.date() if date else datetime.utcnow().date()
    stats = StatsService.get_or_create_daily_stats(db, current_user.id, target_date)
    return StatsResponse.model_validate(stats, from_attributes=True)


@router.get("/trends")
async def get_trends(
    days: int = Query(30, ge=1, le=365),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """获取趋势数据"""
    return {
        "days": days,
        "stats": StatsService.get_trends(db, current_user.id, days),
    }


@router.get("/by-platform")
async def get_stats_by_platform(
    days: int = Query(30, ge=1, le=365),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """按平台获取统计"""
    return {"platforms": StatsService.get_stats_by_platform(db, current_user.id, days)}


@router.get("/by-country")
async def get_stats_by_country(
    days: int = Query(30, ge=1, le=365),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """按国家获取统计"""
    return {"countries": StatsService.get_stats_by_country(db, current_user.id, days)}


@router.get("/conversion-funnel")
async def get_conversion_funnel(
    days: int = Query(30, ge=1, le=365),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """获取转化漏斗数据"""
    return StatsService.get_conversion_funnel(db, current_user.id, days)
