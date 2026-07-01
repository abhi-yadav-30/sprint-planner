import * as tf from '@tensorflow/tfjs';
import { VELOCITY_SAFETY_FACTOR, OVERCOMMIT_THRESHOLD } from '../constants/shared.js';

export interface VelocityHistoryData {
  sprintId: string;
  projectId: string;
  plannedPoints: number;
  completedPoints: number;
  completionRate: number;
  teamSize: number;
  sprintDuration: number;
  createdAt: Date;
}

export interface VelocityPredictionResult {
  predictedVelocity: number;
  suggestedWorkload: number;
  confidenceScore: number;
  confidenceInterval: {
    lower: number;
    upper: number;
  };
  trend: 'IMPROVING' | 'STABLE' | 'DECLINING';
  overcommitWarning: boolean;
  factors: Array<{
    name: string;
    impact: number;
    description: string;
  }>;
}

export class VelocityEngine {
  public static async predict(history: VelocityHistoryData[], plannedPoints: number): Promise<VelocityPredictionResult> {
    if (!history || history.length === 0) {
      // Baseline defaults when no history
      return {
        predictedVelocity: 20,
        suggestedWorkload: 20 * VELOCITY_SAFETY_FACTOR,
        confidenceScore: 0.2,
        confidenceInterval: { lower: 10, upper: 30 },
        trend: 'STABLE',
        overcommitWarning: plannedPoints > 20 * OVERCOMMIT_THRESHOLD,
        factors: [{ name: 'Cold Start', impact: 0, description: 'No historical sprint data available yet. Using baseline velocity.' }]
      };
    }

    // Sort by date ascending to process chronological order
    const sortedHistory = [...history].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    const velocities = sortedHistory.map(h => h.completedPoints);
    const n = velocities.length;

    // Calculate statistical features
    const sum = velocities.reduce((acc, val) => acc + val, 0);
    const avg = sum / n;

    // Variance & Standard Deviation
    const sqDiffSum = velocities.reduce((acc, val) => acc + Math.pow(val - avg, 2), 0);
    const stdDev = Math.sqrt(sqDiffSum / Math.max(1, n));

    let predictedVelocity = avg;
    let trend: 'IMPROVING' | 'STABLE' | 'DECLINING' = 'STABLE';
    let confidenceScore = 0.5;

    // Trend analysis using simple linear regression slope
    if (n >= 3) {
      let sumX = 0;
      let sumY = 0;
      let sumXY = 0;
      let sumXX = 0;
      for (let i = 0; i < n; i++) {
        sumX += i;
        sumY += velocities[i];
        sumXY += i * velocities[i];
        sumXX += i * i;
      }
      const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX || 1);
      
      if (slope > 1.0) {
        trend = 'IMPROVING';
      } else if (slope < -1.0) {
        trend = 'DECLINING';
      } else {
        trend = 'STABLE';
      }

      // If we have some history, let's use a weighted average favoring recent sprints
      let totalWeight = 0;
      let weightedSum = 0;
      for (let i = 0; i < n; i++) {
        const weight = i + 1; // higher weight for recent sprints
        weightedSum += velocities[i] * weight;
        totalWeight += weight;
      }
      predictedVelocity = weightedSum / totalWeight;

      // Adjust for trend slightly
      predictedVelocity += slope * 0.5;
      predictedVelocity = Math.max(5, predictedVelocity);
    }

    // TensorFlow prediction if we have enough data (e.g. 5+ sprints)
    if (n >= 5) {
      try {
        // Construct sequential linear model to forecast the trend
        const model = tf.sequential();
        model.add(tf.layers.dense({ inputShape: [1], units: 4, activation: 'relu' }));
        model.add(tf.layers.dense({ units: 1 }));
        model.compile({ optimizer: tf.train.sgd(0.01), loss: 'meanSquaredError' });

        const xs = tf.tensor2d(Array.from({ length: n }, (_, i) => [i]));
        const ys = tf.tensor2d(velocities, [n, 1]);

        // Fit
        await model.fit(xs, ys, { epochs: 20 });

        const nextIndexTensor = tf.tensor2d([[n]]);
        const tfPrediction = model.predict(nextIndexTensor) as tf.Tensor;
        const tfVelocity = tfPrediction.dataSync()[0];

        xs.dispose();
        ys.dispose();
        nextIndexTensor.dispose();
        tfPrediction.dispose();

        // Blend statistical prediction with TF prediction
        if (!isNaN(tfVelocity) && tfVelocity > 0) {
          predictedVelocity = (predictedVelocity * 0.6) + (tfVelocity * 0.4);
        }
        confidenceScore = Math.min(0.9, 0.4 + (n * 0.05));
      } catch (error) {
        console.error('TFJS prediction error in velocity engine:', error);
      }
    } else {
      confidenceScore = Math.max(0.2, Math.min(0.5, n * 0.1));
    }

    const suggestedWorkload = predictedVelocity * VELOCITY_SAFETY_FACTOR;
    const overcommitWarning = plannedPoints > predictedVelocity * OVERCOMMIT_THRESHOLD;

    // Confidence interval calculation (standard error)
    const margin = stdDev > 0 ? (1.96 * stdDev) / Math.sqrt(n) : 5;
    const lower = Math.max(0, Math.round(predictedVelocity - margin));
    const upper = Math.round(predictedVelocity + margin);

    // Factors analysis
    const factors: Array<{ name: string; impact: number; description: string }> = [];

    // Trend factor
    if (trend === 'IMPROVING') {
      factors.push({ name: 'Rising Trend', impact: 0.1, description: 'The team has shown an upward velocity trend over recent sprints.' });
    } else if (trend === 'DECLINING') {
      factors.push({ name: 'Downward Trend', impact: -0.15, description: 'Velocity has decreased recently, suggesting potential team fatigue or process bottlenecks.' });
    }

    // Variance/Stability factor
    const coefficientOfVariation = stdDev / (avg || 1);
    if (coefficientOfVariation < 0.15) {
      factors.push({ name: 'High Predictability', impact: 0.05, description: 'Sprint velocity has been highly consistent, making predictions very reliable.' });
    } else if (coefficientOfVariation > 0.3) {
      factors.push({ name: 'Low Stability', impact: -0.1, description: 'Significant variation in sprint completion rates introduces high estimation risk.' });
    }

    // Capacity utilization factor of last sprint
    const lastSprint = sortedHistory[n - 1];
    if (lastSprint) {
      if (lastSprint.completionRate < 0.75) {
        factors.push({ name: 'Under-delivery Backlog', impact: -0.1, description: `The last sprint delivered only ${(lastSprint.completionRate * 100).toFixed(0)}% of planned points.` });
      } else if (lastSprint.completionRate >= 0.95) {
        factors.push({ name: 'High Delivery Success', impact: 0.05, description: 'The previous sprint was completed successfully with excellent delivery rates.' });
      }
    }

    return {
      predictedVelocity: Math.round(predictedVelocity * 10) / 10,
      suggestedWorkload: Math.round(suggestedWorkload * 10) / 10,
      confidenceScore: Math.round(confidenceScore * 100) / 100,
      confidenceInterval: { lower, upper },
      trend,
      overcommitWarning,
      factors
    };
  }
}
