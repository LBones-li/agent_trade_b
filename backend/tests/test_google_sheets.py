"""
Google Sheets 服务单元测试
"""
import pytest
from unittest.mock import MagicMock, AsyncMock, patch, PropertyMock


class TestGoogleSheetsService:
    """Google Sheets 服务测试"""

    def test_init_default_config(self):
        from app.integrations.spreadsheet import GoogleSheetsService

        with patch("app.integrations.spreadsheet.settings") as mock_settings:
            mock_settings.GOOGLE_SHEETS_CREDENTIALS = "/path/to/creds.json"
            service = GoogleSheetsService()

        assert service.credentials_path == "/path/to/creds.json"

    def test_init_custom_config(self):
        from app.integrations.spreadsheet import GoogleSheetsService

        service = GoogleSheetsService(credentials_path="/custom/creds.json")
        assert service.credentials_path == "/custom/creds.json"

    @pytest.mark.asyncio
    async def test_get_service_no_credentials(self):
        from app.integrations.spreadsheet import GoogleSheetsService

        with patch("app.integrations.spreadsheet.settings") as mock_settings:
            mock_settings.GOOGLE_SHEETS_CREDENTIALS = ""
            service = GoogleSheetsService()

        with pytest.raises(ValueError, match="GOOGLE_SHEETS_CREDENTIALS"):
            await service._get_service()

    @pytest.mark.asyncio
    async def test_read_sheet_success(self):
        from app.integrations.spreadsheet import GoogleSheetsService

        service = GoogleSheetsService(credentials_path="/path/to/creds.json")

        mock_service = MagicMock()
        mock_service.spreadsheets.return_value.values.return_value.get.return_value.execute.return_value = {
            "values": [["Name", "Email"], ["Alice", "alice@test.com"], ["Bob", "bob@test.com"]]
        }

        service._service = mock_service

        result = await service.read_sheet("spreadsheet_id_123", sheet_name="Sheet1", range_str="A1:B3")

        assert len(result) == 3
        assert result[0] == ["Name", "Email"]
        assert result[1] == ["Alice", "alice@test.com"]

    @pytest.mark.asyncio
    async def test_read_sheet_empty(self):
        from app.integrations.spreadsheet import GoogleSheetsService

        service = GoogleSheetsService(credentials_path="/path/to/creds.json")

        mock_service = MagicMock()
        mock_service.spreadsheets.return_value.values.return_value.get.return_value.execute.return_value = {
            "values": []
        }

        service._service = mock_service

        result = await service.read_sheet("spreadsheet_id_123")

        assert result == []

    @pytest.mark.asyncio
    async def test_read_sheet_no_values_key(self):
        from app.integrations.spreadsheet import GoogleSheetsService

        service = GoogleSheetsService(credentials_path="/path/to/creds.json")

        mock_service = MagicMock()
        mock_service.spreadsheets.return_value.values.return_value.get.return_value.execute.return_value = {}

        service._service = mock_service

        result = await service.read_sheet("spreadsheet_id_123")

        assert result == []

    @pytest.mark.asyncio
    async def test_write_sheet_success(self):
        from app.integrations.spreadsheet import GoogleSheetsService

        service = GoogleSheetsService(credentials_path="/path/to/creds.json")

        mock_service = MagicMock()
        mock_service.spreadsheets.return_value.values.return_value.update.return_value.execute.return_value = {
            "updates": {"updatedRows": 2}
        }

        service._service = mock_service

        result = await service.write_sheet(
            "spreadsheet_id_123",
            "Sheet1",
            "A1:B2",
            [["Alice", "alice@test.com"], ["Bob", "bob@test.com"]],
        )

        assert result["success"] is True
        assert result["updated_rows"] == 2

    @pytest.mark.asyncio
    async def test_append_rows_success(self):
        from app.integrations.spreadsheet import GoogleSheetsService

        service = GoogleSheetsService(credentials_path="/path/to/creds.json")

        mock_service = MagicMock()
        mock_service.spreadsheets.return_value.values.return_value.append.return_value.execute.return_value = {
            "updates": {"updatedRows": 1}
        }

        service._service = mock_service

        result = await service.append_rows(
            "spreadsheet_id_123",
            "Sheet1",
            [["Charlie", "charlie@test.com"]],
        )

        assert result["success"] is True
        assert result["updated_rows"] == 1

    @pytest.mark.asyncio
    async def test_export_to_sheet_success(self):
        from app.integrations.spreadsheet import GoogleSheetsService

        service = GoogleSheetsService(credentials_path="/path/to/creds.json")

        mock_service = MagicMock()
        mock_service.spreadsheets.return_value.values.return_value.update.return_value.execute.return_value = {
            "updates": {"updatedRows": 3}
        }

        service._service = mock_service

        data = [
            {"name": "Alice", "email": "alice@test.com"},
            {"name": "Bob", "email": "bob@test.com"},
        ]

        result = await service.export_to_sheet("spreadsheet_id_123", "Sheet1", data)

        assert result["success"] is True
        assert result["rows"] == 2

    @pytest.mark.asyncio
    async def test_export_to_sheet_empty_data(self):
        from app.integrations.spreadsheet import GoogleSheetsService

        service = GoogleSheetsService(credentials_path="/path/to/creds.json")

        result = await service.export_to_sheet("spreadsheet_id_123", "Sheet1", [])

        assert result["success"] is True
        assert result["rows"] == 0

    @pytest.mark.asyncio
    async def test_read_sheet_range_only(self):
        from app.integrations.spreadsheet import GoogleSheetsService

        service = GoogleSheetsService(credentials_path="/path/to/creds.json")

        mock_service = MagicMock()
        mock_service.spreadsheets.return_value.values.return_value.get.return_value.execute.return_value = {
            "values": [["A1", "B1"]]
        }

        service._service = mock_service

        result = await service.read_sheet("spreadsheet_id_123", range_str="A1:B1")

        assert len(result) == 1


