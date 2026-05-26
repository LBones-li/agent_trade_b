"""
邮件服务单元测试
"""
import pytest
from unittest.mock import MagicMock, patch, AsyncMock
from datetime import datetime


# ============ EmailService Tests ============

class TestSMTPEmailService:
    """SMTP邮件服务测试"""

    def test_init_default_config(self):
        """初始化使用默认配置"""
        from app.integrations.email_service import SMTPEmailService

        with patch("app.integrations.email_service.settings") as mock_settings:
            mock_settings.SMTP_HOST = "smtp.test.com"
            mock_settings.SMTP_PORT = 587
            mock_settings.SMTP_USER = "test@test.com"
            mock_settings.SMTP_PASSWORD = "password"

            service = SMTPEmailService()

            assert service.host == "smtp.test.com"
            assert service.port == 587
            assert service.username == "test@test.com"
            assert service.password == "password"
            assert service.use_tls is True

    def test_init_custom_config(self):
        """初始化使用自定义配置"""
        from app.integrations.email_service import SMTPEmailService

        service = SMTPEmailService(
            host="custom.smtp.com",
            port=465,
            username="custom@test.com",
            password="custom_pass",
            use_tls=False,
        )

        assert service.host == "custom.smtp.com"
        assert service.port == 465
        assert service.username == "custom@test.com"
        assert service.use_tls is False

    @pytest.mark.asyncio
    async def test_send_email_success(self):
        """发送邮件成功"""
        from app.integrations.email_service import SMTPEmailService

        service = SMTPEmailService(
            host="smtp.test.com",
            port=587,
            username="sender@test.com",
            password="password",
        )

        mock_server = AsyncMock()
        mock_smtp_instance = AsyncMock()
        mock_smtp_instance.__aenter__ = AsyncMock(return_value=mock_server)
        mock_smtp_instance.__aexit__ = AsyncMock(return_value=False)

        with patch("aiosmtplib.SMTP", return_value=mock_smtp_instance):
            result = await service.send_email(
                to="receiver@test.com",
                subject="Test Subject",
                body="Test Body",
            )

            assert result["success"] is True
            assert result["to"] == "receiver@test.com"
            assert "sent_at" in result
            mock_server.starttls.assert_called_once()
            mock_server.login.assert_called_once_with("sender@test.com", "password")
            mock_server.send_message.assert_called_once()

    @pytest.mark.asyncio
    async def test_send_email_failure(self):
        """发送邮件失败"""
        from app.integrations.email_service import SMTPEmailService

        service = SMTPEmailService(
            host="smtp.test.com",
            port=587,
            username="sender@test.com",
            password="password",
        )

        mock_smtp_instance = AsyncMock()
        mock_smtp_instance.__aenter__ = AsyncMock(side_effect=Exception("Connection refused"))

        with patch("aiosmtplib.SMTP", return_value=mock_smtp_instance):
            result = await service.send_email(
                to="receiver@test.com",
                subject="Test Subject",
                body="Test Body",
            )

            assert result["success"] is False
            assert "Failed to send email" in result["error"]

    @pytest.mark.asyncio
    async def test_send_bulk_emails(self):
        """批量发送邮件"""
        from app.integrations.email_service import SMTPEmailService

        service = SMTPEmailService(
            host="smtp.test.com",
            port=587,
            username="sender@test.com",
            password="password",
        )

        mock_server = AsyncMock()
        mock_smtp_instance = AsyncMock()
        mock_smtp_instance.__aenter__ = AsyncMock(return_value=mock_server)
        mock_smtp_instance.__aexit__ = AsyncMock(return_value=False)

        with patch("aiosmtplib.SMTP", return_value=mock_smtp_instance):
            recipients = [
                {"email": "user1@test.com", "variables": {"name": "User1"}},
                {"email": "user2@test.com", "variables": {"name": "User2"}},
            ]

            results = await service.send_bulk_emails(
                recipients=recipients,
                subject="Hello {name}",
                body="Hi {name}, welcome!",
            )

            assert len(results) == 2
            assert all(r["success"] for r in results)
            assert mock_server.send_message.call_count == 2

    def test_replace_variables(self):
        """变量替换"""
        from app.integrations.email_service import SMTPEmailService

        service = SMTPEmailService.__new__(SMTPEmailService)
        result = service._replace_variables(
            "Hello {name}, your order {order_id} is ready",
            {"name": "John", "order_id": "12345"},
        )
        assert result == "Hello John, your order 12345 is ready"


