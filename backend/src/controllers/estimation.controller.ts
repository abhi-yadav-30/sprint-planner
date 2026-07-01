import { Request, Response, NextFunction } from 'express';
import { ModelManager } from '../ai/model-manager.js';
import { TaskRepository } from '../repositories/task.repository.js';
import { LLMService } from '../ai/llm.service.js';
import { Complexity, Priority } from '../types/shared.js';

export class EstimationController {
  private taskRepository: TaskRepository;
  private llmService: LLMService;

  constructor() {
    this.taskRepository = new TaskRepository();
    this.llmService = new LLMService();
  }

  public estimate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const taskId = req.body.taskId || req.params.taskId || req.params.id;
      const { useOpenAI } = req.body;

      const task = await this.taskRepository.findById(taskId);
      if (!task) {
        res.status(404).json({ message: 'Task not found' });
        return;
      }

      // Fetch other completed tasks in project to calculate K-NN similar tasks
      const projectDoneTasks = await this.taskRepository.findMany({
        projectId: task.projectId,
        status: 'DONE',
        id: { not: taskId }
      });

      // Prepare inputs for estimation engine
      const taskInput = {
        storyPoints: task.storyPoints || 1,
        complexity: task.complexity as Complexity,
        priority: task.priority as Priority,
        numDependencies: (task as any).dependsOn?.length || 0,
        descriptionLength: task.description?.length || 0,
        assigneeExperience: 0.5 // Default baseline
      };

      const estimationEngine = ModelManager.getInstance().getEstimationEngine();
      const estimationResult = estimationEngine.estimate(taskInput, projectDoneTasks);

      // Perform NLP enhancement via OpenAI if requested and API key is loaded
      let gptAnalysis = null;
      if (useOpenAI) {
        gptAnalysis = await this.llmService.analyzeTaskComplexity(task.title, task.description || '');
      }

      const finalEstimatedHours = gptAnalysis ? gptAnalysis.suggestedPoints * 4 : estimationResult.estimatedHours;
      const finalConfidence = gptAnalysis ? gptAnalysis.confidence : estimationResult.confidenceScore;
      const reasoning = gptAnalysis ? gptAnalysis.reasoning : 'Calculated using Neural Network and similar historical tasks.';

      // Save estimation result to Database
      const savedEstimation = await this.taskRepository.saveEstimation({
        taskId,
        estimatedHours: finalEstimatedHours,
        riskLevel: gptAnalysis?.complexity ? (gptAnalysis.complexity === 'XL' ? 'CRITICAL' : (gptAnalysis.complexity === 'L' ? 'HIGH' : 'MEDIUM')) : estimationResult.riskLevel,
        confidenceScore: finalConfidence,
        method: gptAnalysis ? 'openai_gpt' : estimationResult.method,
        factors: {
          neuralNetworkHours: estimationResult.estimatedHours,
          knnSimilarTasksCount: estimationResult.similarTasks.length,
          gptConfidence: gptAnalysis?.confidence || null
        }
      });

      res.status(200).json({
        ...savedEstimation,
        reasoning,
        similarTasks: estimationResult.similarTasks
      });
    } catch (error) {
      next(error);
    }
  };

  public bulkEstimate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const projectId = req.body.projectId || req.params.projectId;

      const tasks = await this.taskRepository.findMany({
        projectId,
        status: { not: 'DONE' }
      });

      const projectDoneTasks = await this.taskRepository.findMany({
        projectId,
        status: 'DONE'
      });

      const estimationEngine = ModelManager.getInstance().getEstimationEngine();
      const results = [];

      for (const task of tasks) {
        const taskInput = {
          storyPoints: task.storyPoints || 1,
          complexity: task.complexity as Complexity,
          priority: task.priority as Priority,
          numDependencies: (task as any).dependsOn?.length || 0,
          descriptionLength: task.description?.length || 0,
          assigneeExperience: 0.5
        };

        const result = estimationEngine.estimate(taskInput, projectDoneTasks);

        const saved = await this.taskRepository.saveEstimation({
          taskId: task.id,
          estimatedHours: result.estimatedHours,
          riskLevel: result.riskLevel,
          confidenceScore: result.confidenceScore,
          method: result.method,
          factors: {
            knnSimilarTasksCount: result.similarTasks.length
          }
        });

        results.push(saved);
      }

      res.status(200).json({
        message: `Successfully estimated ${results.length} tasks in bulk.`,
        estimations: results
      });
    } catch (error) {
      next(error);
    }
  };
}
