"""
WhatsApp 发送 API
"""
import hashlib
import hmac
from typing import Optional
from fastapi import APIRouter, Depends, Query, Request, HTTPException
from sqlalchemy.orm import Session

from app.db import get_db
from app.config import settings
from app.core.security import get_current_active_user
from app.models.outreach import OutreachLog
from app.schemas.whatsapp import (
    WhatsAppTextRequest,
    WhatsAppTemplateRequest,
    WhatsAppMediaRequest,
    WhatsAppLocationRequest,
    WhatsAppContactRequest,
    WhatsAppResponse,
    WhatsAppBulkSendRequest,
    WhatsAppBulkResponse,
)
from app.integrations.whatsapp_service import get_whatsapp_service

router = APIRouter()


@router.post("/send", response_model=WhatsAppResponse)
async def send_message(
    request: WhatsAppTextRequest,
    current_user=Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """发送文本消息"""
    service = get_whatsapp_service()
    result = await service.send_message(
        to=request.to,
        text=request.text,
        preview_url=request.preview_url,
    )
    return WhatsAppResponse(**result)


@router.post("/send-template", response_model=WhatsAppResponse)
async def send_template(
    request: WhatsAppTemplateRequest,
    current_user=Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """发送模板消息"""
    service = get_whatsapp_service()
    result = await service.send_template_message(
        to=request.to,
        template_name=request.template_name,
        language_code=request.language_code,
        components=request.components,
    )
    return WhatsAppResponse(**result)


@router.post("/send-media", response_model=WhatsAppResponse)
async def send_media(
    request: WhatsAppMediaRequest,
    current_user=Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """发送媒体消息"""
    service = get_whatsapp_service()
    result = await service.send_media_message(
        to=request.to,
        media_url=request.media_url,
        media_type=request.media_type,
        caption=request.caption,
    )
    return WhatsAppResponse(**result)


@router.post("/send-location", response_model=WhatsAppResponse)
async def send_location(
    request: WhatsAppLocationRequest,
    current_user=Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """发送位置消息"""
    service = get_whatsapp_service()
    result = await service.send_location_message(
        to=request.to,
        latitude=request.latitude,
        longitude=request.longitude,
        name=request.name,
        address=request.address,
    )
    return WhatsAppResponse(**result)


@router.post("/send-contact", response_model=WhatsAppResponse)
async def send_contact(
    request: WhatsAppContactRequest,
    current_user=Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """发送联系人消息"""
    service = get_whatsapp_service()
    result = await service.send_contact_message(
        to=request.to,
        contacts=request.contacts,
    )
    return WhatsAppResponse(**result)


@router.post("/send-bulk", response_model=WhatsAppBulkResponse)
async def send_bulk(
    request: WhatsAppBulkSendRequest,
    current_user=Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """批量发送文本消息"""
    service = get_whatsapp_service()
    results = []
    for phone in request.recipients:
        result = await service.send_message(
            to=phone,
            text=request.text,
            preview_url=request.preview_url,
        )
        results.append(WhatsAppResponse(**result))

    success_count = sum(1 for r in results if r.success)
    failed_count = len(results) - success_count

    return WhatsAppBulkResponse(
        total=len(results),
        success_count=success_count,
        failed_count=failed_count,
        results=results,
    )


@router.get("/history")
async def get_whatsapp_history(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: Optional[str] = None,
    current_user=Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """查询 WhatsApp 发送历史"""
    query = db.query(OutreachLog).filter(OutreachLog.channel == "whatsapp", OutreachLog.user_id == current_user.id)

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


@router.get("/webhook")
async def verify_webhook(
    hub_mode: str = Query(alias="hub.mode"),
    hub_verify_token: str = Query(alias="hub.verify_token"),
    hub_challenge: str = Query(alias="hub.challenge"),
):
    """验证 WhatsApp Webhook"""
    service = get_whatsapp_service()
    challenge = await service.verify_webhook(hub_mode, hub_verify_token, hub_challenge)
    if challenge:
        return int(challenge)
    return {"error": "Verification failed"}


@router.post("/webhook")
async def handle_webhook(request: Request):
    """处理 WhatsApp Webhook 回调（带签名验证）"""
    app_secret = settings.WHATSAPP_APP_SECRET
    if app_secret:
        signature = request.headers.get("X-Hub-Signature-256", "")
        body = await request.body()
        expected = "sha256=" + hmac.new(
            app_secret.encode(), body, hashlib.sha256
        ).hexdigest()
        if not hmac.compare_digest(signature, expected):
            raise HTTPException(status_code=403, detail="Invalid signature")
    return {"status": "ok"}
