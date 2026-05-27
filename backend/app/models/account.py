"""
Account model for email/WhatsApp credentials
"""
from datetime import datetime
from typing import Any, Dict, Optional
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text, Index, UniqueConstraint

from app.db import Base


class Account(Base):
    __tablename__ = "accounts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    account_type = Column(String(20))
    name = Column(String(100))
    email = Column(String(255))
    phone_number = Column(String(20))

    # Encrypted credentials storage (Fernet-encrypted JSON string)
    _credentials_encrypted = Column("credentials_json", Text)

    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    last_used = Column(DateTime)

    daily_limit = Column(Integer, default=100)
    today_sent = Column(Integer, default=0)
    last_reset = Column(DateTime, default=datetime.utcnow)

    labels = Column(Text, default="[]")

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    @property
    def credentials_json(self) -> Optional[Dict[str, Any]]:
        """Decrypt and return credentials as dict."""
        if self._credentials_encrypted is None:
            return None
        from app.core.encryption import decrypt_credentials
        return decrypt_credentials(self._credentials_encrypted)

    @credentials_json.setter
    def credentials_json(self, value: Optional[Dict[str, Any]]):
        """Encrypt and store credentials."""
        if value is None:
            self._credentials_encrypted = None
        else:
            from app.core.encryption import encrypt_credentials
            self._credentials_encrypted = encrypt_credentials(value)

    __table_args__ = (
        Index('idx_account_user_type', 'user_id', 'account_type'),
        UniqueConstraint('email', 'account_type', name='uq_account_email_type'),
    )
