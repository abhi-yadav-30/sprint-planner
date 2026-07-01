import { get } from './client';
import type { DashboardOverview, SprintReport } from '../types';

export const analyticsApi = {
  overview: (projectId: string) =>
    get<DashboardOverview>(`/projects/${projectId}/analytics/overview`),

  sprintReport: (projectId: string, sprintId: string) =>
    get<SprintReport>(`/projects/${projectId}/analytics/sprints/${sprintId}/report`),

  sprintReports: (projectId: string) =>
    get<SprintReport[]>(`/projects/${projectId}/analytics/sprints/reports`),

  velocityTrend: (projectId: string) =>
    get<any[]>(`/projects/${projectId}/analytics/velocity-trend`),

  completionRates: (projectId: string) =>
    get<any[]>(`/projects/${projectId}/analytics/completion`),

  estimationAccuracy: (projectId: string) =>
    get<{ taskId: string; title: string; estimated: number; actual: number }[]>(
      `/projects/${projectId}/analytics/estimation-accuracy`
    ),

  productivityMetrics: (projectId: string) =>
    get<{
      velocity?: number;
      throughput?: number;
      cycletime?: number;
      quality?: number;
      predictability?: number;
      collaboration?: number;
      taskVolume?: number;
      velocityAchievement?: number;
      estimationQuality?: number;
      dependencyMitigation?: number;
      backlogGrooming?: number;
      workloadBalance?: number;
    }>(`/projects/${projectId}/analytics/productivity`),
};
