import { post } from './client';
import type { EstimationResult } from '../types';

export const estimationApi = {
  estimate: (projectId: string, taskId: string) =>
    post<EstimationResult>(`/projects/${projectId}/tasks/${taskId}/estimate`),

  bulkEstimate: (projectId: string, taskIds: string[]) =>
    post<Record<string, EstimationResult>>(`/projects/${projectId}/tasks/bulk-estimate`, { taskIds }),
};
