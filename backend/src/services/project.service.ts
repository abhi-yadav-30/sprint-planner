import { projectRepository } from '../repositories/project.repository.js';
import { AppError } from '../middlewares/errorHandler.js';
import { CreateProjectInput, UpdateProjectInput } from '../validators/project.validator.js';
import { PaginationParams, createPaginatedResult } from '../utils/pagination.js';
import prisma from '../utils/prisma.js';

export class ProjectService {
  async getUserProjects(userId: string, pagination: PaginationParams) {
    const { projects, total } = await projectRepository.findByUserId(
      userId,
      pagination.skip,
      pagination.take
    );
    return createPaginatedResult(projects, total, pagination);
  }

  async createProject(userId: string, input: CreateProjectInput) {
    const project = await prisma.project.create({
      data: {
        name: input.name,
        description: input.description,
        defaultSprintDuration: input.defaultSprintDuration || 14,
        weightImportance: input.weightImportance ?? 0.35,
        weightUrgency: input.weightUrgency ?? 0.30,
        weightTimeCriticality: input.weightTimeCriticality ?? 0.20,
        weightEffort: input.weightEffort ?? 0.15,
        team: {
          create: {
            name: input.teamName,
            description: input.teamDescription,
            members: {
              create: {
                userId: userId,
                role: 'owner',
              },
            },
          },
        },
      },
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
    });

    return project;
  }

  async getProjectById(id: string) {
    const project = await projectRepository.findById(id);
    if (!project) {
      throw new AppError('Project not found', 404);
    }

    const taskStats = await prisma.task.groupBy({
      by: ['status'],
      where: { projectId: id },
      _count: { status: true },
    });

    const activeSprint = await prisma.sprint.findFirst({
      where: { projectId: id, status: 'ACTIVE' },
      include: {
        _count: { select: { tasks: true } },
      },
    });

    const velocityHistory = await prisma.velocityHistory.findMany({
      where: { projectId: id },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    return {
      ...project,
      taskStats,
      activeSprint,
      velocityHistory,
    };
  }

  async updateProject(id: string, input: UpdateProjectInput) {
    const project = await projectRepository.findByIdSimple(id);
    if (!project) {
      throw new AppError('Project not found', 404);
    }

    return projectRepository.update(id, input);
  }

  async toggleArchive(id: string) {
    const project = await projectRepository.findByIdSimple(id);
    if (!project) {
      throw new AppError('Project not found', 404);
    }

    const newStatus = project.status === 'ACTIVE' ? 'ARCHIVED' : 'ACTIVE';
    return projectRepository.archive(id, newStatus);
  }
}

export const projectService = new ProjectService();
