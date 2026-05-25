"""
认证相关 API
"""
from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel
from sqlalchemy.orm import Session
from slowapi import Limiter
from slowapi.util import get_remote_address

from app.db import get_db
from app.core.security import get_current_active_user
from app.schemas.auth import UserCreate, UserUpdate, UserResponse, Token, LoginRequest, PasswordChange
from app.services.auth_service import AuthService

router = APIRouter()
limiter = Limiter(key_func=get_remote_address)


class RefreshTokenRequest(BaseModel):
    token: str


@router.post("/register", response_model=UserResponse)
@limiter.limit("5/minute")
async def register(request: Request, user: UserCreate, db: Session = Depends(get_db)):
    return AuthService.register(db, user.username, user.email, user.password, user.full_name)


@router.post("/login", response_model=Token)
@limiter.limit("10/minute")
async def login(request: Request, form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    return AuthService.login(db, form_data.username, form_data.password)


@router.post("/login/json", response_model=Token)
@limiter.limit("10/minute")
async def login_json(request: Request, request_body: LoginRequest, db: Session = Depends(get_db)):
    return AuthService.login(db, request_body.username, request_body.password)


@router.get("/me", response_model=UserResponse)
async def get_me(current_user=Depends(get_current_active_user)):
    return current_user


@router.put("/me", response_model=UserResponse)
async def update_me(
    user_update: UserUpdate,
    current_user=Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    return AuthService.update_user(db, current_user, **user_update.model_dump(exclude_unset=True))


@router.post("/refresh", response_model=Token)
@limiter.limit("20/minute")
async def refresh_token(request: Request, body: RefreshTokenRequest, db: Session = Depends(get_db)):
    return AuthService.refresh(db, body.token)


@router.post("/change-password")
@limiter.limit("5/minute")
async def change_password(
    request: Request,
    data: PasswordChange,
    current_user=Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    AuthService.change_password(db, current_user, data.current_password, data.new_password)
    return {"message": "Password changed successfully"}
