"""
Application configuration using Pydantic Settings
"""
import os
import secrets
from pathlib import Path
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict

# Project root: backend/app/config.py -> parent.parent.parent
_PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
_APP_ENV = os.getenv("APP_ENV", "dev")
_ENV_FILE = _PROJECT_ROOT / f".env.{_APP_ENV}"


class Settings(BaseSettings):
    """Application settings"""

    # Application
    APP_NAME: str = "Trade AI Agent"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    SECRET_KEY: str = ""  # Must be set via environment variable
    START_MINIMAL: bool = False

    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # Database
    DATABASE_URL: str = "sqlite:///./trade_ai.db"

    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"
    REDIS_CACHE_URL: str = "redis://localhost:6379/1"

    # Celery
    CELERY_BROKER_URL: str = "redis://localhost:6379/2"
    CELERY_RESULT_BACKEND: str = "redis://localhost:6379/3"

    # AI Provider
    AI_PROVIDER: str = "tongyi"  # tongyi, qwen, openai
    TONGYI_API_KEY: str = ""
    TONGYI_API_BASE: str = "https://dashscope.aliyuncs.com/compatible-mode/v1"
    QWEN_API_KEY: str = ""
    OPENAI_API_KEY: str = ""
    OPENAI_API_BASE: str = ""
    AI_MODEL: str = ""

    # Email Service
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_USE_TLS: bool = True

    # Gmail API
    GMAIL_CLIENT_ID: str = ""
    GMAIL_CLIENT_SECRET: str = ""
    GMAIL_REDIRECT_URI: str = "http://localhost:3000/callback/gmail"

    # Outlook API
    OUTLOOK_CLIENT_ID: str = ""
    OUTLOOK_CLIENT_SECRET: str = ""
    OUTLOOK_REDIRECT_URI: str = "http://localhost:3000/callback/outlook"
    OUTLOOK_TENANT_ID: str = "common"

    # WhatsApp
    WHATSAPP_PHONE_NUMBER_ID: str = ""
    WHATSAPP_ACCESS_TOKEN: str = ""
    WHATSAPP_WEBHOOK_VERIFY_TOKEN: str = ""
    WHATSAPP_APP_SECRET: str = ""

    # Data Service APIs
    APIFY_API_KEY: str = ""
    BRIGHT_DATA_API_KEY: str = ""
    ZYTE_API_KEY: str = ""

    # Google Sheets
    GOOGLE_SHEETS_CREDENTIALS: str = ""

    # Feishu (飞书)
    FEISHU_APP_ID: str = ""
    FEISHU_APP_SECRET: str = ""

    # DingTalk (钉钉)
    DINGTALK_APP_KEY: str = ""
    DINGTALK_APP_SECRET: str = ""

    # Credential Encryption
    CREDENTIAL_ENCRYPTION_KEY: str = ""

    # Security
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    REFRESH_TOKEN_EXPIRE_DAYS: int = 30

    # Rate Limiting
    EMAIL_RATE_LIMIT: int = 100  # emails per hour per account
    WHATSAPP_RATE_LIMIT: int = 60  # messages per hour

    # CORS
    CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:8080"]

    # File Storage
    UPLOAD_DIR: str = "./uploads"
    EXPORT_DIR: str = "./exports"
    TEMPLATE_DIR: str = "./app/templates"
    CHROMA_DB_DIR: str = "./chroma_db"

    # Monitoring
    ENABLE_METRICS: bool = True
    PROMETHEUS_PORT: int = 9090

    # Logging
    LOG_LEVEL: str = "INFO"
    LOG_FILE: str = "./logs/app.log"

    model_config = SettingsConfigDict(
        env_file=str(_ENV_FILE),
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )


settings = Settings()

# Validate SECRET_KEY at startup
if not settings.SECRET_KEY or settings.SECRET_KEY == "":
    raise RuntimeError(
        "SECRET_KEY must be set via environment variable or .env file. "
        "Generate one with: python -c \"import secrets; print(secrets.token_urlsafe(64))\""
    )

# Warn about missing encryption key
if not settings.CREDENTIAL_ENCRYPTION_KEY:
    import warnings
    warnings.warn(
        "CREDENTIAL_ENCRYPTION_KEY not set. Account credentials will be stored in PLAINTEXT. "
        "Generate a key with: python -c \"from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())\"",
        stacklevel=2
    )
