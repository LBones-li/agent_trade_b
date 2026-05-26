import { api } from './index'
import type { User } from '../types/user'

export interface LoginResponse {
  access_token: string
  token?: string
  refresh_token?: string
  token_type: string
}

export const authApi = {
  login: (credentials: { username: string; password: string }) =>
    api.post<LoginResponse>('/api/v1/auth/login/json', credentials).then((r) => r.data),
  logout: () => api.post('/api/v1/auth/logout').then((r) => r.data),
  me: () => api.get<User>('/api/v1/auth/me').then((r) => r.data),
  refresh: (refreshToken: string) =>
    api.post<LoginResponse>('/api/v1/auth/refresh', { refresh_token: refreshToken }).then((r) => r.data),
  changePassword: (data: { current_password: string; new_password: string }) =>
    api.post('/api/v1/auth/change-password', data).then((r) => r.data),
}
