"""
Service 层单元测试
"""
import pytest
from unittest.mock import MagicMock, patch
from datetime import datetime


# ============ AuthService Tests ============

class TestAuthService:
    """认证服务测试"""

    def test_register_success(self):
        from app.services.auth_service import AuthService

        db = MagicMock()
        db.query.return_value.filter.return_value.first.return_value = None

        result = AuthService.register(db, username="newuser", email="new@test.com", password="pass123", full_name="New User")
        db.add.assert_called_once()
        db.commit.assert_called_once()
        db.refresh.assert_called_once()

    def test_register_duplicate_username(self):
        from app.services.auth_service import AuthService
        from app.core.exceptions import ConflictException

        db = MagicMock()
        db.query.return_value.filter.return_value.first.return_value = MagicMock()

        with pytest.raises(ConflictException, match="already registered"):
            AuthService.register(db, username="existing", email="new@test.com", password="pass123")

    def test_login_success(self):
        from app.services.auth_service import AuthService

        mock_user = MagicMock()
        mock_user.id = 1
        mock_user.hashed_password = "$2b$12$hashed"

        db = MagicMock()
        db.query.return_value.filter.return_value.first.return_value = mock_user

        with patch("app.services.auth_service.verify_password", return_value=True), \
             patch("app.services.auth_service.create_access_token", return_value="access"), \
             patch("app.services.auth_service.create_refresh_token", return_value="refresh"):
            result = AuthService.login(db, username="testuser", password="pass123")

        assert result["access_token"] == "access"
        assert result["refresh_token"] == "refresh"
        assert result["token_type"] == "bearer"
        assert mock_user.last_login is not None

    def test_login_wrong_password(self):
        from app.services.auth_service import AuthService
        from app.core.exceptions import AuthenticationException

        mock_user = MagicMock()
        mock_user.hashed_password = "$2b$12$hashed"

        db = MagicMock()
        db.query.return_value.filter.return_value.first.return_value = mock_user

        with patch("app.services.auth_service.verify_password", return_value=False):
            with pytest.raises(AuthenticationException, match="Incorrect username"):
                AuthService.login(db, username="testuser", password="wrongpass")

    def test_login_user_not_found(self):
        from app.services.auth_service import AuthService
        from app.core.exceptions import AuthenticationException

        db = MagicMock()
        db.query.return_value.filter.return_value.first.return_value = None

        with pytest.raises(AuthenticationException, match="Incorrect username"):
            AuthService.login(db, username="nonexistent", password="pass123")

    def test_update_user(self):
        from app.services.auth_service import AuthService

        mock_user = MagicMock()
        db = MagicMock()

        result = AuthService.update_user(db, mock_user, full_name="Updated Name")
        assert mock_user.full_name == "Updated Name"
        db.commit.assert_called_once()
        db.refresh.assert_called_once()


# ============ ConversationService Tests ============

class TestConversationService:
    """对话服务测试"""

    def test_list_conversations(self):
        from app.services.conversation_service import ConversationService

        db = MagicMock()
        mock_query = MagicMock()
        mock_query.order_by.return_value.limit.return_value.all.return_value = []
        db.query.return_value = mock_query

        result = ConversationService.list_conversations(db)
        assert result == []

    def test_create_conversation_success(self):
        from app.services.conversation_service import ConversationService

        db = MagicMock()
        db.query.return_value.filter.return_value.first.return_value = None

        result = ConversationService.create_conversation(db, customer_id=1, platform="email")
        db.add.assert_called_once()
        db.commit.assert_called_once()

    def test_create_conversation_duplicate(self):
        from app.services.conversation_service import ConversationService

        db = MagicMock()
        db.query.return_value.filter.return_value.first.return_value = MagicMock()  # Existing

        with pytest.raises(ValueError, match="already exists"):
            ConversationService.create_conversation(db, customer_id=1, platform="email")

    def test_get_conversation_not_found(self):
        from app.services.conversation_service import ConversationService

        db = MagicMock()
        db.query.return_value.filter.return_value.first.return_value = None

        result = ConversationService.get_conversation(db, "nonexistent")
        assert result is None

    def test_takeover_conversation(self):
        from app.services.conversation_service import ConversationService

        mock_conv = MagicMock()
        db = MagicMock()
        db.query.return_value.filter.return_value.first.return_value = mock_conv

        ConversationService.takeover_conversation(db, "conv-123", "test reason")
        assert mock_conv.manual_takeover is True
        assert mock_conv.ai_handled is False

    def test_release_conversation(self):
        from app.services.conversation_service import ConversationService

        mock_conv = MagicMock()
        db = MagicMock()
        db.query.return_value.filter.return_value.first.return_value = mock_conv

        ConversationService.release_conversation(db, "conv-123")
        assert mock_conv.manual_takeover is False
        assert mock_conv.ai_handled is True


