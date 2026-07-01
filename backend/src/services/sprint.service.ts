import { sprintRepository } from '../repositories/sprint.repository.js';
import { AppError } from '../middlewares/errorHandler.js';
import { CreateSprintInput, UpdateSprintInput, StartSprintInput } from '../validators/sprint.validator.js';
import prisma from '../utils/prisma.js';

export class SprintService {
  async getSprintsByProject(projectId: string) {
    return sprintRepository.findByProjectId(projectId);
  }

  async getSprintsByProjectId(projectId: string) {
    return this.getSprintsByProject(projectId);
  }

  async createSprint(input: { projectId: string; name: string; goal?: string; startDate?: string; endDate?: string; capacityHours?: number }) {
    const projectId = input.projectId;
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) {
      throw new AppError('Project not found', 404);
    }

    const sprintCount = await prisma.sprint.count({ where: { projectId } });

    return sprintRepository.create({
      name: input.name || `Sprint ${sprintCount + 1}`,
      goal: input.goal,
      startDate: input.startDate ? new Date(input.startDate) : undefined,
      endDate: input.endDate ? new Date(input.endDate) : undefined,
      capacityHours: input.capacityHours || 0,
      project: { connect: { id: projectId } },
    });
  }

  async getSprintById(id: string) {
    const sprint = await sprintRepository.findById(id);
    if (!sprint) {
      throw new AppError('Sprint not found', 404);
    }

    const taskStats = {
      total: sprint.tasks.length,
      todo: sprint.tasks.filter((t: any) => t.status === 'TODO').length,
      inProgress: sprint.tasks.filter((t: any) => t.status === 'IN_PROGRESS').length,
      inReview: sprint.tasks.filter((t: any) => t.status === 'IN_REVIEW').length,
      done: sprint.tasks.filter((t: any) => t.status === 'DONE').length,
      totalPoints: sprint.tasks.reduce((sum: number, t: any) => sum + (t.storyPoints || 0), 0),
      completedPoints: sprint.tasks
        .filter((t: any) => t.status === 'DONE')
        .reduce((sum: number, t: any) => sum + (t.storyPoints || 0), 0),
    };

    return { ...sprint, taskStats };
  }

  async updateSprint(id: string, input: UpdateSprintInput) {
    const sprint = await prisma.sprint.findUnique({ where: { id } });
    if (!sprint) {
      throw new AppError('Sprint not found', 404);
    }

    return sprintRepository.update(id, {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.goal !== undefined && { goal: input.goal }),
      ...(input.startDate !== undefined && { startDate: input.startDate ? new Date(input.startDate) : null }),
      ...(input.endDate !== undefined && { endDate: input.endDate ? new Date(input.endDate) : null }),
      ...(input.capacityHours !== undefined && { capacityHours: input.capacityHours }),
    });
  }

  async startSprint(id: string) {
    const sprint = await prisma.sprint.findUnique({
      where: { id },
      include: { project: true },
    });

    if (!sprint) {
      throw new AppError('Sprint not found', 404);
    }

    if (sprint.status !== 'PLANNING') {
      throw new AppError('Sprint can only be started from PLANNING status', 400);
    }

    const activeSprint = await sprintRepository.findActiveByProjectId(sprint.projectId);
    if (activeSprint) {
      throw new AppError('Another sprint is already active in this project', 400);
    }

    const now = new Date();
    const startDate = now;
    const endDate = new Date(startDate.getTime() + (sprint.project?.defaultSprintDuration || 14) * 24 * 60 * 60 * 1000);

    return sprintRepository.update(id, {
      status: 'ACTIVE',
      startDate,
      endDate,
    });
  }

  async completeSprint(id: string) {
    const sprint = await prisma.sprint.findUnique({
      where: { id },
      include: {
        tasks: true,
        project: {
          include: {
            team: {
              include: { members: true },
            },
          },
        },
      },
    });

    if (!sprint) {
      throw new AppError('Sprint not found', 404);
    }

    if (sprint.status !== 'ACTIVE') {
      throw new AppError('Only active sprints can be completed', 400);
    }

    const totalTasks = sprint.tasks.length;
    const completedTasks = sprint.tasks.filter((t: any) => t.status === 'DONE').length;
    const totalPoints = sprint.tasks.reduce((sum: number, t: any) => sum + (t.storyPoints || 0), 0);
    const completedPoints = sprint.tasks
      .filter((t: any) => t.status === 'DONE')
      .reduce((sum: number, t: any) => sum + (t.storyPoints || 0), 0);

    const velocity = completedPoints;
    const completionRate = totalPoints > 0 ? completedPoints / totalPoints : 0;
    const teamSize = sprint.project?.team?.members?.length || 3;
    const sprintDuration = sprint.startDate && sprint.endDate
      ? Math.ceil(
          (sprint.endDate.getTime() - sprint.startDate.getTime()) /
            (1000 * 60 * 60 * 24)
        )
      : sprint.project?.defaultSprintDuration || 14;

    const estimatedHoursSum = sprint.tasks
      .filter((t: any) => t.status === 'DONE' && t.actualHours)
      .reduce((sum: number, t: any) => sum + (t.actualHours || 0), 0);

    const estimations = await prisma.estimation.findMany({
      where: {
        taskId: { in: sprint.tasks.filter((t: any) => t.status === 'DONE').map((t: any) => t.id) },
      },
      orderBy: { createdAt: 'desc' },
    });

    const estimationMap = new Map<string, number>();
    for (const est of estimations) {
      if (!estimationMap.has(est.taskId)) {
        estimationMap.set(est.taskId, est.estimatedHours);
      }
    }

    let estimationAccuracy: number | null = null;
    const tasksWithBoth = sprint.tasks.filter(
      (t: any) => t.status === 'DONE' && t.actualHours && estimationMap.has(t.id)
    );

    if (tasksWithBoth.length > 0) {
      const accuracies = tasksWithBoth.map((t: any) => {
        const estimated = estimationMap.get(t.id)!;
        const actual = t.actualHours!;
        return 1 - Math.abs(estimated - actual) / Math.max(estimated, actual);
      });
      estimationAccuracy = accuracies.reduce((a: number, b: number) => a + b, 0) / accuracies.length;
    }

    const capacityUtilization =
      sprint.capacityHours > 0
        ? estimatedHoursSum / sprint.capacityHours
        : completionRate;

    const result = await prisma.$transaction(async (tx: any) => {
      const updatedSprint = await tx.sprint.update({
        where: { id },
        data: {
          status: 'COMPLETED',
          velocity,
          endDate: sprint.endDate || new Date(),
        },
      });

      await tx.velocityHistory.create({
        data: {
          sprintId: id,
          projectId: sprint.projectId,
          plannedPoints: totalPoints,
          completedPoints,
          completionRate,
          teamSize,
          sprintDuration,
        },
      });

      await tx.sprintReport.create({
        data: {
          sprintId: id,
          totalTasks,
          completedTasks,
          totalPoints,
          completedPoints,
          velocityAchieved: velocity,
          capacityUtilization,
          estimationAccuracy,
        },
      });

      return updatedSprint;
    });

    return result;
  }
}

export const sprintService = new SprintService();
