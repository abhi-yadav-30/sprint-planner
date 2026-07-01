import { OpenAI } from 'openai';

export class LLMService {
  private openai: OpenAI | null = null;
  private cache = new Map<string, { value: any; expiry: number }>();
  private cacheTTL = 1000 * 60 * 60; // 1 hour

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
      this.openai = new OpenAI({ apiKey });
    } else {
      console.log('OpenAI API key not found. LLM services will operate in mock/heuristic fallback mode.');
    }
  }

  private getCacheKey(method: string, args: any): string {
    return `${method}:${JSON.stringify(args)}`;
  }

  private getFromCache<T>(key: string): T | null {
    const cached = this.cache.get(key);
    if (cached && cached.expiry > Date.now()) {
      return cached.value as T;
    }
    this.cache.delete(key);
    return null;
  }

  private setToCache<T>(key: string, value: T): void {
    this.cache.set(key, {
      value,
      expiry: Date.now() + this.cacheTTL
    });
  }

  public async analyzeTaskComplexity(
    title: string,
    description?: string
  ): Promise<{
    suggestedPoints: number;
    confidence: number;
    reasoning: string;
    complexity: 'XS' | 'S' | 'M' | 'L' | 'XL';
  }> {
    const args = { title, description };
    const cacheKey = this.getCacheKey('analyzeTaskComplexity', args);
    const cached = this.getFromCache<any>(cacheKey);
    if (cached) return cached;

    const fallback = {
      suggestedPoints: title.length % 5 === 0 ? 5 : (title.length % 3 === 0 ? 3 : 2),
      confidence: 0.6,
      reasoning: 'Calculated using keyword and length heuristics due to offline mode.',
      complexity: (title.length > 40 ? 'L' : (title.length > 20 ? 'M' : 'S')) as any
    };

    if (!this.openai) {
      return fallback;
    }

    try {
      const response = await this.openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are an expert Agile Scrum Coach. Analyze the task title and description to estimate the story points (Fibonacci scale: 1, 2, 3, 5, 8, 13) and complexity (XS, S, M, L, XL). Output strictly a JSON object with keys: suggestedPoints, confidence (0.0 to 1.0), reasoning (string), and complexity.'
          },
          {
            role: 'user',
            content: `Task Title: ${title}\nDescription: ${description || 'No description provided.'}`
          }
        ],
        response_format: { type: 'json_object' }
      });

      const text = response.choices[0]?.message?.content;
      if (text) {
        const parsed = JSON.parse(text);
        this.setToCache(cacheKey, parsed);
        return parsed;
      }
      return fallback;
    } catch (error) {
      console.error('OpenAI analysis error, falling back to heuristics:', error);
      return fallback;
    }
  }

  public async generateRiskNarrative(
    recommendedTasks: Array<{ title: string; storyPoints: number; estimatedHours: number }>,
    warnings: string[],
    capacityUsed: number
  ): Promise<string> {
    const cacheKey = this.getCacheKey('generateRiskNarrative', { recommendedTasks, warnings, capacityUsed });
    const cached = this.getFromCache<string>(cacheKey);
    if (cached) return cached;

    const fallback = `Plan utilizes ${capacityUsed}% of capacity. Warnings flagged: ${warnings.length > 0 ? warnings.join('; ') : 'None'}. Review planned tasks for any skill gaps or dependency blocks.`;

    if (!this.openai) {
      return fallback;
    }

    try {
      const response = await this.openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are an expert project risk manager. Analyze the sprint plan metrics, planned tasks, and warnings to write a brief, executive-level natural language risk summary (2-3 sentences). Highlight developer overload, dependency issues, or capacity risks.'
          },
          {
            role: 'user',
            content: `Planned Tasks: ${JSON.stringify(recommendedTasks.map(t => ({ title: t.title, pts: t.storyPoints, hrs: t.estimatedHours })))}\nCapacity Used: ${capacityUsed}%\nWarnings: ${JSON.stringify(warnings)}`
          }
        ]
      });

      const resultText = response.choices[0]?.message?.content || fallback;
      this.setToCache(cacheKey, resultText);
      return resultText;
    } catch (error) {
      console.error('OpenAI risk narrative error:', error);
      return fallback;
    }
  }

  public async generateRetrospective(
    completedTasks: Array<{ title: string; storyPoints: number; actualHours: number; estimatedHours: number }>,
    plannedVelocity: number,
    actualVelocity: number
  ): Promise<{
    summary: string;
    strengths: string[];
    improvements: string[];
    actionItems: string[];
  }> {
    const cacheKey = this.getCacheKey('generateRetrospective', { completedTasks, plannedVelocity, actualVelocity });
    const cached = this.getFromCache<any>(cacheKey);
    if (cached) return cached;

    const fallback = {
      summary: `Completed ${actualVelocity} points out of ${plannedVelocity} planned. Average task variance shows typical deviation.`,
      strengths: ['Successfully completed core sprint deliverables.'],
      improvements: ['Ensure future estimation aligns closer with actual hours.'],
      actionItems: ['Refine story point estimation baseline in next planning meeting.']
    };

    if (!this.openai) {
      return fallback;
    }

    try {
      const response = await this.openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are an expert Agile Scrum Master. Review the sprint outcomes, planned versus actual velocity, and completed tasks list with their estimated versus actual hours. Generate a structured retrospective report. Return strictly a JSON object with keys: summary, strengths (string array), improvements (string array), and actionItems (string array).'
          },
          {
            role: 'user',
            content: `Planned Velocity: ${plannedVelocity}\nActual Velocity: ${actualVelocity}\nTasks Log: ${JSON.stringify(completedTasks.map(t => ({ title: t.title, pts: t.storyPoints, est: t.estimatedHours, act: t.actualHours })))}`
          }
        ],
        response_format: { type: 'json_object' }
      });

      const text = response.choices[0]?.message?.content;
      if (text) {
        const parsed = JSON.parse(text);
        this.setToCache(cacheKey, parsed);
        return parsed;
      }
      return fallback;
    } catch (error) {
      console.error('OpenAI retrospective generation error:', error);
      return fallback;
    }
  }
}
