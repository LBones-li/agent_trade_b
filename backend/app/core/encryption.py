"""
Credential encryption utilities using Fernet symmetric encryption.
"""
import json
import base64
import hashlib
import logging
from typing import Any, Dict, Optional

logger = logging.getLogger(__name__)

_fernet = None


def _get_fernet():
    global _fernet
    if _fernet is not None:
        return _fernet

    from app.config import settings
    key = settings.CREDENTIAL_ENCRYPTION_KEY
    if not key:
        logger.warning(
            "CREDENTIAL_ENCRYPTION_KEY not set. Credentials will be stored in PLAINTEXT. "
            "Generate a key with: python -c \"from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())\""
        )
        return None

    from cryptography.fernet import Fernet
    # Derive a proper Fernet key from the provided secret
    derived = hashlib.sha256(key.encode()).digest()
    fernet_key = base64.urlsafe_b64encode(derived)
    _fernet = Fernet(fernet_key)
    return _fernet


def encrypt_credentials(credentials: Dict[str, Any]) -> str:
    """Encrypt credentials dict to a string for database storage."""
    fernet = _get_fernet()
    plaintext = json.dumps(credentials, ensure_ascii=False)

    if fernet is None:
        # No encryption key configured — store as plaintext JSON
        return plaintext

    return fernet.encrypt(plaintext.encode()).decode()


def decrypt_credentials(data: str) -> Dict[str, Any]:
    """Decrypt stored string back to credentials dict."""
    fernet = _get_fernet()

    if fernet is None:
        # No encryption key — data is plaintext JSON
        return json.loads(data)

    try:
        plaintext = fernet.decrypt(data.encode()).decode()
        return json.loads(plaintext)
    except Exception:
        # Fallback: try parsing as plaintext JSON (migration path)
        try:
            return json.loads(data)
        except json.JSONDecodeError:
            logger.error("Failed to decrypt credentials data")
            return {}
