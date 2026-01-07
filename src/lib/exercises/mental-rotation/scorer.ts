/**
 * Mental Rotation Exercise Scorer
 *
 * Scores mental rotation exercises using binary correctness + speed bonus formula.
 * Reuses the scoring pattern from color-discrimination exercises (Stories 4.2-4.3).
 */

import type { RotationExercise } from './types';

/**
 * Response result for mental rotation exercises
 */
export interface RotationResponse {
  /** Final score (0-100) */
  score: number;
  /** Whether the answer was correct */
  correct: boolean;
  /** Response time in milliseconds */
  responseTime: number;
}

/**
 * Score a mental rotation response
 *
 * Scoring formula (same as color-discrimination):
 * - 70% weight for correctness (binary: 0 or 100%)
 * - 30% weight for speed bonus
 *
 * @param exercise - The rotation exercise
 * @param userAnswer - User's answer ('same' or 'different' for same-different, index for angle-match)
 * @param responseTime - Time taken to respond in milliseconds
 * @returns Scoring result with score, correct flag, and response time
 */
export function scoreRotationResponse(
  exercise: RotationExercise,
  userAnswer: 'same' | 'different' | number,
  responseTime: number
): RotationResponse {
  if (exercise.type === 'same-different') {
    return scoreSameDifferent(exercise, userAnswer as 'same' | 'different', responseTime);
  }

  if (exercise.type === 'angle-match') {
    return scoreAngleMatch(exercise, userAnswer as number, responseTime);
  }

  throw new Error(`Unsupported exercise type: ${exercise.type}`);
}

/**
 * Score a same/different response
 *
 * Binary scoring: correct answer gets 100% correctness, wrong answer gets 0%
 * Speed bonus applies to both correct and incorrect answers (30% weight)
 *
 * @param exercise - The rotation exercise
 * @param userAnswer - User's answer ('same' or 'different')
 * @param responseTime - Time taken to respond in milliseconds
 * @returns Scoring result
 */
function scoreSameDifferent(
  exercise: RotationExercise,
  userAnswer: 'same' | 'different',
  responseTime: number
): RotationResponse {
  // Binary correctness check
  const correct = userAnswer === exercise.correctAnswer;
  const correctnessScore = correct ? 1.0 : 0.0;

  // Calculate speed bonus (30% weight)
  const speedScore = calculateSpeedBonus(responseTime, exercise.timeLimit);

  // Weighted total: 70% correctness + 30% speed
  const totalScore = (correctnessScore * 0.7) + (speedScore * 0.3);

  return {
    score: Math.round(totalScore * 100),
    correct,
    responseTime,
  };
}

/**
 * Score an angle-match response (Story 4.5)
 *
 * Scoring with partial credit:
 * - Correct option: 100% correctness
 * - Correct shape but wrong angle (not mirrored): 30% partial credit
 * - Wrong shape OR mirrored: 0% correctness
 * - Speed bonus applies (30% weight)
 *
 * @param exercise - The rotation exercise
 * @param userIndex - Index of user's selected option
 * @param responseTime - Time taken to respond in milliseconds
 * @returns Scoring result
 */
function scoreAngleMatch(
  exercise: RotationExercise,
  userIndex: number,
  responseTime: number
): RotationResponse {
  const correctIndex = exercise.correctAnswer as number;
  const correct = userIndex === correctIndex;

  // Determine correctness score with partial credit
  let correctnessScore = 0.0;

  if (correct) {
    // Fully correct answer
    correctnessScore = 1.0;
  } else if (exercise.options) {
    // Check for partial credit
    const userOption = exercise.options[userIndex];
    const correctOption = exercise.options[correctIndex];

    // Partial credit: same shape, not mirrored, but wrong angle
    if (
      userOption.svgPath === correctOption.svgPath &&
      !userOption.isMirrored &&
      !correctOption.isMirrored
    ) {
      correctnessScore = 0.3; // 30% partial credit
    }
  }

  // Calculate speed bonus (30% weight)
  const speedScore = calculateSpeedBonus(responseTime, exercise.timeLimit);

  // Weighted total: 70% correctness + 30% speed
  const totalScore = (correctnessScore * 0.7) + (speedScore * 0.3);

  return {
    score: Math.round(totalScore * 100),
    correct,
    responseTime,
  };
}

/**
 * Calculate speed bonus (0-1 scale)
 *
 * Faster responses get higher scores. Formula:
 * - Instant response (0ms) = 1.0
 * - At time limit = 0.0
 * - Linear decay in between
 *
 * Reused from color-discrimination/scorer.ts
 *
 * @param responseTime - Time taken in milliseconds
 * @param timeLimit - Maximum allowed time in milliseconds
 * @returns Speed bonus score (0.0 to 1.0)
 */
export function calculateSpeedBonus(responseTime: number, timeLimit: number): number {
  if (responseTime >= timeLimit) return 0;
  if (responseTime <= 0) return 1;

  // Linear decay from 1.0 (instant) to 0.0 (at time limit)
  return 1 - (responseTime / timeLimit);
}
