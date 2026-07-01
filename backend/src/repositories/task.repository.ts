import prisma from '../utils/prisma.js';
import { Prisma, Task } from '@prisma/client';

export interface TaskFilters {
  projectId: string;
  status?: string;
  priority?: string;
  complexity?: string;
  sprintId?: string | null;
  assigneeId?: string;
  search?: string;
  tags?: string[];
}

export class TaskRepository {
  async findById(id: string) {
    return prisma.task.findUnique({
      where: { id },
      include: {
        assignee: {
          select: { id: true, name: true, email: true, role: true, avatar: true },
        },
        estimations: { orderBy: { createdAt: 'desc' } },
        priorityScores: { orderBy: { createdAt: 'desc' } },
        dependsOn: {
          include: {
            dependsOn: {
              select: { id: true, title: true, status: true, storyPoints: true },
            },
          },
        },
        dependedBy: {
          include: {
            task: {
              select: { id: true, title: true, status: true, storyPoints: true },
            },
          },
        },
        sprint: { select: { id: true, name: true, status: true } },
        project: { select: { id: true, name: true } },
      },
    });
  }

  async findByProjectId(
    filters: TaskFilters,
    skip: number,
    take: number,
    orderBy: Prisma.TaskOrderByWithRelationInput = { order: 'asc' }
  ) {
    const where: Prisma.TaskWhereInput = {
      projectId: filters.projectId,
    };

    if (filters.status) where.status = filters.status as any;
    if (filters.priority) where.priority = filters.priority as any;
    if (filters.complexity) where.complexity = filters.complexity as any;
    if (filters.assigneeId) where.assigneeId = filters.assigneeId;

    if (filters.sprintId === null) {
      where.sprintId = null;
    } else if (filters.sprintId) {
      where.sprintId = filters.sprintId;
    }

    if (filters.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.tags && filters.tags.length > 0) {
      where.tags = { hasSome: filters.tags };
    }

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        include: {
          assignee: {
            select: { id: true, name: true, email: true, role: true, avatar: true },
          },
          estimations: { orderBy: { createdAt: 'desc' }, take: 1 },
          priorityScores: { orderBy: { createdAt: 'desc' }, take: 1 },
          _count: { select: { dependsOn: true, dependedBy: true } },
        },
        orderBy,
        skip,
        take,
      }),
      prisma.task.count({ where }),
    ]);

    return { tasks, total };
  }

  async create(data: Prisma.TaskCreateInput): Promise<Task> {
    return prisma.task.create({
      data,
      include: {
        assignee: {
          select: { id: true, name: true, email: true, role: true, avatar: true },
        },
      },
    });
  }

  async update(id: string, data: Prisma.TaskUpdateInput): Promise<Task> {
    return prisma.task.update({
      where: { id },
      data,
      include: {
        assignee: {
          select: { id: true, name: true, email: true, role: true, avatar: true },
        },
      },
    });
  }

  async delete(id: string): Promise<Task> {
    return prisma.task.delete({ where: { id } });
  }

  async reorder(tasks: { id: string; order: number }[]): Promise<void> {
    await prisma.$transaction(
      tasks.map((t) =>
        prisma.task.update({
          where: { id: t.id },
          data: { order: t.order },
        })
      )
    );
  }

  async moveToSprint(taskId: string, sprintId: string | null): Promise<Task> {
    return prisma.task.update({
      where: { id: taskId },
      data: { sprintId },
    });
  }

  async assignTask(taskId: string, assigneeId: string | null): Promise<Task> {
    return prisma.task.update({
      where: { id: taskId },
      data: { assigneeId },
      include: {
        assignee: {
          select: { id: true, name: true, email: true, role: true, avatar: true },
        },
      },
    });
  }

  async findBacklogTasks(projectId: string) {
    return prisma.task.findMany({
      where: {
        projectId,
        sprintId: null,
        status: { in: ['TODO', 'IN_PROGRESS'] },
      },
      include: {
        assignee: {
          select: { id: true, name: true, email: true, role: true },
        },
        estimations: { orderBy: { createdAt: 'desc' }, take: 1 },
        priorityScores: { orderBy: { createdAt: 'desc' }, take: 1 },
        dependsOn: {
          include: {
            dependsOn: {
              select: { id: true, title: true, status: true },
            },
          },
        },
      },
      orderBy: { order: 'asc' },
    });
  }

  async findCompletedTasksByProject(projectId: string) {
    return prisma.task.findMany({
      where: {
        projectId,
        status: 'DONE',
        actualHours: { not: null },
      },
      include: {
        estimations: true,
      },
    });
  }

  async createDependency(taskId: string, dependsOnId: string) {
    return prisma.taskDependency.create({
      data: { taskId, dependsOnId },
    });
  }

  async removeDependency(taskId: string, dependsOnId: string) {
    return prisma.taskDependency.deleteMany({
      where: { taskId, dependsOnId },
    });
  }

  async findByIds(ids: string[]) {
    return prisma.task.findMany({
      where: { id: { in: ids } },
      include: {
        assignee: {
          select: { id: true, name: true, email: true, role: true },
        },
        estimations: { orderBy: { createdAt: 'desc' }, take: 1 },
        priorityScores: { orderBy: { createdAt: 'desc' }, take: 1 },
        dependsOn: {
          include: {
            dependsOn: { select: { id: true, title: true, status: true } },
          },
        },
      },
    });
  }

  async findMany(where: Prisma.TaskWhereInput) {
    return prisma.task.findMany({
      where,
      include: {
        assignee: {
          select: { id: true, name: true, email: true, role: true, avatar: true },
        },
        estimations: { orderBy: { createdAt: 'desc' } },
        priorityScores: { orderBy: { createdAt: 'desc' } },
        dependsOn: true,
      }
    });
  }

  async savePriorityScore(data: {
    taskId: string;
    businessValue: number;
    urgency: number;
    timeCriticality: number;
    effort: number;
    totalScore: number;
    rationale?: string;
    weightConfig?: any;
  }) {
    return prisma.priorityScore.create({
      data: {
        taskId: data.taskId,
        businessValue: data.businessValue,
        urgency: data.urgency,
        timeCriticality: data.timeCriticality,
        effort: data.effort,
        totalScore: data.totalScore,
        rationale: data.rationale,
        weightConfig: data.weightConfig || Prisma.JsonNull
      }
    });
  }

  async saveEstimation(data: {
    taskId: string;
    estimatedHours: number;
    riskLevel: any;
    confidenceScore: number;
    method: string;
    factors?: any;
  }) {
    return prisma.estimation.create({
      data: {
        taskId: data.taskId,
        estimatedHours: data.estimatedHours,
        riskLevel: data.riskLevel,
        confidenceScore: data.confidenceScore,
        method: data.method,
        factors: data.factors || Prisma.JsonNull
      }
    });
  }
}

export const taskRepository = new TaskRepository();
