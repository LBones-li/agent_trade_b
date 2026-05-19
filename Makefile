.PHONY: help dev dev-backend dev-frontend install install-backend install-frontend test lint docker-up docker-down migrate migrate-gen

help:
	@echo "Available commands:"
	@echo "  make dev              - Start backend + frontend dev servers"
	@echo "  make dev-backend      - Start backend dev server"
	@echo "  make dev-frontend     - Start frontend dev server"
	@echo "  make install          - Install all dependencies"
	@echo "  make install-backend  - Install backend dependencies"
	@echo "  make install-frontend - Install frontend dependencies"
	@echo "  make test             - Run backend tests"
	@echo "  make lint             - Run linters"
	@echo "  make docker-up        - Start Docker services"
	@echo "  make docker-down      - Stop Docker services"
	@echo "  make migrate          - Run database migrations"
	@echo "  make migrate-gen      - Generate new migration"

dev:
	@echo "Starting dev servers..."
	@cd backend && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 &
	@cd frontend && npm run dev

dev-backend:
	cd backend && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

dev-frontend:
	cd frontend && npm run dev

install: install-backend install-frontend

install-backend:
	cd backend && pip install -r requirements.txt

install-frontend:
	cd frontend && npm install

test:
	cd backend && pytest tests/ -v

lint:
	cd frontend && npm run lint

docker-up:
	docker-compose up -d

docker-down:
	docker-compose down

migrate:
	cd backend && alembic upgrade head

migrate-gen:
	cd backend && alembic revision --autogenerate -m "$(msg)"
