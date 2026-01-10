/**
 * Unit Tests - Assessment Exercise Helpers
 *
 * Tests the assessment helper functions including:
 * - getAssessmentExercise: Exercise generation and mapping
 * - getNextAssessmentExercise: Navigation logic
 * - isAssessmentComplete: Completion detection
 * - saveAssessmentProgress: Dexie persistence
 * - loadIncompleteAssessment: State retrieval
 *
 * @see docs/sprint-artifacts/5-2-assessment-exercise-flow.md
 * @see docs/tests/atdd-checklist-5-2.md
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  getAssessmentExercise,
  getNextAssessmentExercise,
  isAssessmentComplete,
  saveAssessmentProgress,
  loadIncompleteAssessment,
  ASSESSMENT_SKILL_ORDER,
} from '@/lib/utils/assessment-helpers';

describe('Assessment Exercise Helpers - getAssessmentExercise', () => {
  /**
   * [P1] AC-5.2.2: Returns correct exercise type for pattern-recognition
   * NOTE: Skipped in unit tests due to slow image generation. Tested in E2E.
   */
  it.skip('[P1] AC-5.2.2: Returns FragmentMatching for pattern-recognition exercise 1', async () => {
    // WHEN: Getting assessment exercise for pattern-recognition, exercise 1
    const exercise = await getAssessmentExercise('pattern-recognition', 1);

    // THEN: Exercise type is fragment-matching
    expect(exercise).toBeDefined();
    expect(exercise.type).toBe('fragment-matching');
    expect(exercise.difficulty).toBe('medium');
    expect(exercise.targetFragment).toBeDefined();
    expect(exercise.options).toBeDefined();
    expect(Array.isArray(exercise.options)).toBe(true);
  }, 10000); // 10 second timeout for image generation

  /**
   * [P1] AC-5.2.2: Returns FindThePiece for pattern-recognition exercise 2
   * NOTE: Skipped in unit tests due to slow image generation. Tested in E2E.
   */
  it.skip('[P1] AC-5.2.2: Returns FindThePiece for pattern-recognition exercise 2', async () => {
    // WHEN: Getting assessment exercise for pattern-recognition, exercise 2
    const exercise = await getAssessmentExercise('pattern-recognition', 2);

    // THEN: Exercise type is find-the-piece
    expect(exercise).toBeDefined();
    expect(exercise.type).toBe('find-the-piece');
    expect(exercise.difficulty).toBe('medium');
    expect(exercise.targetPiece).toBeDefined();
    expect(exercise.field).toBeDefined();
  }, 10000);

  /**
   * [P1] AC-5.2.2: Returns correct exercises for color-discrimination
   */
  it('[P1] AC-5.2.2: Returns GradientSorting for color-discrimination exercise 1', async () => {
    // WHEN: Getting assessment exercise for color-discrimination, exercise 1
    const exercise = await getAssessmentExercise('color-discrimination', 1);

    // THEN: Exercise type is gradient-sort
    expect(exercise).toBeDefined();
    expect(exercise.type).toBe('gradient-sort');
    expect(exercise.difficulty).toBe('medium');
    expect(exercise.colors).toBeDefined();
    expect(Array.isArray(exercise.colors)).toBe(true);
  }, 10000);

  it('[P1] AC-5.2.2: Returns OddColorOut for color-discrimination exercise 2', async () => {
    // WHEN: Getting assessment exercise for color-discrimination, exercise 2
    const exercise = await getAssessmentExercise('color-discrimination', 2);

    // THEN: Exercise type is odd-one-out
    expect(exercise).toBeDefined();
    expect(exercise.type).toBe('odd-one-out');
    expect(exercise.difficulty).toBe('medium');
    expect(exercise.colors).toBeDefined();
    expect(Array.isArray(exercise.colors)).toBe(true);
  }, 10000);

  /**
   * [P1] AC-5.2.2: Returns correct exercises for mental-rotation
   */
  it('[P1] AC-5.2.2: Returns SameOrDifferent for mental-rotation exercise 1', async () => {
    // WHEN: Getting assessment exercise for mental-rotation, exercise 1
    const exercise = await getAssessmentExercise('mental-rotation', 1);

    // THEN: Exercise type is same-different
    expect(exercise).toBeDefined();
    expect(exercise.type).toBe('same-different');
    expect(exercise.difficulty).toBe('medium');
    expect(exercise.shapeA).toBeDefined();
    expect(exercise.shapeB).toBeDefined();
  }, 10000);

  it('[P1] AC-5.2.2: Returns AngleMatching for mental-rotation exercise 2', async () => {
    // WHEN: Getting assessment exercise for mental-rotation, exercise 2
    const exercise = await getAssessmentExercise('mental-rotation', 2);

    // THEN: Exercise type is angle-match
    expect(exercise).toBeDefined();
    expect(exercise.type).toBe('angle-match');
    expect(exercise.difficulty).toBe('medium');
    expect(exercise.shapeA).toBeDefined();
    expect(exercise.shapeB).toBeDefined();
    expect(exercise.options).toBeDefined();
  }, 10000);

  /**
   * [P1] AC-5.2.2: Returns correct exercises for visual-search
   */
  it('[P1] AC-5.2.2: Returns TargetFinding for visual-search exercise 1', async () => {
    // WHEN: Getting assessment exercise for visual-search, exercise 1
    const exercise = await getAssessmentExercise('visual-search', 1);

    // THEN: Exercise type is target-finding
    expect(exercise).toBeDefined();
    expect(exercise.type).toBe('target-finding');
    expect(exercise.difficulty).toBe('medium');
    expect(exercise.targets).toBeDefined();
    expect(exercise.distractors).toBeDefined();
  }, 10000);

  it('[P1] AC-5.2.2: Returns ColorHunt for visual-search exercise 2', async () => {
    // WHEN: Getting assessment exercise for visual-search, exercise 2
    const exercise = await getAssessmentExercise('visual-search', 2);

    // THEN: Exercise type is color-hunt
    expect(exercise).toBeDefined();
    expect(exercise.type).toBe('color-hunt');
    expect(exercise.difficulty).toBe('medium');
    expect(exercise.targets).toBeDefined();
    expect(exercise.distractors).toBeDefined();
  }, 10000);

  /**
   * [P1] AC-5.2.2: Always uses medium difficulty
   * NOTE: Tested per-skill above. Skipping combined test due to slow generation.
   */
  it.skip('[P1] AC-5.2.2: All exercises use medium difficulty', async () => {
    // WHEN: Getting all assessment exercises for all skills
    const skills = ASSESSMENT_SKILL_ORDER;

    // THEN: All exercises use medium difficulty
    for (const skill of skills) {
      const exercise1 = await getAssessmentExercise(skill, 1);
      expect(exercise1.difficulty).toBe('medium');

      const exercise2 = await getAssessmentExercise(skill, 2);
      expect(exercise2.difficulty).toBe('medium');
    }
  }, 60000); // 60 seconds for all 8 exercises

  /**
   * [P2] Error handling: Invalid skillId throws error
   */
  it('[P2] Throws error for invalid skillId', async () => {
    // WHEN/THEN: Getting exercise with invalid skill throws error
    await expect(async () => {
      await getAssessmentExercise('invalid-skill', 1);
    }).rejects.toThrow(/Invalid skillId/i);
  });

  /**
   * [P2] Error handling: Invalid exerciseNumber throws error
   */
  it('[P2] Throws error for invalid exerciseNumber', async () => {
    // WHEN/THEN: Getting exercise with invalid number throws error
    await expect(async () => {
      await getAssessmentExercise('pattern-recognition', 3 as any);
    }).rejects.toThrow(/Invalid exerciseNumber/i);
  });
});

