# 近 10 条对话状态摘要（Stateful）

> 用途：每累计 10 条对话与操作后，输出一段有状态摘要，沉淀可延续上下文。

## 窗口元数据
- window_id: W-0001
- 统计范围: Entry-001 ~ Entry-010
- 当前已收录: 3 / 10
- 数据来源:
  - .github/prompts/recent-5.md

## Stateful 摘要
### Current State
- 测试环境修复完成，所有后端测试可通过（150 passed, 2 xfailed）
- 前端代码审查完成，P0-P2 全部修复
- AuthService 单元测试已补充（6个用例）
- CustomerService 单元测试已补充（16个用例）
- 邮件发送集成完成（API端点 + EmailService集成 + 14个测试）
- WhatsApp 集成完成（API端点 + WhatsAppService集成 + 19个测试）
- Google Sheets 集成完成（API端点 + SpreadsheetService集成 + 19个测试）
- RAG 知识库集成验证完成（20个测试）
- AutoSenderSkill 已重构为使用 EmailService + WhatsAppService
- CI/CD 流程配置完成（GitHub Actions + Makefile）

### Decisions Kept
- 测试 conftest 必须在导入 app 前设置 DATABASE_URL=sqlite（避免 PostgreSQL 依赖）
- 前端字段名统一使用 snake_case（与后端 API 一致）
- API 层参数必须使用已定义的 TypeScript 类型，禁止 Record<string, unknown>
- 邮件发送统一使用 EmailService 抽象层（支持 SMTP/Gmail/Outlook）

### Invalidated Decisions
- 原 test_api.py 使用 PostgreSQL 直连（已改为 SQLite）
- AutoSenderSkill 使用 raw smtplib（已改为 EmailService）

### Open TODO
- 无

### Carry Forward
- 后端测试全部通过（150 passed, 2 xfailed），可作为 CI 基线
- 前端 TypeScript 检查通过，类型系统已规范化
- CI/CD 流程已配置，push 到 dev/* 或 PR 到 master 自动触发
- 邮件服务已完成抽象，支持多 provider 切换
- WhatsApp 服务已完成，AutoSenderSkill 已集成
- Google Sheets 服务已完成，支持读取/写入/追加/导出
- RAG 知识库已验证，支持 OpenAI/Tongyi/Qwen Embedding
- CustomerService 单元测试完整覆盖（16个用例）
