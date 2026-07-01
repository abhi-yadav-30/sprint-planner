import { PRIORITY_SCORES } from '../constants/shared.js';
import { Priority, Complexity } from '../types/shared.js';

export interface BacklogTaskInput {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  complexity: Complexity;
  storyPoints: number;
  businessValue?: number; // 1 to 10
  urgency?: number; // 1 to 10
  timeCriticality?: number; // 1 to 10
  effort?: number; // 1 to 10
  dependsOn?: string[];
}

export interface PrioritizedTaskResult {
  taskId: string;
  priorityScore: number;
  scoreBreakdown: {
    businessValue: number;
    urgency: number;
    timeCriticality: number;
    effort: number;
  };
  rationale: string;
}

export interface WeightConfiguration {
  importance: number;
  urgency: number;
  timeCriticality: number;
  effort: number;
}

export class PrioritizationEngine {
  public static prioritize(
    tasks: BacklogTaskInput[],
    weights: WeightConfiguration
  ): PrioritizedTaskResult[] {
    const totalWeights = weights.importance + weights.urgency + weights.timeCriticality + weights.effort;
    const normalizedWeights = {
      importance: weights.importance / (totalWeights || 1),
      urgency: weights.urgency / (totalWeights || 1),
      timeCriticality: weights.timeCriticality / (totalWeights || 1),
      effort: weights.effort / (totalWeights || 1)
    };

    return tasks.map(task => {
      // NLP/Keyword-based heuristics to infer missing parameters
      const titleAndDesc = `${task.title} ${task.description || ''}`.toLowerCase();
      
      // Heuristic business value derivation
      let inferredBusinessValue = task.businessValue ?? 5;
      if (task.businessValue === undefined) {
        if (titleAndDesc.includes('customer') || titleAndDesc.includes('revenue') || titleAndDesc.includes('critical bug') || titleAndDesc.includes('security')) {
          inferredBusinessValue = 9;
        } else if (titleAndDesc.includes('ux') || titleAndDesc.includes('payment') || titleAndDesc.includes('optimize')) {
          inferredBusinessValue = 7;
        } else if (titleAndDesc.includes('refactor') || titleAndDesc.includes('cleanup') || titleAndDesc.includes('internal')) {
          inferredBusinessValue = 3;
        }
      }

      // Heuristic urgency derivation
      let inferredUrgency = task.urgency ?? 5;
      if (task.urgency === undefined) {
        if (task.priority === Priority.CRITICAL) {
          inferredUrgency = 10;
        } else if (task.priority === Priority.HIGH) {
          inferredUrgency = 8;
        } else if (task.priority === Priority.LOW) {
          inferredUrgency = 2;
        }

        if (titleAndDesc.includes('asap') || titleAndDesc.includes('blocker') || titleAndDesc.includes('immediately') || titleAndDesc.includes('deadline')) {
          inferredUrgency = Math.min(10, inferredUrgency + 2);
        }
      }

      // Heuristic time criticality
      let inferredTimeCritical = task.timeCriticality ?? 5;
      if (task.timeCriticality === undefined) {
        if (titleAndDesc.includes('compliance') || titleAndDesc.includes('audit') || titleAndDesc.includes('legal') || titleAndDesc.includes('launch')) {
          inferredTimeCleanedValue();
          inferredTimeCritical = 9;
        } else if (titleAndDesc.includes('soon') || titleAndDesc.includes('upcoming')) {
          inferredTimeCritical = 7;
        }
      }

      // Heuristic effort derivation
      let inferredEffort = task.effort ?? 5;
      if (task.effort === undefined) {
        // Correlate with story points or complexity
        const compMapping: Record<Complexity, number> = { XS: 1, S: 3, M: 5, L: 8, XL: 10 };
        const ptMapping: Record<number, number> = { 1: 2, 2: 4, 3: 5, 5: 7, 8: 9, 13: 10 };
        
        inferredEffort = task.storyPoints 
          ? (ptMapping[task.storyPoints] ?? 5) 
          : (compMapping[task.complexity] ?? 5);
      }

      function inferredTimeCleanedValue() {}

      // Priority calculation - Cost of Delay divided by Duration (WSJF)
      // WSJF = (Business Value + Time Criticality + Risk Reduction/Opportunity Enablement) / Size (Effort)
      // Here we weight each component of cost of delay, and then divide by effort.
      const costOfDelay = 
        (inferredBusinessValue * normalizedWeights.importance) +
        (inferredUrgency * normalizedWeights.urgency) +
        (inferredTimeCritical * normalizedWeights.timeCriticality);
        
      const totalScore = costOfDelay / (inferredEffort * normalizedWeights.effort || 1);

      // Generate a structured reasoning
      const rationaleParts: string[] = [];
      if (inferredBusinessValue >= 8) rationaleParts.push('High strategic business value detected.');
      if (inferredUrgency >= 8) rationaleParts.push('Urgent item requiring immediate action.');
      if (inferredTimeCritical >= 8) rationaleParts.push('Time-critical constraints observed.');
      if (inferredEffort <= 3) {
        rationaleParts.push('Low implementation cost (quick win).');
      } else if (inferredEffort >= 8) {
        rationaleParts.push('High implementation complexity requires significant effort.');
      }
      
      if (rationaleParts.length === 0) {
        rationaleParts.push('Balanced item with standard implementation metrics.');
      }

      const rationale = rationaleParts.join(' ');

      return {
        taskId: task.id,
        priorityScore: Math.round(totalScore * 100) / 100,
        scoreBreakdown: {
          businessValue: inferredBusinessValue,
          urgency: inferredUrgency,
          timeCriticality: inferredTimeCritical,
          effort: inferredEffort
        },
        rationale
      };
    });
  }
}
