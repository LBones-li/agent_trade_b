# CLAUDE.md - 项目规范

## 底层工作流要求

- 每个开发者必须有独立分支，不允许直接往 master 提交代码
- 开发前必须拉取仓库最新代码：`git pull origin master`
- 代码提交流程：个人分支 → PR → Review 工程师审核测试 → 合并到 master
- Review 工程师负责 PR 的审查、测试和合并
- 分支命名：`dev/{用户名}`（如 `dev/fanfan`、`dev/lbones`）
- 详见 docs/工作流规范.md

## 常用命令

### 依赖安装

- 后端依赖: `cd backend && pip install -r requirements.txt`
- 前端依赖: `cd frontend && npm install`
- 全部安装: `make install`

### 本地开发

- 后端启动: `cd backend && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000`
- 前端启动: `cd frontend && npm run dev`
- 一键启动: `make dev`

### 编译与检查

- 前端编译: `cd frontend && npm run build`
- 前端类型检查: `cd frontend && npx tsc --noEmit`
- 前端 Lint: `cd frontend && npm run lint`

### 测试

- 后端单元测试: `cd backend && pytest tests/ -v`
- API E2E 测试: `pytest tests/e2e/api -v`
- UI E2E 测试: `npx playwright test`
- UI E2E 测试(有头): `npx playwright test --headed`
- UI E2E 测试(UI模式): `npx playwright test --ui`

### 数据库迁移

- 运行迁移: `cd backend && alembic upgrade head`
- 生成迁移: `cd backend && alembic revision --autogenerate -m "描述"`
- 一键迁移: `make migrate`

## Docker / 部署

- 基础设施启动: `make docker-infra`（仅 PostgreSQL + Redis）
- 后端服务启动: `make docker-backend`（含基础设施）
- 本地全栈启动: `make docker-up`
- 生产环境启动: `make docker-prod`（含 Nginx）
- 构建所有镜像: `make docker-build`
- 构建后端镜像: `docker compose build backend celery_worker celery_beat flower`
- 构建前端镜像: `docker compose build frontend`
- 查看所有日志: `make docker-logs`
- 查看后端日志: `make docker-logs-backend`
- 健康检查: `make health`
- 停止服务: `make docker-down`
- 清理数据卷: `make docker-clean`

### 数据库工具

- PostgreSQL Shell: `make db-shell`
- Redis CLI: `make redis-cli`

## 技术栈

- 后端: FastAPI + SQLAlchemy + Alembic + PostgreSQL 15 + Redis 7 + Celery
- 前端: React 18 + TypeScript + Vite 5 + Ant Design 5 + Zustand
- AI: LangChain + LangGraph + DashScope(通义千问) + OpenAI
- Python: 3.11+（需本地安装，确保 `python --version` 为 3.11+）
- Node.js: 18+（需本地安装，确保 `node --version` 正常）
- 测试: pytest（后端） + Playwright（E2E）

## 架构分层

```
backend/app/
├── api/v1/          # 路由层 - HTTP 接口定义
├── core/            # 核心层 - Agent、安全、中间件、工作流引擎
├── models/          # 模型层 - SQLAlchemy ORM 模型
├── schemas/         # Schema 层 - Pydantic 请求/响应模型
├── services/        # 服务层 - 业务逻辑
├── skills/          # 技能层 - AI Agent 技能实现
├── integrations/    # 集成层 - 第三方服务（邮件、WhatsApp、AI）
└── tasks/           # 任务层 - Celery 异步任务
```

## 环境配置

- 环境变量模板: `.env.example`（唯一提交的模板文件）
- 开发环境: `.env.dev`（从 `.env.example` 复制，gitignore）
- 环境选择: `APP_ENV=dev|staging|prod`（Docker Compose 和 Pydantic 共用）
- 初始化脚本: `scripts/init-env.sh`（一键生成 `.env.dev`）
- 配置加载: `backend/app/config.py`（从项目根目录读取 `.env.{APP_ENV}`）
- Docker 通过 YAML 锚点 `x-common-env` 统一注入环境变量，服务发现 URL（db/redis）自动覆盖 localhost
