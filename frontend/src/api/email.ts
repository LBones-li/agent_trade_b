import { api } from './index'
import type { EmailSendRequest, EmailBulkSendRequest } from '../types/email'

export const emailApi = {
  send: (data: EmailSendRequest) =>
    api.post('/api/v1/email/send', data).then((r) => r.data),
  sendBulk: (data: EmailBulkSendRequest) =>
    api.post('/api/v1/email/send-bulk', data).then((r) => r.data),
  history: (params?: Record<string, unknown>) =>
    api.get('/api/v1/email/history', { params }).then((r) => r.data),
}
