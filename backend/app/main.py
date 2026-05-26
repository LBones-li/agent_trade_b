"""
FastAPI应用入口
"""
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
import uvicorn

from app.config import settings
from app.db import init_db
from app.core.agent import get_agent
from app.core.middleware import register_exception_handlers, register_middleware

limiter = Limiter(key_func=get_remote_address, default_limits=["200/minute"])


@asynccontextmanager
async def lifespan(app: FastAPI):
    print(f"Starting {settings.APP_NAME} v{settings.APP_VERSION}...")
    init_db()

    if not settings.START_MINIMAL:
        import app.skills  # noqa
        agent = get_agent()
        from app.core.skill_base import SkillRegistry
        skills = SkillRegistry.list_all()
        print(f"Registered {len(skills)} skills:")
        for name, skill_class in skills.items():
            print(f"  - {name}: {skill_class.display_name}")
            agent.register_skill(skill_class())

    yield
    print("Shutting down...")


app = FastAPI(
    title=settings.APP_NAME,
    description="AI-powered B2B customer acquisition and automation system",
    version=settings.APP_VERSION,
    lifespan=lifespan,
)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept", "Origin", "X-Requested-With"],
)

register_exception_handlers(app)
register_middleware(app)


@app.get("/health")
async def health_check():
    return {"status": "healthy", "app": settings.APP_NAME, "version": settings.APP_VERSION}


@app.get("/")
async def root():
    return {"name": settings.APP_NAME, "version": settings.APP_VERSION, "message": "Trade AI Agent API is running"}


from app.api.v1 import auth, workflow, skill, customer, conversation, stats, admin, email, whatsapp, spreadsheet, outreach

app.include_router(auth.router, prefix="/api/v1/auth", tags=["Authentication"])
app.include_router(workflow.router, prefix="/api/v1/workflows", tags=["Workflows"])
app.include_router(skill.router, prefix="/api/v1/skills", tags=["Skills"])
app.include_router(customer.router, prefix="/api/v1/customers", tags=["Customers"])
app.include_router(conversation.router, prefix="/api/v1/conversations", tags=["Conversations"])
app.include_router(stats.router, prefix="/api/v1/stats", tags=["Statistics"])
app.include_router(admin.router, prefix="/api/v1/admin", tags=["Admin"])
app.include_router(email.router, prefix="/api/v1/email", tags=["Email"])
app.include_router(whatsapp.router, prefix="/api/v1/whatsapp", tags=["WhatsApp"])
app.include_router(spreadsheet.router, prefix="/api/v1/spreadsheet", tags=["Spreadsheet"])
app.include_router(outreach.router, prefix="/api/v1/outreach", tags=["Outreach"])


def main():
    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
        log_level=settings.LOG_LEVEL.lower(),
    )


if __name__ == "__main__":
    main()
