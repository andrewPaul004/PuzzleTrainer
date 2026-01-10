/**
 * Assessment Scoring Utilities
 * Story 5.3: Skill Scoring Algorithm
 *
 * Pure functions for calculating skill scores from assessment exercise results.
 * Scoring formula: Accuracy (70%) + Speed (30%) + Consistency Bonus (0-5)
 *
 * All functions are deterministic: same inputs always produce same outputs.
 */

import type { ExerciseResult } from '@/lib/db/schema';

/**
 * Expected performance baselines for skill assessment
 */
export interface ExpectedPerformance {
  /** Baseline accuracy (0-1 range, e.g., 0.7 for 70%) */
  accuracyBaseline: number;
  /** Baseline response time in milliseconds (e.g., 5000 for 5 seconds) */
  speedBaseline: number;
}

/**
 * Skill score calculation output with component breakdown
 */
export interface SkillScoreOutput {
  /** Final combined score (0-100) */
  score: number;
  /** Accuracy component contribution (0-70) */
  accuracyComponent: number;
  /** Speed component contribution (0-30) */
  speedComponent: number;
  /** Consistency bonus points (0-5) */
  consistencyBonus: number;
}

/**
 * Medium difficulty performance baselines
 * - Accuracy: 70% expected for average skilled user
 * - Speed: 5000ms (5 seconds) expected average response time
 *
 * These values represent "reasonable performance" for medium difficulty exercises.
 * Future: Consider adding EASY/HARD baselines post-MVP.
 */
export const EXPECTED_PERFORMANCE_MEDIUM: ExpectedPerformance = {
  accuracyBaseline: 0.7, // 70% accuracy
  speedBaseline: 5000, // 5000ms (5 seconds)
};

/**
 * Calculate accuracy component of skill score
 *
 * Formula: (actual accuracy / baseline) * 70, capped at 70
 * - Actual accuracy is average across all exercises (0-1 range)
 * - Baseline is 0.7 (70%) for medium difficulty
 * - Weight is 70% of total score
 *
 * @param exerciseResults - Array of exercise results for a skill
 * @param baseline - Expected accuracy baseline (default: 0.7)
 * @returns Accuracy component score (0-70)
 *
 * @example
 * // Perfect accuracy (100%)
 * calculateAccuracyComponent(perfectResults, 0.7) // => 70 (capped)
 *
 * @example
 * // Baseline accuracy (70%)
 * calculateAccuracyComponent(baselineResults, 0.7) // => 70
 *
 * @example
 * // Poor accuracy (50%)
 * calculateAccuracyComponent(poorResults, 0.7) // => ~50
 */
export function calculateAccuracyComponent(
  exerciseResults: ExerciseResult[],
  baseline: number = 0.7
): number {
  // Edge case: no exercises
  if (exerciseResults.length === 0) {
    return 0;
  }

  // Calculate total correct and total questions
  let totalCorrect = 0;
  let totalQuestions = 0;

  for (const result of exerciseResults) {
    const correctInExercise = result.roundResults.filter((r) => r.correct).length;
    totalCorrect += correctInExercise;
    totalQuestions += result.roundResults.length;
  }

  // Edge case: no questions answered
  if (totalQuestions === 0) {
    return 0;
  }

  // Calculate actual accuracy (0-1 range)
  const actualAccuracy = totalCorrect / totalQuestions;

  // Normalize against baseline and apply 70% weight
  const score = (actualAccuracy / baseline) * 70;

  // Cap at 70 (maximum possible for accuracy component)
  return Math.min(score, 70);
}

/**
 * Calculate speed component of skill score
 *
 * Formula: (baseline / actual avg response time) * 30, capped at 30
 * - Actual speed is average response time across all exercises
 * - Baseline is 5000ms for medium difficulty
 * - Weight is 30% of total score
 * - INVERSE weighting: faster is better
 *
 * @param exerciseResults - Array of exercise results for a skill
 * @param baseline - Expected response time baseline in ms (default: 5000)
 * @returns Speed component score (0-30)
 *
 * @example
 * // Fast speed (2000ms)
 * calculateSpeedComponent(fastResults, 5000) // => 30 (capped)
 *
 * @example
 * // Baseline speed (5000ms)
 * calculateSpeedComponent(baselineResults, 5000) // => 30
 *
 * @example
 * // Slow speed (8000ms)
 * calculateSpeedComponent(slowResults, 5000) // => ~18.75
 */
export function calculateSpeedComponent(
  exerciseResults: ExerciseResult[],
  baseline: number = 5000
): number {
  // Edge case: no exercises
  if (exerciseResults.length === 0) {
    return 0;
  }

  // Calculate total response time and total responses
  let totalResponseTime = 0;
  let totalResponses = 0;

  for (const result of exerciseResults) {
    for (const round of result.roundResults) {
      totalResponseTime += round.responseTime;
      totalResponses += 1;
    }
  }

  // Edge case: no responses
  if (totalResponses === 0) {
    return 0;
  }

  // Calculate actual average response time
  const actualAvgResponseTime = totalResponseTime / totalResponses;

  // Normalize against baseline with inverse weighting (faster = better)
  const score = (baseline / actualAvgResponseTime) * 30;

  // Cap at 30 (maximum possible for speed component)
  return Math.min(score, 30);
}

