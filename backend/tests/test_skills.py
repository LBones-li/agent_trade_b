"""
Skill 系统单元测试
"""
import pytest
from unittest.mock import MagicMock, patch, AsyncMock
from datetime import datetime

# Import skills to trigger registration
import app.skills


# ============ BaseSkill Tests ============

class TestBaseSkill:
    """BaseSkill 基类测试"""

    def test_skill_registry(self):
        from app.core.skill_base import SkillRegistry

        skills = SkillRegistry.list_all()
        assert len(skills) > 0
        assert "social_scraper" in skills or "data_cleaner" in skills

    def test_skill_categories(self):
        from app.core.skill_base import SkillRegistry

        categories = SkillRegistry.get_categories()
        assert len(categories) > 0

    def test_get_nonexistent_skill(self):
        from app.core.skill_base import SkillRegistry

        skill = SkillRegistry.get("nonexistent_skill")
        assert skill is None


# ============ DataCleanerSkill Tests ============

class TestDataCleanerSkill:
    """DataCleanerSkill 测试"""

    def test_skill_metadata(self):
        from app.skills.skill_data_cleaner import DataCleanerSkill

        assert DataCleanerSkill.name == "data_cleaner"
        assert DataCleanerSkill.category == "data"
        assert DataCleanerSkill.input_schema is not None
        assert DataCleanerSkill.output_schema is not None


# ============ MessageGeneratorSkill Tests ============

class TestMessageGeneratorSkill:
    """MessageGeneratorSkill 测试"""

    def test_skill_metadata(self):
        from app.skills.skill_message_generator import MessageGeneratorSkill

        assert MessageGeneratorSkill.name == "message_generator"
        assert MessageGeneratorSkill.category == "outreach"

    def test_bulk_generator_metadata(self):
        from app.skills.skill_message_generator import BulkMessageGeneratorSkill

        assert BulkMessageGeneratorSkill.name == "bulk_message_generator"


# ============ IntentAnalysisSkill Tests ============

class TestIntentAnalysisSkill:
    """IntentAnalysisSkill 测试"""

    def test_skill_metadata(self):
        from app.skills.skill_ai_reply import IntentAnalysisSkill

        assert IntentAnalysisSkill.name == "intent_analysis"
        assert IntentAnalysisSkill.category == "ai"


# ============ MonitorSkill Tests ============

class TestMonitorSkill:
    """MonitorSkill 测试"""

    def test_skill_metadata(self):
        from app.skills.skill_monitor import MonitorSkill

        assert MonitorSkill.name == "monitor"
        assert MonitorSkill.category == "monitoring"

    def test_takeover_skill_metadata(self):
        from app.skills.skill_monitor import TakeoverSkill

        assert TakeoverSkill.name == "takeover"

    def test_alert_skill_metadata(self):
        from app.skills.skill_monitor import AlertSkill

        assert AlertSkill.name == "alert"


# ============ SkillConfig Model Tests ============

class TestSkillConfigModel:
    """SkillConfig 模型测试"""

    def test_model_exists(self):
        from app.models.skill_config import SkillConfig

        assert SkillConfig.__tablename__ == "skill_configs"
        assert hasattr(SkillConfig, 'skill_name')
        assert hasattr(SkillConfig, 'user_id')
        assert hasattr(SkillConfig, 'enabled')
        assert hasattr(SkillConfig, 'config')

    def test_database_exports(self):
        from app.models.database import SkillConfig

        assert SkillConfig is not None


# ============ Skill API Schema Tests ============

class TestSkillSchemas:
    """Skill Schema 测试"""

    def test_skill_execute_request(self):
        from app.schemas.skill import SkillExecuteRequest

        req = SkillExecuteRequest(input_data={"key": "value"})
        assert req.input_data == {"key": "value"}

    def test_skill_config_update(self):
        from app.schemas.skill import SkillConfigUpdate

        update = SkillConfigUpdate(config={"setting": "value"})
        assert update.config == {"setting": "value"}


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
