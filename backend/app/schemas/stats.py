"""
统计相关 Schema
"""
from datetime import datetime
from pydantic import BaseModel


class StatsResponse(BaseModel):
    date: datetime

    new_customers: int
    active_customers: int
    converted_customers: int

    emails_sent: int
    whatsapp_sent: int
    emails_opened: int
    emails_replied: int

    new_conversations: int
    active_conversations: int
    ai_handled: int
    manual_takeovers: int

    workflows_executed: int
    workflows_completed: int
    workflows_failed: int


class DashboardStats(BaseModel):
    today: StatsResponse
    week: StatsResponse
    month: StatsResponse
    conversion_rate: float
    avg_response_time: float
