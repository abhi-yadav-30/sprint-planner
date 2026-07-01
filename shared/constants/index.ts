// =============================================================================
// AI Sprint Planning Assistant - Shared Constants
// This module is imported by both frontend and backend.
// =============================================================================

// =============================================================================
// STORY POINT SCALE
// =============================================================================

/** Fibonacci-based story point values used for estimation */
export const FIBONACCI_POINTS = [1, 2, 3, 5, 8, 13] as const;

export type FibonacciPoint = (typeof FIBONACCI_POINTS)[number];

// =============================================================================
// COMPLEXITY MULTIPLIERS
// =============================================================================

/**
 * Multipliers applied to base effort based on task complexity.
 * Used by the AI estimation engine to scale predicted hours.
 */
export const COMPLEXITY_MULTIPLIERS: Record<string, number> = {
  XS: 0.5,
  S: 0.75,
  M: 1.0,
  L: 1.5,
  XL: 2.5,
} as const;

// =============================================================================
// PRIORITY SCORING WEIGHTS
// =============================================================================

/**
 * Default weights for the priority scoring formula.
 * Score = (importance × w1) + (urgency × w2) + (timeCriticality × w3) + (effort × w4)
 * Weights MUST sum to 1.0.
 */
export const DEFAULT_PRIORITY_WEIGHTS = {
  importance: 0.35,
  urgency: 0.30,
  timeCriticality: 0.20,
  effort: 0.15,
} as const;

// =============================================================================
// VELOCITY & CAPACITY PLANNING
// =============================================================================

/**
 * Safety factor applied to predicted velocity to avoid overcommitment.
 * E.g., if predicted velocity = 40 points, recommended capacity = 40 × 0.85 = 34 points.
 */
export const VELOCITY_SAFETY_FACTOR = 0.85;

/**
 * Threshold ratio (planned / capacity) above which a sprint is flagged as overcommitted.
 * E.g., 1.15 means planning 15% more points than capacity triggers a warning.
 */
export const OVERCOMMIT_THRESHOLD = 1.15;

/**
 * Base conversion factor: hours of work per story point.
 * Adjusted by complexity multiplier in actual estimations.
 */
export const ESTIMATION_BASE_HOURS_PER_POINT = 4;

// =============================================================================
// GENETIC ALGORITHM CONFIGURATION
// =============================================================================

/**
 * Configuration for the genetic algorithm used in sprint plan optimization.
 * The GA finds the optimal subset of backlog tasks that maximizes priority
 * value while respecting capacity constraints.
 */
export const GENETIC_ALGORITHM_CONFIG = {
  /** Number of candidate solutions in each generation */
  populationSize: 50,
  /** Maximum number of evolutionary iterations */
  generations: 100,
  /** Probability of a gene mutation in each offspring */
  mutationRate: 0.1,
  /** Probability of crossover between two parents */
  crossoverRate: 0.7,
  /** Number of top solutions carried unchanged to the next generation */
  elitismCount: 5,
} as const;

// =============================================================================
// PRIORITY NUMERIC VALUES
// =============================================================================

/** Numeric score assigned to each priority level for calculations */
export const PRIORITY_SCORES: Record<string, number> = {
  CRITICAL: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
} as const;

// =============================================================================
// RISK LEVEL NUMERIC VALUES
// =============================================================================

/** Numeric score assigned to each risk level */
export const RISK_SCORES: Record<string, number> = {
  CRITICAL: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
} as const;

// =============================================================================
// SPRINT DURATION DEFAULTS
// =============================================================================

/** Default sprint length in days */
export const DEFAULT_SPRINT_DURATION_DAYS = 14;

/** Minimum sprint duration in days */
export const MIN_SPRINT_DURATION_DAYS = 7;

/** Maximum sprint duration in days */
export const MAX_SPRINT_DURATION_DAYS = 28;

// =============================================================================
// PAGINATION DEFAULTS
// =============================================================================

/** Default number of items per page */
export const DEFAULT_PAGE_SIZE = 20;

/** Maximum allowed page size */
export const MAX_PAGE_SIZE = 100;

// =============================================================================
// AI MODEL CONFIGURATION
// =============================================================================

/** Model configuration defaults */
export const AI_MODEL_CONFIG = {
  /** Minimum confidence threshold to auto-accept an estimation */
  minConfidenceThreshold: 0.7,
  /** Number of historical sprints used for velocity prediction */
  velocityLookbackSprints: 6,
  /** Minimum data points required before the model produces predictions */
  minDataPointsForPrediction: 3,
} as const;

// =============================================================================
// VALIDATION CONSTRAINTS
// =============================================================================

export const VALIDATION = {
  /** User name constraints */
  name: { min: 2, max: 100 },
  /** Email max length */
  email: { max: 255 },
  /** Password constraints */
  password: { min: 8, max: 128 },
  /** Project name constraints */
  projectName: { min: 2, max: 200 },
  /** Sprint name constraints */
  sprintName: { min: 2, max: 200 },
  /** Task title constraints */
  taskTitle: { min: 2, max: 500 },
  /** Task description max length */
  taskDescription: { max: 5000 },
  /** Maximum dependencies per task */
  maxDependencies: 10,
  /** Maximum labels per task */
  maxLabels: 20,
} as const;
