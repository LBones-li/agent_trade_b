"""
通用 Schema 定义
"""
from datetime import datetime
from typing import Optional, List, Any, Dict, Generic, TypeVar
from pydantic import BaseModel, Field


class TimestampsMixin(BaseModel):
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class PaginationParams(BaseModel):
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=100)


class PaginatedResponse(BaseModel, Generic[TypeVar("T")]):
    items: List[Any]
    total: int
    page: int
    page_size: int
    total_pages: int


class ErrorResponse(BaseModel):
    error: str
    detail: Optional[str] = None
    code: Optional[str] = None


class SuccessResponse(BaseModel):
    success: bool = True
    message: Optional[str] = None
    data: Optional[Dict[str, Any]] = None


class SearchFilters(BaseModel):
    query: Optional[str] = None
    country: Optional[List[str]] = None
    category: Optional[List[str]] = None
    status: Optional[List[str]] = None
    intent_level: Optional[List[str]] = None
    tags: Optional[List[str]] = None
    date_from: Optional[datetime] = None
    date_to: Optional[datetime] = None
