import { z } from 'zod';

export const generatePlanSchema = z.object({
  sprintId: z.string().uuid('Invalid sprint ID').optional(),
  capacityHours: z.number().min(0).optional(),
  teamSize: z.number().int().min(1).optional(),
  maxTasks: z.number().int().min(1).max(200).optional(),
  prioritizeBy: z.enum(['wsjf', 'priority', 'deadline']).optional(),
});

export const comparePlanSchema = z.object({
  aiSprintId: z.string().uuid().optional(),
  manualTaskIds: z.array(z.string().uuid()).min(1, 'At least one task is required'),
  capacityHours: z.number().min(0),
  teamSize: z.number().int().min(1).optional(),
});

export const projectIdParamSchema = z.object({
  projectId: z.string().uuid('Invalid project ID'),
});

export type GeneratePlanInput = z.infer<typeof generatePlanSchema>;
export type ComparePlanInput = z.infer<typeof comparePlanSchema>;

export const sprintPlanRequestSchema = generatePlanSchema;
export const planComparisonSchema = comparePlanSchema;
