# 待办事项

> 自动维护的 TODO 列表，每次对话完成后更新。

## 进行中

- [ ] 补充项目具体开发规范
- [x] 修复 ConversationDetail.tsx useEffect 未清理（Medium, 2026-05-27: AbortController cleanup）
- [x] 修复 Scraping.tsx 未校验外部 URL（Medium, 2026-05-27: isSafeUrl 校验 http/https 协议）
- [x] 运行测试验证全量代码审查修复（2026-05-27: 178 passed, tsc通过）
- [ ] 前端零测试覆盖问题（High）
- [ ] ai_provider.py 无测试覆盖（High）

## 已完成

- [x] PR#17: ESLint配置修复 + 数据库migration + E2E测试全量通过（212测试）(2026-05-27)
- [x] PR#16: 事务回滚 + Token缓存 + 内存泄漏 + Auth竞态 + 401刷新 (2026-05-27)
- [x] PR#15: 质量卡点 + 安全修复 + 前端类型安全 + 测试修复（38个文件）(2026-05-27)
- [x] 自动化质量卡点（ruff/mypy/ESLint/pre-commit/CI pipeline）(2026-05-26)
- [x] 事务回滚：5个Service共19处db.commit()添加try/except/rollback (2026-05-27)
- [x] 飞书/钉钉Token缓存过期修复（_token_expires_at跟踪）(2026-05-27)
- [x] 工作流引擎内存泄漏修复（_executions上限100）(2026-05-27)
- [x] 前端API类型安全：13个文件添加泛型参数<T> (2026-05-27)
- [x] Auth Store竞态条件修复（_fetchingUser防护）(2026-05-27)
- [x] Refresh Token未使用修复（401拦截器先刷新再logout）(2026-05-27)
- [x] Executions页面空白修复（新增listExecutions接口）(2026-05-27)
- [x] Dashboard Mock数据修复（改用真实API）(2026-05-27)
- [x] 修复18个中危/低危安全问题（异常泄露/密码策略/路径遍历/速率限制/PyJWT迁移等）(2026-05-25)
- [x] 修复4个后端Bug（Customer tags/Workflow enum/SQLAlchemy deprecation/Pydantic ConfigDict）(2026-05-21)
- [x] 第三方API部署教程手册（621行，覆盖17个服务）(2026-05-21)
- [x] 修复6项高危API安全漏洞（SECRET_KEY/提权/Webhook签名/敏感字段/批量限制）(2026-05-21)
- [x] CI/CD 流程配置（GitHub Actions + Makefile ci 命令）(2026-05-21)
- [x] RAG知识库集成验证（20个测试：添加/查询/清空/异常/Embedding/VectorStore）(2026-05-21)
- [x] Google Sheets集成（API端点 + SpreadsheetService集成 + 19个测试）(2026-05-21)
- [x] WhatsApp集成（API端点 + WhatsAppService集成 + 19个测试）(2026-05-21)
- [x] CustomerService 单元测试（16个用例：CRUD/过滤/分页/异常）(2026-05-21)
- [x] 邮件发送集成（API端点 + EmailService集成 + 14个测试）(2026-05-21)
- [x] 前端代码审查 - P2 修复（store/API拆分/注释/文案）(2026-05-21)
- [x] 前端代码审查 - P1 修复（密码API/index signature）(2026-05-21)
- [x] 补充测试用例（AuthService 6个用例）(2026-05-21)
- [x] 测试环境修复（conftest SQLite + 409状态码）(2026-05-21)
- [x] 前端代码审查 - P0 修复（toast/字段名/DTO）(2026-05-21)
