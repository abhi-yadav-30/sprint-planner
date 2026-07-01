import * as tf from '@tensorflow/tfjs';
import { Complexity, RiskLevel, Priority } from '../types/shared.js';
import { COMPLEXITY_MULTIPLIERS, ESTIMATION_BASE_HOURS_PER_POINT } from '../constants/shared.js';

export interface TaskInput {
  storyPoints: number;
  complexity: Complexity;
  priority: Priority;
  numDependencies: number;
  descriptionLength: number;
  assigneeExperience?: number; // 0 to 1
}

export interface HistoricalTask extends TaskInput {
  actualHours: number;
}

export interface EstimationResult {
  estimatedHours: number;
  riskLevel: RiskLevel;
  confidenceScore: number;
  method: 'neural_network' | 'rule_based';
  similarTasks: Array<{
    id: string;
    title: string;
    storyPoints: number;
    actualHours: number;
    similarity: number;
  }>;
}

export class EstimationEngine {
  private model: tf.Sequential | null = null;
  private isTrained = false;
  private minMaxValues = {
    storyPoints: { min: 1, max: 13 },
    numDependencies: { min: 0, max: 10 },
    descriptionLength: { min: 0, max: 1000 },
    assigneeExperience: { min: 0, max: 1 },
    actualHours: { min: 1, max: 100 }
  };

  constructor() {
    this.buildModel();
  }

  private buildModel() {
    try {
      this.model = tf.sequential();
      this.model.add(tf.layers.dense({ inputShape: [6], units: 16, activation: 'relu' }));
      this.model.add(tf.layers.dropout({ rate: 0.1 }));
      this.model.add(tf.layers.dense({ units: 8, activation: 'relu' }));
      this.model.add(tf.layers.dense({ units: 1, activation: 'linear' })); // predicts hours
      
      this.model.compile({
        optimizer: tf.train.adam(0.01),
        loss: 'meanSquaredError',
        metrics: ['mae']
      });
    } catch (error) {
      console.error('Failed to build TensorFlow model:', error);
    }
  }

  private normalize(value: number, min: number, max: number): number {
    if (max === min) return 0;
    return (value - min) / (max - min);
  }

  private denormalize(value: number, min: number, max: number): number {
    return value * (max - min) + min;
  }

  private encodeComplexity(complexity: Complexity): number {
    const mapping: Record<Complexity, number> = {
      XS: 1,
      S: 2,
      M: 3,
      L: 4,
      XL: 5
    };
    return this.normalize(mapping[complexity] || 3, 1, 5);
  }

  private encodePriority(priority: Priority): number {
    const mapping: Record<Priority, number> = {
      LOW: 1,
      MEDIUM: 2,
      HIGH: 3,
      CRITICAL: 4
    };
    return this.normalize(mapping[priority] || 2, 1, 4);
  }

  private prepareFeatures(task: TaskInput): number[] {
    return [
      this.normalize(task.storyPoints, this.minMaxValues.storyPoints.min, this.minMaxValues.storyPoints.max),
      this.encodeComplexity(task.complexity),
      this.encodePriority(task.priority),
      this.normalize(task.numDependencies, this.minMaxValues.numDependencies.min, this.minMaxValues.numDependencies.max),
      this.normalize(task.descriptionLength, this.minMaxValues.descriptionLength.min, this.minMaxValues.descriptionLength.max),
      task.assigneeExperience ?? 0.5
    ];
  }

  public async train(historicalTasks: HistoricalTask[]): Promise<{ loss: number; mae: number } | null> {
    if (historicalTasks.length < 5 || !this.model) {
      return null;
    }

    try {
      // Find actual min/max values from historical data
      const storyPoints = historicalTasks.map(t => t.storyPoints);
      const dependencies = historicalTasks.map(t => t.numDependencies);
      const descLengths = historicalTasks.map(t => t.descriptionLength);
      const expLevels = historicalTasks.map(t => t.assigneeExperience ?? 0.5);
      const actualHours = historicalTasks.map(t => t.actualHours);

      this.minMaxValues.storyPoints.max = Math.max(...storyPoints, 13);
      this.minMaxValues.numDependencies.max = Math.max(...dependencies, 5);
      this.minMaxValues.descriptionLength.max = Math.max(...descLengths, 500);
      this.minMaxValues.actualHours.max = Math.max(...actualHours, 40);

      const features = historicalTasks.map(task => this.prepareFeatures(task));
      const labels = historicalTasks.map(task => 
        this.normalize(task.actualHours, this.minMaxValues.actualHours.min, this.minMaxValues.actualHours.max)
      );

      const xs = tf.tensor2d(features);
      const ys = tf.tensor2d(labels, [labels.length, 1]);

      const history = await this.model.fit(xs, ys, {
        epochs: 50,
        batchSize: Math.min(16, historicalTasks.length),
        shuffle: true,
        verbose: 0
      });

      xs.dispose();
      ys.dispose();

      this.isTrained = true;
      
      const finalLoss = history.history.loss[history.history.loss.length - 1] as number;
      const finalMae = (history.history.mae ? history.history.mae[history.history.mae.length - 1] : finalLoss) as number;

      return {
        loss: finalLoss,
        mae: this.denormalize(finalMae, this.minMaxValues.actualHours.min, this.minMaxValues.actualHours.max)
      };
    } catch (error) {
      console.error('Error training model:', error);
      return null;
    }
  }

