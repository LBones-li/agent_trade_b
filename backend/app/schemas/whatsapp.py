"""
WhatsApp 相关 Schema
"""
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


class WhatsAppTextRequest(BaseModel):
    to: str = Field(..., description="接收者电话号码（带国家代码，如 +1234567890）")
    text: str = Field(..., min_length=1, description="消息文本")
    preview_url: bool = Field(default=False, description="是否预览URL")


class WhatsAppTemplateRequest(BaseModel):
    to: str = Field(..., description="接收者电话号码")
    template_name: str = Field(..., min_length=1, description="模板名称")
    language_code: str = Field(default="en", description="语言代码")
    components: Optional[List[Dict[str, Any]]] = Field(default=None, description="模板组件")


class WhatsAppMediaRequest(BaseModel):
    to: str = Field(..., description="接收者电话号码")
    media_url: str = Field(..., description="媒体URL")
    media_type: str = Field(default="image", pattern="^(image|video|audio|document)$")
    caption: Optional[str] = Field(default=None, description="媒体说明")


class WhatsAppLocationRequest(BaseModel):
    to: str = Field(..., description="接收者电话号码")
    latitude: float = Field(..., description="纬度")
    longitude: float = Field(..., description="经度")
    name: Optional[str] = Field(default=None, description="位置名称")
    address: Optional[str] = Field(default=None, description="地址")


class WhatsAppContactRequest(BaseModel):
    to: str = Field(..., description="接收者电话号码")
    contacts: List[Dict[str, Any]] = Field(..., min_length=1, description="联系人列表")


class WhatsAppResponse(BaseModel):
    success: bool
    to: Optional[str] = None
    sent_at: Optional[str] = None
    message_id: Optional[str] = None
    error: Optional[str] = None


class WhatsAppWebhookVerifyRequest(BaseModel):
    mode: str = Field(..., alias="hub.mode")
    token: str = Field(..., alias="hub.verify_token")
    challenge: str = Field(..., alias="hub.challenge")


class WhatsAppBulkSendRequest(BaseModel):
    recipients: List[str] = Field(..., min_length=1, max_length=100, description="电话号码列表")
    text: str = Field(..., min_length=1, description="消息文本")
    preview_url: bool = Field(default=False)


class WhatsAppBulkResponse(BaseModel):
    total: int
    success_count: int
    failed_count: int
    results: List[WhatsAppResponse]
