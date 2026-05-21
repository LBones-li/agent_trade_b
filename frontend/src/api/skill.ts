import { api } from './index'

export const skillApi = {
  list: () => api.get('/api/v1/skills').then((r) => r.data),
  get: (name: string) => api.get(`/api/v1/skills/${name}`).then((r) => r.data),
  execute: (name: string, data: Record<string, unknown>) =>
    api.post(`/api/v1/skills/${name}/execute`, data).then((r) => r.data),
}
