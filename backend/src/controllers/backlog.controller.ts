import { Request, Response, NextFunction } from 'express';
import { PrioritizationEngine } from '../ai/prioritization.engine.js';
import { ProjectService } from '../services/project.service.js';
import { TaskRepository } from '../repositories/task.repository.js';
import { Priority, Complexity } from '../types/shared.js';

export class BacklogController {
  private projectService: ProjectService;
  private taskRepository: TaskRepository;

  constructor() {
    this.projectService = new ProjectService();
    this.taskRepository = new TaskRepository();
  }

  public prioritize = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const projectId = req.params.projectId as string;
      const customWeights = req.body.customWeights || req.body.weights;

      const project = await this.projectService.getProjectById(projectId);
      if (!project) {
        res.status(404).json({ message: 'Project not found' });
        return;
      }

      // Fetch all incomplete tasks (backlog/todo/in_progress/in_review)
      const tasks = await this.taskRepository.findMany({
        projectId,
        status: { not: 'DONE' }
      });

      if (tasks.length === 0) {
        res.status(200).json({ message: 'No backlog tasks found to prioritize.', prioritizedTasks: [] });
        return;
      }

      // Prepare backlog inputs
      const backlogInputs = tasks.map((task: any) => ({
        id: task.id,
        title: task.title,
        description: task.description || undefined,
        priority: task.priority as Priority,
        complexity: task.complexity as Complexity,
        storyPoints: task.storyPoints || 1
      }));

      // Merge weights
      const weights = {
        importance: customWeights?.importance ?? project.weightImportance ?? 0.35,
        urgency: customWeights?.urgency ?? project.weightUrgency ?? 0.30,
        timeCriticality: customWeights?.timeCriticality ?? project.weightTimeCriticality ?? 0.20,
        effort: customWeights?.effort ?? project.weightEffort ?? 0.15
      };

      const prioritizedResults = PrioritizationEngine.prioritize(backlogInputs, weights);

      // Save the generated scores to Database for persistence
      const savedScores = [];
      for (const result of prioritizedResults) {
        const savedScore = await this.taskRepository.savePriorityScore({
          taskId: result.taskId,
          businessValue: result.scoreBreakdown.businessValue,
          urgency: result.scoreBreakdown.urgency,
          timeCriticality: result.scoreBreakdown.timeCriticality,
          effort: result.scoreBreakdown.effort,
          totalScore: result.priorityScore,
          rationale: result.rationale,
          weightConfig: weights
        });
        savedScores.push(savedScore);
      }

      // Fetch updated tasks with scores included
      const updatedTasks = await this.taskRepository.findMany({
        projectId,
        status: { not: 'DONE' }
      });

      res.status(200).json({
        message: `Successfully prioritized ${updatedTasks.length} backlog tasks.`,
        weights,
        tasks: updatedTasks
      });
    } catch (error) {
      next(error);
    }
  };
}
