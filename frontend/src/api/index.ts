import axios from 'axios'
import { message } from 'antd'
import { useAuthStore } from '../stores/auth'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 30000,
})

// Standalone instance for token refresh (avoids interceptor loop)
const refreshApi = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 10000,
})

// Refresh lock - prevents concurrent refresh requests (issue #3)
let refreshPromise: Promise<string> | null = null

function doRefresh(refreshToken: string): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = refreshApi
      .post('/api/v1/auth/refresh', { refresh_token: refreshToken })
      .then((resp) => {
        const newToken = resp.data.access_token
        if (!newToken) throw new Error('刷新响应中未包含 access_token')
        localStorage.setItem('access_token', newToken)
        // Save new refresh_token if rotation is enabled (issue #4)
        const newRefresh = resp.data.refresh_token
        if (newRefresh) {
          localStorage.setItem('refresh_token', newRefresh)
          useAuthStore.setState({ refreshToken: newRefresh })
        }
        useAuthStore.setState({ token: newToken })
        return newToken
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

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
      const { status, config } = error.response

      if (status === 401 && useAuthStore.getState().token && !config._retry) {
        const refreshToken = useAuthStore.getState().refreshToken
        if (refreshToken) {
          config._retry = true
          try {
            const newToken = await doRefresh(refreshToken)
            config.headers.Authorization = `Bearer ${newToken}`
            return api(config)
          } catch {
            // refresh failed, fall through to logout
          }
        }
        // Issue #5: If retry still 401, or refresh failed, logout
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
