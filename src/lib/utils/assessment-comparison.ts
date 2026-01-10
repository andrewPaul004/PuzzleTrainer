/**
 * @file assessment-comparison.ts
 * @description Utility functions for comparing assessments and calculating skill score changes
 * Story 5.5: Assessment Results Display - Comparison Logic (AC-5.5.4)
 *
 * This module provides pure functions to compare two assessments and determine:
 * - Score changes (delta) for each skill
 * - Trend direction (improved, declined, unchanged)
 * - Percentage change formatted for display
 */

import type { Assessment } from '@/lib/db/schema';

/**
 * Comparison result for a single skill
 */
export interface AssessmentComparison {
  skillId: string;
  currentScore: number;
  previousScore: number;
  delta: number; // currentScore - previousScore
  trend: 'improved' | 'declined' | 'unchanged';
  percentageChange: string; // e.g., "+12%" or "-8%"
}

/**
 * Threshold for determining if a score change is meaningful
 * Changes within ±2 points are considered "unchanged" to reduce noise
 */
const UNCHANGED_THRESHOLD = 2;

/**
 * Compare two assessments and calculate skill score changes
 *
 * @param current - The current (more recent) assessment
 * @param previous - The previous assessment to compare against
 * @returns Array of comparison results, one per skill present in both assessments
 *
 * @example
 * const comparisons = compareAssessments(currentAssessment, previousAssessment);
 * comparisons.forEach(comp => {
 *   console.log(`${comp.skillId}: ${comp.trend} (${comp.percentageChange})`);
 * });
 */
export function compareAssessments(
  current: Assessment,
  previous: Assessment
): AssessmentComparison[] {
  const comparisons: AssessmentComparison[] = [];

  // Only compare skills present in BOTH assessments
  const currentSkills = Object.keys(current.skillScores);
  const previousSkills = Object.keys(previous.skillScores);
  const commonSkills = currentSkills.filter(skill => previousSkills.includes(skill));

  for (const skillId of commonSkills) {
    const currentScore = current.skillScores[skillId];
    const previousScore = previous.skillScores[skillId];

    const delta = currentScore - previousScore;
    const trend = determineTrend(delta);
    const percentageChange = calculatePercentageChange(currentScore, previousScore);

    comparisons.push({
      skillId,
      currentScore,
      previousScore,
      delta,
      trend,
      percentageChange,
    });
  }

  return comparisons;
}

/**
 * Determine trend direction based on delta and threshold
 *
 * @param delta - Score change (current - previous)
 * @returns Trend classification
 */
function determineTrend(delta: number): 'improved' | 'declined' | 'unchanged' {
  if (delta > UNCHANGED_THRESHOLD) {
    return 'improved';
  } else if (delta < -UNCHANGED_THRESHOLD) {
    return 'declined';
  } else {
    return 'unchanged';
  }
}

/**
 * Calculate and format percentage change between two scores
 *
 * @param current - Current score
 * @param previous - Previous score
 * @returns Formatted percentage string with + or - prefix
 *
 * @example
 * calculatePercentageChange(80, 50) // "+60%"
 * calculatePercentageChange(50, 80) // "-38%"
 * calculatePercentageChange(75, 75) // "0%"
 */
function calculatePercentageChange(current: number, previous: number): string {
  // Handle division by zero case
  if (previous === 0) {
    // If previous is 0 and current is positive, show as maximum improvement
    // If both are 0, show as no change
    return current > 0 ? '+100%' : '0%';
  }

  const change = ((current - previous) / previous) * 100;
  const rounded = Math.round(change);

  if (rounded === 0) {
    return '0%';
  } else if (rounded > 0) {
    return `+${rounded}%`;
  } else {
    return `${rounded}%`;
  }
}
