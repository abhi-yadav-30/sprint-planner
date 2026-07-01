import { Request, Response, NextFunction } from 'express';
import { VelocityEngine } from '../ai/velocity.engine.js';
import { SprintService } from '../services/sprint.service.js';
import { ProjectService } from '../services/project.service.js';

export class VelocityController {
  private sprintService: SprintService;
  private projectService: ProjectService;

  constructor() {
    this.sprintService = new SprintService();
    this.projectService = new ProjectService();
  }

  public getPrediction = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const projectId = req.params.projectId as string;
      const plannedPoints = parseFloat(req.query.plannedPoints as string) || 0;

      const project = await this.projectService.getProjectById(projectId);
      if (!project) {
        res.status(404).json({ message: 'Project not found' });
        return;
      }

      // Fetch completed sprints with their histories
      const sprints = await this.sprintService.getSprintsByProjectId(projectId);
      const completedSprints = sprints.filter((s: any) => s.status === 'COMPLETED');

      // Map to history format for velocity engine
      const historyData = completedSprints.map((s: any) => {
        const planned = s.tasks.reduce((sum: number, t: any) => sum + (t.storyPoints || 0), 0);
        // Note: actual completed points would be sum of points for DONE tasks
        const completed = s.tasks
          .filter((t: any) => t.status === 'DONE')
          .reduce((sum: number, t: any) => sum + (t.storyPoints || 0), 0);
          
        return {
          sprintId: s.id,
          projectId,
          plannedPoints: planned,
          completedPoints: completed || s.velocity || 0,
          completionRate: planned > 0 ? (completed / planned) : 1,
          teamSize: s.project?.team?.members?.length || 3,
          sprintDuration: s.project?.defaultSprintDuration || 14,
          createdAt: s.createdAt
        };
      });

      const prediction = await VelocityEngine.predict(historyData, plannedPoints);
      res.status(200).json(prediction);
    } catch (error) {
      next(error);
    }
  };

  public getHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const projectId = req.params.projectId as string;
      const sprints = await this.sprintService.getSprintsByProjectId(projectId);
      const completedSprints = sprints.filter((s: any) => s.status === 'COMPLETED');

      const historyData = completedSprints.map((s: any) => {
        const planned = s.tasks.reduce((sum: number, t: any) => sum + (t.storyPoints || 0), 0);
        const completed = s.tasks
          .filter((t: any) => t.status === 'DONE')
          .reduce((sum: number, t: any) => sum + (t.storyPoints || 0), 0);
          
        return {
          id: s.id,
          sprintId: s.id,
          projectId,
          plannedPoints: planned,
          completedPoints: completed || s.velocity || 0,
          completionRate: planned > 0 ? (completed / planned) : 1,
          teamSize: s.project?.team?.members?.length || 3,
          sprintDuration: s.project?.defaultSprintDuration || 14,
          createdAt: s.createdAt
        };
      });
      res.status(200).json(historyData);
    } catch (error) {
      next(error);
    }
  };
}
