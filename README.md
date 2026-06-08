# Trade AI Agent · 智能营销自动化平台

> 跨境电商 AI 智能营销助手 — 客户管理 · 多平台触达 · 可视化工作流 · AI 知识库
>
> Gitee: [LBones-li/agent_trade_b](https://gitee.com/LBones-li/agent_trade_b)

---

## 📋 项目概览

Trade AI Agent 是一个面向跨境电商的智能营销自动化平台，从社媒获客→数据清洗→AI 触达→智能回复→客户跟进→监控告警，实现全链路自动化。

### 技术栈

| 分层 | 技术 |
|------|------|
| **前端** | React 18 + TypeScript + Ant Design 5 + Zustand + ECharts + Vite 5 |
| **后端** | Python 3.11+ / FastAPI + SQLAlchemy + Alembic + Celery |
| **数据库** | PostgreSQL 15 + Redis 7 |
| **AI** | LangChain + LangGraph + DashScope(通义千问) + OpenAI API |
| **测试** | pytest（后端 178+ 测试）+ Playwright（E2E 212 测试） |
| **部署** | Docker Compose + Nginx + GitHub Actions CI/CD |

### 项目规模

| 指标 | 数据 |
|------|------|
| 前端页面 | 21 个视图 |
| 前端源码 | 59 文件 / ~7,000 行 TypeScript |
| 后端 API | 80+ 路由 |
| 后端测试 | 178+ 测试用例，全部通过 |
| PostgreSQL 表 | 12 张 |
| PR 数量 | 19 个（完整 Code Review 流程） |

---

## ✨ 核心功能

### 🖥️ 前端（21 页面）

| 模块 | 页面 | 说明 |
|------|------|------|
| **工作台** | Dashboard | KPI 卡片、趋势图、转化漏斗、高意向客户列表 |
| **客户管理** | 客户列表 / 客户详情 / 外联记录 | 多维度筛选、分页、CRUD |
| **对话中心** | 对话列表 / 对话详情 | 多平台消息历史（邮件/WhatsApp/社媒） |
| **营销触达** | 社媒抓取 / 邮件管理 / WhatsApp | 关键词拓客、批量发送、SMTP 配置 |
| **工作流** | 工作流列表 / 可视化编辑器 / 执行监控 | 拖拽式节点编辑、条件分支、暂停恢复 |
| **AI 知识库** | 知识库管理 / Skill 配置 | 文档入库、向量检索、技能开关 |
| **数据工具** | 表格管理 / 数据清洗 / 告警通知 | Google Sheets、清洗转换、多渠道告警 |
| **管理后台** | 用户管理 / 系统设置 | 用户 CRUD、角色管理、健康监控 |

### ⚙️ 后端引擎

- **Skill 系统**：14 个 AI 技能（社媒抓取/数据清洗/邮件发送/意图分析/RAG 等），支持注册/配置/编排
- **工作流引擎**：可视化编排 + 条件分支 + 暂停/恢复/取消 + 自动重试（指数退避）
- **多平台集成**：邮件（SMTP/Gmail/Outlook）、WhatsApp Business API、Google Sheets、飞书/钉钉
- **AI 能力**：LangChain + LangGraph 驱动，RAG 知识库（Chroma 向量库）

---

## 🚀 快速开始

### 环境要求

- Python 3.11+
- Node.js 18+
- Docker & Docker Compose（可选）

### 一键启动

```bash
make docker-up
```

### 本地开发

```bash
# 安装依赖
make install

# 启动基础设施（PostgreSQL + Redis）
make docker-infra

# 启动后端
cd backend && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# 启动前端
cd frontend && npm run dev
```

前端访问 `http://localhost:3000`，API 自动代理到 `http://127.0.0.1:8000`。

### 运行测试

```bash
# 后端全量测试
cd backend && pytest tests/ -v

# 前端类型检查（严格模式零报错）
cd frontend && npx tsc --noEmit

# E2E 测试
npx playwright test
```

---

## 🏗️ 项目结构

```
backend/app/
├── api/v1/           # 路由层 — HTTP 接口
├── core/             # 核心层 — Agent/安全/中间件/工作流引擎
├── models/           # 模型层 — SQLAlchemy ORM（12 张表）
├── schemas/          # Schema 层 — Pydantic 请求/响应模型
├── services/         # 服务层 — 业务逻辑
├── skills/           # 技能层 — 14 个 AI 技能
├── integrations/     # 集成层 — 第三方服务
└── tasks/            # 任务层 — Celery 异步任务

frontend/src/
├── api/              # 接口层 — Axios 封装（12 模块）
├── components/       # 公共组件（Dashboard/WorkflowEditor）
├── layouts/          # 布局（侧边栏 + 顶栏）
├── stores/           # 状态管理 — Zustand（5 Store）
├── types/            # TypeScript 类型定义（9 文件）
├── utils/            # 工具函数
└── views/            # 页面视图（21 个）

docs/                 # 项目文档
```

---

## 🔄 协作流程

本项目采用规范化的 Git 工作流：

1. **分支开发**：`dev/{用户名}` 功能分支
2. **Code Review**：每轮 PR 经过严格审查
3. **CI/CD 流水线**：push 触发 ESLint / ruff / mypy / 类型检查 / 测试
4. **合并规范**：Review 通过后合并到 master

累计 19 个 PR，涵盖架构重构、安全修复、功能开发、质量卡点建设。

### 关键 PR 示例

| PR | 内容 | 规模 |
|----|------|------|
| PR#15 | 质量卡点 + 安全修复 + 类型安全 | 38 文件 |
| PR#16 | 事务回滚 + Token 缓存 + 内存泄漏 + 竞态修复 | — |
| PR#17 | ESLint 配置 + 数据库迁移 + E2E 全量通过 | 212 测试 |

---

## 🛡️ 代码质量

- 全量代码审查（223 文件），修复 **20 个问题**（含 3 个 Critical 级越权漏洞）
- ESLint + Prettier + pre-commit hooks 质量卡点
- TypeScript 严格模式零报错
- 后端 178+ 测试全部通过
- E2E 212 测试用例全通过

---

## 📊 进度状态

| 阶段 | 进度 | 状态 |
|------|------|------|
| M1 基础设施 / Skill 系统 / 工作流引擎 / 前端 / CI/CD | 100% | ✅ 完成 |
| M2 多平台扩展 | 40% | 🔄 迭代中 |
| M3 智能化 | 10% | 📋 进行中 |

---

## 📄 文档

- [项目进度文档](docs/项目进度文档.md) — 完整开发历程与 PR 记录
- [第三方 API 部署教程](docs/第三方API部署教程手册.md) — 17 个服务接入指南
- [部署操作手册](docs/部署操作手册.md) — 环境配置与部署流程

---

## 功能截图

> （建议：本地运行 `npm run dev` 后截图替换此处）
>
> - Dashboard 数据大屏
> - 工作流可视化编辑器
> - 客户管理列表
> - WhatsApp / 邮件发送页面

---

## 📝 License

MIT
