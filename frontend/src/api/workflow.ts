import { api } from './index'
import type { WorkflowCreate, WorkflowUpdate } from '../types/workflow'

export const workflowApi = {
  list: () => api.get('/api/v1/workflows').then((r) => r.data),
  get: (id: string) => api.get(`/api/v1/workflows/${id}`).then((r) => r.data),
  create: (data: WorkflowCreate) =>
    api.post('/api/v1/workflows', data).then((r) => r.data),
  update: (id: string, data: WorkflowUpdate) =>
    api.put(`/api/v1/workflows/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/api/v1/workflows/${id}`).then((r) => r.data),
  execute: (id: string, inputData?: Record<string, unknown>) =>
    api.post(`/api/v1/workflows/${id}/execute`, inputData).then((r) => r.data),
}
