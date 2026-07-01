import { z } from 'zod';

export const createSprintSchema = z.object({
  name: z.string().min(1, 'Sprint name is required').max(200),
  goal: z.string().max(1000).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  capacityHours: z.number().min(0).optional(),
});

export const updateSprintSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  goal: z.string().max(1000).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  capacityHours: z.number().min(0).optional(),
});

export const startSprintSchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});

export const completeSprintSchema = z.object({
  notes: z.string().max(2000).optional(),
});

export const sprintIdParamSchema = z.object({
  id: z.string().uuid('Invalid sprint ID'),
});

export const projectIdParamSchema = z.object({
  projectId: z.string().uuid('Invalid project ID'),
});

export type CreateSprintInput = z.infer<typeof createSprintSchema>;
export type UpdateSprintInput = z.infer<typeof updateSprintSchema>;
export type StartSprintInput = z.infer<typeof startSprintSchema>;
export type CompleteSprintInput = z.infer<typeof completeSprintSchema>;
