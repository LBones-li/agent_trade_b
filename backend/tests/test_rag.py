"""
RAG 知识库 Skill 单元测试
"""
import pytest
from unittest.mock import MagicMock, AsyncMock, patch, PropertyMock
from app.core.context import ExecutionContext


class TestRagSkill:
    """RAG Skill 测试"""

    def _make_context(self, **kwargs):
        return ExecutionContext(
            workflow_id="test",
            execution_id="exec-001",
            input_data=kwargs.get("input_data", {}),
        )

    def test_skill_metadata(self):
        from app.skills.skill_rag import RagSkill

        skill = RagSkill()
        assert skill.name == "rag_skill"
        assert skill.display_name == "RAG知识库"
        assert skill.category == "ai"
        assert skill.version == "1.0.0"

    def test_input_schema_has_required_fields(self):
        from app.skills.skill_rag import RagSkill

        skill = RagSkill()
        schema = skill.input_schema
        assert "action" in schema["properties"]
        assert "text" in schema["properties"]
        assert "collection_name" in schema["properties"]
        assert "top_k" in schema["properties"]
        assert "action" in schema["required"]

    def test_output_schema_has_required_fields(self):
        from app.skills.skill_rag import RagSkill

        skill = RagSkill()
        schema = skill.output_schema
        assert "success" in schema["properties"]
        assert "message" in schema["properties"]
        assert "documents" in schema["properties"]

    @pytest.mark.asyncio
    async def test_add_document_success(self):
        from app.skills.skill_rag import RagSkill

        skill = RagSkill()

        mock_vectorstore = MagicMock()
        mock_vectorstore.add_documents = MagicMock()
        mock_vectorstore.persist = MagicMock()

        with patch.object(skill, "_get_vectorstore", return_value=mock_vectorstore):
            result = await skill.execute(
                self._make_context(),
                action="add",
                text="This is test content for the knowledge base.",
                collection_name="test",
                metadata={"source": "test"},
            )

        assert result["success"] is True
        assert "Added" in result["message"]
        assert result["count"] >= 1
        mock_vectorstore.add_documents.assert_called_once()
        mock_vectorstore.persist.assert_called_once()

    @pytest.mark.asyncio
    async def test_add_document_empty_text(self):
        from app.skills.skill_rag import RagSkill

        skill = RagSkill()

        result = await skill.execute(
            self._make_context(),
            action="add",
            text="",
            collection_name="test",
        )

        assert result["success"] is False
        assert "required" in result["message"].lower()

    @pytest.mark.asyncio
    async def test_query_documents_success(self):
        from app.skills.skill_rag import RagSkill

        skill = RagSkill()

        mock_doc = MagicMock()
        mock_doc.page_content = "Relevant content"
        mock_doc.metadata = {"source": "test"}

        mock_vectorstore = MagicMock()
        mock_vectorstore.similarity_search_with_score.return_value = [(mock_doc, 0.85)]

        with patch.object(skill, "_get_vectorstore", return_value=mock_vectorstore):
            result = await skill.execute(
                self._make_context(),
                action="query",
                text="What is the return policy?",
                collection_name="test",
                top_k=3,
            )

        assert result["success"] is True
        assert len(result["documents"]) == 1
        assert result["documents"][0]["content"] == "Relevant content"
        assert result["documents"][0]["score"] == 0.85

    @pytest.mark.asyncio
    async def test_query_documents_empty_text(self):
        from app.skills.skill_rag import RagSkill

        skill = RagSkill()

        result = await skill.execute(
            self._make_context(),
            action="query",
            text="",
            collection_name="test",
        )

        assert result["success"] is False
        assert "required" in result["message"].lower()

    @pytest.mark.asyncio
    async def test_query_documents_no_results(self):
        from app.skills.skill_rag import RagSkill

        skill = RagSkill()

        mock_vectorstore = MagicMock()
        mock_vectorstore.similarity_search_with_score.return_value = []

        with patch.object(skill, "_get_vectorstore", return_value=mock_vectorstore):
            result = await skill.execute(
                self._make_context(),
                action="query",
                text="nonexistent topic",
                collection_name="test",
            )

        assert result["success"] is True
        assert len(result["documents"]) == 0

    @pytest.mark.asyncio
    async def test_clear_collection_success(self):
        from app.skills.skill_rag import RagSkill

        skill = RagSkill()

        mock_vectorstore = MagicMock()
        mock_vectorstore.delete_collection = MagicMock()
        mock_vectorstore.persist = MagicMock()

        with patch.object(skill, "_get_vectorstore", return_value=mock_vectorstore):
            result = await skill.execute(
                self._make_context(),
                action="clear",
                collection_name="test",
            )

        assert result["success"] is True
        assert "cleared" in result["message"].lower()
        mock_vectorstore.delete_collection.assert_called_once()
        mock_vectorstore.persist.assert_called_once()

    @pytest.mark.asyncio
    async def test_unknown_action(self):
        from app.skills.skill_rag import RagSkill

        skill = RagSkill()

        result = await skill.execute(
            self._make_context(),
            action="unknown_action",
        )

        assert result["success"] is False
        assert "unknown" in result["message"].lower()

    @pytest.mark.asyncio
    async def test_exception_handling(self):
        from app.skills.skill_rag import RagSkill

        skill = RagSkill()

        with patch.object(skill, "_get_vectorstore", side_effect=RuntimeError("DB connection failed")):
            result = await skill.execute(
                self._make_context(),
                action="query",
                text="test query",
            )

        assert result["success"] is False
        assert "DB connection failed" in result["message"]

    def test_get_embeddings_openai(self):
        from app.skills.skill_rag import RagSkill

        skill = RagSkill()

        with patch("app.skills.skill_rag.settings") as mock_settings:
            mock_settings.AI_PROVIDER = "openai"
            mock_settings.OPENAI_API_KEY = "sk-test"
            mock_settings.OPENAI_API_BASE = "https://api.openai.com/v1"

            with patch("app.skills.skill_rag.OpenAIEmbeddings") as mock_embeddings:
                mock_embeddings.return_value = MagicMock()
                result = skill._get_embeddings()

        mock_embeddings.assert_called_once()

    def test_get_embeddings_tongyi(self):
        from app.skills.skill_rag import RagSkill

        skill = RagSkill()

        with patch("app.skills.skill_rag.settings") as mock_settings:
            mock_settings.AI_PROVIDER = "tongyi"
            mock_settings.TONGYI_API_KEY = "test-key"

            with patch("app.skills.skill_rag.DashScopeEmbeddings") as mock_embeddings:
                mock_embeddings.return_value = MagicMock()
                result = skill._get_embeddings()

        mock_embeddings.assert_called_once_with(
            dashscope_api_key="test-key",
            model="text-embedding-v1",
        )

    def test_get_embeddings_qwen(self):
        from app.skills.skill_rag import RagSkill

        skill = RagSkill()

        with patch("app.skills.skill_rag.settings") as mock_settings:
            mock_settings.AI_PROVIDER = "qwen"
            mock_settings.QWEN_API_KEY = "test-key"

            with patch("app.skills.skill_rag.DashScopeEmbeddings") as mock_embeddings:
                mock_embeddings.return_value = MagicMock()
                result = skill._get_embeddings()

        mock_embeddings.assert_called_once()

    def test_get_embeddings_no_provider(self):
        from app.skills.skill_rag import RagSkill

        skill = RagSkill()

        with patch("app.skills.skill_rag.settings") as mock_settings:
            mock_settings.AI_PROVIDER = "none"
            mock_settings.OPENAI_API_KEY = ""
            mock_settings.TONGYI_API_KEY = ""
            mock_settings.QWEN_API_KEY = ""

            with pytest.raises(ValueError, match="No valid embedding provider"):
                skill._get_embeddings()

    def test_get_vectorstore(self):
        from app.skills.skill_rag import RagSkill

        skill = RagSkill()

        with patch("app.skills.skill_rag.settings") as mock_settings:
            mock_settings.CHROMA_DB_DIR = "/tmp/chroma_test"

            with patch("app.skills.skill_rag.Chroma") as mock_chroma:
                mock_chroma.return_value = MagicMock()
                with patch.object(skill, "_get_embeddings", return_value=MagicMock()):
                    result = skill._get_vectorstore("test_collection")

        mock_chroma.assert_called_once()
        call_kwargs = mock_chroma.call_args[1]
        assert call_kwargs["collection_name"] == "test_collection"

    @pytest.mark.asyncio
    async def test_add_document_splits_long_text(self):
        from app.skills.skill_rag import RagSkill

        skill = RagSkill()

        mock_vectorstore = MagicMock()

        with patch.object(skill, "_get_vectorstore", return_value=mock_vectorstore):
            long_text = "word " * 500  # 2500 chars, should split into multiple chunks
            result = await skill.execute(
                self._make_context(),
                action="add",
                text=long_text,
                collection_name="test",
            )

        assert result["success"] is True
        assert result["count"] >= 2  # Should be split into multiple chunks

    @pytest.mark.asyncio
    async def test_query_with_custom_top_k(self):
        from app.skills.skill_rag import RagSkill

        skill = RagSkill()

        mock_docs = []
        for i in range(5):
            doc = MagicMock()
            doc.page_content = f"Content {i}"
            doc.metadata = {"source": f"doc{i}"}
            mock_docs.append((doc, 0.9 - i * 0.1))

        mock_vectorstore = MagicMock()
        mock_vectorstore.similarity_search_with_score.return_value = mock_docs

        with patch.object(skill, "_get_vectorstore", return_value=mock_vectorstore):
            result = await skill.execute(
                self._make_context(),
                action="query",
                text="test query",
                collection_name="test",
                top_k=5,
            )

        assert result["success"] is True
        assert len(result["documents"]) == 5
        mock_vectorstore.similarity_search_with_score.assert_called_once_with("test query", k=5)


