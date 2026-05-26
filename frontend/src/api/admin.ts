import { api } from './index'

export const adminApi = {
  // Users
  listUsers: () =>
    api.get('/api/v1/admin/users').then((r) => r.data),
  getUser: (id: number) =>
    api.get(`/api/v1/admin/users/${id}`).then((r) => r.data),
  createUser: (data: Record<string, unknown>) =>
    api.post('/api/v1/admin/users', data).then((r) => r.data),
  updateUser: (id: number, data: Record<string, unknown>) =>
    api.put(`/api/v1/admin/users/${id}`, data).then((r) => r.data),
  deleteUser: (id: number) =>
    api.delete(`/api/v1/admin/users/${id}`).then((r) => r.data),

  // Accounts
  listAccounts: () =>
    api.get('/api/v1/admin/accounts').then((r) => r.data),
  getAccount: (id: number) =>
    api.get(`/api/v1/admin/accounts/${id}`).then((r) => r.data),
  createAccount: (data: Record<string, unknown>) =>
    api.post('/api/v1/admin/accounts', data).then((r) => r.data),
  updateAccount: (id: number, data: Record<string, unknown>) =>
    api.put(`/api/v1/admin/accounts/${id}`, data).then((r) => r.data),
  deleteAccount: (id: number) =>
    api.delete(`/api/v1/admin/accounts/${id}`).then((r) => r.data),

  // Tasks
  listTasks: (params?: Record<string, unknown>) =>
    api.get('/api/v1/admin/tasks', { params }).then((r) => r.data),

  // System
  systemHealth: () =>
    api.get('/api/v1/admin/system/health').then((r) => r.data),
  systemStats: () =>
    api.get('/api/v1/admin/system/stats').then((r) => r.data),
  restartSystem: () =>
    api.post('/api/v1/admin/system/restart').then((r) => r.data),
}
