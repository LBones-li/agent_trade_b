"""
自定义异常类
"""
from typing import Optional, Any, Dict


class AppException(Exception):
    def __init__(
        self,
        message: str,
        status_code: int = 500,
        detail: Optional[str] = None,
        code: Optional[str] = None,
    ):
        self.message = message
        self.status_code = status_code
        self.detail = detail
        self.code = code


class NotFoundException(AppException):
    def __init__(self, resource: str, resource_id: Any = None):
        detail = f"{resource} not found" if resource_id is None else f"{resource} '{resource_id}' not found"
        super().__init__(message=detail, status_code=404, code="NOT_FOUND")


class ValidationException(AppException):
    def __init__(self, message: str, detail: Optional[str] = None):
        super().__init__(message=message, status_code=422, detail=detail, code="VALIDATION_ERROR")


class AuthenticationException(AppException):
    def __init__(self, message: str = "Could not validate credentials"):
        super().__init__(message=message, status_code=401, code="AUTH_ERROR")


class AuthorizationException(AppException):
    def __init__(self, message: str = "Not enough permissions"):
        super().__init__(message=message, status_code=403, code="FORBIDDEN")


class ConflictException(AppException):
    def __init__(self, message: str, detail: Optional[str] = None):
        super().__init__(message=message, status_code=409, detail=detail, code="CONFLICT")
