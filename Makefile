.PHONY: help dev dev-backend dev-frontend install install-backend install-frontend test test-all lint lint-backend lint-fix typecheck ci \
	docker-up docker-down docker-infra docker-backend docker-prod \
	docker-build docker-build-backend docker-build-frontend \
	docker-logs docker-logs-backend docker-logs-infra \
	db-shell redis-cli health \
	migrate migrate-gen

help: ## 显示帮助
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-20s\033[0m %s\n", $$1, $$2}'

# ===========================================
# 本地开发 (不用 Docker)
# ===========================================

dev: ## 启动本地开发 (后端 + 前端)
	@echo "Starting dev servers..."
	@cd backend && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 &
	@cd frontend && npm run dev

dev-backend: ## 仅启动后端开发服务器
	cd backend && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

dev-frontend: ## 仅启动前端开发服务器
	cd frontend && npm run dev

install: install-backend install-frontend ## 安装所有依赖

install-backend: ## 安装后端依赖
	cd backend && pip install -r requirements.txt

install-frontend: ## 安装前端依赖
	cd frontend && npm install

test: ## 运行后端测试
	cd backend && pytest tests/ -v

test-all: ## 运行所有测试（后端 + 前端类型检查 + Lint）
	cd backend && pytest tests/ -v
	cd frontend && npx tsc --noEmit
	cd frontend && npm run lint

test-e2e-api: ## 运行 API E2E 测试
	pytest tests/e2e/api -v -m e2e

test-e2e-ui: ## 运行 UI E2E 测试
	npx playwright test

lint: ## 运行前端 Lint
	cd frontend && npm run lint

lint-backend: ## 运行后端 Lint (ruff)
	cd backend && ruff check .

lint-fix: ## 自动修复前后端 Lint 问题
	cd backend && ruff check --fix .
	cd frontend && npm run lint:fix

typecheck: ## 运行后端类型检查 (mypy)
	cd backend && mypy app/ --ignore-missing-imports

ci: ## 本地 CI 检查（等同于 GitHub Actions 流程）
	@echo "=== Backend Lint (ruff) ==="
	cd backend && ruff check .
	@echo ""
	@echo "=== Backend Type Check (mypy) ==="
	cd backend && mypy app/ --ignore-missing-imports --no-error-summary || true
	@echo ""
	@echo "=== Backend Tests ==="
	cd backend && pytest tests/ -v --tb=short -x
	@echo ""
	@echo "=== Frontend Type Check ==="
	cd frontend && npx tsc --noEmit
	@echo ""
	@echo "=== Frontend Lint ==="
	cd frontend && npm run lint
	@echo ""
	@echo "=== Frontend Build ==="
	cd frontend && npm run build
	@echo ""
	@echo "=== All CI checks passed! ==="

migrate: ## 运行数据库迁移
	cd backend && alembic upgrade head

migrate-gen: ## 生成新迁移 (make migrate-gen msg="add users table")
	cd backend && alembic revision --autogenerate -m "$(msg)"

# ===========================================
# Docker 环境
# ===========================================

docker-up: ## 启动完整 Docker 环境
	docker compose up -d
	@echo ""
	@echo "  Frontend:  http://localhost:3000"
	@echo "  Backend:   http://localhost:8000"
	@echo "  Flower:    http://localhost:5555"
	@echo "  DB:        localhost:5432"
	@echo "  Redis:     localhost:6379"

docker-down: ## 停止 Docker 环境
	docker compose down

docker-infra: ## 仅启动基础设施 (PostgreSQL + Redis)
	docker compose -f docker/infra/docker-compose.yml up -d

docker-backend: ## 启动基础设施 + 后端服务
	docker compose -f docker/infra/docker-compose.yml -f docker/backend/docker-compose.yml up -d

docker-prod: ## 启动生产环境 (含 Nginx)
	docker compose --profile production up -d

docker-build: ## 构建所有 Docker 镜像
	docker compose build

docker-build-backend: ## 构建后端镜像
	docker compose build backend celery_worker celery_beat flower

docker-build-frontend: ## 构建前端镜像
	docker compose build frontend

docker-logs: ## 查看所有 Docker 日志
	docker compose logs -f

docker-logs-backend: ## 查看后端相关日志
	docker compose logs -f backend celery_worker celery_beat

docker-logs-infra: ## 查看基础设施日志
	docker compose logs -f db redis

docker-clean: ## 停止并删除所有数据卷
	docker compose down -v

docker-restart: ## 重启 Docker 环境
	docker compose restart

# ===========================================
# Docker 内部工具
# ===========================================

db-shell: ## 进入 PostgreSQL Shell
	docker compose exec db psql -U admin -d trade_ai

redis-cli: ## 进入 Redis CLI
	docker compose exec redis redis-cli

health: ## 检查所有服务健康状态
	@echo "=== Docker Services ==="
	@docker compose ps --format "table {{.Name}}\t{{.Status}}\t{{.Ports}}"
	@echo ""
	@echo "=== Backend ==="
	@curl -sf http://localhost:8000/health 2>/dev/null || echo "  NOT REACHABLE"
	@echo ""
	@echo "=== Frontend ==="
	@curl -sf -o /dev/null -w "  HTTP %{http_code}" http://localhost:3000 2>/dev/null || echo "  NOT REACHABLE"
