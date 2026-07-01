import { create } from 'zustand';
import { sprintsApi, type CreateSprintPayload, type UpdateSprintPayload } from '../api/sprints.api';
import { getErrorMessage } from '../api/client';
import type { Sprint } from '../types';

interface SprintState {
  sprints: Sprint[];
  activeSprint: Sprint | null;
  selectedSprint: Sprint | null;
  isLoading: boolean;
  error: string | null;
  fetchSprints: (projectId: string) => Promise<void>;
  createSprint: (data: CreateSprintPayload) => Promise<Sprint>;
  updateSprint: (projectId: string, sprintId: string, data: UpdateSprintPayload) => Promise<void>;
  startSprint: (projectId: string, sprintId: string) => Promise<void>;
  completeSprint: (projectId: string, sprintId: string) => Promise<void>;
  selectSprint: (sprint: Sprint | null) => void;
  clearError: () => void;
}

export const useSprintStore = create<SprintState>((set) => ({
  sprints: [],
  activeSprint: null,
  selectedSprint: null,
  isLoading: false,
  error: null,

  fetchSprints: async (projectId) => {
    set({ isLoading: true, error: null });
    try {
      const sprints = await sprintsApi.list(projectId);
      const active = sprints.find((s) => s.status === 'ACTIVE') || null;
      set({ sprints, activeSprint: active, isLoading: false });
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false });
    }
  },

  createSprint: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const sprint = await sprintsApi.create(data);
      set((state) => ({
        sprints: [sprint, ...state.sprints],
        isLoading: false,
      }));
      return sprint;
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false });
      throw error;
    }
  },

  updateSprint: async (projectId, sprintId, data) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await sprintsApi.update(projectId, sprintId, data);
      set((state) => ({
        sprints: state.sprints.map((s) => (s.id === sprintId ? updated : s)),
        activeSprint: state.activeSprint?.id === sprintId ? updated : state.activeSprint,
        selectedSprint: state.selectedSprint?.id === sprintId ? updated : state.selectedSprint,
        isLoading: false,
      }));
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false });
      throw error;
    }
  },

  startSprint: async (projectId, sprintId) => {
    set({ isLoading: true, error: null });
    try {
      const started = await sprintsApi.start(projectId, sprintId);
      set((state) => ({
        sprints: state.sprints.map((s) => (s.id === sprintId ? started : s)),
        activeSprint: started,
        selectedSprint: state.selectedSprint?.id === sprintId ? started : state.selectedSprint,
        isLoading: false,
      }));
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false });
      throw error;
    }
  },

  completeSprint: async (projectId, sprintId) => {
    set({ isLoading: true, error: null });
    try {
      const completed = await sprintsApi.complete(projectId, sprintId);
      set((state) => ({
        sprints: state.sprints.map((s) => (s.id === sprintId ? completed : s)),
        activeSprint: state.activeSprint?.id === sprintId ? null : state.activeSprint,
        selectedSprint: state.selectedSprint?.id === sprintId ? completed : state.selectedSprint,
        isLoading: false,
      }));
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false });
      throw error;
    }
  },

  selectSprint: (sprint) => set({ selectedSprint: sprint }),
  clearError: () => set({ error: null }),
}));
