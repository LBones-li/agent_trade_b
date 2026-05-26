import axios from 'axios'
import { message } from 'antd'
import { useAuthStore } from '../stores/auth'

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

// Re-export domain APIs
export { authApi } from './auth'
export { customerApi } from './customer'
export { workflowApi } from './workflow'
export { skillApi } from './skill'
export { statsApi } from './stats'
export { conversationApi } from './conversation'
export { outreachApi } from './outreach'
export { emailApi } from './email'
export { whatsappApi } from './whatsapp'
export { scrapingApi } from './scraping'
export { adminApi } from './admin'
export { spreadsheetApi } from './spreadsheet'

export default api
