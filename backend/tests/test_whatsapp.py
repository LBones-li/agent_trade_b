"""
WhatsApp 服务单元测试
"""
import pytest
from unittest.mock import MagicMock, AsyncMock, patch
import httpx


# ============ WhatsAppService Tests ============

class TestWhatsAppService:
    """WhatsApp 服务测试"""

    def test_init_default_config(self):
        from app.integrations.whatsapp_service import WhatsAppService

        with patch("app.integrations.whatsapp_service.settings") as mock_settings:
            mock_settings.WHATSAPP_PHONE_NUMBER_ID = "test_phone_id"
            mock_settings.WHATSAPP_ACCESS_TOKEN = "test_token"
            service = WhatsAppService()

        assert service.phone_number_id == "test_phone_id"
        assert service.access_token == "test_token"

    def test_init_custom_config(self):
        from app.integrations.whatsapp_service import WhatsAppService

        service = WhatsAppService(phone_number_id="custom_id", access_token="custom_token")
        assert service.phone_number_id == "custom_id"
        assert service.access_token == "custom_token"

    @pytest.mark.asyncio
    async def test_send_message_success(self):
        from app.integrations.whatsapp_service import WhatsAppService

        service = WhatsAppService(phone_number_id="123", access_token="token")

        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "messages": [{"id": "msg_123"}]
        }
        mock_response.raise_for_status = MagicMock()

        with patch("app.integrations.whatsapp_service.httpx.AsyncClient") as mock_client:
            mock_client.return_value.__aenter__ = AsyncMock(return_value=MagicMock(
                post=AsyncMock(return_value=mock_response)
            ))
            mock_client.return_value.__aexit__ = AsyncMock(return_value=None)

            result = await service.send_message(to="+1234567890", text="Hello")

        assert result["success"] is True
        assert result["to"] == "+1234567890"
        assert result["message_id"] == "msg_123"

    @pytest.mark.asyncio
    async def test_send_message_no_phone_number_id(self):
        from app.integrations.whatsapp_service import WhatsAppService

        with patch("app.integrations.whatsapp_service.settings") as mock_settings:
            mock_settings.WHATSAPP_PHONE_NUMBER_ID = ""
            mock_settings.WHATSAPP_ACCESS_TOKEN = "token"
            service = WhatsAppService()

        with pytest.raises(ValueError, match="WHATSAPP_PHONE_NUMBER_ID"):
            await service.send_message(to="+1234567890", text="Hello")

    @pytest.mark.asyncio
    async def test_send_message_no_access_token(self):
        from app.integrations.whatsapp_service import WhatsAppService

        with patch("app.integrations.whatsapp_service.settings") as mock_settings:
            mock_settings.WHATSAPP_PHONE_NUMBER_ID = "123"
            mock_settings.WHATSAPP_ACCESS_TOKEN = ""
            service = WhatsAppService()

        with pytest.raises(ValueError, match="WHATSAPP_ACCESS_TOKEN"):
            await service.send_message(to="+1234567890", text="Hello")

    @pytest.mark.asyncio
    async def test_send_template_message_success(self):
        from app.integrations.whatsapp_service import WhatsAppService

        service = WhatsAppService(phone_number_id="123", access_token="token")

        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "messages": [{"id": "msg_tpl_123"}]
        }
        mock_response.raise_for_status = MagicMock()

        with patch("app.integrations.whatsapp_service.httpx.AsyncClient") as mock_client:
            mock_client.return_value.__aenter__ = AsyncMock(return_value=MagicMock(
                post=AsyncMock(return_value=mock_response)
            ))
            mock_client.return_value.__aexit__ = AsyncMock(return_value=None)

            result = await service.send_template_message(
                to="+1234567890",
                template_name="hello_world",
                language_code="en",
            )

        assert result["success"] is True
        assert result["message_id"] == "msg_tpl_123"

    @pytest.mark.asyncio
    async def test_send_media_message_success(self):
        from app.integrations.whatsapp_service import WhatsAppService

        service = WhatsAppService(phone_number_id="123", access_token="token")

        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "messages": [{"id": "msg_media_123"}]
        }
        mock_response.raise_for_status = MagicMock()

        with patch("app.integrations.whatsapp_service.httpx.AsyncClient") as mock_client:
            mock_client.return_value.__aenter__ = AsyncMock(return_value=MagicMock(
                post=AsyncMock(return_value=mock_response)
            ))
            mock_client.return_value.__aexit__ = AsyncMock(return_value=None)

            result = await service.send_media_message(
                to="+1234567890",
                media_url="https://example.com/image.jpg",
                media_type="image",
                caption="Test image",
            )

        assert result["success"] is True

    @pytest.mark.asyncio
    async def test_send_location_message_success(self):
        from app.integrations.whatsapp_service import WhatsAppService

        service = WhatsAppService(phone_number_id="123", access_token="token")

        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "messages": [{"id": "msg_loc_123"}]
        }
        mock_response.raise_for_status = MagicMock()

        with patch("app.integrations.whatsapp_service.httpx.AsyncClient") as mock_client:
            mock_client.return_value.__aenter__ = AsyncMock(return_value=MagicMock(
                post=AsyncMock(return_value=mock_response)
            ))
            mock_client.return_value.__aexit__ = AsyncMock(return_value=None)

            result = await service.send_location_message(
                to="+1234567890",
                latitude=37.7749,
                longitude=-122.4194,
                name="San Francisco",
            )

        assert result["success"] is True

    @pytest.mark.asyncio
    async def test_send_contact_message_success(self):
        from app.integrations.whatsapp_service import WhatsAppService

        service = WhatsAppService(phone_number_id="123", access_token="token")

        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "messages": [{"id": "msg_contact_123"}]
        }
        mock_response.raise_for_status = MagicMock()

        contacts = [{"name": {"first_name": "John", "last_name": "Doe"}, "phones": [{"phone": "+1234567890"}]}]

        with patch("app.integrations.whatsapp_service.httpx.AsyncClient") as mock_client:
            mock_client.return_value.__aenter__ = AsyncMock(return_value=MagicMock(
                post=AsyncMock(return_value=mock_response)
            ))
            mock_client.return_value.__aexit__ = AsyncMock(return_value=None)

            result = await service.send_contact_message(to="+1234567890", contacts=contacts)

        assert result["success"] is True

    @pytest.mark.asyncio
    async def test_verify_webhook_success(self):
        from app.integrations.whatsapp_service import WhatsAppService

        service = WhatsAppService(phone_number_id="123", access_token="token")

        with patch("app.integrations.whatsapp_service.settings") as mock_settings:
            mock_settings.WHATSAPP_WEBHOOK_VERIFY_TOKEN = "verify_token_123"
            result = await service.verify_webhook("subscribe", "verify_token_123", "challenge_abc")

        assert result == "challenge_abc"

    @pytest.mark.asyncio
    async def test_verify_webhook_wrong_token(self):
        from app.integrations.whatsapp_service import WhatsAppService

        service = WhatsAppService(phone_number_id="123", access_token="token")

        with patch("app.integrations.whatsapp_service.settings") as mock_settings:
            mock_settings.WHATSAPP_WEBHOOK_VERIFY_TOKEN = "verify_token_123"
            result = await service.verify_webhook("subscribe", "wrong_token", "challenge_abc")

        assert result is None

    @pytest.mark.asyncio
    async def test_mark_as_read_success(self):
        from app.integrations.whatsapp_service import WhatsAppService

        service = WhatsAppService(phone_number_id="123", access_token="token")

        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.raise_for_status = MagicMock()

        with patch("app.integrations.whatsapp_service.httpx.AsyncClient") as mock_client:
            mock_client.return_value.__aenter__ = AsyncMock(return_value=MagicMock(
                post=AsyncMock(return_value=mock_response)
            ))
            mock_client.return_value.__aexit__ = AsyncMock(return_value=None)

            result = await service.mark_as_read("msg_123")

        assert result["success"] is True


