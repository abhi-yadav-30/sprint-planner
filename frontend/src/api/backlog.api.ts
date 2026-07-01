import { post } from './client';
import type { RankedTask } from '../types';

export interface PrioritizePayload {
  weights?: {
    businessValue?: number;
    urgency?: number;
    timeCriticality?: number;
    effort?: number;
  };
}

export const backlogApi = {
  prioritize: (projectId: string, payload?: PrioritizePayload) =>
    post<RankedTask[]>(`/projects/${projectId}/backlog/prioritize`, payload),
};
