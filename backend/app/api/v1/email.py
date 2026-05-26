"""
邮件发送 API
"""
from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db import get_db
from app.core.security import get_current_active_user
from app.models.outreach import OutreachLog
from app.schemas.email import (
    EmailSendRequest,
    EmailBulkSendRequest,
    EmailResponse,
    EmailBulkResponse,
)
from app.integrations.email_service import get_email_service

router = APIRouter()


@router.post("/send", response_model=EmailResponse)
async def send_email(
    request: EmailSendRequest,
    current_user=Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """发送单封邮件"""
    service = get_email_service(request.service_type)
    result = await service.send_email(
        to=request.to,
        subject=request.subject,
        body=request.body,
        html=request.html,
        from_email=request.from_email,
        reply_to=request.reply_to,
    )
    return EmailResponse(**result)


@router.post("/send-bulk", response_model=EmailBulkResponse)
async def send_bulk_emails(
    request: EmailBulkSendRequest,
    current_user=Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """批量发送邮件"""
    service = get_email_service(request.service_type)
    recipients = [r.model_dump() for r in request.recipients]
    results = await service.send_bulk_emails(
        recipients=recipients,
        subject=request.subject,
        body=request.body,
        html=request.html,
    )

    email_responses = [EmailResponse(**r) for r in results]
    success_count = sum(1 for r in email_responses if r.success)
    failed_count = len(email_responses) - success_count

    return EmailBulkResponse(
        total=len(email_responses),
        success_count=success_count,
        failed_count=failed_count,
        results=email_responses,
    )


@router.get("/history")
async def get_email_history(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: Optional[str] = None,
    current_user=Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """查询邮件发送历史"""
    query = db.query(OutreachLog).filter(OutreachLog.channel == "email", OutreachLog.user_id == current_user.id)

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
