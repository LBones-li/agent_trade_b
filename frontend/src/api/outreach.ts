import { api } from './index'
import type { OutreachCreate } from '../types/outreach'

export const outreachApi = {
  list: (params?: Record<string, unknown>) =>
    api.get('/api/v1/outreach', { params }).then((r) => r.data),
  get: (id: string) =>
    api.get(`/api/v1/outreach/${id}`).then((r) => r.data),
  create: (data: OutreachCreate) =>
    api.post('/api/v1/outreach', data).then((r) => r.data),
  updateStatus: (id: string, status: string) =>
    api.patch(`/api/v1/outreach/${id}/status`, null, { params: { status } }).then((r) => r.data),
  stats: (params?: Record<string, unknown>) =>
    api.get('/api/v1/outreach/stats', { params }).then((r) => r.data),
}
