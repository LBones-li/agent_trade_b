# 近 10 条对话状态摘要（Stateful）

> 用途：每累计 10 条对话与操作后，输出一段有状态摘要，沉淀可延续上下文。

## 窗口元数据
- window_id: W-0001
- 统计范围: Entry-001 ~ Entry-010
- 当前已收录: 5 / 10
- 数据来源:
  - .github/prompts/recent-5.md

## Stateful 摘要
### Current State
- 项目落地性综合评估完成，整体完成度修正为 65-70%（原标 98% 过于乐观）
- 后端 60+ API 端点完整实现，8 个 AI Skill 有真实逻辑
- 前端 21 页面全部实质性实现，15 个可直接使用
- 后端 178 测试全绿，前端零测试覆盖
- CI/CD 可运行，Docker 和文档完备
- 全量代码审查完成，16/20 问题已修复
- 3 个 Critical IDOR 越权漏洞已修复
- PR#15~#19 全部待审核未合并

### Decisions Kept
- 测试 conftest 必须在导入 app 前设置 DATABASE_URL=sqlite（避免 PostgreSQL 依赖）
- 前端字段名统一使用 snake_case（与后端 API 一致）
- API 层参数必须使用已定义的 TypeScript 类型，禁止 Record<string, unknown>
- 邮件发送统一使用 EmailService 抽象层（支持 SMTP/Gmail/Outlook）
- 面向非技术老板汇报：讲能做什么、做了多少、差什么能上线、值多少，不讲技术细节

### Invalidated Decisions
- 原 test_api.py 使用 PostgreSQL 直连（已改为 SQLite）
- AutoSenderSkill 使用 raw smtplib（已改为 EmailService）
- 原总体进度 98% 过于乐观（已修正为 65-70%）

### Open TODO
- 前端零测试覆盖问题（P0，3-5 天）
- 生产部署未开始（P0，5-7 天）
- ai_provider.py 无测试覆盖（P0，1-2 天）
- 钉钉集成空壳（P1，2-3 天）
- 3/5 Celery 任务骨架（P1，2-3 天）
- 前端 44 个 API 缺口未调用（P1，3-5 天）
- AI 智能化仅 10%（P2，10-15 天）
- 中英文混用无 i18n（P2，3-5 天）

### Carry Forward
- 核心业务链路端到端完整：客户管理→话术生成→邮件/WhatsApp发送→AI对话回复→统计分析
- MVP 上线预估 2-3 周，完整功能版本 5-6 周
- 后端测试全部通过（178 passed），可作为 CI 基线
- 前端 TypeScript 检查通过，类型系统已规范化
- CI/CD 流程已配置，push 到 dev/* 或 PR 到 master 自动触发
- 前端 21 个页面全部完成（M1 100%）
- 19 个 PR 全部待审核未合并，合并流程需推进