  public estimate(task: TaskInput, dbSimilarTasks: any[] = []): EstimationResult {
    let estimatedHours = 0;
    let confidenceScore = 0.5;
    let method: 'neural_network' | 'rule_based' = 'rule_based';

    // Heuristics baseline
    const baseHours = (task.storyPoints || 1) * ESTIMATION_BASE_HOURS_PER_POINT;
    const complexityMultiplier = COMPLEXITY_MULTIPLIERS[task.complexity] || 1.0;
    const dependencyPenalty = 1 + (task.numDependencies * 0.1);
    const expAdjustment = 1.3 - (task.assigneeExperience ?? 0.5) * 0.6; // lower experience = more hours

    const ruleEstimatedHours = baseHours * complexityMultiplier * dependencyPenalty * expAdjustment;

    if (this.isTrained && this.model) {
      try {
        const inputFeature = this.prepareFeatures(task);
        const inputTensor = tf.tensor2d([inputFeature]);
        
        const predictionTensor = this.model.predict(inputTensor) as tf.Tensor;
        const normalizedPrediction = predictionTensor.dataSync()[0];
        
        inputTensor.dispose();
        predictionTensor.dispose();

        estimatedHours = this.denormalize(
          normalizedPrediction, 
          this.minMaxValues.actualHours.min, 
          this.minMaxValues.actualHours.max
        );

        // Clamp prediction within a reasonable range of the rule-based estimate to avoid neural net weirdness
        const lowerBound = ruleEstimatedHours * 0.5;
        const upperBound = ruleEstimatedHours * 2.0;
        estimatedHours = Math.max(lowerBound, Math.min(upperBound, estimatedHours));
        
        confidenceScore = 0.8;
        method = 'neural_network';
      } catch (error) {
        console.error('TFJS prediction error, falling back to rule-based:', error);
        estimatedHours = ruleEstimatedHours;
        confidenceScore = 0.5;
        method = 'rule_based';
      }
    } else {
      estimatedHours = ruleEstimatedHours;
      confidenceScore = 0.5;
      method = 'rule_based';
    }

    // Risk level classification based on hours, complexity, and dependencies
    let riskLevel = RiskLevel.LOW;
    if (task.complexity === Complexity.XL || task.numDependencies >= 4 || estimatedHours > 30) {
      riskLevel = RiskLevel.CRITICAL;
    } else if (task.complexity === Complexity.L || task.numDependencies >= 2 || estimatedHours > 16) {
      riskLevel = RiskLevel.HIGH;
    } else if (estimatedHours > 8 || task.numDependencies > 0) {
      riskLevel = RiskLevel.MEDIUM;
    }

    // Similar tasks analysis (k-NN)
    const similarTasks = this.findSimilarTasks(task, dbSimilarTasks, 3);

    return {
      estimatedHours: Math.round(estimatedHours * 10) / 10,
      riskLevel,
      confidenceScore,
      method,
      similarTasks
    };
  }

  private findSimilarTasks(currentTask: TaskInput, dbTasks: any[], k = 3): any[] {
    if (!dbTasks || dbTasks.length === 0) return [];

    const currentVector = this.prepareFeatures(currentTask);

    const calculated = dbTasks.map(task => {
      const dbTaskInput: TaskInput = {
        storyPoints: task.storyPoints,
        complexity: task.complexity,
        priority: task.priority,
        numDependencies: task.dependsOn?.length || 0,
        descriptionLength: task.description?.length || 0,
        assigneeExperience: 0.5 // Default/estimated
      };

      const taskVector = this.prepareFeatures(dbTaskInput);
      
      // Calculate Euclidean distance
      let sumOfSquares = 0;
      for (let i = 0; i < currentVector.length; i++) {
        sumOfSquares += Math.pow(currentVector[i] - taskVector[i], 2);
      }
      const distance = Math.sqrt(sumOfSquares);
      // Convert distance to similarity score between 0 and 1
      const similarity = 1 / (1 + distance);

      return {
        id: task.id,
        title: task.title,
        storyPoints: task.storyPoints,
        actualHours: task.actualHours || task.storyPoints * 4,
        similarity: Math.round(similarity * 100) / 100
      };
    });

    // Sort descending by similarity
    return calculated.sort((a, b) => b.similarity - a.similarity).slice(0, k);
  }
}
