"""
邮件发送 API
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db import get_db
from app.core.security import get_current_active_user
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
