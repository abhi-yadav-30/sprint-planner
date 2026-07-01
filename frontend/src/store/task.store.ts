import { create } from 'zustand';
import { tasksApi, type CreateTaskPayload, type UpdateTaskPayload, type TaskFilters } from '../api/tasks.api';
import { getErrorMessage } from '../api/client';
import type { Task } from '../types';

interface TaskState {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
  filters: TaskFilters;
  pagination: { page: number; limit: number; total: number; totalPages: number };
  fetchTasks: (projectId: string, filters?: TaskFilters) => Promise<void>;
  createTask: (data: CreateTaskPayload) => Promise<Task>;
  updateTask: (projectId: string, taskId: string, data: UpdateTaskPayload) => Promise<void>;
  deleteTask: (projectId: string, taskId: string) => Promise<void>;
  reorderTasks: (projectId: string, taskIds: string[]) => Promise<void>;
  moveTask: (projectId: string, taskId: string, sprintId: string | null) => Promise<void>;
  setFilters: (filters: Partial<TaskFilters>) => void;
  clearError: () => void;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  isLoading: false,
  error: null,
  filters: {},
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },

  fetchTasks: async (projectId, filters) => {
    const currentFilters = filters || get().filters;
    set({ isLoading: true, error: null, filters: currentFilters });
    try {
      const response = await tasksApi.list(projectId, currentFilters);
      set({
        tasks: response.data,
        pagination: response.pagination,
        isLoading: false,
      });
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false });
    }
  },

  createTask: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const task = await tasksApi.create(data);
      set((state) => ({
        tasks: [task, ...state.tasks],
        isLoading: false,
      }));
      return task;
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false });
      throw error;
    }
  },

  updateTask: async (projectId, taskId, data) => {
    set({ error: null });
    try {
      const updated = await tasksApi.update(projectId, taskId, data);
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === taskId ? updated : t)),
      }));
    } catch (error) {
      set({ error: getErrorMessage(error) });
      throw error;
    }
  },

  deleteTask: async (projectId, taskId) => {
    set({ error: null });
    try {
      await tasksApi.delete(projectId, taskId);
      set((state) => ({
        tasks: state.tasks.filter((t) => t.id !== taskId),
      }));
    } catch (error) {
      set({ error: getErrorMessage(error) });
      throw error;
    }
  },

  reorderTasks: async (projectId, taskIds) => {
    try {
      await tasksApi.reorder(projectId, taskIds);
    } catch (error) {
      set({ error: getErrorMessage(error) });
      throw error;
    }
  },

  moveTask: async (projectId, taskId, sprintId) => {
    try {
      const updated = await tasksApi.moveToSprint(projectId, taskId, sprintId);
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === taskId ? updated : t)),
      }));
    } catch (error) {
      set({ error: getErrorMessage(error) });
      throw error;
    }
  },

  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters } })),

  clearError: () => set({ error: null }),
}));
