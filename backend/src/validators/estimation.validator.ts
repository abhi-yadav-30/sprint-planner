import { z } from 'zod';

export const estimateTaskSchema = z.object({
  taskId: z.string().uuid('Invalid task ID'),
});

export const bulkEstimateSchema = z.object({
  taskIds: z.array(z.string().uuid()).min(1, 'At least one task ID is required'),
});

export const taskIdParamSchema = z.object({
  taskId: z.string().uuid('Invalid task ID'),
});

export type EstimateTaskInput = z.infer<typeof estimateTaskSchema>;
export type BulkEstimateInput = z.infer<typeof bulkEstimateSchema>;

export const estimationRequestSchema = estimateTaskSchema;
export const bulkEstimationSchema = bulkEstimateSchema;
