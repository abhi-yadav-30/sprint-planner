import { z } from 'zod';

export const createTaskSchema = z.object({
  projectId: z.string().uuid('Invalid project ID'),
  sprintId: z.string().uuid('Invalid sprint ID').optional().nullable(),
  title: z.string().min(1, 'Task title is required').max(500),
  description: z.string().max(5000).optional(),
  storyPoints: z.number().int().min(1).max(100).optional(),
  priority: z.enum(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']).optional(),
  complexity: z.enum(['XS', 'S', 'M', 'L', 'XL']).optional(),
  tags: z.array(z.string()).optional(),
  assigneeId: z.string().uuid().optional().nullable(),
  deadline: z.string().datetime().optional().nullable(),
  dependsOnIds: z.array(z.string().uuid()).optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().min(1).max(500).optional(),
  description: z.string().max(5000).optional(),
  storyPoints: z.number().int().min(1).max(100).optional(),
  priority: z.enum(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']).optional(),
  complexity: z.enum(['XS', 'S', 'M', 'L', 'XL']).optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE']).optional(),
  tags: z.array(z.string()).optional(),
  assigneeId: z.string().uuid().optional().nullable(),
  deadline: z.string().datetime().optional().nullable(),
  actualHours: z.number().min(0).optional().nullable(),
});

export const assignTaskSchema = z.object({
  assigneeId: z.string().uuid().nullable(),
});

export const reorderTasksSchema = z.object({
  tasks: z.array(
    z.object({
      id: z.string().uuid(),
      order: z.number().int().min(0),
    })
  ),
});

export const moveTaskSchema = z.object({
  sprintId: z.string().uuid().nullable(),
});

export const taskIdParamSchema = z.object({
  id: z.string().uuid('Invalid task ID'),
});

export const taskProjectParamSchema = z.object({
  projectId: z.string().uuid('Invalid project ID'),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type AssignTaskInput = z.infer<typeof assignTaskSchema>;
export type ReorderTasksInput = z.infer<typeof reorderTasksSchema>;
export type MoveTaskInput = z.infer<typeof moveTaskSchema>;
