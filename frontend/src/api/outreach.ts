import { api } from './index'
import type { OutreachLog, OutreachCreate, OutreachStats } from '../types/outreach'

export interface PaginatedResponse<T> {
  items: T[]
  total: number
}

export const outreachApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<OutreachLog> | OutreachLog[]>('/api/v1/outreach', { params }).then((r) => r.data),
  get: (id: string) =>
    api.get<OutreachLog>(`/api/v1/outreach/${id}`).then((r) => r.data),
  create: (data: OutreachCreate) =>
    api.post<OutreachLog>('/api/v1/outreach', data).then((r) => r.data),
  updateStatus: (id: string, status: string) =>
    api.patch<OutreachLog>(`/api/v1/outreach/${id}/status`, null, { params: { status } }).then((r) => r.data),
  stats: (params?: Record<string, unknown>) =>
    api.get<OutreachStats>('/api/v1/outreach/stats', { params }).then((r) => r.data),
}
