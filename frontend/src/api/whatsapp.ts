import { api } from './index'
import type {
  WhatsAppTextRequest,
  WhatsAppTemplateRequest,
  WhatsAppMediaRequest,
  WhatsAppLocationRequest,
  WhatsAppContactRequest,
  WhatsAppBulkRequest,
} from '../types/whatsapp'

export const whatsappApi = {
  sendText: (data: WhatsAppTextRequest) =>
    api.post('/api/v1/whatsapp/send', data).then((r) => r.data),
  sendTemplate: (data: WhatsAppTemplateRequest) =>
    api.post('/api/v1/whatsapp/send-template', data).then((r) => r.data),
  sendMedia: (data: WhatsAppMediaRequest) =>
    api.post('/api/v1/whatsapp/send-media', data).then((r) => r.data),
  sendLocation: (data: WhatsAppLocationRequest) =>
    api.post('/api/v1/whatsapp/send-location', data).then((r) => r.data),
  sendContact: (data: WhatsAppContactRequest) =>
    api.post('/api/v1/whatsapp/send-contact', data).then((r) => r.data),
  sendBulk: (data: WhatsAppBulkRequest) =>
    api.post('/api/v1/whatsapp/send-bulk', data).then((r) => r.data),
  history: (params?: Record<string, unknown>) =>
    api.get('/api/v1/whatsapp/history', { params }).then((r) => r.data),
}
