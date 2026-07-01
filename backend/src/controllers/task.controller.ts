import { Request, Response, NextFunction } from 'express';
import { TaskService } from '../services/task.service.js';
import { TaskStatus, Priority, Complexity } from '../types/shared.js';
import { parsePagination } from '../utils/pagination.js';

export class TaskController {
  private taskService: TaskService;

  constructor() {
    this.taskService = new TaskService();
  }

  public getByProjectId = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const projectId = req.params.projectId as string;
      const filters = {
        projectId,
        status: req.query.status as TaskStatus,
        priority: req.query.priority as Priority,
        complexity: req.query.complexity as Complexity,
        assigneeId: req.query.assigneeId as string,
        sprintId: req.query.sprintId as string,
        search: req.query.search as string
      };

      const pagination = parsePagination({
        page: req.query.page as string,
        limit: req.query.limit as string
      });

      const sortBy = req.query.sortBy as string;
      const sortOrder = req.query.sortOrder as string;

      const result = await this.taskService.getTasksByProject(filters, pagination, sortBy, sortOrder);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  public getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const task = await this.taskService.getTaskById(id);
      res.status(200).json(task);
    } catch (error) {
      next(error);
    }
  };

  public create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const task = await this.taskService.createTask(req.body);
      res.status(201).json(task);
    } catch (error) {
      next(error);
    }
  };

  public update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const task = await this.taskService.updateTask(id, req.body);
      res.status(200).json(task);
    } catch (error) {
      next(error);
    }
  };

  public delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      await this.taskService.deleteTask(id);
      res.status(200).json({ message: 'Task deleted successfully' });
    } catch (error) {
      next(error);
    }
  };

  public reorder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { taskIds } = req.body; // Array of IDs in the desired order
      await this.taskService.reorderTasks(taskIds);
      res.status(200).json({ message: 'Tasks reordered successfully' });
    } catch (error) {
      next(error);
    }
  };
}
