# 最近 5 条对话与操作（动态窗口）

> 规则：每次新增 1 条，超过 5 条时删除最旧 1 条，仅保留最近 5 条。
> 单条定义：一次对话 + 对应操作（代码/配置/文档/命令）= 1 条。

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

## Entry-002 (2026-05-21)
- **对话**: Backend Skill - 邮件发送集成
- **操作**:
  - 创建邮件 Schema (schemas/email.py)
  - 创建邮件 API 端点 (/api/v1/email/send, /send-bulk)
  - 重构 AutoSenderSkill 使用 EmailService 替代 raw smtplib
  - 注册 email 路由到 main.py
  - 编写 14 个邮件服务单元测试
  - 同步项目进度文档
- **文件**: backend/app/schemas/email.py, backend/app/api/v1/email.py, backend/app/skills/skill_auto_sender.py, backend/app/main.py, backend/tests/test_email.py, docs/项目进度文档.md

## Entry-001 (2026-05-21)
- **对话**: Review + Frontend Skill - 代码审查 P0-P2 全部修复
- **操作**:
  - 修复测试环境（conftest.py 强制 SQLite）
  - 新增 AuthService 单元测试（6个用例）
  - 前端代码审查：修复 P0 问题（重复toast/字段名/DTO污染）
  - 前端代码审查：修复 P1 问题（密码API/index signature）
  - 前端代码审查：修复 P2 问题（customer store/API拆分/注释/文案）
  - 后端添加 /auth/change-password 接口
  - 新增 stores/customer.ts + api/*.ts 按 domain 拆分
  - 更新项目进度文档 + todos
- **文件**: backend/app/api/v1/auth.py, app/services/auth_service.py, app/schemas/auth.py, frontend/src/api/*.ts, stores/customer.ts, types/workflow.ts, views/Settings.tsx, views/Login.tsx, views/Customers.tsx, views/CustomerDetail.tsx
