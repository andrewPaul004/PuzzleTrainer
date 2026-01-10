/**
 * Assessment Scoring Factories
 * Story 5.3: Skill Scoring Algorithm
 *
 * Provides test data for ExerciseResult entities used in scoring tests
 * Uses consistent patterns for deterministic testing
 */

import type { ExerciseResult } from '@/lib/db/schema';

/**
 * Factory: createExerciseResult
 * Creates a test ExerciseResult with sensible defaults
 */
export const createExerciseResult = (
  overrides: Partial<ExerciseResult> = {}
): ExerciseResult => ({
  skillId: 'pattern-recognition',
  exerciseType: 'fragment-matching',
  accuracy: 70,
  averageResponseTime: 5000,
  roundResults: [
    { correct: true, responseTime: 5000 },
    { correct: true, responseTime: 5000 },
    { correct: false, responseTime: 5000 },
    { correct: true, responseTime: 5000 },
    { correct: true, responseTime: 5000 },
  ],
  ...overrides,
});

/**
 * Factory: createPerfectExerciseResult
 * Creates ExerciseResult with perfect performance (100% accuracy, fast)
 */
export const createPerfectExerciseResult = (
  overrides: Partial<ExerciseResult> = {}
): ExerciseResult => ({
  skillId: 'pattern-recognition',
  exerciseType: 'fragment-matching',
  accuracy: 100,
  averageResponseTime: 2000,
  roundResults: [
    { correct: true, responseTime: 2000 },
    { correct: true, responseTime: 2000 },
    { correct: true, responseTime: 2000 },
    { correct: true, responseTime: 2000 },
    { correct: true, responseTime: 2000 },
  ],
  ...overrides,
});

/**
 * Factory: createBaselineExerciseResult
 * Creates ExerciseResult at baseline performance (70% accuracy, 5000ms)
 */
export const createBaselineExerciseResult = (
  overrides: Partial<ExerciseResult> = {}
): ExerciseResult => ({
  skillId: 'pattern-recognition',
  exerciseType: 'fragment-matching',
  accuracy: 70,
  averageResponseTime: 5000,
  roundResults: [
    { correct: true, responseTime: 5000 },
    { correct: true, responseTime: 5000 },
    { correct: false, responseTime: 5000 },
    { correct: true, responseTime: 5000 },
    { correct: true, responseTime: 5000 },
    { correct: false, responseTime: 5000 },
    { correct: true, responseTime: 5000 },
    { correct: true, responseTime: 5000 },
    { correct: false, responseTime: 5000 },
    { correct: true, responseTime: 5000 },
  ],
  ...overrides,
});

/**
 * Factory: createPoorExerciseResult
 * Creates ExerciseResult with poor performance (50% accuracy, slow)
 */
export const createPoorExerciseResult = (
  overrides: Partial<ExerciseResult> = {}
): ExerciseResult => ({
  skillId: 'pattern-recognition',
  exerciseType: 'fragment-matching',
  accuracy: 50,
  averageResponseTime: 8000,
  roundResults: [
    { correct: true, responseTime: 8000 },
    { correct: false, responseTime: 8000 },
    { correct: true, responseTime: 8000 },
    { correct: false, responseTime: 8000 },
  ],
  ...overrides,
});

/**
 * Factory: createInconsistentExerciseResults
 * Creates multiple ExerciseResults with high variance (for consistency testing)
 */
export const createInconsistentExerciseResults = (
  skillId: string = 'pattern-recognition'
): ExerciseResult[] => [
  {
    skillId,
    exerciseType: 'fragment-matching',
    accuracy: 50,
    averageResponseTime: 5000,
    roundResults: [
      { correct: true, responseTime: 5000 },
      { correct: false, responseTime: 5000 },
    ],
  },
  {
    skillId,
    exerciseType: 'find-the-piece',
    accuracy: 90,
    averageResponseTime: 5000,
    roundResults: [
      { correct: true, responseTime: 5000 },
      { correct: true, responseTime: 5000 },
      { correct: true, responseTime: 5000 },
      { correct: true, responseTime: 5000 },
      { correct: true, responseTime: 5000 },
      { correct: true, responseTime: 5000 },
      { correct: true, responseTime: 5000 },
      { correct: true, responseTime: 5000 },
      { correct: true, responseTime: 5000 },
      { correct: false, responseTime: 5000 },
    ],
  },
];

/**
 * Factory: createConsistentExerciseResults
 * Creates multiple ExerciseResults with low variance (for consistency testing)
 */
