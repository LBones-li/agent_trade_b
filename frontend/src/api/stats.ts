import { api } from './index'
import type { DashboardStats, ActivityItem, FunnelStage } from '../types/dashboard'

export const statsApi = {
  dashboard: () => api.get<DashboardStats>('/api/v1/stats/dashboard').then((r) => r.data),
  activities: () => api.get<ActivityItem[]>('/api/v1/stats/activities').then((r) => r.data),
  trends: (days?: number) => api.get('/api/v1/stats/trends', { params: { days } }).then((r) => r.data),
  byPlatform: (days?: number) => api.get('/api/v1/stats/by-platform', { params: { days } }).then((r) => r.data),
  byCountry: (days?: number) => api.get('/api/v1/stats/by-country', { params: { days } }).then((r) => r.data),
  conversionFunnel: (days?: number) => api.get<{ stages: FunnelStage[]; conversion_rates: Record<string, number> }>('/api/v1/stats/conversion-funnel', { params: { days } }).then((r) => r.data),
}
