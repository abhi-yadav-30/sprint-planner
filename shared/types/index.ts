// =============================================================================
// AI Sprint Planning Assistant - Shared TypeScript Types
// This module is imported by both frontend and backend.
// =============================================================================

// =============================================================================
// ENUMS
// =============================================================================

/** User roles controlling access and permissions */
export enum UserRole {
  SCRUM_MASTER = 'SCRUM_MASTER',
  DEVELOPER = 'DEVELOPER',
  PRODUCT_OWNER = 'PRODUCT_OWNER',
}

/** Overall project lifecycle status */
export enum ProjectStatus {
  ACTIVE = 'ACTIVE',
  ARCHIVED = 'ARCHIVED',
}

/** Sprint lifecycle status */
export enum SprintStatus {
  PLANNING = 'PLANNING',
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

/** Task workflow status */
export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  IN_REVIEW = 'IN_REVIEW',
  DONE = 'DONE',
}

/** Task priority levels (higher number = higher priority in scoring) */
export enum Priority {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
}

/** Task complexity/size classification */
export enum Complexity {
  XS = 'XS',
  S = 'S',
  M = 'M',
  L = 'L',
  XL = 'XL',
}

/** Risk assessment level for tasks and sprints */
export enum RiskLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

// =============================================================================
// CORE ENTITY INTERFACES
// =============================================================================

/** Authenticated user */
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  teamId?: string;
  team?: Team;
  createdAt: string;
  updatedAt: string;
}

/** Development team grouping */
export interface Team {
  id: string;
  name: string;
  description?: string;
  members: User[];
  projects: Project[];
  averageVelocity?: number;
  createdAt: string;
  updatedAt: string;
}

/** Project container for sprints and tasks */
export interface Project {
  id: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  teamId: string;
  team?: Team;
  sprints: Sprint[];
  createdAt: string;
  updatedAt: string;
}

/** Time-boxed sprint containing tasks */
export interface Sprint {
  id: string;
  name: string;
  goal?: string;
  status: SprintStatus;
  projectId: string;
  project?: Project;
  startDate: string;
  endDate: string;
  plannedVelocity?: number;
  actualVelocity?: number;
  tasks: Task[];
  createdAt: string;
  updatedAt: string;
}

/** Individual work item / user story */
export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: Priority;
  complexity: Complexity;
  storyPoints?: number;
  estimatedHours?: number;
  actualHours?: number;
  riskLevel: RiskLevel;
  sprintId?: string;
  sprint?: Sprint;
  projectId: string;
  project?: Project;
  assigneeId?: string;
  assignee?: User;
  dependencies: string[];
  labels: string[];
  createdAt: string;
  updatedAt: string;
}

// =============================================================================
// AI / ML INTERFACES
// =============================================================================

/** AI-generated story point estimation for a task */
export interface Estimation {
  taskId: string;
  suggestedPoints: number;
  confidence: number;
  reasoning: string;
  complexity: Complexity;
  riskLevel: RiskLevel;
  factors: EstimationFactor[];
  model: string;
  generatedAt: string;
}

/** Individual factor contributing to an estimation */
export interface EstimationFactor {
  name: string;
  impact: number;
  description: string;
}

/** Predicted team velocity for an upcoming sprint */
export interface VelocityPrediction {
  teamId: string;
  sprintId?: string;
  predictedVelocity: number;
  confidence: number;
  range: {
    low: number;
    high: number;
  };
  trend: 'INCREASING' | 'STABLE' | 'DECREASING';
  factors: VelocityFactor[];
  historicalData: HistoricalVelocity[];
  generatedAt: string;
}

/** Factor influencing velocity prediction */
export interface VelocityFactor {
  name: string;
  impact: number;
  description: string;
}

/** Historical velocity data point */
export interface HistoricalVelocity {
  sprintId: string;
  sprintName: string;
  planned: number;
  actual: number;
  completionRate: number;
}

/** AI-generated sprint plan */
export interface SprintPlan {
  sprintId: string;
  recommendedTasks: SprintPlanTask[];
  totalPoints: number;
  capacityUsed: number;
  capacityAvailable: number;
  overcommitRisk: RiskLevel;
  balanceScore: number;
  warnings: SprintPlanWarning[];
  optimizationMethod: 'GENETIC_ALGORITHM' | 'GREEDY' | 'HYBRID';
  generatedAt: string;
}

/** Task recommendation within a sprint plan */
export interface SprintPlanTask {
  taskId: string;
  task: Task;
  priorityScore: number;
  assigneeId?: string;
  reason: string;
  order: number;
}

/** Warning generated during sprint planning */
export interface SprintPlanWarning {
  type: 'OVERCOMMIT' | 'DEPENDENCY' | 'SKILL_GAP' | 'BOTTLENECK' | 'RISK';
  severity: RiskLevel;
  message: string;
  affectedTaskIds: string[];
}

// =============================================================================
// API REQUEST / RESPONSE INTERFACES
// =============================================================================

/** Standard paginated API response wrapper */
export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

/** Pagination metadata */
export interface PaginationMeta {
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

/** Standard API error response */
export interface ApiError {
  statusCode: number;
  message: string;
  error: string;
  details?: Record<string, string[]>;
  timestamp: string;
  path: string;
}

/** Authentication request */
export interface LoginRequest {
  email: string;
  password: string;
}

/** Authentication response */
export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

/** Token refresh request */
export interface RefreshTokenRequest {
  refreshToken: string;
}

/** Create project request */
export interface CreateProjectRequest {
  name: string;
  description?: string;
  teamId: string;
}

/** Create sprint request */
export interface CreateSprintRequest {
  name: string;
  goal?: string;
  projectId: string;
  startDate: string;
  endDate: string;
  plannedVelocity?: number;
}

/** Create task request */
export interface CreateTaskRequest {
  title: string;
  description?: string;
  priority: Priority;
  complexity: Complexity;
  projectId: string;
  sprintId?: string;
  assigneeId?: string;
  dependencies?: string[];
  labels?: string[];
}

/** Update task request (all fields optional) */
export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: Priority;
  complexity?: Complexity;
  storyPoints?: number;
  estimatedHours?: number;
  actualHours?: number;
  riskLevel?: RiskLevel;
  sprintId?: string;
  assigneeId?: string;
  dependencies?: string[];
  labels?: string[];
}

/** Request AI estimation for a task */
export interface EstimationRequest {
  taskId: string;
  useOpenAI?: boolean;
}

/** Request AI sprint plan generation */
export interface SprintPlanRequest {
  sprintId: string;
  projectId: string;
  maxPoints?: number;
  priorities?: Record<string, number>;
  excludeTaskIds?: string[];
}

/** Dashboard analytics summary */
export interface DashboardSummary {
  activeProjects: number;
  activeSprints: number;
  totalTasks: number;
  completedTasks: number;
  teamVelocity: number;
  velocityTrend: 'INCREASING' | 'STABLE' | 'DECREASING';
  upcomingDeadlines: DeadlineItem[];
  recentActivity: ActivityItem[];
}

/** Upcoming deadline item for dashboard */
export interface DeadlineItem {
  id: string;
  title: string;
  dueDate: string;
  type: 'SPRINT' | 'TASK';
  status: string;
}

/** Recent activity feed item */
export interface ActivityItem {
  id: string;
  userId: string;
  userName: string;
  action: string;
  target: string;
  targetId: string;
  timestamp: string;
}
