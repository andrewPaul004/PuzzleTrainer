/**
 * Color Discrimination Exercise Scorer
 * Scores user responses for gradient-sort, odd-one-out, and hue-match exercises
 */

import type { ColorExercise, ColorResponse } from './types';

/**
 * Score a color discrimination response
 * @param exercise The exercise being scored
 * @param userAnswer User's answer (order array for gradient-sort, index for others)
 * @param responseTime Time taken to respond in milliseconds
 * @returns ColorResponse with score, correctness, and optional partial credit
 */
export function scoreColorResponse(
  exercise: ColorExercise,
  userAnswer: number[] | number,
  responseTime: number
): ColorResponse {
  switch (exercise.type) {
    case 'gradient-sort':
      return scoreGradientSort(exercise, userAnswer as number[], responseTime);
    case 'odd-one-out':
    case 'hue-match':
      return scoreExactMatch(exercise, userAnswer as number, responseTime);
    default:
      throw new Error(`Unknown exercise type: ${exercise.type}`);
  }
}

/**
 * Score gradient sorting exercise with partial credit
 * 70% weight for correctness, 30% weight for speed
 */
function scoreGradientSort(
  exercise: ColorExercise,
  userOrder: number[],
  responseTime: number
): ColorResponse {
  const correctOrder = exercise.correctAnswer as number[];

  // Calculate correctness score (Kendall tau distance)
  let swaps = 0;
  const n = userOrder.length;

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const correctI = correctOrder[i];
      const correctJ = correctOrder[j];
      const userI = userOrder[i];
      const userJ = userOrder[j];

      // Check if pair order is inverted
      if ((correctI < correctJ && userI > userJ) || (correctI > correctJ && userI < userJ)) {
        swaps++;
      }
    }
  }

  // Perfect order = 0 swaps, completely reversed = n*(n-1)/2 swaps
  const maxSwaps = (n * (n - 1)) / 2;
  const correctnessScore = 1 - (swaps / maxSwaps);

  // Calculate speed bonus (30% weight)
  const speedScore = calculateSpeedBonus(responseTime, exercise.timeLimit);

  // Weighted total: 70% correctness + 30% speed
  const totalScore = (correctnessScore * 0.7) + (speedScore * 0.3);

  return {
    score: Math.round(totalScore * 100),
    correct: correctnessScore === 1.0,
    partialCredit: correctnessScore < 1.0 ? correctnessScore : undefined,
    responseTime,
  };
}

/**
 * Score exact match exercises (odd-one-out, hue-match)
 * 70% weight for correctness, 30% weight for speed
 */
function scoreExactMatch(
  exercise: ColorExercise,
  userAnswer: number,
  responseTime: number
): ColorResponse {
  const correct = userAnswer === exercise.correctAnswer;

  // Correctness is binary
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
 * Calculate speed bonus (0-1 scale)
 * Faster responses get higher scores
 */
function calculateSpeedBonus(responseTime: number, timeLimit: number): number {
  if (responseTime >= timeLimit) return 0;
  if (responseTime <= 0) return 1;

  // Linear decay from 1.0 (instant) to 0.0 (at time limit)
  return 1 - (responseTime / timeLimit);
}
