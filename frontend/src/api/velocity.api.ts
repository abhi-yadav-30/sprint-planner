import { get } from './client';
import type { VelocityPrediction, VelocityHistory } from '../types';

export const velocityApi = {
  predict: (projectId: string) =>
    get<VelocityPrediction>(`/projects/${projectId}/velocity/predict`),

  history: (projectId: string) =>
    get<VelocityHistory[]>(`/projects/${projectId}/velocity/history`),
};
