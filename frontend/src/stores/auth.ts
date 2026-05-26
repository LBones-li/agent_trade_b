import { create } from 'zustand'
import { authApi } from '../api'
import type { User, LoginRequest } from '../types/user'

interface AuthState {
  token: string | null
  refreshToken: string | null
  user: User | null
  isAuthenticated: boolean
  isAdmin: boolean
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
  isAuthenticated: !!localStorage.getItem('access_token'),
  isAdmin: false,

  login: async (credentials) => {
    const data = await authApi.login(credentials)
    const token = (data.access_token || data.token)!
    const refresh = data.refresh_token
    localStorage.setItem('access_token', token)
    if (refresh) localStorage.setItem('refresh_token', refresh)
    set({ token, refreshToken: refresh || null, isAuthenticated: true })
    await get().fetchUser()
  },

  logout: async () => {
    try { await authApi.logout() } catch { /* ignore logout errors */ }
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    set({ token: null, refreshToken: null, user: null, isAuthenticated: false, isAdmin: false })
  },

  fetchUser: async () => {
    if (_fetchingUser) return
    _fetchingUser = true
    try {
      const user = await authApi.me()
      set({ user, isAdmin: !!user.is_superuser })
    } catch {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      set({ token: null, refreshToken: null, user: null, isAuthenticated: false, isAdmin: false })
    } finally {
      _fetchingUser = false
    }
  },

  initialize: () => {
    const token = localStorage.getItem('access_token')
    if (token) {
      set({ token })
      get().fetchUser()
    }
  },
}))
