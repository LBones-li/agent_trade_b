import { api } from './index'
import type { User } from '../types/user'

export interface Account {
  id: number
  name: string
  platform: string
  status: string
  created_at: string
}

export interface SystemHealth {
  status: string
  database: string
  redis: string
  uptime: number
}

export interface SystemStats {
  users: number
  customers: number
  conversations: number
  workflows: number
}

export const adminApi = {
  // Users
  listUsers: () =>
    api.get<User[]>('/api/v1/admin/users').then((r) => r.data),
  getUser: (id: number) =>
    api.get<User>(`/api/v1/admin/users/${id}`).then((r) => r.data),
  createUser: (data: Record<string, unknown>) =>
    api.post<User>('/api/v1/admin/users', data).then((r) => r.data),
  updateUser: (id: number, data: Record<string, unknown>) =>
    api.put<User>(`/api/v1/admin/users/${id}`, data).then((r) => r.data),
  deleteUser: (id: number) =>
    api.delete(`/api/v1/admin/users/${id}`).then((r) => r.data),

  // Accounts
  listAccounts: () =>
    api.get<Account[]>('/api/v1/admin/accounts').then((r) => r.data),
  getAccount: (id: number) =>
    api.get<Account>(`/api/v1/admin/accounts/${id}`).then((r) => r.data),
  createAccount: (data: Record<string, unknown>) =>
    api.post<Account>('/api/v1/admin/accounts', data).then((r) => r.data),
  updateAccount: (id: number, data: Record<string, unknown>) =>
    api.put<Account>(`/api/v1/admin/accounts/${id}`, data).then((r) => r.data),
  deleteAccount: (id: number) =>
    api.delete(`/api/v1/admin/accounts/${id}`).then((r) => r.data),

  // Tasks
  listTasks: (params?: Record<string, unknown>) =>
    api.get<Record<string, unknown>[]>('/api/v1/admin/tasks', { params }).then((r) => r.data),

  // System
  systemHealth: () =>
    api.get<SystemHealth>('/api/v1/admin/system/health').then((r) => r.data),
  systemStats: () =>
    api.get<SystemStats>('/api/v1/admin/system/stats').then((r) => r.data),
  restartSystem: () =>
    api.post('/api/v1/admin/system/restart').then((r) => r.data),
}
