import { RiskLevel } from '../types/shared.js';

export interface PlanMetrics {
  completionProbability: number; // 0 to 100
  capacityFit: number; // 0 to 100
  estimationAccuracy: number; // 0 to 100
  overloadRisk: number; // 0 to 100
  dependencyRisk: number; // 0 to 100
  balanceScore: number; // 0 to 100
  totalPoints: number;
  totalHours: number;
}

export interface ComparisonReportResult {
  aiPlan: PlanMetrics;
  manualPlan: PlanMetrics;
  recommendation: string;
  insights: string[];
}

export class ComparisonEngine {
  public static compare(
    aiTasks: any[],
    manualTasks: any[],
    predictedVelocity: number,
    totalCapacityHours: number,
    developerCapacities: Array<{ id: string; name: string; capacityHours: number }>
  ): ComparisonReportResult {
    // 1. Calculate metrics helper
    const calculateMetrics = (tasks: any[]): PlanMetrics => {
      const totalPoints = tasks.reduce((sum, t) => sum + (t.storyPoints || 0), 0);
      
      // Calculate total hours
      // In database, the tasks might have estimations, or we might need to fallback to a standard estimation of 4h/pt
      const totalHours = tasks.reduce((sum, t) => {
        const est = t.estimations?.[0]?.estimatedHours || (t.storyPoints * 4);
        return sum + est;
      }, 0);

      // A: Completion probability based on velocity prediction
      // If planned points <= predictedVelocity, 100%. If more, it drops exponentially.
      const diff = totalPoints - predictedVelocity;
      let completionProbability = 100;
      if (diff > 0) {
        completionProbability = Math.max(10, Math.round(100 * Math.exp(-diff / (predictedVelocity || 1))));
      }

      // B: Capacity fit (100% is perfect, too high/low drops score)
      const capRatio = totalHours / (totalCapacityHours || 1);
      const capacityFit = Math.round(Math.max(0, 100 - Math.abs(capRatio - 1) * 100));

      // C: Estimation accuracy baseline
      const estimationAccuracy = 85; // Heuristic default

      // D: Overload risk
      const devLoads: Record<string, number> = {};
      developerCapacities.forEach(d => { devLoads[d.id] = 0; });
      
      tasks.forEach(t => {
        if (t.assigneeId) {
          const est = t.estimations?.[0]?.estimatedHours || (t.storyPoints * 4);
          devLoads[t.assigneeId] = (devLoads[t.assigneeId] || 0) + est;
        }
      });

      let overloadedDevsCount = 0;
      developerCapacities.forEach(d => {
        if ((devLoads[d.id] || 0) > d.capacityHours) {
          overloadedDevsCount++;
        }
      });
      const overloadRisk = developerCapacities.length > 0
        ? Math.round((overloadedDevsCount / developerCapacities.length) * 100)
        : 0;

      // E: Dependency risk
      const plannedIds = new Set(tasks.map(t => t.id));
      let brokenDependencies = 0;
      let totalDepends = 0;
      
      tasks.forEach(t => {
        if (t.dependsOn && t.dependsOn.length > 0) {
          t.dependsOn.forEach((dep: any) => {
            totalDepends++;
            const depId = dep.dependsOnId || dep;
            if (!plannedIds.has(depId)) {
              brokenDependencies++;
            }
          });
        }
      });

      const dependencyRisk = totalDepends > 0
        ? Math.round((brokenDependencies / totalDepends) * 100)
        : 0;

      // F: Balance score
      let balanceScore = 100;
      if (developerCapacities.length > 1) {
        const utils = developerCapacities.map(d => (devLoads[d.id] || 0) / (d.capacityHours || 1));
        const avg = utils.reduce((a, b) => a + b, 0) / utils.length;
        const vari = utils.reduce((sum, u) => sum + Math.pow(u - avg, 2), 0) / utils.length;
        balanceScore = Math.max(0, Math.round(100 - (Math.sqrt(vari) * 100)));
      }

      return {
        completionProbability,
        capacityFit,
        estimationAccuracy,
        overloadRisk,
        dependencyRisk,
        balanceScore,
        totalPoints,
        totalHours
      };
    };

    const aiMetrics = calculateMetrics(aiTasks);
    const manualMetrics = calculateMetrics(manualTasks);

    // 2. Generate insights and recommendations
    const insights: string[] = [];
    let recommendation = '';

    if (manualMetrics.totalPoints > predictedVelocity * 1.15) {
      insights.push(`The manual plan commits to ${manualMetrics.totalPoints} points, which is significantly higher than the predicted velocity of ${predictedVelocity.toFixed(1)} points. This creates a high risk of spillover.`);
    } else {
      insights.push(`The manual plan has a reasonable point load (${manualMetrics.totalPoints} points) compared to predicted velocity (${predictedVelocity.toFixed(1)} points).`);
    }

    if (manualMetrics.overloadRisk > 0) {
      insights.push(`The manual plan has developer bottlenecks, with ${Math.round(manualMetrics.overloadRisk)}% of the team overloaded beyond their individual capacities.`);
    }

    if (manualMetrics.dependencyRisk > 0) {
      insights.push(`The manual plan contains dependency violations, planning tasks before their prerequisite dependencies are scheduled or completed.`);
    }

    if (aiMetrics.balanceScore > manualMetrics.balanceScore + 15) {
      insights.push(`The AI plan achieves a substantially better workload balance score (${aiMetrics.balanceScore} vs ${manualMetrics.balanceScore}), distributing tasks more evenly among team members.`);
    }

    // Recommendation synthesis
    if (manualMetrics.dependencyRisk > 0 || manualMetrics.overloadRisk > 40 || manualMetrics.completionProbability < 50) {
      recommendation = 'The AI-generated plan is strongly recommended. The manual plan has critical issues including broken task dependencies, overloaded team members, and a low overall probability of completion.';
    } else if (aiMetrics.totalPoints > manualMetrics.totalPoints && aiMetrics.overloadRisk === 0) {
      recommendation = 'The AI-generated plan is recommended as it optimizes throughput, delivering more story points while maintaining balanced workload and satisfying all constraints.';
    } else {
      recommendation = 'The manual plan is acceptable, but the AI-plan offers a more balanced distribution of work. Review the bottleneck developers in settings to adjust workloads.';
    }

    return {
      aiPlan: aiMetrics,
      manualPlan: manualMetrics,
      recommendation,
      insights
    };
  }
}