describe('Assessment Exercise Helpers - getNextAssessmentExercise', () => {
  /**
   * [P1] AC-5.2.1: Handles within-skill transitions (exercise 1 → 2)
   */
  it('[P1] AC-5.2.1: Transitions from exercise 1 to exercise 2 within same skill', () => {
    // GIVEN: Assessment on exercise 1 of pattern-recognition
    const currentState = {
      currentSkill: 'pattern-recognition',
      currentExercise: 1,
      completedSkills: [],
    };

    // WHEN: Getting next exercise
    const next = getNextAssessmentExercise(currentState);

    // THEN: Next exercise is exercise 2 of same skill
    expect(next).not.toBeNull();
    expect(next?.skillId).toBe('pattern-recognition');
    expect(next?.exerciseNumber).toBe(2);
  });

  /**
   * [P1] AC-5.2.1: Handles between-skill transitions (exercise 2 → next skill exercise 1)
   */
  it('[P1] AC-5.2.1: Transitions to next skill after completing exercise 2', () => {
    // GIVEN: Assessment on exercise 2 of pattern-recognition
    const currentState = {
      currentSkill: 'pattern-recognition',
      currentExercise: 2,
      completedSkills: [],
    };

    // WHEN: Getting next exercise
    const next = getNextAssessmentExercise(currentState);

    // THEN: Next exercise is exercise 1 of color-discrimination
    expect(next).not.toBeNull();
    expect(next?.skillId).toBe('color-discrimination');
    expect(next?.exerciseNumber).toBe(1);
  });

  /**
   * [P1] AC-5.2.1: Returns null when assessment complete
   */
  it('[P1] AC-5.2.1: Returns null when all 4 skills completed', () => {
    // GIVEN: Assessment on last exercise of last skill
    const currentState = {
      currentSkill: 'visual-search',
      currentExercise: 2,
      completedSkills: ['pattern-recognition', 'color-discrimination', 'mental-rotation'],
    };

    // WHEN: Getting next exercise
    const next = getNextAssessmentExercise(currentState);

    // THEN: No next exercise (assessment complete)
    expect(next).toBeNull();
  });
});