export const createConsistentExerciseResults = (
  skillId: string = 'pattern-recognition'
): ExerciseResult[] => [
  {
    skillId,
    exerciseType: 'fragment-matching',
    accuracy: 90,
    averageResponseTime: 4000,
    roundResults: [
      { correct: true, responseTime: 4000 },
      { correct: true, responseTime: 4000 },
      { correct: true, responseTime: 4000 },
      { correct: true, responseTime: 4000 },
      { correct: true, responseTime: 4000 },
      { correct: true, responseTime: 4000 },
      { correct: true, responseTime: 4000 },
      { correct: true, responseTime: 4000 },
      { correct: true, responseTime: 4000 },
      { correct: false, responseTime: 4000 },
    ],
  },
  {
    skillId,
    exerciseType: 'find-the-piece',
    accuracy: 92,
    averageResponseTime: 4000,
    roundResults: [
      { correct: true, responseTime: 4000 },
      { correct: true, responseTime: 4000 },
      { correct: true, responseTime: 4000 },
      { correct: true, responseTime: 4000 },
      { correct: true, responseTime: 4000 },
      { correct: true, responseTime: 4000 },
      { correct: true, responseTime: 4000 },
      { correct: true, responseTime: 4000 },
      { correct: true, responseTime: 4000 },
      { correct: false, responseTime: 4000 },
    ],
  },
];

/**
 * Factory: createFullAssessmentExerciseResults
 * Creates complete set of ExerciseResults for all 4 skills (8 exercises)
 */
export const createFullAssessmentExerciseResults = (): ExerciseResult[] => [
  // Pattern Recognition (2 exercises)
  {
    skillId: 'pattern-recognition',
    exerciseType: 'fragment-matching',
    accuracy: 80,
    averageResponseTime: 4000,
    roundResults: [
      { correct: true, responseTime: 4000 },
      { correct: true, responseTime: 4000 },
      { correct: false, responseTime: 4000 },
      { correct: true, responseTime: 4000 },
      { correct: true, responseTime: 4000 },
    ],
  },
  {
    skillId: 'pattern-recognition',
    exerciseType: 'find-the-piece',
    accuracy: 75,
    averageResponseTime: 4500,
    roundResults: [
      { correct: true, responseTime: 4500 },
      { correct: true, responseTime: 4500 },
      { correct: false, responseTime: 4500 },
      { correct: true, responseTime: 4500 },
    ],
  },
  // Color Discrimination (2 exercises)
  {
    skillId: 'color-discrimination',
    exerciseType: 'gradient-sorting',
    accuracy: 70,
    averageResponseTime: 5000,
    roundResults: [
      { correct: true, responseTime: 5000 },
      { correct: false, responseTime: 5000 },
      { correct: true, responseTime: 5000 },
      { correct: true, responseTime: 5000 },
    ],
  },
  {
    skillId: 'color-discrimination',
    exerciseType: 'hue-matching',
    accuracy: 85,
    averageResponseTime: 4000,
    roundResults: [
      { correct: true, responseTime: 4000 },
      { correct: true, responseTime: 4000 },
      { correct: true, responseTime: 4000 },
      { correct: false, responseTime: 4000 },
    ],
  },
  // Mental Rotation (2 exercises)
  {
    skillId: 'mental-rotation',
    exerciseType: 'same-or-different',
    accuracy: 90,
    averageResponseTime: 3500,
    roundResults: [
      { correct: true, responseTime: 3500 },
      { correct: true, responseTime: 3500 },
      { correct: true, responseTime: 3500 },
      { correct: false, responseTime: 3500 },
    ],
  },
  {
    skillId: 'mental-rotation',
    exerciseType: 'rotation-matching',
    accuracy: 88,
    averageResponseTime: 3800,
    roundResults: [
      { correct: true, responseTime: 3800 },
      { correct: true, responseTime: 3800 },
      { correct: true, responseTime: 3800 },
      { correct: false, responseTime: 3800 },
    ],
  },
  // Visual Search (2 exercises)
  {
    skillId: 'visual-search',
    exerciseType: 'target-finding',
    accuracy: 85,
    averageResponseTime: 4000,
    roundResults: [
      { correct: true, responseTime: 4000 },
      { correct: true, responseTime: 4000 },
      { correct: true, responseTime: 4000 },
      { correct: false, responseTime: 4000 },
    ],
  },
  {
    skillId: 'visual-search',
    exerciseType: 'distractor-search',
    accuracy: 82,
    averageResponseTime: 4200,
    roundResults: [
      { correct: true, responseTime: 4200 },
      { correct: true, responseTime: 4200 },
      { correct: false, responseTime: 4200 },
      { correct: true, responseTime: 4200 },
    ],
  },
];

/**
 * Helper: createExerciseResults
 * Creates multiple ExerciseResults for a specific skill
 */
export const createExerciseResults = (
  count: number,
  skillId: string = 'pattern-recognition'
): ExerciseResult[] =>
  Array.from({ length: count }, (_, i) =>
    createExerciseResult({
      skillId,
      exerciseType: i % 2 === 0 ? 'fragment-matching' : 'find-the-piece',
    })
  );