# ============ Spreadsheet Factory Tests ============

class TestSpreadsheetServiceFactory:
    """表格服务工厂测试"""

    def test_get_google_sheets_service(self):
        from app.integrations.spreadsheet import get_spreadsheet_service, GoogleSheetsService

        with patch("app.integrations.spreadsheet.settings") as mock_settings:
            mock_settings.GOOGLE_SHEETS_CREDENTIALS = "/path/to/creds.json"
            service = get_spreadsheet_service("google_sheets")

        assert isinstance(service, GoogleSheetsService)

    def test_get_feishu_service(self):
        from app.integrations.spreadsheet import get_spreadsheet_service, FeishuSheetService

        with patch("app.integrations.spreadsheet.settings") as mock_settings:
            mock_settings.FEISHU_APP_ID = "test_id"
            mock_settings.FEISHU_APP_SECRET = "test_secret"
            service = get_spreadsheet_service("feishu")

        assert isinstance(service, FeishuSheetService)

    def test_get_dingtalk_service(self):
        from app.integrations.spreadsheet import get_spreadsheet_service, DingtalkSheetService

        with patch("app.integrations.spreadsheet.settings") as mock_settings:
            mock_settings.DINGTALK_APP_KEY = "test_key"
            mock_settings.DINGTALK_APP_SECRET = "test_secret"
            service = get_spreadsheet_service("dingtalk")

        assert isinstance(service, DingtalkSheetService)

    def test_get_unknown_service(self):
        from app.integrations.spreadsheet import get_spreadsheet_service

        with pytest.raises(ValueError, match="Unknown spreadsheet service"):
            get_spreadsheet_service("unknown")


# ============ ExcelReaderSkill Google Sheets Integration Tests ============

class TestExcelReaderSkillGoogleSheets:
    """ExcelReaderSkill Google Sheets 集成测试"""

    def test_extract_spreadsheet_id_from_url(self):
        from app.skills.skill_excel_reader import ExcelReaderSkill

        skill = ExcelReaderSkill()

        url = "https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms/edit"
        result = skill._extract_spreadsheet_id(url)

        assert result == "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms"

    def test_extract_spreadsheet_id_invalid_url(self):
        from app.skills.skill_excel_reader import ExcelReaderSkill

        skill = ExcelReaderSkill()

        result = skill._extract_spreadsheet_id("https://example.com/not-a-sheet")

        assert result is None

    @pytest.mark.asyncio
    async def test_read_google_sheets_no_id_no_url(self):
        from app.skills.skill_excel_reader import ExcelReaderSkill
        from app.core.context import ExecutionContext

        skill = ExcelReaderSkill()
        context = ExecutionContext(
            workflow_id="test",
            execution_id="exec-001",
            input_data={"source": "google_sheets"},
            user_id=1,
        )

        with pytest.raises(ValueError, match="spreadsheet_id or url"):
            await skill.execute(context)

    @pytest.mark.asyncio
    async def test_read_google_sheets_csv_fallback(self):
        from app.skills.skill_excel_reader import ExcelReaderSkill

        skill = ExcelReaderSkill()

        mock_df = MagicMock()
        mock_df.empty = False
        mock_df.columns = ["username", "email"]
        mock_df.to_dict.return_value = [{"username": "Alice", "email": "alice@test.com"}]
        mock_df.__getitem__ = lambda self, key: mock_df
        mock_df.fillna.return_value = mock_df

        with patch("app.skills.skill_excel_reader.pd.read_csv", return_value=mock_df):
            result = await skill._read_google_sheets_csv(
                "https://docs.google.com/spreadsheets/d/abc123/edit"
            )
