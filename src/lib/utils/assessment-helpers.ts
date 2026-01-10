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
  // Count skills with 2 exercises completed (2 exercises per skill)
  const skillExerciseCounts = new Map<string, number>();
  (latestAssessment.exerciseResults || []).forEach((result) => {
    const count = skillExerciseCounts.get(result.skillId) || 0;
    skillExerciseCounts.set(result.skillId, count + 1);
  });
  const completedSkills = Array.from(skillExerciseCounts.entries())
    .filter(([_, count]) => count >= 2) // 2 exercises per skill
    .map(([skillId]) => skillId);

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

/**
 * Story 5.2: Assessment Exercise Flow
 * Additional helper functions for exercise generation, navigation, and progress tracking
 */

/**
 * Assessment State for tracking progress through assessment
 */
export interface AssessmentState {
  userId: string;
  id?: string;
  startedAt: Date;
  completedSkills: string[];
  currentSkill: string;
  currentExercise: number; // 1 or 2
  exerciseResults: ExerciseResult[];
  status: 'in-progress' | 'completed';
}

/**
 * Exercise Result for a single completed exercise
 */
export interface ExerciseResult {
  skillId: string;
  exerciseType: string;
  accuracy: number; // 0-100
  averageResponseTime: number; // milliseconds
  roundResults: {
    correct: boolean;
    responseTime: number;
  }[];
}

/**
 * Get Assessment Exercise
 *
 * Maps skill ID and exercise number to appropriate exercise generator.
 * Always uses 'medium' difficulty for assessment consistency.
 *
 * @param skillId - Skill being assessed
 * @param exerciseNumber - 1 or 2 (two exercises per skill)
 * @returns Promise<Exercise> - Generated exercise data
 *
 * @example
 * const exercise = await getAssessmentExercise('pattern-recognition', 1);
 * // => FragmentMatching exercise at medium difficulty
 */
export async function getAssessmentExercise(
  skillId: string,
  exerciseNumber: 1 | 2
): Promise<any> {
  const difficulty = 'medium'; // Fixed for assessment

  // Validate inputs
  if (!ASSESSMENT_SKILL_ORDER.includes(skillId as any)) {
    throw new Error(`Invalid skillId: ${skillId}`);
  }
  if (exerciseNumber !== 1 && exerciseNumber !== 2) {
    throw new Error(`Invalid exerciseNumber: ${exerciseNumber}. Must be 1 or 2.`);
  }

  // Map skill + exercise number to generator
  switch (skillId) {
    case 'pattern-recognition':
      if (exerciseNumber === 1) {
        const { generateFragmentMatching } = await import('@/lib/exercises/pattern-recognition/generator');
        return generateFragmentMatching(difficulty);
      } else {
        const { generateFindThePiece } = await import('@/lib/exercises/pattern-recognition/generator');
        return generateFindThePiece(difficulty);
      }

    case 'color-discrimination':
      if (exerciseNumber === 1) {
        const { generateColorExercise } = await import('@/lib/exercises/color-discrimination/generator');
        return generateColorExercise(difficulty, 'gradient-sort');
      } else {
        const { generateColorExercise } = await import('@/lib/exercises/color-discrimination/generator');
        return generateColorExercise(difficulty, 'odd-one-out');
      }

    case 'mental-rotation':
      if (exerciseNumber === 1) {
        const { generateRotationExercise } = await import('@/lib/exercises/mental-rotation/generator');
        return generateRotationExercise(difficulty, 'same-different');
      } else {
        const { generateRotationExercise } = await import('@/lib/exercises/mental-rotation/generator');
        return generateRotationExercise(difficulty, 'angle-match');
      }

    case 'visual-search':
      if (exerciseNumber === 1) {
        const { generateVisualSearchExercise } = await import('@/lib/exercises/visual-search/generator');
        return generateVisualSearchExercise(difficulty, 'target-finding');
      } else {
        const { generateVisualSearchExercise } = await import('@/lib/exercises/visual-search/generator');
        return generateVisualSearchExercise(difficulty, 'color-hunt');
      }

    default:
      throw new Error(`Unknown skillId: ${skillId}`);
  }
}

