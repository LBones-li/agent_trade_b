import { api } from './index'

export const conversationApi = {
  list: (params?: Record<string, unknown>) =>
    api.get('/api/v1/conversations', { params }).then((r) => r.data),
  get: (id: string) => api.get(`/api/v1/conversations/${id}`).then((r) => r.data),
  sendMessage: (id: string, content: string) =>
    api.post(`/api/v1/conversations/${id}/messages`, { content }).then((r) => r.data),
  takeover: (id: string) =>
    api.post(`/api/v1/conversations/${id}/takeover`).then((r) => r.data),
  release: (id: string) =>
    api.post(`/api/v1/conversations/${id}/release`).then((r) => r.data),
}
