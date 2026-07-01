import { create } from 'zustand';
import { projectsApi, type CreateProjectPayload, type UpdateProjectPayload } from '../api/projects.api';
import { getErrorMessage } from '../api/client';
import { ProjectStatus, type Project } from '../types';

interface ProjectState {
  projects: Project[];
  selectedProject: Project | null;
  isLoading: boolean;
  error: string | null;
  fetchProjects: (params?: { page?: number; limit?: number; status?: string }) => Promise<void>;
  createProject: (data: CreateProjectPayload) => Promise<Project>;
  updateProject: (id: string, data: UpdateProjectPayload) => Promise<void>;
  archiveProject: (id: string) => Promise<void>;
  selectProject: (project: Project | null) => void;
  addTeamMember: (projectId: string, email: string, role: string) => Promise<void>;
  clearError: () => void;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  selectedProject: null,
  isLoading: false,
  error: null,

  fetchProjects: async (params) => {
    set({ isLoading: true, error: null });
    try {
      const response = await projectsApi.list(params);
      set({ projects: response.data, isLoading: false });
      const selected = get().selectedProject;
      if (selected) {
        const updated = response.data.find((p) => p.id === selected.id);
        if (updated) set({ selectedProject: updated });
      }
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false });
    }
  },

  createProject: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const project = await projectsApi.create(data);
      set((state) => ({
        projects: [project, ...state.projects],
        isLoading: false,
      }));
      return project;
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false });
      throw error;
    }
  },

  updateProject: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await projectsApi.update(id, data);
      set((state) => ({
        projects: state.projects.map((p) => (p.id === id ? updated : p)),
        selectedProject: state.selectedProject?.id === id ? updated : state.selectedProject,
        isLoading: false,
      }));
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false });
      throw error;
    }
  },

  archiveProject: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await projectsApi.archive(id);
      set((state) => ({
        projects: state.projects.map((p) =>
          p.id === id ? { ...p, status: ProjectStatus.ARCHIVED } : p
        ),
        isLoading: false,
      }));
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false });
      throw error;
    }
  },

  selectProject: (project) => {
    set({ selectedProject: project });
    if (project) {
      localStorage.setItem('selected_project_id', project.id);
    } else {
      localStorage.removeItem('selected_project_id');
    }
  },

  addTeamMember: async (projectId, email, role) => {
    set({ isLoading: true, error: null });
    try {
      const response = await projectsApi.addMember(projectId, email, role);
      
      // Update selected project's team members
      const selected = get().selectedProject;
      if (selected && selected.id === projectId) {
        const team = selected.team;
        if (team) {
          const members = team.members ? [...team.members, response.member] : [response.member];
          set({
            selectedProject: {
              ...selected,
              team: { ...team, members }
            }
          });
        }
      }
      set({ isLoading: false });
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));