/**
 * Get Next Assessment Exercise
 *
 * Determines the next exercise after current completes.
 * Handles within-skill transitions (1→2) and between-skill transitions.
 *
 * @param state - Current assessment state
 * @returns { skillId, exerciseNumber } | null - Next exercise or null if complete
 *
 * @example
 * const next = getNextAssessmentExercise({
 *   currentSkill: 'pattern-recognition',
 *   currentExercise: 1,
 *   completedSkills: []
 * });
 * // => { skillId: 'pattern-recognition', exerciseNumber: 2 }
 */
export function getNextAssessmentExercise(state: {
  currentSkill: string;
  currentExercise: number;
  completedSkills: string[];
}): { skillId: string; exerciseNumber: 1 | 2 } | null {
  // If current exercise is 1, move to exercise 2 of same skill
  if (state.currentExercise === 1) {
    return {
      skillId: state.currentSkill,
      exerciseNumber: 2,
    };
  }

  // Current exercise is 2, need to move to next skill
  // Add current skill to completed list for calculation
  const updatedCompletedSkills = [...state.completedSkills, state.currentSkill];

  // Get next skill
  const nextSkill = getNextAssessmentSkill(updatedCompletedSkills);

  // If no next skill, assessment is complete
  if (!nextSkill) {
    return null;
  }

  // Return first exercise of next skill
  return {
    skillId: nextSkill,
    exerciseNumber: 1,
  };
}

/**
 * Is Assessment Complete
 *
 * Checks if all 4 skills have been completed.
 *
 * @param state - Current assessment state
 * @returns boolean - True if all skills done
 *
 * @example
 * isAssessmentComplete({ completedSkills: ['pattern-recognition', 'color-discrimination', 'mental-rotation', 'visual-search'] })
 * // => true
 */
export function isAssessmentComplete(state: { completedSkills: string[] }): boolean {
  return state.completedSkills.length === ASSESSMENT_SKILL_ORDER.length;
}

/**
 * Save Assessment Progress
 *
 * Saves assessment state to Dexie and queues for sync.
 * Called after each exercise completion for progress persistence.
 *
 * @param assessment - Assessment data to save
 * @returns Promise<string> - Assessment ID
 *
 * @example
 * const id = await saveAssessmentProgress({
 *   userId: 'user-123',
 *   startedAt: new Date(),
 *   status: 'in-progress',
 *   exerciseResults: [...]
 * });
 */
export async function saveAssessmentProgress(
  assessment: Partial<Assessment>
): Promise<string> {
  const id = assessment.id || crypto.randomUUID();

  const assessmentData: Assessment = {
    id,
    userId: assessment.userId!,
    startedAt: assessment.startedAt || new Date(),
    completedAt: assessment.completedAt,
    skillScores: assessment.skillScores || {},
    weakestSkills: assessment.weakestSkills || [],
    recommendations: assessment.recommendations || [],
    exerciseResults: assessment.exerciseResults || [],
    status: assessment.status || 'in-progress',
    synced: false,
  };

  // Save to Dexie (upsert if ID exists)
  await db.assessments.put(assessmentData);

  // Queue for sync
  await db.syncQueue.add({
    id: crypto.randomUUID(),
    operation: 'create',
    table: 'assessments',
    recordId: id,
    payload: assessmentData,
    createdAt: new Date().toISOString(),
    synced: false,
  });

  return id;
}

/**
 * Load Incomplete Assessment
 *
 * Loads the most recent incomplete assessment for a user.
 * Used to resume interrupted assessments.
 *
 * @param userId - User ID to load assessment for
 * @returns Promise<Assessment | null> - Incomplete assessment or null
 *
 * @example
 * const incomplete = await loadIncompleteAssessment('user-123');
 * if (incomplete) {
 *   // Resume from incomplete.currentSkill
 * }
 */
export async function loadIncompleteAssessment(
  userId: string
): Promise<Assessment | null> {
  const incomplete = await db.assessments
    .where('userId')
    .equals(userId)
    .and((assessment) => assessment.status === 'in-progress')
    .first();

  return incomplete || null;
}