# ============ WorkflowService Tests ============

class TestWorkflowService:
    """工作流服务测试"""

    def test_list_workflows(self):
        from app.services.workflow_service import WorkflowService

        db = MagicMock()
        db.query.return_value.filter.return_value.order_by.return_value.all.return_value = []

        result = WorkflowService.list_workflows(db, user_id=1)
        assert result == []

    def test_get_workflow_not_found(self):
        from app.services.workflow_service import WorkflowService

        db = MagicMock()
        db.query.return_value.filter.return_value.first.return_value = None

        result = WorkflowService.get_workflow(db, "wf-123", user_id=1)
        assert result is None

    def test_create_workflow(self):
        from app.services.workflow_service import WorkflowService

        db = MagicMock()

        result = WorkflowService.create_workflow(db, user_id=1, name="Test Workflow")
        db.add.assert_called_once()
        db.commit.assert_called_once()

    def test_delete_workflow_not_found(self):
        from app.services.workflow_service import WorkflowService

        db = MagicMock()
        db.query.return_value.filter.return_value.first.return_value = None

        result = WorkflowService.delete_workflow(db, "wf-123", user_id=1)
        assert result is False

    def test_create_execution(self):
        from app.services.workflow_service import WorkflowService

        db = MagicMock()

        result = WorkflowService.create_execution(db, "wf-123", {"key": "value"})
        db.add.assert_called_once()
        db.commit.assert_called_once()


# ============ OutreachService Tests ============

class TestOutreachService:
    """外联服务测试"""

    def test_list_outreach_logs(self):
        from app.services.outreach_service import OutreachService

        db = MagicMock()
        mock_query = MagicMock()
        mock_query.order_by.return_value.limit.return_value.all.return_value = []
        db.query.return_value = mock_query

        result = OutreachService.list_outreach_logs(db)
        assert result == []

    def test_create_outreach_log(self):
        from app.services.outreach_service import OutreachService

        db = MagicMock()

        result = OutreachService.create_outreach_log(
            db, customer_id=1, channel="email", content="Test message"
        )
        db.add.assert_called_once()
        db.commit.assert_called_once()

    def test_update_outreach_status_not_found(self):
        from app.services.outreach_service import OutreachService

        db = MagicMock()
        db.query.return_value.filter.return_value.first.return_value = None

        with pytest.raises(ValueError, match="not found"):
            OutreachService.update_outreach_status(db, "log-123", "sent")


# ============ StatsService Tests ============

class TestStatsService:
    """统计服务测试"""

    def test_get_trends(self):
        from app.services.stats_service import StatsService

        db = MagicMock()
        db.query.return_value.filter.return_value.order_by.return_value.all.return_value = []

        result = StatsService.get_trends(db, user_id=1, days=30)
        assert result == []

    def test_get_stats_by_platform(self):
        from app.services.stats_service import StatsService

        db = MagicMock()
        db.query.return_value.filter.return_value.group_by.return_value.all.return_value = []

        result = StatsService.get_stats_by_platform(db, days=30)
        assert result == []

    def test_get_stats_by_country(self):
        from app.services.stats_service import StatsService

        db = MagicMock()
        db.query.return_value.filter.return_value.group_by.return_value.all.return_value = []

        result = StatsService.get_stats_by_country(db, days=30)
        assert result == []

    def test_get_conversion_funnel(self):
        from app.services.stats_service import StatsService

        db = MagicMock()
        db.query.return_value.filter.return_value.scalar.return_value = 0

        result = StatsService.get_conversion_funnel(db, days=30)
        assert "stages" in result
        assert "conversion_rates" in result


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
