"""
管理后台API
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.orm import Session

from app.db import get_db
from app.models.database import User, Account, TaskQueue
from app.models.schemas import (
    UserCreate, UserResponse, AccountCreate, AccountUpdate, AccountResponse
)
from app.api.v1.auth import get_current_active_user


class AdminUserUpdate(BaseModel):
    full_name: Optional[str] = Field(None, max_length=100)
    email: Optional[EmailStr] = None
    is_active: Optional[bool] = None
    is_superuser: Optional[bool] = None

router = APIRouter()


def _require_admin(user: User):
    """检查管理员权限"""
    if not user.is_superuser:
        raise HTTPException(status_code=403, detail="Admin access required")


@router.get("/users", response_model=List[UserResponse])
async def list_users(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """列出所有用户（管理员）"""
    _require_admin(current_user)
    return db.query(User).all()


@router.post("/users", response_model=UserResponse)
async def create_user(
    user: UserCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """创建用户（管理员）"""
    _require_admin(current_user)

    existing = db.query(User).filter(
        (User.username == user.username) | (User.email == user.email)
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Username or email already exists")

    from app.api.v1.auth import get_password_hash

    db_user = User(
        username=user.username,
        email=user.email,
        full_name=user.full_name,
        hashed_password=get_password_hash(user.password),
        role="user"
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)

    return db_user


@router.get("/users/{user_id}", response_model=UserResponse)
async def get_user(
    user_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """获取用户详情（管理员）"""
    _require_admin(current_user)

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.put("/users/{user_id}", response_model=UserResponse)
async def update_user(
    user_id: int,
    body: AdminUserUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """更新用户（管理员）"""
    _require_admin(current_user)

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if body.full_name is not None:
        user.full_name = body.full_name
    if body.email is not None:
        user.email = body.email
    if body.is_active is not None:
        user.is_active = body.is_active
    if body.is_superuser is not None:
        user.is_superuser = body.is_superuser

    db.commit()
    db.refresh(user)
    return user


@router.delete("/users/{user_id}")
async def delete_user(
    user_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """删除用户（管理员）"""
    _require_admin(current_user)

    if user_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot delete yourself")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    db.delete(user)
    db.commit()
    return {"message": "User deleted"}


@router.get("/accounts", response_model=List[AccountResponse])
async def list_accounts(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """列出所有账号"""
    query = db.query(Account)

    if not current_user.is_superuser:
        query = query.filter(Account.user_id == current_user.id)

    accounts = query.all()
    return accounts


@router.post("/accounts", response_model=AccountResponse)
async def create_account(
    account: AccountCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """创建账号"""
    # Check for duplicates
    existing = db.query(Account).filter(
        Account.email == account.email,
        Account.account_type == account.account_type
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Account already exists")

    db_account = Account(
        user_id=current_user.id,
        account_type=account.account_type,
        name=account.name,
        email=account.email,
        phone_number=account.phone_number,
        credentials_json=account.credentials,
        daily_limit=account.daily_limit,
        today_sent=0
    )
    db.add(db_account)
    db.commit()
    db.refresh(db_account)

    return db_account


@router.get("/accounts/{account_id}", response_model=AccountResponse)
async def get_account(
    account_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """获取账号详情"""
    query = db.query(Account).filter(Account.id == account_id)

    if not current_user.is_superuser:
        query = query.filter(Account.user_id == current_user.id)

    account = query.first()

    if not account:
        raise HTTPException(status_code=404, detail="Account not found")

    return account


@router.put("/accounts/{account_id}", response_model=AccountResponse)
async def update_account(
    account_id: int,
    account_update: AccountUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """更新账号"""
    query = db.query(Account).filter(Account.id == account_id)

    if not current_user.is_superuser:
        query = query.filter(Account.user_id == current_user.id)

    account = query.first()

    if not account:
        raise HTTPException(status_code=404, detail="Account not found")

    update_data = account_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        if key == "credentials":
            account.credentials_json = value
        else:
            setattr(account, key, value)

    db.commit()
    db.refresh(account)

    return account


@router.delete("/accounts/{account_id}")
async def delete_account(
    account_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """删除账号"""
    query = db.query(Account).filter(Account.id == account_id)

    if not current_user.is_superuser:
        query = query.filter(Account.user_id == current_user.id)

    account = query.first()

    if not account:
        raise HTTPException(status_code=404, detail="Account not found")

    db.delete(account)
    db.commit()

    return {"message": "Account deleted"}


@router.get("/tasks")
async def list_tasks(
    status: str = None,
    task_type: str = None,
    limit: int = Query(50, ge=1, le=100),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """列出任务（管理员）"""
    _require_admin(current_user)
    query = db.query(TaskQueue)

    if status:
        query = query.filter(TaskQueue.status == status)
    if task_type:
        query = query.filter(TaskQueue.task_type == task_type)

    tasks = query.order_by(TaskQueue.created_at.desc()).limit(limit).all()

    return {
        "tasks": [
            {
                "id": str(t.id),
                "task_type": t.task_type,
                "status": t.status.value if t.status else None,
                "created_at": t.created_at.isoformat() if t.created_at else None,
                "scheduled_at": t.scheduled_at.isoformat() if t.scheduled_at else None,
                "executed_at": t.executed_at.isoformat() if t.executed_at else None,
                "error_msg": t.error_msg
            }
            for t in tasks
        ]
    }


@router.post("/system/restart")
async def restart_system(
    current_user: User = Depends(get_current_active_user)
):
    """重启系统（管理员）"""
    _require_admin(current_user)

    # In production, this would trigger a restart
    return {"message": "System restart initiated"}


@router.get("/system/health")
async def system_health(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """系统健康检查（管理员）"""
    _require_admin(current_user)

    import redis
    from sqlalchemy import text
    from app.config import settings

    # Check database
    db_ok = False
    try:
        db.execute(text("SELECT 1"))
        db_ok = True
    except Exception:
        pass

    # Check Redis
    redis_ok = False
    r = None
    try:
        r = redis.from_url(settings.REDIS_URL)
        r.ping()
        redis_ok = True
    except Exception:
        pass
    finally:
        if r is not None:
            try:
                r.close()
            except Exception:
                pass

    return {
        "status": "healthy" if db_ok and redis_ok else "degraded",
        "database": "ok" if db_ok else "error",
        "redis": "ok" if redis_ok else "error",
    }


@router.get("/system/stats")
async def system_stats(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """系统统计（管理员）"""
    _require_admin(current_user)

    from sqlalchemy import func
    from app.models.database import Customer, Conversation, OutreachLog

    users_count = db.query(func.count(User.id)).scalar()
    customers_count = db.query(func.count(Customer.id)).scalar()
    conversations_count = db.query(func.count(Conversation.id)).scalar()
    outreach_count = db.query(func.count(OutreachLog.id)).scalar()

    return {
        "users": users_count,
        "customers": customers_count,
        "conversations": conversations_count,
        "outreach_logs": outreach_count,
    }
