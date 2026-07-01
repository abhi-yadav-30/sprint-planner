import { taskRepository, TaskFilters } from '../repositories/task.repository.js';
import { AppError } from '../middlewares/errorHandler.js';
import { CreateTaskInput, UpdateTaskInput } from '../validators/task.validator.js';
import { PaginationParams, createPaginatedResult } from '../utils/pagination.js';
import prisma from '../utils/prisma.js';

export class TaskService {
  async getTasksByProject(
    filters: TaskFilters,
    pagination: PaginationParams,
    sortBy?: string,
    sortOrder?: string
  ) {
    const orderBy: any = {};
    const field = sortBy || 'order';
    const order = sortOrder === 'desc' ? 'desc' : 'asc';

    switch (field) {
      case 'priority':
        orderBy.priority = order;
        break;
      case 'storyPoints':
        orderBy.storyPoints = order;
        break;
      case 'createdAt':
        orderBy.createdAt = order;
        break;
      case 'updatedAt':
        orderBy.updatedAt = order;
        break;
      case 'title':
        orderBy.title = order;
        break;
      case 'status':
        orderBy.status = order;
        break;
      default:
        orderBy.order = order;
    }

    const { tasks, total } = await taskRepository.findByProjectId(
      filters,
      pagination.skip,
      pagination.take,
      orderBy
    );

    return createPaginatedResult(tasks, total, pagination);
  }

  async createTask(input: CreateTaskInput) {
    const project = await prisma.project.findUnique({
      where: { id: input.projectId },
    });
    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (input.sprintId) {
      const sprint = await prisma.sprint.findUnique({
        where: { id: input.sprintId },
      });
      if (!sprint || sprint.projectId !== input.projectId) {
        throw new AppError('Sprint not found in this project', 404);
      }
    }

    const maxOrder = await prisma.task.aggregate({
      where: { projectId: input.projectId },
      _max: { order: true },
    });

    const task = await prisma.task.create({
      data: {
        title: input.title,
        description: input.description,
        storyPoints: input.storyPoints || 1,
        priority: input.priority || 'MEDIUM',
        complexity: input.complexity || 'M',
        tags: input.tags || [],
        order: (maxOrder._max.order || 0) + 1,
        deadline: input.deadline ? new Date(input.deadline) : undefined,
        project: { connect: { id: input.projectId } },
        ...(input.sprintId && { sprint: { connect: { id: input.sprintId } } }),
        ...(input.assigneeId && { assignee: { connect: { id: input.assigneeId } } }),
      },
      include: {
        assignee: {
          select: { id: true, name: true, email: true, role: true, avatar: true },
        },
      },
    });

    if (input.dependsOnIds && input.dependsOnIds.length > 0) {
      await prisma.taskDependency.createMany({
        data: input.dependsOnIds.map((depId) => ({
          taskId: task.id,
          dependsOnId: depId,
        })),
      });
    }

    return task;
  }

  async getTaskById(id: string) {
    const task = await taskRepository.findById(id);
    if (!task) {
      throw new AppError('Task not found', 404);
    }
    return task;
  }

  async updateTask(id: string, input: UpdateTaskInput) {
    const existing = await prisma.task.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Task not found', 404);
    }

    return taskRepository.update(id, {
      ...(input.title !== undefined && { title: input.title }),
      ...(input.description !== undefined && { description: input.description }),
      ...(input.storyPoints !== undefined && { storyPoints: input.storyPoints }),
      ...(input.priority !== undefined && { priority: input.priority }),
      ...(input.complexity !== undefined && { complexity: input.complexity }),
      ...(input.status !== undefined && { status: input.status }),
      ...(input.tags !== undefined && { tags: input.tags }),
      ...(input.actualHours !== undefined && { actualHours: input.actualHours }),
      ...(input.assigneeId !== undefined && {
        assignee: input.assigneeId
          ? { connect: { id: input.assigneeId } }
          : { disconnect: true },
      }),
      ...(input.deadline !== undefined && {
        deadline: input.deadline ? new Date(input.deadline) : null,
      }),
    });
  }

  async deleteTask(id: string) {
    const existing = await prisma.task.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Task not found', 404);
    }
    return taskRepository.delete(id);
  }

  async assignTask(id: string, assigneeId: string | null) {
    const existing = await prisma.task.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Task not found', 404);
    }

    if (assigneeId) {
      const user = await prisma.user.findUnique({ where: { id: assigneeId } });
      if (!user) {
        throw new AppError('Assignee user not found', 404);
      }
    }

    return taskRepository.assignTask(id, assigneeId);
  }

  async reorderTasks(tasks: { id: string; order: number }[]) {
    await taskRepository.reorder(tasks);
    return { success: true, reordered: tasks.length };
  }

  async moveTask(taskId: string, sprintId: string | null) {
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) {
      throw new AppError('Task not found', 404);
    }

    if (sprintId) {
      const sprint = await prisma.sprint.findUnique({ where: { id: sprintId } });
      if (!sprint || sprint.projectId !== task.projectId) {
        throw new AppError('Sprint not found in this project', 404);
      }
    }

    return taskRepository.moveToSprint(taskId, sprintId);
  }
}

export const taskService = new TaskService();
