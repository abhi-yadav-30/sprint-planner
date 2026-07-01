import { Request, Response, NextFunction } from 'express';
import { PlannerEngine } from '../ai/planner.engine.js';
import { ComparisonEngine } from '../ai/comparison.engine.js';
import { SprintService } from '../services/sprint.service.js';
import { TaskRepository } from '../repositories/task.repository.js';
import { LLMService } from '../ai/llm.service.js';

export class PlannerController {
  private sprintService: SprintService;
  private taskRepository: TaskRepository;
  private llmService: LLMService;

  constructor() {
    this.sprintService = new SprintService();
    this.taskRepository = new TaskRepository();
    this.llmService = new LLMService();
  }

  public generate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const projectId = req.params.projectId as string;
      const { sprintId, excludeTaskIds } = req.body;

      const sprint = await this.sprintService.getSprintById(sprintId);
      if (!sprint) {
        res.status(404).json({ message: 'Sprint not found' });
        return;
      }

      // 1. Fetch eligible backlog tasks (status is TODO, BACKLOG, etc., NOT completed)
      const tasks = await this.taskRepository.findMany({
        projectId,
        status: { not: 'DONE' }
      });

      // 2. Fetch team members to build developer capacities mapping
      const teamMembers = sprint.project?.team?.members || [];
      const developerCapacities = teamMembers.map((member: any) => ({
        id: member.user.id,
        name: member.user.name,
        capacityHours: 40 // Default 40 hours capacity per sprint
      }));

      const totalTeamCapacity = developerCapacities.reduce((sum: number, d: any) => sum + d.capacityHours, 0);

      // Prepare inputs for genetic algorithm solver
      const plannerTasks = tasks.map((task: any) => {
        // Find saved priority score or default
        const scoreVal = task.priorityScores?.[0]?.totalScore || 5.0;
        const estHrs = task.estimations?.[0]?.estimatedHours || (task.storyPoints * 4);
        const deps = task.dependsOn?.map((d: any) => d.dependsOnId) || [];

        return {
          id: task.id,
          title: task.title,
          storyPoints: task.storyPoints || 1,
          estimatedHours: estHrs,
          priorityScore: scoreVal,
          dependsOn: deps,
          assigneeId: task.assigneeId || undefined,
          tags: task.tags || []
        };
      });

      const constraints = {
        teamCapacityHours: totalTeamCapacity,
        developerCapacities,
        excludeTaskIds
      };

      const solverResult = PlannerEngine.generatePlan(plannerTasks, constraints);

      // Generate a GPT risk narrative if OpenAI is active
      let riskNarrative = null;
      if (solverResult.recommendedTasks.length > 0) {
        riskNarrative = await this.llmService.generateRiskNarrative(
          solverResult.recommendedTasks,
          solverResult.warnings,
          solverResult.capacityUsedPercentage
        );
      }

      // Map back to original task models to return full rich details
      const recommendedTaskIds = new Set(solverResult.recommendedTasks.map(t => t.id));
      const fullRecommendedTasks = tasks.filter((t: any) => recommendedTaskIds.has(t.id));

      res.status(200).json({
        sprintId,
        recommendedTasks: fullRecommendedTasks,
        totalPoints: solverResult.totalPoints,
        totalEstimatedHours: solverResult.totalEstimatedHours,
        capacityUsedPercentage: solverResult.capacityUsedPercentage,
        overcommitRisk: solverResult.overcommitRisk,
        balanceScore: solverResult.balanceScore,
        warnings: solverResult.warnings,
        riskNarrative: riskNarrative || 'Plan meets key delivery parameters.',
        alternativePlans: solverResult.alternativePlans
      });
    } catch (error) {
      next(error);
    }
  };

  public compare = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const projectId = req.params.projectId as string;
      const { aiTaskIds, manualTaskIds, sprintId } = req.body;

      const sprint = await this.sprintService.getSprintById(sprintId);
      if (!sprint) {
        res.status(404).json({ message: 'Sprint not found' });
        return;
      }

      // Fetch all tasks for mapping details
      const allTasks = await this.taskRepository.findMany({ projectId });

      const aiTasks = allTasks.filter((t: any) => aiTaskIds.includes(t.id));
      const manualTasks = allTasks.filter((t: any) => manualTaskIds.includes(t.id));

      const teamMembers = sprint.project?.team?.members || [];
      const developerCapacities = teamMembers.map((member: any) => ({
        id: member.user.id,
        name: member.user.name,
        capacityHours: 40
      }));
      const totalTeamCapacity = developerCapacities.reduce((sum: number, d: any) => sum + d.capacityHours, 0);

      // Determine predicted velocity for comparison baseline (default to 20 if no history yet)
      const completedSprints = sprint.project?.sprints?.filter((s: any) => s.status === 'COMPLETED') || [];
      const predictedVelocity = completedSprints.length > 0
        ? (completedSprints.reduce((sum: number, s: any) => sum + (s.velocity || 0), 0) / completedSprints.length)
        : 20.0;

      const report = ComparisonEngine.compare(
        aiTasks,
        manualTasks,
        predictedVelocity,
        totalTeamCapacity,
        developerCapacities
      );

      res.status(200).json(report);
    } catch (error) {
      next(error);
    }
  };
}
