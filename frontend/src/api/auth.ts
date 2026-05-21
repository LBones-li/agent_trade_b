import { api } from './index'

export const authApi = {
  login: (credentials: { username: string; password: string }) =>
    api.post('/api/v1/auth/login/json', credentials).then((r) => r.data),
  logout: () => api.post('/api/v1/auth/logout').then((r) => r.data),
  me: () => api.get('/api/v1/auth/me').then((r) => r.data),
  refresh: (refreshToken: string) =>
    api.post('/api/v1/auth/refresh', { refresh_token: refreshToken }).then((r) => r.data),
  changePassword: (data: { current_password: string; new_password: string }) =>
    api.post('/api/v1/auth/change-password', data).then((r) => r.data),
}
