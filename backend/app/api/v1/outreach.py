"""
外联记录 API
"""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db import get_db
from app.models.outreach import OutreachLog
from app.models.database import User
from app.api.v1.auth import get_current_active_user
from app.schemas.outreach import OutreachCreate, OutreachResponse
from app.services.outreach_service import OutreachService

router = APIRouter()


@router.get("/stats")
async def get_outreach_stats(
    customer_id: Optional[int] = None,
    days: int = Query(30, ge=1, le=365),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """获取外联统计"""
    return OutreachService.get_outreach_stats(db, user_id=current_user.id, customer_id=customer_id, days=days)


@router.get("")
async def list_outreach_logs(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    customer_id: Optional[int] = None,
    channel: Optional[str] = None,
    status: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """列出外联记录"""
    query = db.query(OutreachLog).filter(OutreachLog.user_id == current_user.id)

    if customer_id:
        query = query.filter(OutreachLog.customer_id == customer_id)
    if channel:
        query = query.filter(OutreachLog.channel == channel)
    if status:
        query = query.filter(OutreachLog.status == status)

    total = query.count()
    items = query.order_by(OutreachLog.created_at.desc()).offset(
        (page - 1) * page_size
    ).limit(page_size).all()

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
    }


@router.get("/{log_id}", response_model=OutreachResponse)
async def get_outreach_log(
    log_id: str,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """获取外联记录详情"""
    log = OutreachService.get_outreach_log(db, log_id, user_id=current_user.id)
    if not log:
        raise HTTPException(status_code=404, detail="Outreach log not found")
    return log


@router.post("", response_model=OutreachResponse)
async def create_outreach_log(
    data: OutreachCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """创建外联记录"""
    return OutreachService.create_outreach_log(
        db,
        user_id=current_user.id,
        customer_id=data.customer_id,
        channel=data.channel,
        content=data.content,
        subject=data.subject,
        template_id=data.template_id,
        account_id=data.account_id,
        scheduled_at=data.scheduled_at,
    )


@router.patch("/{log_id}/status", response_model=OutreachResponse)
async def update_outreach_status(
    log_id: str,
    status: str = Query(...),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """更新外联状态"""
    try:
        return OutreachService.update_outreach_status(db, log_id, status, user_id=current_user.id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
