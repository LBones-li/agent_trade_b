import { api } from './index'
import type { EmailSendRequest, EmailBulkSendRequest } from '../types/email'
import type { OutreachLog } from '../types/outreach'

export interface BulkSendResponse {
  total: number
  success_count: number
  failed_count: number
}

export const emailApi = {
  send: (data: EmailSendRequest) =>
    api.post<OutreachLog>('/api/v1/email/send', data).then((r) => r.data),
  sendBulk: (data: EmailBulkSendRequest) =>
    api.post<BulkSendResponse>('/api/v1/email/send-bulk', data).then((r) => r.data),
  history: (params?: Record<string, unknown>) =>
    api.get<{ items: OutreachLog[]; total: number }>('/api/v1/email/history', { params }).then((r) => r.data),
}
