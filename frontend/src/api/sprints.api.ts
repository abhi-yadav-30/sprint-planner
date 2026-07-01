import { get, post, put } from './client';
import type { Sprint } from '../types';

export interface CreateSprintPayload {
  projectId: string;
  name: string;
  goal?: string;
  startDate?: string;
  endDate?: string;
  capacityHours: number;
}

export interface UpdateSprintPayload {
  name?: string;
  goal?: string;
  startDate?: string;
  endDate?: string;
  capacityHours?: number;
  status?: string;
}

export const sprintsApi = {
  list: (projectId: string) => get<Sprint[]>(`/projects/${projectId}/sprints`),

  getById: (projectId: string, sprintId: string) =>
    get<Sprint>(`/projects/${projectId}/sprints/${sprintId}`),

  create: (data: CreateSprintPayload) =>
    post<Sprint>(`/projects/${data.projectId}/sprints`, data),

  update: (projectId: string, sprintId: string, data: UpdateSprintPayload) =>
    put<Sprint>(`/projects/${projectId}/sprints/${sprintId}`, data),

  start: (projectId: string, sprintId: string) =>
    put<Sprint>(`/projects/${projectId}/sprints/${sprintId}/start`, {}),

  complete: (projectId: string, sprintId: string) =>
    put<Sprint>(`/projects/${projectId}/sprints/${sprintId}/complete`, {}),

  getActive: (projectId: string) =>
    get<Sprint>(`/projects/${projectId}/sprints/active`),
};
