import { api } from './index'

export const spreadsheetApi = {
  read: (data: { spreadsheet_id: string; sheet_name?: string; range?: string }) =>
    api.post('/api/v1/spreadsheet/read', data).then((r) => r.data),
  write: (data: { spreadsheet_id: string; sheet_name: string; range: string; values: string[][] }) =>
    api.post('/api/v1/spreadsheet/write', data).then((r) => r.data),
  append: (data: { spreadsheet_id: string; sheet_name: string; values: string[][] }) =>
    api.post('/api/v1/spreadsheet/append', data).then((r) => r.data),
  export: (data: { spreadsheet_id: string; sheet_name: string; data: Record<string, unknown>[] }) =>
    api.post('/api/v1/spreadsheet/export', data).then((r) => r.data),
}