# ============ get_whatsapp_service Factory Tests ============

class TestWhatsAppServiceFactory:
    """WhatsApp 服务工厂测试"""

    def test_get_whatsapp_service_default(self):
        from app.integrations.whatsapp_service import get_whatsapp_service

        with patch("app.integrations.whatsapp_service.settings") as mock_settings:
            mock_settings.WHATSAPP_PHONE_NUMBER_ID = "default_id"
            mock_settings.WHATSAPP_ACCESS_TOKEN = "default_token"
            service = get_whatsapp_service()

        assert service.phone_number_id == "default_id"
        assert service.access_token == "default_token"

    def test_get_whatsapp_service_custom(self):
        from app.integrations.whatsapp_service import get_whatsapp_service

        service = get_whatsapp_service(phone_number_id="custom_id", access_token="custom_token")
        assert service.phone_number_id == "custom_id"
        assert service.access_token == "custom_token"


# ============ AutoSenderSkill WhatsApp Integration Tests ============

class TestAutoSenderSkillWhatsAppIntegration:
    """AutoSenderSkill WhatsApp 集成测试"""

    @pytest.mark.asyncio
    async def test_send_whatsapp_uses_whatsapp_service(self):
        from app.skills.skill_auto_sender import AutoSenderSkill

        skill = AutoSenderSkill()
        customer = {"id": 1, "username": "test", "whatsapp": "+1234567890"}
        message = {"body": "Hello from WhatsApp"}

        mock_service = MagicMock()
        mock_service.send_message = AsyncMock(return_value={"success": True, "message_id": "msg_123"})

        with patch("app.skills.skill_auto_sender.get_whatsapp_service", return_value=mock_service):
            await skill._send_whatsapp(customer, message, None, dry_run=False)

        mock_service.send_message.assert_called_once_with(to="+1234567890", text="Hello from WhatsApp")

    @pytest.mark.asyncio
    async def test_send_whatsapp_dry_run(self):
        from app.skills.skill_auto_sender import AutoSenderSkill

        skill = AutoSenderSkill()
        customer = {"id": 1, "username": "test", "whatsapp": "+1234567890"}
        message = {"body": "Hello"}

        with patch("app.skills.skill_auto_sender.get_whatsapp_service") as mock_factory:
            await skill._send_whatsapp(customer, message, None, dry_run=True)
            mock_factory.assert_not_called()

    @pytest.mark.asyncio
    async def test_send_whatsapp_no_phone_raises(self):
        from app.skills.skill_auto_sender import AutoSenderSkill

        skill = AutoSenderSkill()
        customer = {"id": 1, "username": "test", "whatsapp": None}
        message = {"body": "Hello"}

        with pytest.raises(ValueError, match="no WhatsApp number"):
            await skill._send_whatsapp(customer, message, None, dry_run=False)

    @pytest.mark.asyncio
    async def test_send_whatsapp_service_failure(self):
        from app.skills.skill_auto_sender import AutoSenderSkill

        skill = AutoSenderSkill()
        customer = {"id": 1, "username": "test", "whatsapp": "+1234567890"}
        message = {"body": "Hello"}

        mock_service = MagicMock()
        mock_service.send_message = AsyncMock(return_value={"success": False, "error": "API error"})

        with patch("app.skills.skill_auto_sender.get_whatsapp_service", return_value=mock_service):
            with pytest.raises(RuntimeError, match="API error"):
                await skill._send_whatsapp(customer, message, None, dry_run=False)

    @pytest.mark.asyncio
    async def test_send_whatsapp_with_account(self):
        from app.skills.skill_auto_sender import AutoSenderSkill

        skill = AutoSenderSkill()
        customer = {"id": 1, "username": "test", "whatsapp": "+1234567890"}
        message = {"whatsapp_message": "Custom WhatsApp text"}
        account = {"phone_number_id": "acc_phone_id", "access_token": "acc_token"}

        mock_service = MagicMock()
        mock_service.send_message = AsyncMock(return_value={"success": True})

        with patch("app.skills.skill_auto_sender.get_whatsapp_service", return_value=mock_service) as mock_factory:
            await skill._send_whatsapp(customer, message, account, dry_run=False)

        mock_factory.assert_called_once_with(phone_number_id="acc_phone_id", access_token="acc_token")
