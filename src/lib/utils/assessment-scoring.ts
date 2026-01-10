/**
 * Assessment Scoring Utilities
 * Story 5.3: Skill Scoring Algorithm
 * Story 5.4: Weakness Identification
 *
 * Pure functions for calculating skill scores from assessment exercise results
 * and identifying weaknesses for personalized training recommendations.
 *
 * Scoring formula: Accuracy (70%) + Speed (30%) + Consistency Bonus (0-5)
 * Weakness identification: Top 3-5 lowest scores with consistency tie-breaking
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

/**
 * Story 5.4: Weakness Identification
 * ===================================
 */

/**
 * Input for weakness identification
 */
export interface WeaknessIdentificationInput {
  /** Skill scores map (skillId -> score 0-100) */
  skillScores: Record<string, number>;
  /** Raw exercise results for consistency calculation */
  exerciseResults: ExerciseResult[];
  /** Threshold score below which skills are flagged (default: 50) */
  threshold?: number;
}

/**
 * Output from weakness identification
 */
export interface WeaknessIdentificationOutput {
  /** Array of 3-5 weakest skill IDs, ranked from weakest to strongest */
  weakestSkills: string[];
  /** Full skill rankings with scores and consistency */
  rankings: SkillRanking[];
}

/**
 * Skill ranking with consistency for tie-breaking
 */
export interface SkillRanking {
  /** Skill identifier */
  skillId: string;
  /** Skill score (0-100) */
  score: number;
  /** Consistency (CV - coefficient of variation) - higher = less consistent = weaker */
  consistency: number;
}

/**
 * Calculate skill consistency using coefficient of variation (CV)
 *
 * CV = standard deviation / mean
 * - Lower CV = more consistent performance
 * - Higher CV = less consistent performance (used as tie-breaker, weaker)
 *
 * Used for tie-breaking when two skills have equal scores:
 * higher CV (less consistent) = weaker skill
 *
 * @param skillId - Skill to calculate consistency for
 * @param exerciseResults - All exercise results (will be filtered by skillId)
 * @returns Coefficient of variation (0+, higher = less consistent)
 *
 * @example
 * // Consistent performance (70%, 70%, 70%)
 * calculateSkillConsistency('color-discrimination', results) // => 0 (perfect consistency)
 *
 * @example
 * // Inconsistent performance (30%, 90%, 50%)
 * calculateSkillConsistency('visual-search', results) // => 0.5+ (high variance)
 */
