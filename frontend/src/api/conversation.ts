import { api } from './index'
import type { Conversation, ConversationListItem, Message } from '../types/conversation'

export interface PaginatedResponse<T> {
  items: T[]
  total: number
}

export const conversationApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<ConversationListItem> | ConversationListItem[]>('/api/v1/conversations', { params }).then((r) => r.data),
  get: (id: string) => api.get<Conversation & { messages: Message[] }>(`/api/v1/conversations/${id}`).then((r) => r.data),
  sendMessage: (id: string, content: string) =>
    api.post<Message>(`/api/v1/conversations/${id}/messages`, { content }).then((r) => r.data),
  takeover: (id: string) =>
    api.post<Conversation>(`/api/v1/conversations/${id}/takeover`).then((r) => r.data),
  release: (id: string) =>
    api.post<Conversation>(`/api/v1/conversations/${id}/release`).then((r) => r.data),
}
