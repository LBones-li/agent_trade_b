import { api } from './index'
import type { Workflow, WorkflowCreate, WorkflowUpdate, WorkflowExecution } from '../types/workflow'

export interface PaginatedExecutions {
  items: WorkflowExecution[]
  total: number
}

export const workflowApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<Workflow[]>('/api/v1/workflows', { params }).then((r) => r.data),
  get: (id: string) =>
    api.get<Workflow>(`/api/v1/workflows/${id}`).then((r) => r.data),
  create: (data: WorkflowCreate) =>
    api.post<Workflow>('/api/v1/workflows', data).then((r) => r.data),
  update: (id: string, data: WorkflowUpdate) =>
    api.put<Workflow>(`/api/v1/workflows/${id}`, data).then((r) => r.data),
  delete: (id: string) =>
    api.delete(`/api/v1/workflows/${id}`).then((r) => r.data),
  execute: (id: string, inputData?: Record<string, unknown>) =>
    api.post<WorkflowExecution>(`/api/v1/workflows/${id}/execute`, inputData).then((r) => r.data),
  getExecution: (executionId: string) =>
    api.get<WorkflowExecution>(`/api/v1/workflows/executions/${executionId}`).then((r) => r.data),
  pauseExecution: (executionId: string) =>
    api.post(`/api/v1/workflows/executions/${executionId}/pause`).then((r) => r.data),
  resumeExecution: (executionId: string) =>
    api.post(`/api/v1/workflows/executions/${executionId}/resume`).then((r) => r.data),
  cancelExecution: (executionId: string) =>
    api.post(`/api/v1/workflows/executions/${executionId}/cancel`).then((r) => r.data),
  listExecutions: (params?: Record<string, unknown>) =>
    api.get<PaginatedExecutions | WorkflowExecution[]>('/api/v1/workflows/executions', { params }).then((r) => r.data),
}
