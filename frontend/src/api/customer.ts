import { api } from './index'
import type { Customer, CustomerCreate, CustomerUpdate, HighIntentLead } from '../types/customer'

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
}

export const customerApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<Customer>>('/api/v1/customers', { params }).then((r) => r.data),
  get: (id: string) => api.get<Customer>(`/api/v1/customers/${id}`).then((r) => r.data),
  create: (data: CustomerCreate) =>
    api.post<Customer>('/api/v1/customers', data).then((r) => r.data),
  update: (id: string, data: CustomerUpdate) =>
    api.put<Customer>(`/api/v1/customers/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/api/v1/customers/${id}`).then((r) => r.data),
  highIntent: () => api.get<HighIntentLead[]>('/api/v1/customers/high-intent').then((r) => r.data),
  bulkCreate: (data: CustomerCreate[]) =>
    api.post<Customer[]>('/api/v1/customers/bulk', data).then((r) => r.data),
}
