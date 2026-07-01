import { z } from 'zod';

export const createProjectSchema = z.object({
  name: z.string().min(1, 'Project name is required').max(200),
  description: z.string().max(2000).optional(),
  teamName: z.string().min(1, 'Team name is required').max(200),
  teamDescription: z.string().max(500).optional(),
  defaultSprintDuration: z.number().int().min(1).max(60).optional(),
  weightImportance: z.number().min(0).max(1).optional(),
  weightUrgency: z.number().min(0).max(1).optional(),
  weightTimeCriticality: z.number().min(0).max(1).optional(),
  weightEffort: z.number().min(0).max(1).optional(),
});

export const updateProjectSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional(),
  defaultSprintDuration: z.number().int().min(1).max(60).optional(),
  weightImportance: z.number().min(0).max(1).optional(),
  weightUrgency: z.number().min(0).max(1).optional(),
  weightTimeCriticality: z.number().min(0).max(1).optional(),
  weightEffort: z.number().min(0).max(1).optional(),
});

export const projectIdParamSchema = z.object({
  id: z.string().uuid('Invalid project ID'),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
