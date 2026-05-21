"""
认证相关 API
"""
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.db import get_db
from app.core.security import get_current_active_user
from app.schemas.auth import UserCreate, UserUpdate, UserResponse, Token, LoginRequest, PasswordChange
from app.services.auth_service import AuthService

router = APIRouter()


@router.post("/register", response_model=UserResponse)
async def register(user: UserCreate, db: Session = Depends(get_db)):
    return AuthService.register(db, user.username, user.email, user.password, user.full_name)


@router.post("/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    return AuthService.login(db, form_data.username, form_data.password)


@router.post("/login/json", response_model=Token)
async def login_json(request: LoginRequest, db: Session = Depends(get_db)):
    return AuthService.login(db, request.username, request.password)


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
async def refresh_token(token: str, db: Session = Depends(get_db)):
    return AuthService.refresh(db, token)


@router.post("/change-password")
async def change_password(
    data: PasswordChange,
    current_user=Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    AuthService.change_password(db, current_user, data.current_password, data.new_password)
    return {"message": "Password changed successfully"}
