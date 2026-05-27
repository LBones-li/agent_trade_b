# 最近 5 条对话与操作（动态窗口）

> 规则：每次新增 1 条，超过 5 条时删除最旧 1 条，仅保留最近 5 条。
> 单条定义：一次对话 + 对应操作（代码/配置/文档/命令）= 1 条。

## Entry-008 (2026-05-27)
- **对话**: Review Skill - 全量代码审查 + 修复
- **操作**:
  - 全量代码审查（223 文件，+18521/-10353 行，78 提交）
  - 发现 20 个问题（Critical×3/High×5/Medium×8/Low×4）
  - 修复 16/20 个问题：3 个 IDOR 越权 + 5 个 High + 6 个 Medium + 2 个前端
  - 同步审查报告到项目进度文档
- **文件**: backend/app/api/v1/outreach.py, backend/app/services/outreach_service.py, backend/app/api/v1/conversation.py, backend/app/services/conversation_service.py, backend/app/api/v1/workflow.py, backend/app/api/v1/admin.py, backend/app/services/customer_service.py, backend/app/core/agent.py, backend/app/core/workflow_engine.py, backend/app/api/v1/customer.py, frontend/src/components/WorkflowEditor/WorkflowCanvas.tsx, frontend/src/views/Admin.tsx, frontend/src/stores/theme.ts, docs/项目进度文档.md, .github/prompts/recent-5.md, .github/prompts/todos.md

## Entry-007 (2026-05-21)
- **对话**: Backend Skill - 修复 4 个后端 Bug
- **操作**:
  - 修复 Customer tags/source_data 字段映射（API层 tags→tags_json, source_data→source_data_json）
  - 修复 Workflow enum 序列化（复用 models.base 枚举 + UUID 类型 + StepCondition 转换）
  - 修复 SQLAlchemy declarative_base 废弃警告（改用 sqlalchemy.orm 导入）
  - 修复 Pydantic class-based config 废弃警告（7个 Schema 文件迁移到 ConfigDict）
  - 全量测试通过（152 passed, 0 xfailed）
  - 更新项目进度文档 + todos
- **文件**: backend/app/api/v1/customer.py, backend/app/schemas/customer.py, backend/app/schemas/workflow.py, backend/app/schemas/auth.py, backend/app/schemas/outreach.py, backend/app/schemas/conversation.py, backend/app/schemas/account.py, backend/app/schemas/template.py, backend/app/db.py, backend/app/api/v1/workflow.py, backend/app/core/workflow_engine.py, backend/tests/integration/test_api.py, docs/项目进度文档.md, .github/prompts/todos.md

## Entry-006 (2026-05-21)
- **对话**: Review Skill - 后端健康检查 + Bug 记录
- **操作**:
  - 运行后端全量测试（150 passed, 2 xfailed）
  - 检查 FastAPI 启动（83 路由正常）
  - 检查 PostgreSQL/Redis/Skills 连接
  - 发现 2 个 xfailed Bug + 2 个 Deprecation Warning
  - 更新项目进度文档 + todos
- **文件**: docs/项目进度文档.md, .github/prompts/todos.md

## Entry-005 (2026-05-21)
- **对话**: Backend Skill - 第三方API部署教程手册
- **操作**:
  - 生成第三方API部署教程手册（621行，覆盖17个服务）
  - 更新 PR#7 记录（合并安全修复）
  - 更新项目进度文档
- **文件**: docs/第三方API部署教程手册.md, docs/项目进度文档.md

## Entry-004 (2026-05-21)
- **对话**: Backend Skill - API安全漏洞修复
- **操作**:
  - 修复6项高危安全漏洞：SECRET_KEY硬编码、UserUpdate提权、Webhook签名验证、Admin敏感字段暴露、批量创建无限制
  - 测试通过（150 passed, 2 xfailed）
  - 推送代码 + 同步文档
- **文件**: backend/app/config.py, backend/app/schemas/auth.py, backend/app/services/auth_service.py, backend/app/api/v1/admin.py, backend/app/api/v1/customer.py, backend/app/api/v1/whatsapp.py, docs/项目进度文档.md, .github/prompts/todos.md

## Entry-003 (2026-05-21)
- **对话**: Backend Skill - CustomerService 测试 + WhatsApp/Google Sheets/RAG 集成 + CI/CD
- **操作**:
  - 编写 CustomerService 单元测试（16个用例）
  - WhatsApp 集成：Schema + API（7端点） + AutoSenderSkill 重构 + 19个测试
  - Google Sheets 集成：Schema + API（4端点） + 19个测试
  - RAG 知识库集成验证：20个测试（添加/查询/清空/异常/Embedding/VectorStore）
  - CI/CD 流程配置：GitHub Actions + Makefile ci 命令
  - 全量测试通过（150 passed, 2 xfailed）
  - 更新项目进度文档 + todos
- **文件**: backend/tests/test_customer_service.py, backend/app/schemas/whatsapp.py, backend/app/api/v1/whatsapp.py, backend/app/skills/skill_auto_sender.py, backend/app/schemas/spreadsheet.py, backend/app/api/v1/spreadsheet.py, backend/app/main.py, backend/tests/test_whatsapp.py, backend/tests/test_google_sheets.py, backend/tests/test_rag.py, .github/workflows/ci.yml, Makefile, docs/项目进度文档.md, .github/prompts/todos.md
