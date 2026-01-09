/**
 * Assessment Helper Functions
 * Story 5.1: Assessment Hub & Introduction
 *
 * Helper functions for managing assessment state, navigation, and status checking.
 */

import { db, type Assessment } from '@/lib/db';

/**
 * Assessment Status Result
 *
 * Describes the user's current assessment state:
 * - 'none': No assessment has been started
 * - 'completed': Latest assessment is complete
 * - 'incomplete': Assessment started but not finished
 */
export interface AssessmentStatus {
  status: 'none' | 'completed' | 'incomplete';
  lastDate?: Date;
  skillsCompleted?: string[];
}

/**
 * Skill order for assessments
 * Defines the sequence in which skills are assessed
 */
export const ASSESSMENT_SKILL_ORDER = [
  'pattern-recognition',
  'color-discrimination',
  'mental-rotation',
  'visual-search',
] as const;

/**
 * Check Assessment Status
 *
 * Queries Dexie for user's assessment history and determines current status.
 *
 * @param userId - The user ID to check assessments for
 * @returns Promise<AssessmentStatus> - Current assessment status
 *
 * @example
 * const status = await checkAssessmentStatus('user-123');
 * if (status.status === 'none') {
 *   // Show "Start Assessment" button
 * } else if (status.status === 'completed') {
 *   // Show "Retake Assessment" with lastDate
 * } else {
 *   // Show "Continue Assessment" with skillsCompleted
 * }
 */
export async function checkAssessmentStatus(userId: string): Promise<AssessmentStatus> {
  // Query Dexie for user's assessments, sorted by completedAt (newest first)
  const assessments = await db.assessments
    .where('userId')
    .equals(userId)
    .reverse()
    .sortBy('completedAt');

  // No assessments found
  if (!assessments || assessments.length === 0) {
    return { status: 'none' };
  }

  // Get the most recent assessment
  const latestAssessment = assessments[0];

  // Check if assessment is complete
  if (latestAssessment.completedAt) {
    return {
      status: 'completed',
      lastDate: new Date(latestAssessment.completedAt),
    };
  }

  // Assessment is incomplete - determine which skills are completed
  // For now, we'll determine this from the skillScores object
  const completedSkills = Object.keys(latestAssessment.skillScores || {});

  return {
    status: 'incomplete',
    skillsCompleted: completedSkills,
  };
}

/**
 * Get Next Assessment Skill
 *
 * Determines which skill should be assessed next based on completed skills.
 *
 * @param completedSkills - Array of skill IDs already completed
 * @returns string | null - Next skill ID, or null if all complete
 *
 * @example
 * const nextSkill = getNextAssessmentSkill(['pattern-recognition', 'color-discrimination']);
 * // => 'mental-rotation'
 *
 * const allDone = getNextAssessmentSkill(['pattern-recognition', 'color-discrimination', 'mental-rotation', 'visual-search']);
 * // => null
 */
export function getNextAssessmentSkill(completedSkills: string[]): string | null {
  // Find first skill not in completedSkills
  for (const skill of ASSESSMENT_SKILL_ORDER) {
    if (!completedSkills.includes(skill)) {
      return skill;
    }
  }

  // All skills completed
  return null;
}
