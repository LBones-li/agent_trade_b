# 最近 5 条对话与操作（动态窗口）

> 规则：每次新增 1 条，超过 5 条时删除最旧 1 条，仅保留最近 5 条。
> 单条定义：一次对话 + 对应操作（代码/配置/文档/命令）= 1 条。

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
