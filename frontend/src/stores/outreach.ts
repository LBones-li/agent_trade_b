import { create } from 'zustand'
import { outreachApi } from '../api'
import type { OutreachLog, OutreachCreate, OutreachFilters, OutreachStats } from '../types/outreach'

interface OutreachState {
  outreachLogs: OutreachLog[]
  total: number
  loading: boolean
  error: string | null
  filters: OutreachFilters
  stats: OutreachStats | null
  fetchOutreachLogs: (filters?: OutreachFilters) => Promise<void>
  fetchStats: (params?: Record<string, unknown>) => Promise<void>
  createOutreach: (data: OutreachCreate) => Promise<void>
  updateStatus: (id: string, status: string) => Promise<void>
  setFilters: (filters: OutreachFilters) => void
}

export const useOutreachStore = create<OutreachState>((set, get) => ({
  outreachLogs: [],
  total: 0,
  loading: false,
  error: null,
  filters: { page: 1, page_size: 20 },
  stats: null,

  fetchOutreachLogs: async (filters) => {
    const currentFilters = filters || get().filters
    set({ loading: true, error: null, filters: currentFilters })
    try {
      const data = await outreachApi.list(currentFilters as Record<string, unknown>)
      if (Array.isArray(data)) {
        set({ outreachLogs: data, total: data.length })
      } else {
        set({ outreachLogs: data.items || [], total: data.total || 0 })
      }
    } catch (e: unknown) {
      set({ error: e instanceof Error ? e.message : 'Failed to fetch outreach logs' })
    } finally {
      set({ loading: false })
    }
  },

  fetchStats: async (params) => {
    try {
      const data = await outreachApi.stats(params)
      set({ stats: data })
    } catch {
      // silent
    }
  },

  createOutreach: async (data) => {
    set({ loading: true, error: null })
    try {
      await outreachApi.create(data)
      await get().fetchOutreachLogs()
    } catch (e: unknown) {
      set({ error: e instanceof Error ? e.message : 'Failed to create outreach' })
      throw e
    } finally {
      set({ loading: false })
    }
  },

  updateStatus: async (id, status) => {
    set({ loading: true, error: null })
    try {
      await outreachApi.updateStatus(id, status)
      await get().fetchOutreachLogs()
    } catch (e: unknown) {
      set({ error: e instanceof Error ? e.message : 'Failed to update status' })
      throw e
    } finally {
      set({ loading: false })
    }
  },

  setFilters: (filters) => {
    set({ filters })
  },
}))