/**
 * Calculate consistency bonus based on performance variance
 *
 * Formula: Coefficient of Variation (CV) = standard deviation / mean
 * - Lower CV = more consistent = higher bonus
 * - CV < 0.1 → +5 bonus (very consistent)
 * - CV < 0.2 → +3 bonus (consistent)
 * - CV < 0.3 → +1 bonus (somewhat consistent)
 * - CV >= 0.3 → 0 bonus (inconsistent)
 *
 * Consistency is measured by variance in accuracy across exercises (not rounds).
 *
 * @param exerciseResults - Array of exercise results for a skill
 * @returns Consistency bonus (0-5)
 *
 * @example
 * // Perfect consistency (all 100% accuracy)
 * calculateConsistencyBonus(perfectResults) // => 5
 *
 * @example
 * // High variance (50%, 90%, 60% across exercises)
 * calculateConsistencyBonus(inconsistentResults) // => 0
 */
export function calculateConsistencyBonus(exerciseResults: ExerciseResult[]): number {
  // Edge case: 0 or 1 exercises (cannot measure variance)
  if (exerciseResults.length <= 1) {
    return 0; // No bonus for insufficient data
  }

  // Extract accuracy per exercise (0-1 range)
  const accuracies: number[] = [];
  for (const result of exerciseResults) {
    const correctCount = result.roundResults.filter((r) => r.correct).length;
    const totalCount = result.roundResults.length;
    const accuracy = totalCount > 0 ? correctCount / totalCount : 0;
    accuracies.push(accuracy);
  }

  // Calculate mean accuracy
  const mean = accuracies.reduce((sum, acc) => sum + acc, 0) / accuracies.length;

  // Edge case: mean is 0 (all wrong)
  if (mean === 0) {
    return 0; // Cannot calculate CV with mean of 0
  }

  // Calculate standard deviation
  const squaredDiffs = accuracies.map((acc) => Math.pow(acc - mean, 2));
  const variance = squaredDiffs.reduce((sum, diff) => sum + diff, 0) / accuracies.length;
  const stdDev = Math.sqrt(variance);

  // Calculate coefficient of variation (CV)
  const cv = stdDev / mean;

  // Assign bonus based on CV thresholds
  if (cv < 0.1) {
    return 5; // Very consistent
  } else if (cv < 0.2) {
    return 3; // Consistent
  } else if (cv < 0.3) {
    return 1; // Somewhat consistent
  } else {
    return 0; // Inconsistent
  }
}

/**
 * Calculate skill score from exercise results
 *
 * Combines accuracy (70%), speed (30%), and consistency bonus (0-5).
 * Scoring is deterministic: same inputs always produce same outputs.
 *
 * Formula:
 * 1. Accuracy component = (actual / 0.7) * 70, capped at 70
 * 2. Speed component = (5000 / actual) * 30, capped at 30
 * 3. Consistency bonus = 0-5 based on CV
 * 4. Total = accuracy + speed + consistency, capped at 100, floored at 0
 *
 * @param exerciseResults - Array of exercise results for a skill
 * @param expectedPerformance - Performance baselines (default: EXPECTED_PERFORMANCE_MEDIUM)
 * @returns Skill score output with component breakdown
 *
 * @example
 * // Perfect performance
 * calculateSkillScore(perfectResults) // => { score: 100, accuracyComponent: 70, speedComponent: 30, consistencyBonus: 5 }
 *
 * @example
 * // Baseline performance
 * calculateSkillScore(baselineResults) // => { score: ~75, accuracyComponent: 70, speedComponent: 30, consistencyBonus: ~3 }
 *
 * @example
 * // Poor performance
 * calculateSkillScore(poorResults) // => { score: ~40, accuracyComponent: ~35, speedComponent: ~15, consistencyBonus: 0 }
 */
export function calculateSkillScore(
  exerciseResults: ExerciseResult[],
  expectedPerformance: ExpectedPerformance = EXPECTED_PERFORMANCE_MEDIUM
): SkillScoreOutput {
  // Calculate components
  const accuracyComponent = calculateAccuracyComponent(
    exerciseResults,
    expectedPerformance.accuracyBaseline
  );

  const speedComponent = calculateSpeedComponent(
    exerciseResults,
    expectedPerformance.speedBaseline
  );

  const consistencyBonus = calculateConsistencyBonus(exerciseResults);

  // Sum components
  const rawScore = accuracyComponent + speedComponent + consistencyBonus;

  // Cap at 100 and floor at 0
  const finalScore = Math.max(0, Math.min(100, rawScore));

  // Log intermediate values in development mode
  if (process.env.NODE_ENV === 'development') {
    console.log('[Assessment Scoring]', {
      accuracyComponent,
      speedComponent,
      consistencyBonus,
      rawScore,
      finalScore,
      exerciseCount: exerciseResults.length,
    });
  }

  return {
    score: finalScore,
    accuracyComponent,
    speedComponent,
    consistencyBonus,
  };
}
