import axios from 'axios'
import { message } from 'antd'
import { useAuthStore } from '../stores/auth'
import type { CustomerCreate, CustomerUpdate } from '../types/customer'
import type { WorkflowCreate, WorkflowUpdate } from '../types/workflow'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 30000,
})

// Request interceptor
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response) {
      const { status } = error.response

      if (status === 401 && useAuthStore.getState().token) {
        try {
          await useAuthStore.getState().logout()
          window.location.href = '/login'
        } catch {
          // ignore
        }
      }

      return Promise.reject(error)
    }

    message.error('网络错误，请检查连接')
    return Promise.reject(error)
  },
)

// Auth API
export const authApi = {
  login: (credentials: { username: string; password: string }) =>
    api.post('/api/v1/auth/login/json', credentials).then((r) => r.data),
  logout: () => api.post('/api/v1/auth/logout').then((r) => r.data),
  me: () => api.get('/api/v1/auth/me').then((r) => r.data),
  refresh: (refreshToken: string) =>
    api.post('/api/v1/auth/refresh', { refresh_token: refreshToken }).then((r) => r.data),
}

// Customer API
export const customerApi = {
  list: (params?: Record<string, unknown>) =>
    api.get('/api/v1/customers', { params }).then((r) => r.data),
  get: (id: string) => api.get(`/api/v1/customers/${id}`).then((r) => r.data),
  create: (data: CustomerCreate) =>
    api.post('/api/v1/customers', data).then((r) => r.data),
  update: (id: string, data: CustomerUpdate) =>
    api.put(`/api/v1/customers/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/api/v1/customers/${id}`).then((r) => r.data),
  highIntent: () => api.get('/api/v1/customers/high-intent').then((r) => r.data),
}

// Workflow API
export const workflowApi = {
  list: () => api.get('/api/v1/workflows').then((r) => r.data),
  get: (id: string) => api.get(`/api/v1/workflows/${id}`).then((r) => r.data),
  create: (data: WorkflowCreate) =>
    api.post('/api/v1/workflows', data).then((r) => r.data),
  update: (id: string, data: WorkflowUpdate) =>
    api.put(`/api/v1/workflows/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/api/v1/workflows/${id}`).then((r) => r.data),
  execute: (id: string, inputData?: Record<string, unknown>) =>
    api.post(`/api/v1/workflows/${id}/execute`, inputData).then((r) => r.data),
}

// Skill API
export const skillApi = {
  list: () => api.get('/api/v1/skills').then((r) => r.data),
  get: (name: string) => api.get(`/api/v1/skills/${name}`).then((r) => r.data),
  execute: (name: string, data: Record<string, unknown>) =>
    api.post(`/api/v1/skills/${name}/execute`, data).then((r) => r.data),
}

// Stats API
export const statsApi = {
  dashboard: () => api.get('/api/v1/stats/dashboard').then((r) => r.data),
  activities: () => api.get('/api/v1/stats/activities').then((r) => r.data),
  trends: (days?: number) => api.get('/api/v1/stats/trends', { params: { days } }).then((r) => r.data),
  byPlatform: (days?: number) => api.get('/api/v1/stats/by-platform', { params: { days } }).then((r) => r.data),
  byCountry: (days?: number) => api.get('/api/v1/stats/by-country', { params: { days } }).then((r) => r.data),
  conversionFunnel: (days?: number) => api.get('/api/v1/stats/conversion-funnel', { params: { days } }).then((r) => r.data),
}

// Conversation API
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

export default api
