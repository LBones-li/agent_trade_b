"""
认证服务层
"""
from datetime import datetime
from sqlalchemy.orm import Session

from app.models.user import User
from app.core.security import verify_password, get_password_hash, create_access_token, create_refresh_token
from app.core.exceptions import AuthenticationException, ConflictException, NotFoundException


class AuthService:
    @staticmethod
    def register(db: Session, username: str, email: str, password: str, full_name: str = None) -> User:
        existing = db.query(User).filter(
            (User.username == username) | (User.email == email)
        ).first()
        if existing:
            raise ConflictException("Username or email already registered")

        user = User(
            username=username,
            email=email,
            full_name=full_name,
            hashed_password=get_password_hash(password),
        )
        db.add(user)
        try:
            db.commit()
        except Exception:
            db.rollback()
            raise
        db.refresh(user)
        return user

    @staticmethod
    def login(db: Session, username: str, password: str) -> dict:
        user = db.query(User).filter(User.username == username).first()
        if not user or not verify_password(password, user.hashed_password):
            raise AuthenticationException("Incorrect username or password")

        user.last_login = datetime.utcnow()
        try:
            db.commit()
        except Exception:
            db.rollback()
            raise

        return {
            "access_token": create_access_token(data={"sub": str(user.id)}),
            "refresh_token": create_refresh_token(data={"sub": str(user.id)}),
            "token_type": "bearer",
        }

    @staticmethod
    def refresh(db: Session, token: str) -> dict:
        from app.core.security import decode_token
        payload = decode_token(token)
        user_id = payload.get("sub")
        if user_id is None:
            raise AuthenticationException("Invalid token")

        user = db.query(User).filter(User.id == int(user_id)).first()
        if not user:
            raise AuthenticationException("Invalid token")

        return {
            "access_token": create_access_token(data={"sub": str(user.id)}),
            "refresh_token": create_refresh_token(data={"sub": str(user.id)}),
            "token_type": "bearer",
        }

    ALLOWED_UPDATE_FIELDS = {"email", "full_name"}

    @staticmethod
    def update_user(db: Session, user: User, **kwargs) -> User:
        for key, value in kwargs.items():
            if key in AuthService.ALLOWED_UPDATE_FIELDS and value is not None:
                setattr(user, key, value)
        try:
            db.commit()
        except Exception:
            db.rollback()
            raise
        db.refresh(user)
        return user

    @staticmethod
    def change_password(db: Session, user: User, current_password: str, new_password: str) -> None:
        if not verify_password(current_password, user.hashed_password):
            raise AuthenticationException("Current password is incorrect")
        user.hashed_password = get_password_hash(new_password)
        try:
            db.commit()
        except Exception:
            db.rollback()
            raise
