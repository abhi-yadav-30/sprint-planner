import prisma from '../utils/prisma.js';
import { Prisma, Sprint } from '@prisma/client';

export class SprintRepository {
  async findById(id: string) {
    return prisma.sprint.findUnique({
      where: { id },
      include: {
        tasks: {
          include: {
            assignee: {
              select: { id: true, name: true, email: true, role: true, avatar: true },
            },
            estimations: { orderBy: { createdAt: 'desc' }, take: 1 },
            priorityScores: { orderBy: { createdAt: 'desc' }, take: 1 },
            dependsOn: { include: { dependsOn: { select: { id: true, title: true, status: true } } } },
          },
          orderBy: { order: 'asc' },
        },
        project: {
          include: {
            team: {
              include: {
                members: {
                  include: {
                    user: {
                      select: { id: true, name: true, email: true, role: true, avatar: true }
                    }
                  }
                }
              }
            },
            sprints: true
          }
        },
        reports: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });
  }

  async findByProjectId(projectId: string) {
    return prisma.sprint.findMany({
      where: { projectId },
      include: {
        tasks: {
          include: {
            assignee: {
              select: { id: true, name: true, email: true, role: true, avatar: true },
            },
            estimations: { orderBy: { createdAt: 'desc' }, take: 1 },
            priorityScores: { orderBy: { createdAt: 'desc' }, take: 1 },
            dependsOn: { include: { dependsOn: { select: { id: true, title: true, status: true } } } },
          },
          orderBy: { order: 'asc' },
        },
        _count: { select: { tasks: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findActiveByProjectId(projectId: string) {
    return prisma.sprint.findFirst({
      where: { projectId, status: 'ACTIVE' },
    });
  }

  async create(data: Prisma.SprintCreateInput): Promise<Sprint> {
    return prisma.sprint.create({ data });
  }

  async update(id: string, data: Prisma.SprintUpdateInput): Promise<Sprint> {
    return prisma.sprint.update({ where: { id }, data });
  }

  async getSprintTasks(sprintId: string) {
    return prisma.task.findMany({
      where: { sprintId },
      include: {
        assignee: {
          select: { id: true, name: true, email: true, role: true },
        },
        estimations: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
      orderBy: { order: 'asc' },
    });
  }

  async getCompletedSprintsByProject(projectId: string) {
    return prisma.sprint.findMany({
      where: { projectId, status: 'COMPLETED' },
      include: {
        tasks: true,
        velocityHistory: true,
      },
      orderBy: { endDate: 'asc' },
    });
  }
}

export const sprintRepository = new SprintRepository();
