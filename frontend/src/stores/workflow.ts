import { create } from 'zustand'
import { workflowApi } from '../api'
import type { Workflow, WorkflowCreate, WorkflowUpdate } from '../types/workflow'

interface WorkflowState {
  workflows: Workflow[]
  currentWorkflow: Workflow | null
  loading: boolean
  error: string | null
  fetchWorkflows: () => Promise<void>
  fetchWorkflow: (id: string) => Promise<void>
  createWorkflow: (data: WorkflowCreate) => Promise<Workflow>
  updateWorkflow: (id: string, data: WorkflowUpdate) => Promise<void>
  deleteWorkflow: (id: string) => Promise<void>
  executeWorkflow: (id: string, inputData?: Record<string, unknown>) => Promise<void>
}

export const useWorkflowStore = create<WorkflowState>((set) => ({
  workflows: [],
  currentWorkflow: null,
  loading: false,
  error: null,

  fetchWorkflows: async () => {
    set({ loading: true, error: null })
    try {
      const workflows = await workflowApi.list()
      set({ workflows })
    } catch (e: unknown) {
      set({ error: e instanceof Error ? e.message : 'Failed to fetch workflows' })
    } finally {
      set({ loading: false })
    }
  },

  fetchWorkflow: async (id) => {
    set({ loading: true, error: null })
    try {
      const workflow = await workflowApi.get(id)
      set({ currentWorkflow: workflow })
    } catch (e: unknown) {
      set({ error: e instanceof Error ? e.message : 'Failed to fetch workflow' })
    } finally {
      set({ loading: false })
    }
  },

  createWorkflow: async (data) => {
    set({ loading: true, error: null })
    try {
      const workflow = await workflowApi.create(data)
      set((s) => ({ workflows: [...s.workflows, workflow] }))
      return workflow
    } catch (e: unknown) {
      set({ error: e instanceof Error ? e.message : 'Failed to create workflow' })
      throw e
    } finally {
      set({ loading: false })
    }
  },

  updateWorkflow: async (id, data) => {
    set({ loading: true, error: null })
    try {
      const workflow = await workflowApi.update(id, data)
      set((s) => ({
        workflows: s.workflows.map((w) => (w.id === id ? workflow : w)),
        currentWorkflow: s.currentWorkflow?.id === id ? workflow : s.currentWorkflow,
      }))
    } catch (e: unknown) {
      set({ error: e instanceof Error ? e.message : 'Failed to update workflow' })
      throw e
    } finally {
      set({ loading: false })
    }
  },

  deleteWorkflow: async (id) => {
    set({ loading: true, error: null })
    try {
      await workflowApi.delete(id)
      set((s) => ({ workflows: s.workflows.filter((w) => w.id !== id) }))
    } catch (e: unknown) {
      set({ error: e instanceof Error ? e.message : 'Failed to delete workflow' })
      throw e
    } finally {
      set({ loading: false })
    }
  },

  executeWorkflow: async (id, inputData) => {
    try {
      await workflowApi.execute(id, inputData)
    } catch (e: unknown) {
      set({ error: e instanceof Error ? e.message : 'Failed to execute workflow' })
      throw e
    }
  },
}))
