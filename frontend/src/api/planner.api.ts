import { post } from './client';
import type { SprintPlan, PlanComparison } from '../types';

export interface GeneratePlanPayload {
  sprintId: string;
  maxHours?: number;
  priorities?: string[];
  excludeTaskIds?: string[];
}

export interface ComparePlanPayload {
  sprintId: string;
  aiTaskIds: string[];
  manualTaskIds: string[];
}

export const plannerApi = {
  generate: (projectId: string, data: GeneratePlanPayload) =>
    post<SprintPlan>(`/projects/${projectId}/planner/generate`, data),

  compare: (projectId: string, data: ComparePlanPayload) =>
    post<PlanComparison>(`/projects/${projectId}/planner/compare`, data),
};
