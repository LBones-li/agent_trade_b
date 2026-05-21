"""
表格操作 API
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db import get_db
from app.core.security import get_current_active_user
from app.schemas.spreadsheet import (
    SheetReadRequest,
    SheetWriteRequest,
    SheetAppendRequest,
    SheetExportRequest,
    SheetReadResponse,
    SheetWriteResponse,
    SheetExportResponse,
)
from app.integrations.spreadsheet import get_spreadsheet_service

router = APIRouter()


@router.post("/read", response_model=SheetReadResponse)
async def read_sheet(
    request: SheetReadRequest,
    current_user=Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """读取表格数据"""
    service = get_spreadsheet_service("google_sheets")
    values = await service.read_sheet(
        spreadsheet_id=request.spreadsheet_id,
        sheet_name=request.sheet_name,
        range_str=request.range,
    )
    return SheetReadResponse(values=values, row_count=len(values))


@router.post("/write", response_model=SheetWriteResponse)
async def write_sheet(
    request: SheetWriteRequest,
    current_user=Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """写入表格数据"""
    service = get_spreadsheet_service("google_sheets")
    result = await service.write_sheet(
        spreadsheet_id=request.spreadsheet_id,
        sheet_name=request.sheet_name,
        range_str=request.range,
        values=request.values,
    )
    return SheetWriteResponse(**result)


@router.post("/append", response_model=SheetWriteResponse)
async def append_rows(
    request: SheetAppendRequest,
    current_user=Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """追加行数据"""
    service = get_spreadsheet_service("google_sheets")
    result = await service.append_rows(
        spreadsheet_id=request.spreadsheet_id,
        sheet_name=request.sheet_name,
        values=request.values,
    )
    return SheetWriteResponse(**result)


@router.post("/export", response_model=SheetExportResponse)
async def export_to_sheet(
    request: SheetExportRequest,
    current_user=Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """导出数据到表格"""
    service = get_spreadsheet_service("google_sheets")
    result = await service.export_to_sheet(
        spreadsheet_id=request.spreadsheet_id,
        sheet_name=request.sheet_name,
        data=request.data,
    )
    return SheetExportResponse(**result)
