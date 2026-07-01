import prisma from '../utils/prisma.js';
import { Prisma, Project } from '@prisma/client';

export class ProjectRepository {
  async findById(id: string) {
    return prisma.project.findUnique({
      where: { id },
      include: {
        team: {
          include: {
            members: {
              include: { user: { select: { id: true, name: true, email: true, role: true, avatar: true } } },
            },
          },
        },
        sprints: {
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: { tasks: true, sprints: true },
        },
      },
    });
  }

  async findByIdSimple(id: string): Promise<Project | null> {
    return prisma.project.findUnique({ where: { id } });
  }

  async findByUserId(userId: string, skip: number, take: number) {
    const where: Prisma.ProjectWhereInput = {
      team: {
        members: {
          some: { userId },
        },
      },
    };

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        include: {
          team: {
            include: {
              members: {
                include: {
                  user: {
                    select: { id: true, name: true, email: true, role: true, avatar: true },
                  },
                },
              },
            },
          },
          _count: {
            select: { tasks: true, sprints: true },
          },
        },
        orderBy: { updatedAt: 'desc' },
        skip,
        take,
      }),
      prisma.project.count({ where }),
    ]);

    return { projects, total };
  }

  async create(data: Prisma.ProjectCreateInput): Promise<Project> {
    return prisma.project.create({
      data,
      include: {
        team: {
          include: {
            members: {
              include: {
                user: {
                  select: { id: true, name: true, email: true, role: true, avatar: true },
                },
              },
            },
          },
        },
      },
    });
  }

  async update(id: string, data: Prisma.ProjectUpdateInput): Promise<Project> {
    return prisma.project.update({
      where: { id },
      data,
      include: {
        team: true,
      },
    });
  }

  async archive(id: string, status: 'ACTIVE' | 'ARCHIVED'): Promise<Project> {
    return prisma.project.update({
      where: { id },
      data: { status },
    });
  }
}

export const projectRepository = new ProjectRepository();
