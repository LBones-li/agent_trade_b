import { api } from './index'
import type { CustomerCreate, CustomerUpdate } from '../types/customer'

export const customerApi = {
  list: (params?: Record<string, unknown>) =>
    api.get('/api/v1/customers', { params }).then((r) => r.data),
  get: (id: string) => api.get(`/api/v1/customers/${id}`).then((r) => r.data),
  create: (data: CustomerCreate) =>
    api.post('/api/v1/customers', data).then((r) => r.data),
  update: (id: string, data: CustomerUpdate) =>
    api.put(`/api/v1/customers/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/api/v1/customers/${id}`).then((r) => r.data),
  highIntent: () => api.get('/api/v1/customers/high-intent').then((r) => r.data),
  bulkCreate: (data: CustomerCreate[]) =>
    api.post('/api/v1/customers/bulk', data).then((r) => r.data),
}
