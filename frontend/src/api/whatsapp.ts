import { api } from './index'
import type {
  WhatsAppTextRequest,
  WhatsAppTemplateRequest,
  WhatsAppMediaRequest,
  WhatsAppLocationRequest,
  WhatsAppContactRequest,
  WhatsAppBulkRequest,
} from '../types/whatsapp'
import type { OutreachLog } from '../types/outreach'

export interface BulkSendResponse {
  total: number
  success_count: number
  failed_count: number
}

export const whatsappApi = {
  sendText: (data: WhatsAppTextRequest) =>
    api.post<OutreachLog>('/api/v1/whatsapp/send', data).then((r) => r.data),
  sendTemplate: (data: WhatsAppTemplateRequest) =>
    api.post<OutreachLog>('/api/v1/whatsapp/send-template', data).then((r) => r.data),
  sendMedia: (data: WhatsAppMediaRequest) =>
    api.post<OutreachLog>('/api/v1/whatsapp/send-media', data).then((r) => r.data),
  sendLocation: (data: WhatsAppLocationRequest) =>
    api.post<OutreachLog>('/api/v1/whatsapp/send-location', data).then((r) => r.data),
  sendContact: (data: WhatsAppContactRequest) =>
    api.post<OutreachLog>('/api/v1/whatsapp/send-contact', data).then((r) => r.data),
  sendBulk: (data: WhatsAppBulkRequest) =>
    api.post<BulkSendResponse>('/api/v1/whatsapp/send-bulk', data).then((r) => r.data),
  history: (params?: Record<string, unknown>) =>
    api.get<{ items: OutreachLog[]; total: number }>('/api/v1/whatsapp/history', { params }).then((r) => r.data),
}
