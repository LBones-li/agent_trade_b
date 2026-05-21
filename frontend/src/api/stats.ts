import { api } from './index'

export const statsApi = {
  dashboard: () => api.get('/api/v1/stats/dashboard').then((r) => r.data),
  activities: () => api.get('/api/v1/stats/activities').then((r) => r.data),
  trends: (days?: number) => api.get('/api/v1/stats/trends', { params: { days } }).then((r) => r.data),
  byPlatform: (days?: number) => api.get('/api/v1/stats/by-platform', { params: { days } }).then((r) => r.data),
  byCountry: (days?: number) => api.get('/api/v1/stats/by-country', { params: { days } }).then((r) => r.data),
  conversionFunnel: (days?: number) => api.get('/api/v1/stats/conversion-funnel', { params: { days } }).then((r) => r.data),
}
