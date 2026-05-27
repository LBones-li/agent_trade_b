"""
对话服务层
"""
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session

from app.models.database import Conversation, Message, Customer


class ConversationService:
    """对话业务逻辑服务"""

    @staticmethod
    def list_conversations(
        db: Session,
        user_id: Optional[int] = None,
        customer_id: Optional[int] = None,
        platform: Optional[str] = None,
        status: Optional[str] = None,
        limit: int = 50
    ) -> List[Conversation]:
        """列出对话"""
        query = db.query(Conversation)
        if user_id:
            query = query.filter(Conversation.user_id == user_id)

        if customer_id:
            query = query.filter(Conversation.customer_id == customer_id)
        if platform:
            query = query.filter(Conversation.platform == platform)
        if status:
            query = query.filter(Conversation.status == status)

        return query.order_by(
            Conversation.last_message_at.desc().nulls_last()
        ).limit(limit).all()

    @staticmethod
    def create_conversation(
        db: Session,
        user_id: int,
        customer_id: int,
        platform: str,
        **kwargs
    ) -> Conversation:
        """创建对话"""
        conversation = Conversation(
            user_id=user_id,
            customer_id=customer_id,
            platform=platform,
            **kwargs
        )
        db.add(conversation)
        try:
            db.commit()
        except Exception:
            db.rollback()
            raise
        db.refresh(conversation)
        return conversation

    @staticmethod
    def get_conversation(db: Session, conversation_id: str, user_id: Optional[int] = None) -> Optional[Conversation]:
        """获取对话"""
        query = db.query(Conversation).filter(Conversation.id == conversation_id)
        if user_id:
            query = query.filter(Conversation.user_id == user_id)
        return query.first()

    @staticmethod
    def get_conversation_with_messages(
        db: Session,
        conversation_id: str,
        user_id: Optional[int] = None
    ) -> Optional[Dict[str, Any]]:
        """获取对话及消息"""
        query = db.query(Conversation).filter(Conversation.id == conversation_id)
        if user_id:
            query = query.filter(Conversation.user_id == user_id)
        conversation = query.first()

        if not conversation:
            return None

        messages = db.query(Message).filter(
            Message.conversation_id == conversation_id
        ).order_by(Message.sent_at).all()

        return {
            "conversation": conversation,
            "messages": messages
        }

    @staticmethod
    def get_messages(
        db: Session,
        conversation_id: str,
        limit: int = 50,
        user_id: Optional[int] = None
    ) -> List[Message]:
        """获取对话消息"""
        # Verify conversation ownership if user_id provided
        if user_id is not None:
            conversation = db.query(Conversation).filter(
                Conversation.id == conversation_id,
                Conversation.user_id == user_id
            ).first()
            if not conversation:
                return []
        messages = db.query(Message).filter(
            Message.conversation_id == conversation_id
        ).order_by(Message.sent_at.desc()).limit(limit).all()

        return list(reversed(messages))

    @staticmethod
    def create_message(
        db: Session,
        conversation_id: str,
        role: str,
        content: str,
        **kwargs
    ) -> Message:
        """创建消息"""
        conversation = db.query(Conversation).filter(
            Conversation.id == conversation_id
        ).first()

        if not conversation:
            raise ValueError("Conversation not found")

        message = Message(
            conversation_id=conversation_id,
            role=role,
            content=content,
            **kwargs
        )
        db.add(message)

        # Update conversation
        conversation.last_message_at = message.sent_at

        try:
            db.commit()
        except Exception:
            db.rollback()
            raise
        db.refresh(message)
        return message

    @staticmethod
    def takeover_conversation(
        db: Session,
        conversation_id: str,
        reason: Optional[str] = None,
        user_id: Optional[int] = None
    ) -> Conversation:
        """人工接管对话"""
        query = db.query(Conversation).filter(Conversation.id == conversation_id)
        if user_id is not None:
            query = query.filter(Conversation.user_id == user_id)
        conversation = query.first()

        if not conversation:
            raise ValueError("Conversation not found")

        conversation.manual_takeover = True
        conversation.takeover_reason = reason or "manual_takeover"
        conversation.ai_handled = False

        try:
            db.commit()
        except Exception:
            db.rollback()
            raise
        db.refresh(conversation)
        return conversation

    @staticmethod
    def release_conversation(db: Session, conversation_id: str, user_id: Optional[int] = None) -> Conversation:
        """释放对话（交回AI）"""
        query = db.query(Conversation).filter(Conversation.id == conversation_id)
        if user_id is not None:
            query = query.filter(Conversation.user_id == user_id)
        conversation = query.first()

        if not conversation:
            raise ValueError("Conversation not found")

        conversation.manual_takeover = False
        conversation.takeover_reason = None
        conversation.ai_handled = True

        try:
            db.commit()
        except Exception:
            db.rollback()
            raise
        db.refresh(conversation)
        return conversation

    @staticmethod
    def update_conversation_intent(
        db: Session,
        conversation_id: str,
        intent: str,
        confidence: float
    ) -> Conversation:
        """更新对话意图"""
        conversation = db.query(Conversation).filter(
            Conversation.id == conversation_id
        ).first()

        if not conversation:
            raise ValueError("Conversation not found")

        conversation.current_intent = intent
        conversation.intent_confidence = confidence

        try:
            db.commit()
        except Exception:
            db.rollback()
            raise
        db.refresh(conversation)
        return conversation
