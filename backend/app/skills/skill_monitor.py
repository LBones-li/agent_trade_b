"""
Skill 7: 老板监控与接管

功能：
- 实时任务状态监控
- 对话查看
- 一键接管
- 权限控制
"""
from typing import Dict, Any, List, Optional
from datetime import datetime, timedelta

from app.core.skill_base import BaseSkill, register_skill
from app.core.context import ExecutionContext
from app.config import settings


def _get_db_session():
    """Create a new DB session for skill use"""
    from app.db import SessionLocal
    return SessionLocal()


@register_skill
class MonitorSkill(BaseSkill):
    """
    监控Skill

    实时监控工作流执行状态和对话
    """
    name = "monitor"
    display_name = "Monitor"
    description = "实时监控工作流执行状态和对话"
    category = "monitoring"
    version = "1.0.0"

    config_schema = {
        "type": "object",
        "properties": {
            "refresh_interval": {
                "type": "integer",
                "default": 30,
                "description": "刷新间隔（秒）"
            },
            "alert_thresholds": {
                "type": "object",
                "properties": {
                    "error_rate": {"type": "number", "default": 0.1},
                    "failure_time": {"type": "integer", "default": 300}
                }
            }
        }
    }

    default_config = {
        "refresh_interval": 30,
        "alert_thresholds": {
            "error_rate": 0.1,
            "failure_time": 300
        }
    }

    input_schema = {
        "type": "object",
        "properties": {
            "type": {
                "type": "string",
                "enum": ["workflow_status", "conversation_list", "customer_list", "dashboard"],
                "default": "dashboard"
            },
            "filters": {
                "type": "object",
                "description": "筛选条件"
            },
            "limit": {
                "type": "integer",
                "default": 50
            },
            "time_range": {
                "type": "string",
                "enum": ["today", "week", "month", "all"],
                "default": "today"
            }
        }
    }

    output_schema = {
        "type": "object",
        "properties": {
            "data": {
                "type": "object"
            },
            "alerts": {
                "type": "array"
            }
        }
    }

    def __init__(self, config: Optional[Dict[str, Any]] = None):
        super().__init__(config)

    async def execute(self, context: ExecutionContext) -> Dict[str, Any]:
        """
        Execute monitoring

        Args:
            context: Execution context

        Returns:
            Dict containing monitoring data and alerts
        """
        input_data = context.input_data
        monitor_type = input_data.get("type", "dashboard")
        filters = input_data.get("filters", {})
        limit = input_data.get("limit", 50)
        time_range = input_data.get("time_range", "today")

        alerts = []

        # Get data based on type
        if monitor_type == "workflow_status":
            data = await self._get_workflow_status(context, filters, limit, time_range)
            alerts = self._check_workflow_alerts(data)

        elif monitor_type == "conversation_list":
            data = await self._get_conversation_list(context, filters, limit, time_range)
            alerts = self._check_conversation_alerts(data)

        elif monitor_type == "customer_list":
            data = await self._get_customer_list(context, filters, limit, time_range)

        else:  # dashboard
            data = await self._get_dashboard(context, time_range)
            alerts = self._check_dashboard_alerts(data)

        return {
            "data": data,
            "alerts": alerts,
            "refresh_interval": self.config.get("refresh_interval", 30)
        }

    async def _get_workflow_status(
        self,
        context: ExecutionContext,
        filters: Dict[str, Any],
        limit: int,
        time_range: str,
    ) -> Dict[str, Any]:
        """Get workflow execution status from database"""
        from app.models.workflow import WorkflowExecution, Workflow
        from app.models.base import ExecutionStatus

        db = _get_db_session()
        try:
            query = db.query(WorkflowExecution)

            # Apply time range filter
            if time_range == "today":
                query = query.filter(WorkflowExecution.started_at >= datetime.utcnow().date())
            elif time_range == "week":
                query = query.filter(WorkflowExecution.started_at >= datetime.utcnow() - timedelta(days=7))
            elif time_range == "month":
                query = query.filter(WorkflowExecution.started_at >= datetime.utcnow() - timedelta(days=30))

            # Apply status filter
            if filters.get("status"):
                query = query.filter(WorkflowExecution.status == filters["status"])

            executions = query.order_by(WorkflowExecution.started_at.desc()).limit(limit).all()

            # Count by status
            all_execs = db.query(WorkflowExecution).all()
            running = sum(1 for e in all_execs if e.status == ExecutionStatus.RUNNING)
            completed = sum(1 for e in all_execs if e.status == ExecutionStatus.COMPLETED)
            failed = sum(1 for e in all_execs if e.status == ExecutionStatus.FAILED)
            paused = sum(1 for e in all_execs if e.status == ExecutionStatus.PAUSED)

            return {
                "total": len(all_execs),
                "running": running,
                "completed": completed,
                "failed": failed,
                "paused": paused,
                "executions": [
                    {
                        "id": str(e.id),
                        "workflow_name": e.workflow.name if e.workflow else "unknown",
                        "status": e.status.value if e.status else "unknown",
                        "current_step": e.current_step,
                        "started_at": e.started_at.isoformat() if e.started_at else None,
                        "finished_at": e.finished_at.isoformat() if e.finished_at else None,
                        "error": e.error_msg,
                    }
                    for e in executions
                ]
            }
        finally:
            db.close()

    async def _get_conversation_list(
        self,
        context: ExecutionContext,
        filters: Dict[str, Any],
        limit: int,
        time_range: str,
    ) -> Dict[str, Any]:
        """Get conversation list from database"""
        from app.models.conversation import Conversation
        from app.models.customer import Customer
        from app.models.base import ConversationStatus

        db = _get_db_session()
        try:
            query = db.query(Conversation)

            # Apply time range filter
            if time_range == "today":
                query = query.filter(Conversation.created_at >= datetime.utcnow().date())
            elif time_range == "week":
                query = query.filter(Conversation.created_at >= datetime.utcnow() - timedelta(days=7))
            elif time_range == "month":
                query = query.filter(Conversation.created_at >= datetime.utcnow() - timedelta(days=30))

            # Apply platform filter
            if filters.get("platform"):
                query = query.filter(Conversation.platform == filters["platform"])

            conversations = query.order_by(Conversation.updated_at.desc()).limit(limit).all()

            # Count by status
            all_convs = db.query(Conversation).all()
            active = sum(1 for c in all_convs if c.status == ConversationStatus.ACTIVE)
            high_intent = sum(1 for c in all_convs if c.current_intent in ("high", "very_high"))

            return {
                "total": len(all_convs),
                "active": active,
                "high_intent": high_intent,
                "conversations": [
                    {
                        "id": str(c.id),
                        "customer_id": c.customer_id,
                        "customer_name": c.customer.username if c.customer else "unknown",
                        "platform": c.platform,
                        "status": c.status.value if c.status else "unknown",
                        "last_message": c.last_message[:100] if c.last_message else None,
                        "last_message_at": c.last_message_at.isoformat() if c.last_message_at else None,
                        "intent_level": c.current_intent,
                        "ai_handled": c.ai_handled,
                        "manual_takeover": c.manual_takeover,
                    }
                    for c in conversations
                ]
            }
        finally:
            db.close()

    async def _get_customer_list(
        self,
        context: ExecutionContext,
        filters: Dict[str, Any],
        limit: int,
        time_range: str,
    ) -> Dict[str, Any]:
        """Get customer list from database"""
        from app.models.customer import Customer

        db = _get_db_session()
        try:
            query = db.query(Customer)

            # Apply time range filter
            if time_range == "today":
                query = query.filter(Customer.created_at >= datetime.utcnow().date())
            elif time_range == "week":
                query = query.filter(Customer.created_at >= datetime.utcnow() - timedelta(days=7))
            elif time_range == "month":
                query = query.filter(Customer.created_at >= datetime.utcnow() - timedelta(days=30))

            # Apply filters
            if filters.get("platform"):
                query = query.filter(Customer.platform == filters["platform"])
            if filters.get("status"):
                query = query.filter(Customer.status == filters["status"])

            customers = query.order_by(Customer.updated_at.desc()).limit(limit).all()

            # Count by status
            all_customers = db.query(Customer).all()
            status_counts = {}
            for c in all_customers:
                s = c.status.value if c.status else "unknown"
                status_counts[s] = status_counts.get(s, 0) + 1

            return {
                "total": len(all_customers),
                "new": status_counts.get("new", 0),
                "contacted": status_counts.get("contacted", 0),
                "engaged": status_counts.get("engaged", 0),
                "converted": status_counts.get("converted", 0),
                "lost": status_counts.get("lost", 0),
                "customers": [
                    {
                        "id": c.id,
                        "username": c.username,
                        "platform": c.platform,
                        "email": c.email,
                        "country": c.country,
                        "follower_count": c.follower_count,
                        "status": c.status.value if c.status else "unknown",
                        "intent_level": c.intent_level.value if c.intent_level else None,
                        "last_contacted": c.last_contacted_at.isoformat() if c.last_contacted_at else None,
                    }
                    for c in customers
                ]
            }
        finally:
            db.close()

    async def _get_dashboard(
        self,
        context: ExecutionContext,
        time_range: str,
    ) -> Dict[str, Any]:
        """Get dashboard summary from database"""
        from app.models.customer import Customer
        from app.models.conversation import Conversation
        from app.models.outreach import OutreachLog
        from app.models.stats import StatsDaily
        from sqlalchemy import func

        db = _get_db_session()
        try:
            # Time range filter
            if time_range == "today":
                since = datetime.utcnow().date()
            elif time_range == "week":
                since = datetime.utcnow() - timedelta(days=7)
            elif time_range == "month":
                since = datetime.utcnow() - timedelta(days=30)
            else:
                since = None

            # Customer stats
            customer_query = db.query(Customer)
            if since:
                customer_query = customer_query.filter(Customer.created_at >= since)
            customers_found = customer_query.count()

            # Conversation stats
            conv_query = db.query(Conversation)
            if since:
                conv_query = conv_query.filter(Conversation.created_at >= since)
            active_conversations = db.query(Conversation).filter(Conversation.status == "active").count()
            high_intent_leads = db.query(Conversation).filter(
                Conversation.current_intent.in_(["high", "very_high"])
            ).count()

            # Outreach stats
            outreach_query = db.query(OutreachLog)
            if since:
                outreach_query = outreach_query.filter(OutreachLog.created_at >= since)
            messages_sent = outreach_query.count()
            replies_received = outreach_query.filter(OutreachLog.status == "replied").count()

            # Conversion rate
            total_customers = db.query(Customer).count()
            converted = db.query(Customer).filter(Customer.status == "converted").count()
            conversion_rate = converted / total_customers if total_customers > 0 else 0

            return {
                "summary": {
                    "customers_found": customers_found,
                    "messages_sent": messages_sent,
                    "replies_received": replies_received,
                    "conversions": converted,
                },
                "conversion_rate": round(conversion_rate, 4),
                "active_conversations": active_conversations,
                "high_intent_leads": high_intent_leads,
            }
        finally:
            db.close()

    def _check_workflow_alerts(self, data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Check for workflow-related alerts"""
        alerts = []

        if data.get("failed", 0) > 0:
            alerts.append({
                "type": "workflow_failed",
                "severity": "high",
                "message": f"{data['failed']} workflow(s) failed",
                "count": data["failed"]
            })

        return alerts

    def _check_conversation_alerts(self, data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Check for conversation-related alerts"""
        alerts = []

        conversations = data.get("conversations", [])
        for conv in conversations:
            if conv.get("should_takeover"):
                alerts.append({
                    "type": "takeover_needed",
                    "severity": "high",
                    "message": f"High intent conversation requires attention: {conv.get('customer_name')}",
                    "conversation_id": conv["id"]
                })

        return alerts

    def _check_dashboard_alerts(self, data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Check for dashboard alerts"""
        alerts = []
        thresholds = self.config.get("alert_thresholds", {})

        summary = data.get("summary", {})
        sent = summary.get("messages_sent", 0)
        opened = summary.get("emails_opened", 0)

        if sent > 0:
            open_rate = opened / sent
            if open_rate < (1 - thresholds.get("error_rate", 0.1)):
                alerts.append({
                    "type": "low_open_rate",
                    "severity": "medium",
                    "message": f"Email open rate is low: {open_rate:.1%}"
                })

        high_intent = data.get("high_intent_leads", 0)
        if high_intent > 0:
            alerts.append({
                "type": "high_intent_leads",
                "severity": "medium",
                "message": f"{high_intent} high intent leads need attention",
                "count": high_intent
            })

        return alerts


@register_skill
class TakeoverSkill(BaseSkill):
    """
    接管Skill

    支持人工接管对话或工作流
    """
    name = "takeover"
    display_name = "Takeover"
    description = "人工接管对话或工作流"
    category = "monitoring"
    version = "1.0.0"

    input_schema = {
        "type": "object",
        "required": ["target_type", "target_id"],
        "properties": {
            "target_type": {
                "type": "string",
                "enum": ["conversation", "execution", "workflow"]
            },
            "target_id": {
                "type": "string",
                "description": "对话ID或执行ID"
            },
            "action": {
                "type": "string",
                "enum": ["pause", "resume", "cancel", "takeover", "update_state"],
                "default": "takeover"
            },
            "reason": {
                "type": "string",
                "description": "接管原因"
            },
            "data": {
                "type": "object",
                "description": "附加数据（用于update_state）"
            }
        }
    }

    output_schema = {
        "type": "object",
        "required": ["success", "status"],
        "properties": {
            "success": {"type": "boolean"},
            "status": {"type": "string"},
            "message": {"type": "string"},
            "context": {"type": "object"}
        }
    }

    def __init__(self, config: Optional[Dict[str, Any]] = None):
        super().__init__(config)

    async def execute(self, context: ExecutionContext) -> Dict[str, Any]:
        """
        Execute takeover action

        Args:
            context: Execution context

        Returns:
            Dict containing action result
        """
        input_data = context.input_data
        target_type = input_data.get("target_type")
        target_id = input_data.get("target_id")
        action = input_data.get("action", "takeover")
        reason = input_data.get("reason", "manual_takeover")
        data = input_data.get("data", {})

        # Get agent orchestrator
        from app.core.agent import get_agent
        agent = get_agent()

        # Perform action based on target type
        if target_type == "execution" or target_type == "workflow":
            result = await self._handle_execution_takeover(
                agent, target_id, action, reason, data
            )
        elif target_type == "conversation":
            result = await self._handle_conversation_takeover(
                target_id, action, reason, data
            )
        else:
            result = {
                "success": False,
                "status": "error",
                "message": f"Unknown target type: {target_type}"
            }

        return result

    async def _handle_execution_takeover(
        self,
        agent,
        execution_id: str,
        action: str,
        reason: str,
        data: Dict[str, Any],
    ) -> Dict[str, Any]:
        """Handle workflow execution takeover"""
        try:
            if action == "pause":
                agent.pause_execution(execution_id)
                status = "paused"
                message = f"Execution {execution_id} paused"
            elif action == "resume":
                agent.resume_execution(execution_id)
                status = "resumed"
                message = f"Execution {execution_id} resumed"
            elif action == "cancel":
                agent.cancel_execution(execution_id)
                status = "cancelled"
                message = f"Execution {execution_id} cancelled"
            elif action == "takeover":
                await agent.handle_interrupt(execution_id, "takeover", {"reason": reason})
                status = "paused_for_takeover"
                message = f"Execution {execution_id} paused for manual takeover"
            elif action == "update_state":
                await agent.handle_interrupt(execution_id, "update_state", data)
                status = "state_updated"
                message = f"Execution {execution_id} state updated"
            else:
                return {
                    "success": False,
                    "status": "error",
                    "message": f"Unknown action: {action}"
                }

            # Get execution status
            execution = agent.get_execution_status(execution_id)

            return {
                "success": True,
                "status": status,
                "message": message,
                "context": execution
            }

        except Exception as e:
            return {
                "success": False,
                "status": "error",
                "message": str(e)
            }

    async def _handle_conversation_takeover(
        self,
        conversation_id: str,
        action: str,
        reason: str,
        data: Dict[str, Any],
    ) -> Dict[str, Any]:
        """Handle conversation takeover with database persistence"""
        from app.models.conversation import Conversation

        db = _get_db_session()
        try:
            conversation = db.query(Conversation).filter(Conversation.id == conversation_id).first()
            if not conversation:
                return {
                    "success": False,
                    "status": "error",
                    "message": f"Conversation {conversation_id} not found"
                }

            if action == "takeover":
                conversation.manual_takeover = True
                conversation.ai_handled = False
                db.commit()
                return {
                    "success": True,
                    "status": "taken_over",
                    "message": f"Conversation {conversation_id} taken over manually",
                    "context": {
                        "conversation_id": conversation_id,
                        "manual_takeover": True,
                        "takeover_reason": reason,
                        "taken_over_at": datetime.utcnow().isoformat()
                    }
                }
            elif action == "release":
                conversation.manual_takeover = False
                conversation.ai_handled = True
                db.commit()
                return {
                    "success": True,
                    "status": "released",
                    "message": f"Conversation {conversation_id} released to AI",
                }

            return {
                "success": False,
                "status": "error",
                "message": f"Unknown action: {action}"
            }
        finally:
            db.close()


@register_skill
class AlertSkill(BaseSkill):
    """
    告警Skill

    管理告警通知
    """
    name = "alert"
    display_name = "Alert Manager"
    description = "管理告警通知和提醒"
    category = "monitoring"
    version = "1.0.0"

    config_schema = {
        "type": "object",
        "properties": {
            "channels": {
                "type": "array",
                "items": {"type": "string"},
                "enum": ["email", "webhook", "in_app"],
                "default": ["in_app"]
            },
            "webhook_url": {
                "type": "string"
            }
        }
    }

    default_config = {
        "channels": ["in_app"]
    }

    input_schema = {
        "type": "object",
        "required": ["alert"],
        "properties": {
            "alert": {
                "type": "object",
                "properties": {
                    "type": {"type": "string"},
                    "severity": {"type": "string"},
                    "message": {"type": "string"}
                }
            },
            "recipients": {
                "type": "array",
                "items": {"type": "integer"},
                "description": "用户ID列表"
            }
        }
    }

    output_schema = {
        "type": "object",
        "properties": {
            "success": {"type": "boolean"},
            "channels_used": {"type": "array"}
        }
    }

    def __init__(self, config: Optional[Dict[str, Any]] = None):
        super().__init__(config)

    async def execute(self, context: ExecutionContext) -> Dict[str, Any]:
        """Execute alert sending"""
        input_data = context.input_data
        alert = input_data.get("alert", {})
        recipients = input_data.get("recipients", [])

        channels = self.config.get("channels", ["in_app"])
        channels_used = []

        # Send through each configured channel
        if "in_app" in channels:
            await self._send_in_app_alert(alert, recipients)
            channels_used.append("in_app")

        if "webhook" in channels:
            await self._send_webhook_alert(alert)
            channels_used.append("webhook")

        if "email" in channels and recipients:
            await self._send_email_alert(alert, recipients)
            channels_used.append("email")

        return {
            "success": True,
            "channels_used": channels_used
        }

    async def _send_in_app_alert(self, alert: Dict[str, Any], recipients: List[int]):
        """Send in-app alert"""
        # Store alert in memory for API retrieval
        if not hasattr(self, '_in_app_alerts'):
            self._in_app_alerts = []
        self._in_app_alerts.append({
            "alert": alert,
            "recipients": recipients,
            "timestamp": datetime.utcnow().isoformat()
        })

    async def _send_webhook_alert(self, alert: Dict[str, Any]):
        """Send webhook alert"""
        webhook_url = self.config.get("webhook_url")
        if not webhook_url:
            return

        import httpx
        async with httpx.AsyncClient() as client:
            await client.post(webhook_url, json=alert)

    async def _send_email_alert(self, alert: Dict[str, Any], recipients: List[int]):
        """Send email alert"""
        # In production, this would send emails to recipients
        pass
