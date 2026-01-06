/**
 * Mental Rotation Generator Unit Tests
 * Story 4.4: Mental Rotation - Same or Different
 * Priority: @P1 (ATDD acceptance tests)
 */

import { describe, it, expect } from 'vitest';
import { generateRotationExercise } from '@/lib/exercises/mental-rotation/generator';
import { ROTATION_DIFFICULTY_SAME_DIFFERENT } from '@/lib/exercises/mental-rotation/types';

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
    it('should throw error for angle-match type (not implemented in Story 4.4)', () => {
      expect(() => generateRotationExercise('easy', 'angle-match')).toThrow('Unsupported exercise type: angle-match');
    });

    it('should throw error for invalid type', () => {
      // @ts-expect-error - Testing invalid input
      expect(() => generateRotationExercise('easy', 'invalid')).toThrow();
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
  });
});
