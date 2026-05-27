"""
对话管理相关API
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.db import get_db
from app.models.database import User, Conversation, Message, Customer
from app.models.schemas import (
    ConversationCreate, ConversationResponse, ConversationWithMessagesResponse,
    MessageCreate, MessageResponse
)
from app.core.agent import get_agent
from app.services.conversation_service import ConversationService
from app.api.v1.auth import get_current_active_user

router = APIRouter()


@router.get("", response_model=List[ConversationResponse])
async def list_conversations(
    customer_id: Optional[int] = None,
    platform: Optional[str] = None,
    status: Optional[str] = None,
    limit: int = Query(50, ge=1, le=100),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """列出对话"""
    return ConversationService.list_conversations(
        db, user_id=current_user.id, customer_id=customer_id, platform=platform,
        status=status, limit=limit
    )


@router.post("", response_model=ConversationResponse)
async def create_conversation(
    conversation: ConversationCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """创建对话"""
    try:
        return ConversationService.create_conversation(
            db,
            user_id=current_user.id,
            customer_id=conversation.customer_id,
            platform=conversation.platform,
            status=conversation.status if hasattr(conversation, 'status') else None
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/{conversation_id}", response_model=ConversationWithMessagesResponse)
async def get_conversation(
    conversation_id: str,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """获取对话详情及消息"""
    result = ConversationService.get_conversation_with_messages(db, conversation_id, user_id=current_user.id)
    if not result:
        raise HTTPException(status_code=404, detail="Conversation not found")

    conv = result["conversation"]
    return ConversationWithMessagesResponse(
        id=conv.id,
        customer_id=conv.customer_id,
        platform=conv.platform,
        platform_conversation_id=conv.platform_conversation_id,
        status=conv.status,
        intent_level_json=conv.intent_level_json,
        current_intent=conv.current_intent,
        intent_confidence=conv.intent_confidence,
        summary=conv.summary,
        tags=conv.tags,
        custom_fields=conv.custom_fields,
        ai_handled=conv.ai_handled,
        manual_takeover=conv.manual_takeover,
        takeover_reason=conv.takeover_reason,
        created_at=conv.created_at,
        updated_at=conv.updated_at,
        last_message_at=conv.last_message_at,
        messages=result["messages"]
    )


@router.get("/{conversation_id}/messages", response_model=List[MessageResponse])
async def get_messages(
    conversation_id: str,
    limit: int = Query(50, ge=1, le=100),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """获取对话消息"""
    return ConversationService.get_messages(db, conversation_id, limit, user_id=current_user.id)


@router.post("/{conversation_id}/messages", response_model=MessageResponse)
async def create_message(
    conversation_id: str,
    message: MessageCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """创建消息"""
    try:
        return ConversationService.create_message(
            db,
            conversation_id=conversation_id,
            role=message.role,
            content=message.content,
            platform_message_id=message.platform_message_id,
            ai_generated=message.ai_generated,
            intent_detected=message.intent_detected,
            suggested_actions=message.suggested_actions,
            attachments=message.attachments,
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/{conversation_id}/reply")
async def reply_to_conversation(
    conversation_id: str,
    content: str,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """AI回复对话"""
    conversation = ConversationService.get_conversation(db, conversation_id, user_id=current_user.id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")

    customer = db.query(Customer).filter(
        Customer.id == conversation.customer_id
    ).first()

    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    messages = ConversationService.get_messages(db, conversation_id, limit=20)
    agent = get_agent()

    async def reply_generator():
        try:
            result = await agent.handle_message(
                conversation_id=conversation_id,
                customer_id=conversation.customer_id,
                platform=conversation.platform,
                incoming_message=content,
                message_history=[{
                    "role": m.role,
                    "content": m.content
                } for m in messages],
                customer_data={
                    "id": customer.id,
                    "username": customer.username,
                    "email": customer.email,
                    "whatsapp": customer.whatsapp,
                    "country": customer.country,
                    "category": customer.category,
                    "account_type": customer.account_type,
                }
            )

            if result.get("success"):
                db_message = ConversationService.create_message(
                    db,
                    conversation_id=conversation_id,
                    role="assistant",
                    content=result.get("reply", ""),
                    ai_generated=True,
                    intent_detected=result.get("intent"),
                    suggested_actions=result.get("suggested_actions", []),
                )

                ConversationService.update_conversation_intent(
                    db, conversation_id,
                    result.get("intent"),
                    result.get("intent_confidence", 0.0)
                )

                yield {
                    "type": "reply",
                    "reply": result.get("reply"),
                    "intent": result.get("intent"),
                    "intent_level": result.get("intent_level"),
                    "suggested_actions": result.get("suggested_actions", []),
                    "message_id": str(db_message.id)
                }
            else:
                yield {
                    "type": "error",
                    "error": result.get("error", "Failed to generate reply")
                }

        except Exception as e:
            import logging
            logging.getLogger(__name__).error("Reply generation failed: %s", e, exc_info=True)
            yield {
                "type": "error",
                "error": "Failed to generate reply"
            }

    return StreamingResponse(
        reply_generator(),
        media_type="text/event-stream"
    )


@router.post("/{conversation_id}/takeover")
async def takeover_conversation(
    conversation_id: str,
    reason: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """人工接管对话"""
    try:
        ConversationService.takeover_conversation(db, conversation_id, reason, user_id=current_user.id)
        return {"message": "Conversation taken over", "reason": reason}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/{conversation_id}/release")
async def release_conversation(
    conversation_id: str,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """释放对话（交回AI）"""
    try:
        ConversationService.release_conversation(db, conversation_id, user_id=current_user.id)
        return {"message": "Conversation released to AI"}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
