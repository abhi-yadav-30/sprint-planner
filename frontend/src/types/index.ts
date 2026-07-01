export enum UserRole {
  SCRUM_MASTER = 'SCRUM_MASTER',
  DEVELOPER = 'DEVELOPER',
  PRODUCT_OWNER = 'PRODUCT_OWNER',
}

export enum ProjectStatus {
  ACTIVE = 'ACTIVE',
  ARCHIVED = 'ARCHIVED',
}

export enum SprintStatus {
  PLANNING = 'PLANNING',
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  IN_REVIEW = 'IN_REVIEW',
  DONE = 'DONE',
}

export enum Priority {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
}

export enum Complexity {
  XS = 'XS',
  S = 'S',
  M = 'M',
  L = 'L',
  XL = 'XL',
}

export enum RiskLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
}

export interface Team {
  id: string;
  name: string;
  description?: string;
  members: TeamMember[];
}

export interface TeamMember {
  id: string;
  userId: string;
  teamId: string;
  role: string;
  user: User;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  teamId: string;
  status: ProjectStatus;
  defaultSprintDuration: number;
  weightImportance?: number;
  weightUrgency?: number;
  weightTimeCriticality?: number;
  weightEffort?: number;
  team?: Team;
  sprints?: Sprint[];
  _count?: { tasks: number; sprints: number };
  createdAt: string;
}

export interface Sprint {
  id: string;
  projectId: string;
  name: string;
  goal?: string;
  startDate?: string;
  endDate?: string;
  status: SprintStatus;
  capacityHours: number;
  velocity?: number;
  tasks?: Task[];
  createdAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  sprintId?: string;
  title: string;
  description?: string;
  storyPoints: number;
  priority: Priority;
  complexity: Complexity;
  status: TaskStatus;
  tags: string[];
  assigneeId?: string;
  assignee?: User;
  deadline?: string;
  order: number;
  actualHours?: number;
  estimations?: Estimation[];
  priorityScores?: PriorityScore[];
  createdAt: string;
}

export interface Estimation {
  id: string;
  taskId: string;
  estimatedHours: number;
  riskLevel: RiskLevel;
  confidenceScore: number;
  method: string;
  factors?: Record<string, unknown>;
  createdAt: string;
}

export interface PriorityScore {
  id: string;
  taskId: string;
  businessValue: number;
  urgency: number;
  timeCriticality: number;
  effort: number;
  totalScore: number;
  rationale?: string;
}

export interface VelocityHistory {
  id: string;
  sprintId: string;
  projectId: string;
  plannedPoints: number;
  completedPoints: number;
  completionRate: number;
  teamSize: number;
  sprintDuration: number;
}

export interface SprintReport {
  id: string;
  sprintId: string;
  totalTasks: number;
  completedTasks: number;
  totalPoints: number;
  completedPoints: number;
  velocityAchieved: number;
  capacityUtilization: number;
  estimationAccuracy?: number;
  aiPlanScore?: number;
  manualPlanScore?: number;
  comparisonData?: Record<string, unknown>;
}

export interface EstimationResult {
  estimatedHours: number;
  riskLevel: RiskLevel;
  confidenceScore: number;
  similarTasks: SimilarTask[];
  method: string;
}

export interface SimilarTask {
  id: string;
  title: string;
  storyPoints: number;
  actualHours: number;
  similarity: number;
}

export interface VelocityPrediction {
  predictedVelocity: number;
  confidenceInterval: { lower: number; upper: number };
  trend: 'IMPROVING' | 'STABLE' | 'DECLINING';
  suggestedWorkload: number;
  overcommitWarning: boolean;
  history: VelocityHistory[];
  anomalies: string[];
}

export interface RankedTask extends Task {
  priorityScore: number;
  scoreBreakdown: {
    businessValue: number;
    urgency: number;
    timeCriticality: number;
    effort: number;
  };
  rationale?: string;
}

export interface SprintPlan {
  recommendedTasks: Task[];
  capacityUtilization: number;
  totalEstimatedHours: number;
  totalStoryPoints: number;
  fitnessScore: number;
  warnings: string[];
  alternativePlans: AlternativePlan[];
}

export interface AlternativePlan {
  tasks: Task[];
  capacityUtilization: number;
  fitnessScore: number;
}

export interface PlanComparison {
  aiPlan: PlanMetrics;
  manualPlan: PlanMetrics;
  recommendation: string;
  insights: string[];
}

export interface PlanMetrics {
  completionProbability: number;
  capacityFit: number;
  estimationAccuracy: number;
  overloadRisk: number;
  dependencyRisk: number;
  balanceScore: number;
  totalPoints: number;
  totalHours: number;
}

export interface DashboardOverview {
  activeSprint?: Sprint;
  totalProjects: number;
  totalTasks: number;
  completedTasks: number;
  teamVelocity: number;
  pendingBacklog: number;
  sprintProgress: number;
  burndownData: { day: string; ideal: number; actual: number }[];
  recentActivity: ActivityItem[];
}

export interface ActivityItem {
  id: string;
  type: string;
  message: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}