# ============ Manage Knowledge Script Tests ============

class TestManageKnowledge:
    """知识库管理脚本测试"""

    @pytest.mark.asyncio
    async def test_add_command(self):
        """Test add command via skill directly"""
        from app.skills.skill_rag import RagSkill

        skill = RagSkill()

        mock_vectorstore = MagicMock()

        with patch.object(skill, "_get_vectorstore", return_value=mock_vectorstore):
            context = ExecutionContext(workflow_id="test", execution_id="exec-001")
            result = await skill.execute(
                context,
                action="add",
                text="Product return policy: 30 days",
                collection_name="default",
                metadata={"source": "policy.pdf"},
            )

        assert result["success"] is True

    @pytest.mark.asyncio
    async def test_query_command(self):
        """Test query command via skill directly"""
        from app.skills.skill_rag import RagSkill

        skill = RagSkill()

        mock_doc = MagicMock()
        mock_doc.page_content = "30-day return policy"
        mock_doc.metadata = {"source": "policy.pdf"}

        mock_vectorstore = MagicMock()
        mock_vectorstore.similarity_search_with_score.return_value = [(mock_doc, 0.92)]

        with patch.object(skill, "_get_vectorstore", return_value=mock_vectorstore):
            context = ExecutionContext(workflow_id="test", execution_id="exec-001")
            result = await skill.execute(
                context,
                action="query",
                text="What is the return policy?",
                collection_name="default",
                top_k=3,
            )

        assert result["success"] is True
        assert len(result["documents"]) == 1
        assert result["documents"][0]["score"] == 0.92
