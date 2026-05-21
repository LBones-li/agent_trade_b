"""
表格相关 Schema
"""
from typing import Optional, List, Any, Dict
from pydantic import BaseModel, Field


class SheetReadRequest(BaseModel):
    spreadsheet_id: str = Field(..., description="表格ID")
    sheet_name: Optional[str] = Field(default=None, description="工作表名称")
    range: Optional[str] = Field(default=None, description="读取范围（如 A1:Z100）")


class SheetWriteRequest(BaseModel):
    spreadsheet_id: str = Field(..., description="表格ID")
    sheet_name: str = Field(..., description="工作表名称")
    range: str = Field(..., description="写入范围（如 A1）")
    values: List[List[str]] = Field(..., min_length=1, description="数据（二维数组）")


class SheetAppendRequest(BaseModel):
    spreadsheet_id: str = Field(..., description="表格ID")
    sheet_name: str = Field(..., description="工作表名称")
    values: List[List[str]] = Field(..., min_length=1, description="数据（二维数组）")


class SheetExportRequest(BaseModel):
    spreadsheet_id: str = Field(..., description="表格ID")
    sheet_name: str = Field(..., description="工作表名称")
    data: List[Dict[str, Any]] = Field(..., min_length=1, description="数据（字典列表）")


class SheetReadResponse(BaseModel):
    values: List[List[str]]
    row_count: int


class SheetWriteResponse(BaseModel):
    success: bool
    updated_rows: Optional[int] = None
    error: Optional[str] = None


class SheetExportResponse(BaseModel):
    success: bool
    rows: int
    error: Optional[str] = None
