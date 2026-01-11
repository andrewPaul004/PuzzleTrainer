/**
 * @file assessment-comparison.ts
 * @description Utility functions for comparing assessments and calculating skill score changes
 * Story 5.5: Assessment Results Display - Comparison Logic (AC-5.5.4)
 * Story 5.7: Assessment History & Progress - List Comparison Logic (AC-5.7.2, AC-5.7.4)
 *
 * This module provides pure functions to compare two assessments and determine:
 * - Score changes (delta) for each skill
 * - Trend direction (improved, declined, unchanged)
 * - Percentage change formatted for display
 * - List comparison for assessment history (Story 5.7)
 * - Most improved skills identification (Story 5.7)
 */

import type { Assessment } from '@/lib/db/schema';
import { getSkillById } from '@/lib/constants/skills';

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

/**
 * Story 5.7: Assessment History & Progress
 * Extended comparison interfaces and functions for list comparison
 */

/**
 * Skill change details for list comparison (Story 5.7)
 */
export interface SkillChange {
  skillId: string;
  previous: number;
  current: number;
  delta: number; // absolute change
  percentChange: number; // percentage (not formatted string)
  trend: 'up' | 'down' | 'stable';
}

/**
 * Comparison result for consecutive assessment pair (Story 5.7)
 */
export interface AssessmentComparisonList {
  currentId: string;
  previousId: string;
  currentDate: Date;
  previousDate: Date;
  skillChanges: Record<string, SkillChange>;
  overallChange: number; // average percentage change across all skills
}

/**
 * Most improved skill summary (Story 5.7)
 */
export interface ImprovedSkill {
  skillId: string;
  skillName: string;
  totalImprovement: number; // sum of percentage improvements
  assessmentsImproved: number; // count of assessments where skill improved
}

/**
 * Threshold for determining if a score change is meaningful in list comparison
 * Changes within ±5 points are considered "stable" to reduce noise in history view
 */
const LIST_COMPARISON_THRESHOLD = 5;

/**
 * Compare a list of assessments to generate consecutive pair comparisons
 *
 * @param assessments - Array of assessments sorted by date (newest first)
 * @returns Array of comparison objects, one per consecutive pair
 *
 * @example
 * ```typescript
 * const history = await getAssessmentHistory('user-123');
 * const comparisons = compareAssessmentList(history);
 * // Returns [comparison(newest, 2nd), comparison(2nd, 3rd), ...]
 * ```
 *
 * @remarks
 * - Requires at least 2 assessments to generate comparisons
 * - Returns empty array for 0 or 1 assessments
 * - Comparisons are ordered newest to oldest (matching input order)
 * - Uses 5-point threshold for stable/up/down classification
 * - Overall change is average of all skill percentage changes
 */
export function compareAssessmentList(
  assessments: Assessment[]
): AssessmentComparisonList[] {
  if (assessments.length < 2) {
    return [];
  }

  const comparisons: AssessmentComparisonList[] = [];

  for (let i = 0; i < assessments.length - 1; i++) {
    const current = assessments[i]; // newer
    const previous = assessments[i + 1]; // older

    const skillChanges: Record<string, SkillChange> = {};
    let totalPercentChange = 0;
    let skillCount = 0;

    // Compare all skills present in current assessment
    Object.keys(current.skillScores).forEach((skillId) => {
      const prev = previous.skillScores[skillId] || 0;
      const curr = current.skillScores[skillId] || 0;
      const delta = curr - prev;

      // Calculate percentage change (handle division by zero)
      let percentChange = 0;
      if (prev > 0) {
        percentChange = ((curr - prev) / prev) * 100;
      } else if (curr > 0) {
        percentChange = 100; // 0 to positive is 100% improvement
      }

      // Determine trend based on absolute delta and threshold
      let trend: 'up' | 'down' | 'stable';
      if (Math.abs(delta) < LIST_COMPARISON_THRESHOLD) {
        trend = 'stable';
      } else if (delta > 0) {
        trend = 'up';
      } else {
        trend = 'down';
      }

      skillChanges[skillId] = {
        skillId,
        previous: prev,
        current: curr,
        delta,
        percentChange,
        trend,
      };

      totalPercentChange += percentChange;
      skillCount++;
    });

    const overallChange = skillCount > 0 ? totalPercentChange / skillCount : 0;

    comparisons.push({
      currentId: current.id,
      previousId: previous.id,
      currentDate: current.completedAt!,
      previousDate: previous.completedAt!,
      skillChanges,
      overallChange,
    });
  }

  return comparisons;
}

/**
 * Identify the top 3 most improved skills from assessment comparisons
 *
 * @param comparisons - Array of comparison results from compareAssessmentList
 * @returns Array of top 3 most improved skills, sorted by improvement magnitude
 *
 * @example
 * ```typescript
 * const comparisons = compareAssessmentList(assessments);
 * const topImprovements = identifyMostImprovedSkills(comparisons);
 * // Returns [{ skillId: 'pattern-recognition', skillName: 'Pattern Recognition', totalImprovement: 45, assessmentsImproved: 2 }, ...]
 * ```
 *
 * @remarks
 * - Only counts improvements (trend === 'up'), ignores declines and stable
 * - Aggregates improvements across all comparisons for each skill
 * - Returns top 3 by total improvement percentage
 * - Returns fewer than 3 if only 1-2 skills improved
 * - Returns empty array if no skills improved
 * - Alphabetical tiebreaker for equal improvements (stable ordering)
 * - Populates skill names from SKILL_DEFINITIONS constant
 */
export function identifyMostImprovedSkills(
  comparisons: AssessmentComparisonList[]
): ImprovedSkill[] {
  const improvements: Record<string, { total: number; count: number }> = {};

  // Aggregate improvements across all comparisons
  comparisons.forEach((comparison) => {
    Object.values(comparison.skillChanges).forEach((change) => {
      if (change.trend === 'up') {
        if (!improvements[change.skillId]) {
          improvements[change.skillId] = { total: 0, count: 0 };
        }
        improvements[change.skillId].total += change.percentChange;
        improvements[change.skillId].count += 1;
      }
    });
  });

  // Convert to array and sort by total improvement (descending)
  const improvedSkills: ImprovedSkill[] = Object.entries(improvements)
    .map(([skillId, { total, count }]) => {
      const skillDef = getSkillById(skillId);
      return {
        skillId,
        skillName: skillDef?.name || skillId,
        totalImprovement: total,
        assessmentsImproved: count,
      };
    })
    .sort((a, b) => {
      // Primary: sort by total improvement (descending)
      if (b.totalImprovement !== a.totalImprovement) {
        return b.totalImprovement - a.totalImprovement;
      }
      // Tiebreaker: alphabetical by skillId for stability
      return a.skillId.localeCompare(b.skillId);
    });

  // Return top 3
  return improvedSkills.slice(0, 3);
}
