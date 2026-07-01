import { get, post, put, del } from './client';
import type { Project, PaginatedResponse } from '../types';

export interface CreateProjectPayload {
  name: string;
  description?: string;
  teamName: string;
  teamDescription?: string;
  defaultSprintDuration?: number;
}

export interface UpdateProjectPayload {
  name?: string;
  description?: string;
  status?: string;
  defaultSprintDuration?: number;
  weightImportance?: number;
  weightUrgency?: number;
  weightTimeCriticality?: number;
  weightEffort?: number;
}

export const projectsApi = {
  list: (params?: { page?: number; limit?: number; status?: string }) =>
    get<PaginatedResponse<Project>>('/projects', { params }),

  getById: (id: string) => get<Project>(`/projects/${id}`),

  create: (data: CreateProjectPayload) => post<Project>('/projects', data),

  update: (id: string, data: UpdateProjectPayload) => put<Project>(`/projects/${id}`, data),

  archive: (id: string) => put<Project>(`/projects/${id}`, { status: 'ARCHIVED' }),

  delete: (id: string) => del<void>(`/projects/${id}`),

  getTeams: () => get<{ id: string; name: string }[]>('/teams'),

  addMember: (projectId: string, email: string, role: string) =>
    post<{ message: string; member: any }>(`/projects/${projectId}/team/members`, { email, role }),
};