class TestEmailServiceFactory:
    """邮件服务工厂测试"""

    def test_get_smtp_service(self):
        """获取SMTP服务"""
        from app.integrations.email_service import get_email_service, SMTPEmailService

        with patch("app.integrations.email_service.settings"):
            service = get_email_service("smtp")
            assert isinstance(service, SMTPEmailService)

    def test_get_gmail_service(self):
        """获取Gmail服务"""
        from app.integrations.email_service import get_email_service, GmailEmailService

        with patch("app.integrations.email_service.settings"):
            service = get_email_service("gmail")
            assert isinstance(service, GmailEmailService)

    def test_get_outlook_service(self):
        """获取Outlook服务"""
        from app.integrations.email_service import get_email_service, OutlookEmailService

        with patch("app.integrations.email_service.settings"):
            service = get_email_service("outlook")
            assert isinstance(service, OutlookEmailService)

    def test_get_unknown_service(self):
        """未知服务类型抛异常"""
        from app.integrations.email_service import get_email_service

        with pytest.raises(ValueError, match="Unknown email service type"):
            get_email_service("unknown")


# ============ AutoSenderSkill Tests ============

class TestAutoSenderSkillEmailIntegration:
    """AutoSenderSkill邮件集成测试"""

    @pytest.mark.asyncio
    async def test_send_email_uses_email_service(self):
        """AutoSenderSkill应使用EmailService发送邮件"""
        from app.skills.skill_auto_sender import AutoSenderSkill

        skill = AutoSenderSkill()

        mock_service = AsyncMock()
        mock_service.send_email = AsyncMock(return_value={
            "success": True,
            "to": "test@test.com",
            "sent_at": datetime.utcnow().isoformat(),
        })

        with patch("app.skills.skill_auto_sender.get_email_service", return_value=mock_service):
            customer = {"id": "1", "email": "test@test.com"}
            message = {"subject": "Test", "body": "Hello"}
            await skill._send_email(customer, message, None, dry_run=False)

            mock_service.send_email.assert_called_once_with(
                to="test@test.com",
                subject="Test",
                body="Hello",
                html=None,
            )

    @pytest.mark.asyncio
    async def test_send_email_dry_run(self):
        """dry_run模式不应调用邮件服务"""
        from app.skills.skill_auto_sender import AutoSenderSkill

        skill = AutoSenderSkill()

        with patch("app.skills.skill_auto_sender.get_email_service") as mock_factory:
            customer = {"id": "1", "email": "test@test.com"}
            message = {"subject": "Test", "body": "Hello"}
            await skill._send_email(customer, message, None, dry_run=True)

            mock_factory.assert_not_called()

    @pytest.mark.asyncio
    async def test_send_email_no_email_raises(self):
        """客户无邮箱应抛异常"""
        from app.skills.skill_auto_sender import AutoSenderSkill

        skill = AutoSenderSkill()

        customer = {"id": "1"}
        message = {"subject": "Test", "body": "Hello"}

        with pytest.raises(ValueError, match="Customer has no email"):
            await skill._send_email(customer, message, None, dry_run=False)

    @pytest.mark.asyncio
    async def test_send_email_service_failure(self):
        """邮件服务返回失败应抛异常"""
        from app.skills.skill_auto_sender import AutoSenderSkill

        skill = AutoSenderSkill()

        mock_service = AsyncMock()
        mock_service.send_email = AsyncMock(return_value={
            "success": False,
            "error": "SMTP connection failed",
        })

        with patch("app.skills.skill_auto_sender.get_email_service", return_value=mock_service):
            customer = {"id": "1", "email": "test@test.com"}
            message = {"subject": "Test", "body": "Hello"}

            with pytest.raises(RuntimeError, match="SMTP connection failed"):
                await skill._send_email(customer, message, None, dry_run=False)
