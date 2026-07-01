import { get, post, put, del, patch } from './client';
import type { Task, PaginatedResponse } from '../types';

export interface CreateTaskPayload {
  projectId: string;
  sprintId?: string;
  title: string;
  description?: string;
  storyPoints: number;
  priority: string;
  complexity: string;
  tags?: string[];
  assigneeId?: string;
  deadline?: string;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string;
  storyPoints?: number;
  priority?: string;
  complexity?: string;
  status?: string;
  sprintId?: string | null;
  tags?: string[];
  assigneeId?: string | null;
  deadline?: string | null;
  order?: number;
  actualHours?: number;
}

export interface TaskFilters {
  status?: string;
  priority?: string;
  complexity?: string;
  assigneeId?: string;
  sprintId?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export const tasksApi = {
  list: (projectId: string, filters?: TaskFilters) =>
    get<PaginatedResponse<Task>>(`/projects/${projectId}/tasks`, { params: filters }),

  getById: (projectId: string, taskId: string) =>
    get<Task>(`/projects/${projectId}/tasks/${taskId}`),

  create: (data: CreateTaskPayload) =>
    post<Task>(`/projects/${data.projectId}/tasks`, data),

  update: (projectId: string, taskId: string, data: UpdateTaskPayload) =>
    put<Task>(`/projects/${projectId}/tasks/${taskId}`, data),

  delete: (projectId: string, taskId: string) =>
    del<void>(`/projects/${projectId}/tasks/${taskId}`),

  reorder: (projectId: string, taskIds: string[]) =>
    patch<void>(`/projects/${projectId}/tasks/reorder`, { taskIds }),

  moveToSprint: (projectId: string, taskId: string, sprintId: string | null) =>
    patch<Task>(`/projects/${projectId}/tasks/${taskId}`, { sprintId }),

  updateStatus: (projectId: string, taskId: string, status: string) =>
    patch<Task>(`/projects/${projectId}/tasks/${taskId}`, { status }),
};
