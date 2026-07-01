import * as fs from 'fs';
import * as path from 'path';
import { EstimationEngine } from './estimation.engine.js';

export class ModelManager {
  private static instance: ModelManager;
  private estimationEngine: EstimationEngine;
  private modelDir: string;

  private constructor() {
    this.estimationEngine = new EstimationEngine();
    this.modelDir = process.env.TF_MODEL_PATH || path.join(process.cwd(), 'models');
    this.ensureModelDirectory();
  }

  public static getInstance(): ModelManager {
    if (!ModelManager.instance) {
      ModelManager.instance = new ModelManager();
    }
    return ModelManager.instance;
  }

  private ensureModelDirectory(): void {
    if (!fs.existsSync(this.modelDir)) {
      try {
        fs.mkdirSync(this.modelDir, { recursive: true });
      } catch (err) {
        console.error(`Failed to create model directory at ${this.modelDir}:`, err);
      }
    }
  }

  public getEstimationEngine(): EstimationEngine {
    return this.estimationEngine;
  }

  /**
   * Triggers background re-training of the TFJS Neural Network model when
   * new historical task data becomes available (e.g. at the close of a sprint).
   */
  public async retrainModel(completedTasks: any[]): Promise<boolean> {
    if (!completedTasks || completedTasks.length < 5) {
      console.log('Insufficient completed tasks to train the model (< 5). Keeping fallback rule-based mode.');
      return false;
    }

    console.log(`Starting background TFJS model re-training with ${completedTasks.length} historical samples...`);
    
    // Map completed tasks from DB schema to Estimation Engine historical format
    const formatted = completedTasks.map(t => {
      // Calculate dependency count
      const numDeps = t.dependsOn?.length || 0;
      const descLen = t.description?.length || 0;
      
      return {
        storyPoints: t.storyPoints || 1,
        complexity: t.complexity || 'M',
        priority: t.priority || 'MEDIUM',
        numDependencies: numDeps,
        descriptionLength: descLen,
        actualHours: t.actualHours || t.storyPoints * 4,
        assigneeExperience: 0.5 // Default standard
      };
    });

    const result = await this.estimationEngine.train(formatted);
    if (result) {
      console.log(`Neural network re-trained successfully. Loss: ${result.loss.toFixed(4)}, MAE: ${result.mae.toFixed(2)}h`);
      return true;
    } else {
      console.error('TFJS Model training failed.');
      return false;
    }
  }
}