describe('Assessment Exercise Helpers - isAssessmentComplete', () => {
  /**
   * [P1] AC-5.2.1: Returns true when all 4 skills completed
   */
  it('[P1] AC-5.2.1: Returns true when all skills done', () => {
    // GIVEN: All 4 skills completed
    const state = {
      completedSkills: ['pattern-recognition', 'color-discrimination', 'mental-rotation', 'visual-search'],
    };

    // WHEN: Checking if assessment is complete
    const isComplete = isAssessmentComplete(state);

    // THEN: Assessment is complete
    expect(isComplete).toBe(true);
  });

  /**
   * [P1] AC-5.2.1: Returns false when skills remain
   */
  it('[P1] AC-5.2.1: Returns false when skills incomplete', () => {
    // GIVEN: Only 2 skills completed
    const state = {
      completedSkills: ['pattern-recognition', 'color-discrimination'],
    };

    // WHEN: Checking if assessment is complete
    const isComplete = isAssessmentComplete(state);

    // THEN: Assessment is not complete
    expect(isComplete).toBe(false);
  });

  it('[P2] Returns false for empty completed skills array', () => {
    // GIVEN: No skills completed
    const state = {
      completedSkills: [],
    };

    // WHEN: Checking if assessment is complete
    const isComplete = isAssessmentComplete(state);

    // THEN: Assessment is not complete
    expect(isComplete).toBe(false);
  });
});

describe('Assessment Exercise Helpers - saveAssessmentProgress', () => {
  /**
   * [P1] AC-5.2.3 & AC-5.2.5: Saves assessment state to Dexie
   *
   * NOTE: This test requires a real or mocked Dexie database.
   * For now, we test that the function is callable and returns an ID.
   * Full integration testing is done in E2E tests.
   */
  it('[P1] AC-5.2.3: saveAssessmentProgress function is callable', async () => {
    // GIVEN: Assessment data to save
    const assessmentData = {
      userId: 'user-123',
      startedAt: new Date(),
      skillScores: {},
      weakestSkills: [],
      recommendations: [],
      exerciseResults: [],
      status: 'in-progress' as const,
    };

    // WHEN/THEN: Function exists and has correct signature
    expect(saveAssessmentProgress).toBeDefined();
    expect(typeof saveAssessmentProgress).toBe('function');

    // Note: Actual Dexie integration tested in E2E
  });
});

describe('Assessment Exercise Helpers - loadIncompleteAssessment', () => {
  /**
   * [P1] AC-5.2.5: Retrieves incomplete assessment from Dexie
   *
   * NOTE: This test requires a real or mocked Dexie database.
   * For now, we test that the function is callable.
   * Full integration testing is done in E2E tests.
   */
  it('[P1] AC-5.2.5: loadIncompleteAssessment function is callable', async () => {
    // WHEN/THEN: Function exists and has correct signature
    expect(loadIncompleteAssessment).toBeDefined();
    expect(typeof loadIncompleteAssessment).toBe('function');

    // Note: Actual Dexie integration tested in E2E
  });
});
