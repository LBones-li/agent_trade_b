import { api } from './index'
import type { Skill } from '../types/workflow'

export const skillApi = {
  list: (category?: string) =>
    api.get<{ skills: Skill[]; categories: string[] }>('/api/v1/skills', { params: category ? { category } : undefined }).then((r) => r.data),
  get: (name: string) =>
    api.get<Skill>(`/api/v1/skills/${name}`).then((r) => r.data),
  execute: (name: string, data: Record<string, unknown>) =>
    api.post<Record<string, unknown>>(`/api/v1/skills/${name}/execute`, data).then((r) => r.data),
  getConfig: (name: string) =>
    api.get<{ enabled: boolean; config: Record<string, unknown> }>(`/api/v1/skills/${name}/config`).then((r) => r.data),
  updateConfig: (name: string, config: Record<string, unknown>) =>
    api.put(`/api/v1/skills/${name}/config`, { config }).then((r) => r.data),
  enable: (name: string) =>
    api.post(`/api/v1/skills/${name}/enable`).then((r) => r.data),
  disable: (name: string) =>
    api.post(`/api/v1/skills/${name}/disable`).then((r) => r.data),
}
