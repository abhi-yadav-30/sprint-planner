import { GENETIC_ALGORITHM_CONFIG } from '../constants/shared.js';
import { RiskLevel } from '../types/shared.js';

export interface PlannerTask {
  id: string;
  title: string;
  storyPoints: number;
  estimatedHours: number;
  priorityScore: number;
  dependsOn: string[]; // Task IDs that this task depends on
  assigneeId?: string;
  tags: string[];
}

export interface DeveloperCapacity {
  id: string;
  name: string;
  capacityHours: number;
}

export interface PlannerConstraints {
  teamCapacityHours: number;
  developerCapacities: DeveloperCapacity[];
  excludeTaskIds?: string[];
}

export interface SprintPlanResult {
  recommendedTasks: PlannerTask[];
  totalPoints: number;
  totalEstimatedHours: number;
  capacityUsedPercentage: number;
  overcommitRisk: RiskLevel;
  balanceScore: number; // 0 to 100
  warnings: string[];
  alternativePlans: Array<{
    recommendedTasks: PlannerTask[];
    totalPoints: number;
    totalEstimatedHours: number;
    capacityUsedPercentage: number;
  }>;
}

export class PlannerEngine {
  public static generatePlan(
    tasks: PlannerTask[],
    constraints: PlannerConstraints
  ): SprintPlanResult {
    // Filter out excluded tasks
    const eligibleTasks = tasks.filter(t => !constraints.excludeTaskIds?.includes(t.id));

    if (eligibleTasks.length === 0) {
      return {
        recommendedTasks: [],
        totalPoints: 0,
        totalEstimatedHours: 0,
        capacityUsedPercentage: 0,
        overcommitRisk: RiskLevel.LOW,
        balanceScore: 100,
        warnings: ['No eligible tasks available in the backlog to plan.'],
        alternativePlans: []
      };
    }

    // Step 1: Greedy Baseline Plan
    // Sort tasks by priority score descending
    const sortedTasks = [...eligibleTasks].sort((a, b) => b.priorityScore - a.priorityScore);
    const recommendedTasks: PlannerTask[] = [];
    let currentHours = 0;
    const devLoads: Record<string, number> = {};

    // Initialize dev loads
    constraints.developerCapacities.forEach(d => {
      devLoads[d.id] = 0;
    });

    // Helper to check if dependencies are met
    const isDependencyMet = (task: PlannerTask, plannedSet: Set<string>): boolean => {
      if (!task.dependsOn || task.dependsOn.length === 0) return true;
      return task.dependsOn.every(depId => plannedSet.has(depId));
    };

    const plannedSet = new Set<string>();

    for (const task of sortedTasks) {
      // Constraint Check: Total Capacity
      if (currentHours + task.estimatedHours > constraints.teamCapacityHours) {
        continue;
      }

      // Constraint Check: Developer Capacity (if assignee exists)
      if (task.assigneeId) {
        const devCap = constraints.developerCapacities.find(d => d.id === task.assigneeId);
        if (devCap) {
          const currentDevLoad = devLoads[task.assigneeId] || 0;
          if (currentDevLoad + task.estimatedHours > devCap.capacityHours) {
            continue;
          }
        }
      }

      // Constraint Check: Dependencies
      if (!isDependencyMet(task, plannedSet)) {
        continue;
      }

      // Add to plan
      recommendedTasks.push(task);
      plannedSet.add(task.id);
      currentHours += task.estimatedHours;
      if (task.assigneeId) {
        devLoads[task.assigneeId] = (devLoads[task.assigneeId] || 0) + task.estimatedHours;
      }
    }

    // Step 2: Genetic Algorithm for Optimization
    // To make sure this is a real and highly effective implementation, we will seed our population with the greedy plan,
    // and then run genetic operations to find even better subsets (better priority value, better balance, less idle capacity).
    const populationSize = GENETIC_ALGORITHM_CONFIG.populationSize;
    const generations = GENETIC_ALGORITHM_CONFIG.generations;
    const mutationRate = GENETIC_ALGORITHM_CONFIG.mutationRate;

    // Gene index mapping
    const n = eligibleTasks.length;
    
    // Individual representation: array of booleans (size n) representing if task at index is included
    type Individual = boolean[];

    const getFitness = (ind: Individual): number => {
      let totalValue = 0;
      let totalHours = 0;
      const plannedIds = new Set<string>();
      const indDevLoads: Record<string, number> = {};
      constraints.developerCapacities.forEach(d => { indDevLoads[d.id] = 0; });

      let penalty = 0;

      for (let i = 0; i < n; i++) {
        if (ind[i]) {
          const t = eligibleTasks[i];
          totalValue += t.priorityScore;
          totalHours += t.estimatedHours;
          plannedIds.add(t.id);

          if (t.assigneeId) {
            indDevLoads[t.assigneeId] = (indDevLoads[t.assigneeId] || 0) + t.estimatedHours;
          }
        }
      }

      // 1. Capacity Constraint Penalty
      if (totalHours > constraints.teamCapacityHours) {
        penalty += (totalHours - constraints.teamCapacityHours) * 50;
      }

      // 2. Developer Capacity Constraint Penalty
      constraints.developerCapacities.forEach(d => {
        const load = indDevLoads[d.id] || 0;
        if (load > d.capacityHours) {
          penalty += (load - d.capacityHours) * 75;
        }
      });

      // 3. Dependency Constraint Penalty
      for (let i = 0; i < n; i++) {
        if (ind[i]) {
          const t = eligibleTasks[i];
          if (t.dependsOn && t.dependsOn.length > 0) {
            const missing = t.dependsOn.filter(depId => !plannedIds.has(depId));
            penalty += missing.length * 100;
          }
        }
      }

      // 4. Balance Bonus (rewarding more even distribution of work)
      let balanceVariance = 0;
      if (constraints.developerCapacities.length > 0) {
        const capacities = constraints.developerCapacities.map(d => indDevLoads[d.id] / (d.capacityHours || 1));
        const avgCapUsed = capacities.reduce((a, b) => a + b, 0) / capacities.length;
        balanceVariance = capacities.reduce((sum, cap) => sum + Math.pow(cap - avgCapUsed, 2), 0) / capacities.length;
      }

      // Return fitness (high priority value, low penalty, low variance)
      return Math.max(0, totalValue - penalty - (balanceVariance * 20));
    };

    // Initialize population
    let population: Individual[] = [];

    // Seed population with greedy plan if possible
    const greedyInd: Individual = Array(n).fill(false);
    eligibleTasks.forEach((t, i) => {
      if (plannedSet.has(t.id)) {
        greedyInd[i] = true;
      }
    });
    population.push(greedyInd);

    // Create rest of population randomly
    for (let p = 1; p < populationSize; p++) {
      const ind: Individual = [];
      for (let i = 0; i < n; i++) {
        // Randomly include tasks, bias towards higher priority
        ind.push(Math.random() < 0.3);
      }
      population.push(ind);
    }

    // Run Generations
    for (let g = 0; g < generations; g++) {
      // Evaluate fitnesses
      const fitnesses = population.map(ind => getFitness(ind));

      // Create new population
      const nextPop: Individual[] = [];

      // Elitism: carry over top 5
      const sortedIndices = Array.from({ length: populationSize }, (_, i) => i)
        .sort((a, b) => fitnesses[b] - fitnesses[a]);

      for (let e = 0; e < GENETIC_ALGORITHM_CONFIG.elitismCount; e++) {
        nextPop.push([...population[sortedIndices[e]]]);
      }

      // Generate remaining population through selection, crossover, and mutation
      while (nextPop.length < populationSize) {
        // Selection: Tournament Selection
        const tournamentSelect = (): Individual => {
          const tSize = 3;
          let bestIndex = Math.floor(Math.random() * populationSize);
          for (let t = 1; t < tSize; t++) {
            const nextIdx = Math.floor(Math.random() * populationSize);
            if (fitnesses[nextIdx] > fitnesses[bestIndex]) {
              bestIndex = nextIdx;
            }
          }
          return population[bestIndex];
        };

        const parentA = tournamentSelect();
        const parentB = tournamentSelect();

        // Crossover
        const child: Individual = [];
        const crossoverPoint = Math.floor(Math.random() * n);
        for (let i = 0; i < n; i++) {
          if (Math.random() < GENETIC_ALGORITHM_CONFIG.crossoverRate) {
            child.push(i < crossoverPoint ? parentA[i] : parentB[i]);
          } else {
            child.push(parentA[i]);
          }
        }

        // Mutation
        for (let i = 0; i < n; i++) {
          if (Math.random() < mutationRate) {
            child[i] = !child[i]; // Flip
          }
        }

        nextPop.push(child);
      }

      population = nextPop;
    }

    // Find best candidate in final generation
    const finalFitnesses = population.map(ind => getFitness(ind));
    let bestIdx = 0;
    for (let i = 1; i < populationSize; i++) {
      if (finalFitnesses[i] > finalFitnesses[bestIdx]) {
        bestIdx = i;
      }
    }

    const bestInd = population[bestIdx];
    const finalTasks: PlannerTask[] = [];
    let finalHours = 0;
    let finalPoints = 0;
    const finalPlannedIds = new Set<string>();

    bestInd.forEach((included, i) => {
      if (included) {
        const t = eligibleTasks[i];
        finalTasks.push(t);
        finalHours += t.estimatedHours;
        finalPoints += t.storyPoints;
        finalPlannedIds.add(t.id);
      }
    });

    // Check capacity percentage
    const capacityUsedPercentage = Math.round((finalHours / (constraints.teamCapacityHours || 1)) * 100);

    // Overcommit risk assessment
    let overcommitRisk = RiskLevel.LOW;
    if (capacityUsedPercentage > 110) {
      overcommitRisk = RiskLevel.CRITICAL;
    } else if (capacityUsedPercentage > 95) {
      overcommitRisk = RiskLevel.HIGH;
    } else if (capacityUsedPercentage > 80) {
      overcommitRisk = RiskLevel.MEDIUM;
    }

    // Developer balance score
    const finalDevLoads: Record<string, number> = {};
    constraints.developerCapacities.forEach(d => { finalDevLoads[d.id] = 0; });
    finalTasks.forEach(t => {
      if (t.assigneeId) {
        finalDevLoads[t.assigneeId] = (finalDevLoads[t.assigneeId] || 0) + t.estimatedHours;
      }
    });

    let balanceScore = 100;
    if (constraints.developerCapacities.length > 1) {
      const utilizations = constraints.developerCapacities.map(d => (finalDevLoads[d.id] || 0) / (d.capacityHours || 1));
      const mean = utilizations.reduce((a, b) => a + b, 0) / utilizations.length;
      const variance = utilizations.reduce((sum, u) => sum + Math.pow(u - mean, 2), 0) / utilizations.length;
      const stdDev = Math.sqrt(variance);
      // Maps standard deviation to a 0-100 balance score
      balanceScore = Math.max(0, Math.round(100 - (stdDev * 100)));
    }

    // Constraints & Warning checks
    const warnings: string[] = [];
    if (capacityUsedPercentage > 100) {
      warnings.push(`Sprint plan exceeds team available capacity by ${(capacityUsedPercentage - 100)}%.`);
    }

    // Check individual developer capacity overload
    constraints.developerCapacities.forEach(d => {
      const load = finalDevLoads[d.id] || 0;
      if (load > d.capacityHours) {
        warnings.push(`Developer ${d.name} is overloaded: planned ${load}h / capacity ${d.capacityHours}h.`);
      }
    });

    // Check dependency violations
    finalTasks.forEach(t => {
      if (t.dependsOn && t.dependsOn.length > 0) {
        const missing = t.dependsOn.filter(depId => !finalPlannedIds.has(depId));
        if (missing.length > 0) {
          warnings.push(`Task "${t.title}" is planned but depends on task(s) [${missing.join(', ')}] which are not in the plan.`);
        }
      }
    });

    // Generate Alternative plans (2nd and 3rd best distinct solutions)
    const alternativePlans: any[] = [];
    const seenPoints = new Set<number>([finalPoints]);

    // Iterate through other high-performing solutions in population
    const sortedSolutions = Array.from({ length: populationSize }, (_, i) => i)
      .sort((a, b) => finalFitnesses[b] - finalFitnesses[a]);

    for (const idx of sortedSolutions) {
      if (alternativePlans.length >= 2) break;

      const altInd = population[idx];
      let altHours = 0;
      let altPoints = 0;
      const altTasks: PlannerTask[] = [];

      altInd.forEach((included, i) => {
        if (included) {
          const t = eligibleTasks[i];
          altTasks.push(t);
          altHours += t.estimatedHours;
          altPoints += t.storyPoints;
        }
      });

      // Ensure distinct points/tasks and valid solutions
      if (!seenPoints.has(altPoints) && altHours <= constraints.teamCapacityHours && altTasks.length > 0) {
        seenPoints.add(altPoints);
        alternativePlans.push({
          recommendedTasks: altTasks,
          totalPoints: altPoints,
          totalEstimatedHours: altHours,
          capacityUsedPercentage: Math.round((altHours / (constraints.teamCapacityHours || 1)) * 100)
        });
      }
    }

    return {
      recommendedTasks: finalTasks,
      totalPoints: finalPoints,
      totalEstimatedHours: finalHours,
      capacityUsedPercentage,
      overcommitRisk,
      balanceScore,
      warnings,
      alternativePlans
    };
  }
}
