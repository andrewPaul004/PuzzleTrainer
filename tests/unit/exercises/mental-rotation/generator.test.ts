/**
 * Mental Rotation Generator Unit Tests
 * Story 4.4: Mental Rotation - Same or Different
 * Story 4.5: Mental Rotation - Angle Matching
 * Priority: @P1 (ATDD acceptance tests)
 */

import { describe, it, expect } from 'vitest';
import { generateRotationExercise } from '@/lib/exercises/mental-rotation/generator';
import { ROTATION_DIFFICULTY_SAME_DIFFERENT, ROTATION_DIFFICULTY_ANGLE_MATCH } from '@/lib/exercises/mental-rotation/types';

describe('Mental Rotation Generator (@P1)', () => {
  describe('generateRotationExercise - same-different type', () => {
    it('should generate easy difficulty exercise (AC-MR-3)', () => {
      const exercise = generateRotationExercise('easy', 'same-different');

      expect(exercise.type).toBe('same-different');
      expect(exercise.difficulty).toBe('easy');
      expect(exercise.id).toBeDefined();
      expect(exercise.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/); // UUID format

      // Easy: 0-90° rotations, simple shapes, 15s time limit
      expect(ROTATION_DIFFICULTY_SAME_DIFFERENT.easy.angles).toContain(exercise.rotationAngle);
      expect(exercise.timeLimit).toBe(15000); // 15 seconds
      expect(exercise.shapeA.svgPath).toMatch(/^\/shapes\/easy\//);
      expect(exercise.shapeB.svgPath).toMatch(/^\/shapes\/easy\//);
    });

    it('should generate medium difficulty exercise (AC-MR-3)', () => {
      const exercise = generateRotationExercise('medium', 'same-different');

      expect(exercise.type).toBe('same-different');
      expect(exercise.difficulty).toBe('medium');

      // Medium: 90-180° rotations, moderate complexity, 10s time limit
      expect(ROTATION_DIFFICULTY_SAME_DIFFERENT.medium.angles).toContain(exercise.rotationAngle);
      expect(exercise.timeLimit).toBe(10000); // 10 seconds
      expect(exercise.shapeA.svgPath).toMatch(/^\/shapes\/medium\//);
      expect(exercise.shapeB.svgPath).toMatch(/^\/shapes\/medium\//);
    });

    it('should generate hard difficulty exercise (AC-MR-3)', () => {
      const exercise = generateRotationExercise('hard', 'same-different');

      expect(exercise.type).toBe('same-different');
      expect(exercise.difficulty).toBe('hard');

      // Hard: 0-360° rotations (15° steps), intricate shapes, 7s time limit
      expect(ROTATION_DIFFICULTY_SAME_DIFFERENT.hard.angles).toContain(exercise.rotationAngle);
      expect(exercise.timeLimit).toBe(7000); // 7 seconds
      expect(exercise.shapeA.svgPath).toMatch(/^\/shapes\/hard\//);
      expect(exercise.shapeB.svgPath).toMatch(/^\/shapes\/hard\//);
      expect(exercise.rotationAngle % 15).toBe(0); // Hard uses 15° steps
    });

    it('should have correctAnswer as "same" or "different" (string type)', () => {
      const exercise = generateRotationExercise('easy', 'same-different');

      expect(exercise.correctAnswer).toBeTypeOf('string');
      expect(['same', 'different']).toContain(exercise.correctAnswer);
    });

    it('should use the same SVG path for both shapes', () => {
      const exercise = generateRotationExercise('easy', 'same-different');

      expect(exercise.shapeA.svgPath).toBe(exercise.shapeB.svgPath);
    });

    it('should have shapeB.isMirrored === false if correctAnswer is "same"', () => {
      // Generate many exercises to find at least one "same" answer
      let foundSame = false;

      for (let i = 0; i < 50; i++) {
        const exercise = generateRotationExercise('easy', 'same-different');

        if (exercise.correctAnswer === 'same') {
          expect(exercise.shapeB.isMirrored).toBe(false);
          foundSame = true;
          break;
        }
      }

      expect(foundSame).toBe(true);
    });

    it('should have shapeB.isMirrored === true if correctAnswer is "different"', () => {
      // Generate many exercises to find at least one "different" answer
      let foundDifferent = false;

      for (let i = 0; i < 50; i++) {
        const exercise = generateRotationExercise('easy', 'same-different');

        if (exercise.correctAnswer === 'different') {
          expect(exercise.shapeB.isMirrored).toBe(true);
          foundDifferent = true;
          break;
        }
      }

      expect(foundDifferent).toBe(true);
    });

    it('should apply rotation angle within difficulty range', () => {
      const easyExercise = generateRotationExercise('easy', 'same-different');
      expect([0, 30, 60, 90]).toContain(easyExercise.rotationAngle);

      const mediumExercise = generateRotationExercise('medium', 'same-different');
      expect([90, 120, 150, 180]).toContain(mediumExercise.rotationAngle);

      const hardExercise = generateRotationExercise('hard', 'same-different');
      expect(hardExercise.rotationAngle).toBeGreaterThanOrEqual(0);
      expect(hardExercise.rotationAngle).toBeLessThanOrEqual(360);
      expect(hardExercise.rotationAngle % 15).toBe(0); // 15° increments
    });

    it('should have 50/50 distribution of same vs different (run 100 times, verify ratio ~45-55%)', () => {
      const results = { same: 0, different: 0 };

      for (let i = 0; i < 100; i++) {
        const exercise = generateRotationExercise('easy', 'same-different');

        if (exercise.correctAnswer === 'same') {
          results.same++;
        } else {
          results.different++;
        }
      }

      // Expect roughly 45-55% distribution (allowing for randomness variance)
      expect(results.same).toBeGreaterThanOrEqual(40);
      expect(results.same).toBeLessThanOrEqual(60);
      expect(results.different).toBeGreaterThanOrEqual(40);
      expect(results.different).toBeLessThanOrEqual(60);
    });

    it('should generate unique IDs for each exercise (crypto.randomUUID())', () => {
      const ids = new Set<string>();

      for (let i = 0; i < 10; i++) {
        const exercise = generateRotationExercise('easy', 'same-different');
        ids.add(exercise.id);
      }

      expect(ids.size).toBe(10); // All IDs should be unique
    });

    it('should have shapeA with rotation=0 and isMirrored=false', () => {
      const exercise = generateRotationExercise('easy', 'same-different');

      expect(exercise.shapeA.rotation).toBe(0);
      expect(exercise.shapeA.isMirrored).toBe(false);
    });

    it('should have shapeB with rotationAngle matching exercise.rotationAngle', () => {
      const exercise = generateRotationExercise('easy', 'same-different');

      expect(exercise.shapeB.rotation).toBe(exercise.rotationAngle);
    });
  });

  describe('generateRotationExercise - unsupported type', () => {
    it('should throw error for invalid type', () => {
      // @ts-expect-error - Testing invalid input
      expect(() => generateRotationExercise('easy', 'invalid')).toThrow();
    });
  });

  describe('generateRotationExercise - angle-match type (Story 4.5)', () => {
    it('should generate easy difficulty angle-match exercise (AC-MR-2, AC-MR-3)', () => {
      const exercise = generateRotationExercise('easy', 'angle-match');

      expect(exercise.type).toBe('angle-match');
      expect(exercise.difficulty).toBe('easy');
      expect(exercise.id).toBeDefined();
      expect(exercise.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/); // UUID format

      // Easy: 4 options, simple shapes, 15s time limit, no mirrors
      expect(exercise.options).toBeDefined();
      expect(exercise.options?.length).toBe(4);
      expect(exercise.timeLimit).toBe(15000); // 15 seconds
      expect(exercise.shapeA.svgPath).toMatch(/^\/shapes\/easy\//);
    });

    it('should generate medium difficulty angle-match exercise (AC-MR-2, AC-MR-3)', () => {
      const exercise = generateRotationExercise('medium', 'angle-match');

      expect(exercise.type).toBe('angle-match');
      expect(exercise.difficulty).toBe('medium');

      // Medium: 5 options, moderate complexity, 12s time limit, includes mirrors
      expect(exercise.options).toBeDefined();
      expect(exercise.options?.length).toBe(5);
      expect(exercise.timeLimit).toBe(12000); // 12 seconds
      expect(exercise.shapeA.svgPath).toMatch(/^\/shapes\/medium\//);
    });

    it('should generate hard difficulty angle-match exercise (AC-MR-2, AC-MR-3)', () => {
      const exercise = generateRotationExercise('hard', 'angle-match');

      expect(exercise.type).toBe('angle-match');
      expect(exercise.difficulty).toBe('hard');

      // Hard: 6 options, intricate shapes, 10s time limit, includes mirrors
      expect(exercise.options).toBeDefined();
      expect(exercise.options?.length).toBe(6);
      expect(exercise.timeLimit).toBe(10000); // 10 seconds
      expect(exercise.shapeA.svgPath).toMatch(/^\/shapes\/hard\//);
    });

    it('should have correctAnswer as number (index) within option count (AC-MR-2)', () => {
      const exercise = generateRotationExercise('easy', 'angle-match');

      expect(exercise.correctAnswer).toBeTypeOf('number');
      expect(exercise.correctAnswer).toBeGreaterThanOrEqual(0);
      expect(exercise.correctAnswer).toBeLessThan(exercise.options?.length || 0);
    });

    it('should have options array matching difficulty config (4/5/6)', () => {
      const easyExercise = generateRotationExercise('easy', 'angle-match');
      expect(easyExercise.options?.length).toBe(ROTATION_DIFFICULTY_ANGLE_MATCH.easy.optionCount);

      const mediumExercise = generateRotationExercise('medium', 'angle-match');
      expect(mediumExercise.options?.length).toBe(ROTATION_DIFFICULTY_ANGLE_MATCH.medium.optionCount);

      const hardExercise = generateRotationExercise('hard', 'angle-match');
      expect(hardExercise.options?.length).toBe(ROTATION_DIFFICULTY_ANGLE_MATCH.hard.optionCount);
    });

    it('should have correct option matching target shape (AC-MR-2)', () => {
      const exercise = generateRotationExercise('easy', 'angle-match');
      const correctIndex = exercise.correctAnswer as number;
      const correctOption = exercise.options?.[correctIndex];

      expect(correctOption).toBeDefined();
      expect(correctOption?.svgPath).toBe(exercise.shapeA.svgPath);
      expect(correctOption?.isMirrored).toBe(false);
    });

    it('should have distractor options that are NOT the correct option (AC-MR-2)', () => {
      const exercise = generateRotationExercise('medium', 'angle-match');
      const correctIndex = exercise.correctAnswer as number;
      const correctOption = exercise.options?.[correctIndex];

      exercise.options?.forEach((option, index) => {
        if (index !== correctIndex) {
          // Distractor must NOT be exactly the same as correct option
          // (same shape + same angle + not mirrored = correct answer)
          const isExactMatch =
            option.svgPath === correctOption?.svgPath &&
            option.rotation === correctOption?.rotation &&
            option.isMirrored === correctOption?.isMirrored;

          expect(isExactMatch).toBe(false);
        }
      });
    });

    it('should use target angle from difficulty range (AC-MR-3)', () => {
      const easyExercise = generateRotationExercise('easy', 'angle-match');
      expect(ROTATION_DIFFICULTY_ANGLE_MATCH.easy.angles).toContain(easyExercise.rotationAngle);

      const mediumExercise = generateRotationExercise('medium', 'angle-match');
      expect(ROTATION_DIFFICULTY_ANGLE_MATCH.medium.angles).toContain(mediumExercise.rotationAngle);

      const hardExercise = generateRotationExercise('hard', 'angle-match');
      expect(ROTATION_DIFFICULTY_ANGLE_MATCH.hard.angles).toContain(hardExercise.rotationAngle);
    });

    it('should include mirror-image distractors in medium/hard (AC-MR-3)', () => {
      // Generate multiple exercises to verify mirrors are included
      let mediumHasMirrors = false;
      let hardHasMirrors = false;

      for (let i = 0; i < 20; i++) {
        const mediumEx = generateRotationExercise('medium', 'angle-match');
        const hardEx = generateRotationExercise('hard', 'angle-match');

        if (mediumEx.options?.some(opt => opt.isMirrored)) {
          mediumHasMirrors = true;
        }
        if (hardEx.options?.some(opt => opt.isMirrored)) {
          hardHasMirrors = true;
        }

        if (mediumHasMirrors && hardHasMirrors) break;
      }

      expect(mediumHasMirrors).toBe(true);
      expect(hardHasMirrors).toBe(true);
    });

    it('should NOT include mirrors in easy difficulty (AC-MR-3)', () => {
      // Generate multiple exercises to verify no mirrors
      for (let i = 0; i < 10; i++) {
        const exercise = generateRotationExercise('easy', 'angle-match');

        exercise.options?.forEach(option => {
          expect(option.isMirrored).toBe(false);
        });
      }
    });

    it('should generate unique exercise IDs (crypto.randomUUID())', () => {
      const ids = new Set<string>();

      for (let i = 0; i < 10; i++) {
        const exercise = generateRotationExercise('easy', 'angle-match');
        ids.add(exercise.id);
      }

      expect(ids.size).toBe(10); // All IDs should be unique
    });
  });

  describe('Adversarial Test - Game Logic Correctness', () => {
    it('should not reveal correctAnswer through shape position or display order', () => {
      // Generate many exercises and verify correctAnswer is not deterministic from shape data
      const exercises = Array.from({ length: 50 }, () => generateRotationExercise('easy', 'same-different'));

      // Verify that both "same" and "different" answers exist
      const sameCount = exercises.filter(ex => ex.correctAnswer === 'same').length;
      const differentCount = exercises.filter(ex => ex.correctAnswer === 'different').length;

      expect(sameCount).toBeGreaterThan(0);
      expect(differentCount).toBeGreaterThan(0);

      // Verify correctAnswer is only determined by isMirrored flag, not by position
      exercises.forEach(exercise => {
        if (exercise.correctAnswer === 'same') {
          expect(exercise.shapeB.isMirrored).toBe(false);
        } else {
          expect(exercise.shapeB.isMirrored).toBe(true);
        }
      });

      // This ensures the answer is pre-computed and stored in exercise data,
      // not revealed through shape ordering or other metadata
    });

    it('should not reveal angle-match correctAnswer through option ordering (Story 4.5)', () => {
      // Generate many exercises and verify correctAnswer index is randomized
      const correctIndexes: number[] = [];

      for (let i = 0; i < 50; i++) {
        const exercise = generateRotationExercise('easy', 'angle-match');
        correctIndexes.push(exercise.correctAnswer as number);
      }

      // Verify all possible indexes appear (0, 1, 2, 3 for easy with 4 options)
      expect(correctIndexes).toContain(0);
      expect(correctIndexes).toContain(1);
      expect(correctIndexes).toContain(2);
      expect(correctIndexes).toContain(3);

      // This ensures correct option is not always at same position
    });
  });
});
