import { Request, Response, NextFunction } from 'express';
import { SprintService } from '../services/sprint.service.js';
import { ModelManager } from '../ai/model-manager.js';
import { TaskRepository } from '../repositories/task.repository.js';

export class SprintController {
  private sprintService: SprintService;
  private taskRepository: TaskRepository;

  constructor() {
    this.sprintService = new SprintService();
    this.taskRepository = new TaskRepository();
  }

  public getByProjectId = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const projectId = req.params.projectId as string;
      const sprints = await this.sprintService.getSprintsByProjectId(projectId);
      res.status(200).json(sprints);
    } catch (error) {
      next(error);
    }
  };

  public getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const sprint = await this.sprintService.getSprintById(id);
      res.status(200).json(sprint);
    } catch (error) {
      next(error);
    }
  };

  public create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const sprint = await this.sprintService.createSprint(req.body);
      res.status(201).json(sprint);
    } catch (error) {
      next(error);
    }
  };

  public update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const sprint = await this.sprintService.updateSprint(id, req.body);
      res.status(200).json(sprint);
    } catch (error) {
      next(error);
    }
  };

  public start = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const sprint = await this.sprintService.startSprint(id);
      res.status(200).json(sprint);
    } catch (error) {
      next(error);
    }
  };

  public complete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const result = await this.sprintService.completeSprint(id);
      
      // Auto-trigger background training of the TFJS Model
      // When a sprint completes, we have newly completed tasks with actual hours.
      // We grab all completed tasks for this project and re-train the neural network model in the background.
      const sprint = await this.sprintService.getSprintById(id);
      if (sprint) {
        // Fetch all completed tasks in this project
        const completedTasks = await this.taskRepository.findMany({
          projectId: sprint.projectId,
          status: 'DONE',
          actualHours: { not: null }
        });

        // Trigger retraining in the background (non-blocking)
        ModelManager.getInstance().retrainModel(completedTasks).catch(err => {
          console.error('Failed to trigger background retraining on sprint completion:', err);
        });
      }

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };
}