export function calculateSkillConsistency(
  skillId: string,
  exerciseResults: ExerciseResult[]
): number {
  // Filter results for this skill
  const skillResults = exerciseResults.filter((r) => r.skillId === skillId);

  // Edge case: 0 or 1 exercises (cannot measure variance)
  if (skillResults.length <= 1) {
    return 0; // No variance with insufficient data
  }

  // Extract accuracy per exercise (0-1 range)
  const accuracies: number[] = [];
  for (const result of skillResults) {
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

  return cv;
}

/**
 * Rank skills by score ascending (lowest first) with consistency tie-breaking
 *
 * Sorting rules:
 * 1. Primary sort: score ascending (lowest first)
 * 2. Tie-breaker: consistency descending (higher CV = less consistent = weaker)
 * 3. Final tie-breaker: skillId alphabetically (for determinism)
 *
 * @param skillScores - Map of skill IDs to scores
 * @param exerciseResults - Exercise results for consistency calculation
 * @returns Array of skill rankings sorted by weakness (weakest first)
 */
function rankSkillsByScore(
  skillScores: Record<string, number>,
  exerciseResults: ExerciseResult[]
): SkillRanking[] {
  // Convert map to array with consistency
  const rankings: SkillRanking[] = [];

  for (const [skillId, score] of Object.entries(skillScores)) {
    const consistency = calculateSkillConsistency(skillId, exerciseResults);
    rankings.push({ skillId, score, consistency });
  }

  // Sort by:
  // 1. Score ascending (lowest first)
  // 2. Consistency descending (higher CV first = less consistent = weaker)
  // 3. Skill ID alphabetically (for determinism)
  rankings.sort((a, b) => {
    if (a.score !== b.score) {
      return a.score - b.score; // Lower score = weaker
    }
    if (a.consistency !== b.consistency) {
      return b.consistency - a.consistency; // Higher CV = weaker
    }
    return a.skillId.localeCompare(b.skillId); // Alphabetical for determinism
  });

  return rankings;
}

/**
 * Select weakest skills from ranked list
 *
 * Selection strategy:
 * - Take bottom 3-5 skills
 * - OR all skills below threshold (default 50)
 * - Minimum 3 skills (even if all high scores)
 * - Maximum 5 skills
 *
 * @param rankings - Sorted skill rankings (weakest first)
 * @param threshold - Score threshold for weakness (default: 50)
 * @returns Array of 3-5 weakest skill IDs
 */
function selectWeakestSkills(rankings: SkillRanking[], threshold: number = 50): string[] {
  // Edge case: no skills
  if (rankings.length === 0) {
    return [];
  }

  // Edge case: 1-2 skills total (return all)
  if (rankings.length <= 2) {
    return rankings.map((r) => r.skillId);
  }

  // Find skills below threshold
  const belowThreshold = rankings.filter((r) => r.score < threshold);

  // Strategy: Take minimum 3, maximum 5, OR all below threshold
  let selectedCount: number;

  if (belowThreshold.length >= 3 && belowThreshold.length <= 5) {
    // If 3-5 skills below threshold, take all of them
    selectedCount = belowThreshold.length;
  } else if (belowThreshold.length > 5) {
    // If more than 5 below threshold, cap at 5
    selectedCount = 5;
  } else {
    // If fewer than 3 below threshold, take bottom 3 (or less if < 3 skills total)
    selectedCount = Math.min(3, rankings.length);
  }

  // Return top N weakest
  return rankings.slice(0, selectedCount).map((r) => r.skillId);
}

/**
 * Identify the user's top weaknesses from assessment results
 *
 * Algorithm:
 * 1. Rank all skills by score ascending (lowest first)
 * 2. For tied scores, use consistency as tie-breaker (higher CV = weaker)
 * 3. Select top 3-5 weakest skills OR all below threshold (50)
 * 4. Return weakest skill IDs and full rankings
 *
 * Selection rules:
 * - Minimum 3 weaknesses (even if all scores are high)
 * - Maximum 5 weaknesses
 * - If 3-5 skills score below threshold (50), return all of them
 * - If more than 5 below threshold, cap at 5
 * - If fewer than 3 below threshold, return bottom 3
 *
 * Tie-breaking:
 * - When two skills have equal scores, consistency (CV) is used
 * - Higher CV (less consistent) = weaker skill
 * - If CV is also equal, sort alphabetically for determinism
 *
 * @param input - Weakness identification input
 * @returns Weakness identification output with weakest skills and rankings
 *
 * @example
 * // Clear weaknesses (scores: 30, 40, 50, 80)
 * identifyWeaknesses({ skillScores, exerciseResults })
 * // => { weakestSkills: ['skill-a', 'skill-b', 'skill-c'], rankings: [...] }
 *
 * @example
 * // All below threshold (scores: 40, 45, 48, 42)
 * identifyWeaknesses({ skillScores, exerciseResults, threshold: 50 })
 * // => { weakestSkills: ['skill-a', 'skill-d', 'skill-b', 'skill-c'], rankings: [...] }
 *
 * @example
 * // Tie-breaking with consistency (scores: 60, 60, 70, 80)
 * // skill-a CV=0.5 (inconsistent), skill-b CV=0.1 (consistent)
 * identifyWeaknesses({ skillScores, exerciseResults })
 * // => { weakestSkills: ['skill-a', 'skill-b', 'skill-c'], ... }
 */
export function identifyWeaknesses(
  input: WeaknessIdentificationInput
): WeaknessIdentificationOutput {
  const { skillScores, exerciseResults, threshold = 50 } = input;

  // Rank skills by score (with consistency tie-breaking)
  const rankings = rankSkillsByScore(skillScores, exerciseResults);

  // Select top 3-5 weakest skills
  const weakestSkills = selectWeakestSkills(rankings, threshold);

  // Log in development mode
  if (process.env.NODE_ENV === 'development') {
    console.log('[Weakness Identification]', {
      totalSkills: rankings.length,
      threshold,
      weakestCount: weakestSkills.length,
      weakestSkills,
      rankings: rankings.map((r) => ({
        skillId: r.skillId,
        score: r.score.toFixed(1),
        cv: r.consistency.toFixed(3),
      })),
    });
  }

  return {
    weakestSkills,
    rankings,
  };
}
