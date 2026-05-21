import { create } from 'zustand'
import { customerApi } from '../api'
import type { Customer, CustomerCreate, CustomerUpdate, CustomerSearchFilters } from '../types/customer'

interface CustomerState {
  customers: Customer[]
  currentCustomer: Customer | null
  total: number
  loading: boolean
  error: string | null
  filters: CustomerSearchFilters
  fetchCustomers: (filters?: CustomerSearchFilters) => Promise<void>
  fetchCustomer: (id: string) => Promise<void>
  createCustomer: (data: CustomerCreate) => Promise<void>
  updateCustomer: (id: string, data: CustomerUpdate) => Promise<void>
  deleteCustomer: (id: string) => Promise<void>
  setFilters: (filters: CustomerSearchFilters) => void
}

export const useCustomerStore = create<CustomerState>((set, get) => ({
  customers: [],
  currentCustomer: null,
  total: 0,
  loading: false,
  error: null,
  filters: { page: 1, page_size: 20 },

  fetchCustomers: async (filters) => {
    const currentFilters = filters || get().filters
    set({ loading: true, error: null, filters: currentFilters })
    try {
      const data = await customerApi.list(currentFilters as Record<string, unknown>)
      if (Array.isArray(data)) {
        set({ customers: data, total: data.length })
      } else {
        set({ customers: data.items || [], total: data.total || 0 })
      }
    } catch (e: unknown) {
      set({ error: e instanceof Error ? e.message : 'Failed to fetch customers' })
    } finally {
      set({ loading: false })
    }
  },

  fetchCustomer: async (id) => {
    set({ loading: true, error: null })
    try {
      const customer = await customerApi.get(id)
      set({ currentCustomer: customer })
    } catch (e: unknown) {
      set({ error: e instanceof Error ? e.message : 'Failed to fetch customer' })
    } finally {
      set({ loading: false })
    }
  },

  createCustomer: async (data) => {
    set({ loading: true, error: null })
    try {
      await customerApi.create(data)
      await get().fetchCustomers()
    } catch (e: unknown) {
      set({ error: e instanceof Error ? e.message : 'Failed to create customer' })
      throw e
    } finally {
      set({ loading: false })
    }
  },

  updateCustomer: async (id, data) => {
    set({ loading: true, error: null })
    try {
      await customerApi.update(id, data)
      await get().fetchCustomers()
    } catch (e: unknown) {
      set({ error: e instanceof Error ? e.message : 'Failed to update customer' })
      throw e
    } finally {
      set({ loading: false })
    }
  },

  deleteCustomer: async (id) => {
    set({ loading: true, error: null })
    try {
      await customerApi.delete(id)
      set((s) => ({
        customers: s.customers.filter((c) => String(c.id) !== id),
        total: s.total - 1,
      }))
    } catch (e: unknown) {
      set({ error: e instanceof Error ? e.message : 'Failed to delete customer' })
      throw e
    } finally {
      set({ loading: false })
    }
  },

  setFilters: (filters) => {
    set({ filters })
  },
}))
