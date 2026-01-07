/**
 * Visual Search Exercise Scorer
 *
 * Scores visual search responses with partial credit and false positive penalties.
 * Formula: Base score = Completeness (70%) + Accuracy (30%) + Speed bonus (up to +10)
 */

import type { VisualSearchExercise } from './types';

/**
 * Calculate speed bonus based on response time vs time limit
 * Returns value between 0 and 1
 */
function calculateSpeedBonus(responseTime: number, timeLimit: number): number {
  if (responseTime <= 0 || timeLimit <= 0) {
    return 0;
  }

  // Speed bonus awarded if completed in first 50% of time limit
  const halfTime = timeLimit * 0.5;

  if (responseTime > halfTime) {
    return 0;
  }

  // Linear bonus from 0 to 1 based on how fast
  // Instant (0ms) = 1.0, half time = 0.0
  return 1 - responseTime / halfTime;
}

/**
 * Score a visual search response with partial credit
 *
 * Scoring formula:
 * - Completeness: (targetsFound / totalTargets) * 100 (70% weight)
 * - Accuracy: (targetsFound / totalClicks) * 100 (30% weight)
 * - Speed bonus: up to +10 points if all targets found quickly
 *
 * @param exercise The visual search exercise
 * @param userSelections Array of indices clicked by the user
 * @param responseTime Time taken in milliseconds
 * @returns Score object with score (0-100), correct boolean, and metadata
 */
export function scoreVisualSearchResponse(
  exercise: VisualSearchExercise,
  userSelections: number[],
  responseTime: number
): {
  score: number;
  correct: boolean;
  targetsFound: number;
  falsePositives: number;
} {
  const correctAnswers = new Set(exercise.correctAnswers);
  const userSet = new Set(userSelections); // Remove duplicates

  // Calculate targets found
  const targetsFound = exercise.correctAnswers.filter(idx => userSet.has(idx)).length;
  const totalTargets = exercise.correctAnswers.length;

  // Calculate false positives
  const falsePositives = Array.from(userSet).filter(idx => !correctAnswers.has(idx)).length;

  // Handle empty selections
  if (userSelections.length === 0) {
    return {
      score: 0,
      correct: false,
      targetsFound: 0,
      falsePositives: 0,
    };
  }

  // Completeness score (0-100)
  const completeness = (targetsFound / totalTargets) * 100;

  // Accuracy score (penalize false positives)
  const totalClicks = userSet.size;
  const accuracy = totalClicks > 0 ? (targetsFound / totalClicks) * 100 : 0;

  // Combined score: 70% completeness + 30% accuracy
  const baseScore = completeness * 0.7 + accuracy * 0.3;

  // Speed bonus (if all found quickly)
  const speedBonus =
    targetsFound === totalTargets ? calculateSpeedBonus(responseTime, exercise.timeLimit) : 0;

  const finalScore = Math.round(baseScore + speedBonus * 10); // Speed bonus up to +10
  const correct = targetsFound === totalTargets && falsePositives === 0;

  return {
    score: Math.min(100, finalScore),
    correct,
    targetsFound,
    falsePositives,
  };
}
