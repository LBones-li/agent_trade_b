import { create } from 'zustand'
import { authApi } from '../api'
import type { User, LoginRequest } from '../types/user'

interface AuthState {
  token: string | null
  refreshToken: string | null
  user: User | null
  isAdmin: boolean
  isLoading: boolean
  login: (credentials: LoginRequest) => Promise<void>
  logout: () => Promise<void>
  fetchUser: () => Promise<void>
  initialize: () => void
}

let _fetchingUser = false

export const useAuthStore = create<AuthState>((set, get) => ({
  token: localStorage.getItem('access_token'),
  refreshToken: localStorage.getItem('refresh_token'),
  user: null,
  isAdmin: false,
  isLoading: true,

  login: async (credentials) => {
    const data = await authApi.login(credentials)
    const token = data.access_token || data.token
    if (!token) {
      throw new Error('登录响应中未包含 token')
    }
    const refresh = data.refresh_token
    localStorage.setItem('access_token', token)
    if (refresh) localStorage.setItem('refresh_token', refresh)
    set({ token, refreshToken: refresh || null })
    // fetchUser 失败时向上传播，让调用方处理错误提示
    await get().fetchUser()
  },

  logout: async () => {
    // 先清除本地状态（乐观更新），避免 UI 阻塞
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    set({ token: null, refreshToken: null, user: null, isAdmin: false, isLoading: false })
    // 异步通知后端，失败可忽略
    try { await authApi.logout() } catch { /* ignore */ }
  },

  fetchUser: async () => {
    if (_fetchingUser) return
    _fetchingUser = true
    try {
      const user = await authApi.me()
      set({ user, isAdmin: !!user.is_superuser, isLoading: false })
    } catch (error: any) {
      const status = error?.response?.status
      if (status === 401 || status === 403) {
        // token 无效，清除认证状态
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        set({ token: null, refreshToken: null, user: null, isAdmin: false, isLoading: false })
      } else {
        // 网络错误等，保留 token，标记加载完成（允许重试）
        set({ isLoading: false })
      }
      throw error
    } finally {
      _fetchingUser = false
    }
  },

  initialize: () => {
    const token = localStorage.getItem('access_token')
    if (token) {
      set({ token })
      get().fetchUser().catch(() => { /* fetchUser 内部已处理 */ })
    } else {
      set({ isLoading: false })
    }
  },
}))
