/**
 * Mental Rotation Scorer Unit Tests
 * Story 4.4: Mental Rotation - Same or Different
 * Story 4.5: Mental Rotation - Angle Matching
 * Priority: @P1 (ATDD acceptance tests)
 */

import { describe, it, expect } from 'vitest';
import { scoreRotationResponse, calculateSpeedBonus } from '@/lib/exercises/mental-rotation/scorer';
import { generateRotationExercise } from '@/lib/exercises/mental-rotation/generator';
import type { RotationExercise, ShapeData } from '@/lib/exercises/mental-rotation/types';

describe('Mental Rotation Scorer (@P1)', () => {
  describe('scoreRotationResponse - same-different type', () => {
    it('should score correct "same" answer with 100% correctness', () => {
      const exercise: RotationExercise = {
        id: crypto.randomUUID(),
        type: 'same-different',
        difficulty: 'easy',
        shapeA: { svgPath: '/shapes/easy/easy-1.svg', rotation: 0, isMirrored: false },
        shapeB: { svgPath: '/shapes/easy/easy-1.svg', rotation: 45, isMirrored: false },
        correctAnswer: 'same',
        rotationAngle: 45,
        timeLimit: 15000,
      };

      const result = scoreRotationResponse(exercise, 'same', 5000);

      expect(result.correct).toBe(true);
      expect(result.responseTime).toBe(5000);

      // Score formula: 70% correctness + 30% speed
      // Correctness: 100% = 1.0
      // Speed: (1 - 5000/15000) = 0.6667
      // Total: (1.0 * 0.7) + (0.6667 * 0.3) = 0.7 + 0.2 = 0.9 = 90%
      expect(result.score).toBeGreaterThanOrEqual(89);
      expect(result.score).toBeLessThanOrEqual(91);
    });

    it('should score correct "different" answer with 100% correctness', () => {
      const exercise: RotationExercise = {
        id: crypto.randomUUID(),
        type: 'same-different',
        difficulty: 'easy',
        shapeA: { svgPath: '/shapes/easy/easy-1.svg', rotation: 0, isMirrored: false },
        shapeB: { svgPath: '/shapes/easy/easy-1.svg', rotation: 45, isMirrored: true },
        correctAnswer: 'different',
        rotationAngle: 45,
        timeLimit: 15000,
      };

      const result = scoreRotationResponse(exercise, 'different', 3000);

      expect(result.correct).toBe(true);
      expect(result.responseTime).toBe(3000);

      // Score formula: 70% correctness + 30% speed
      // Correctness: 100% = 1.0
      // Speed: (1 - 3000/15000) = 0.8
      // Total: (1.0 * 0.7) + (0.8 * 0.3) = 0.7 + 0.24 = 0.94 = 94%
      expect(result.score).toBeGreaterThanOrEqual(93);
      expect(result.score).toBeLessThanOrEqual(95);
    });

    it('should score incorrect "same" answer with 0% correctness (but still apply speed bonus)', () => {
      const exercise: RotationExercise = {
        id: crypto.randomUUID(),
        type: 'same-different',
        difficulty: 'easy',
        shapeA: { svgPath: '/shapes/easy/easy-1.svg', rotation: 0, isMirrored: false },
        shapeB: { svgPath: '/shapes/easy/easy-1.svg', rotation: 45, isMirrored: true },
        correctAnswer: 'different',
        rotationAngle: 45,
        timeLimit: 15000,
      };

      const result = scoreRotationResponse(exercise, 'same', 5000);

      expect(result.correct).toBe(false);
      expect(result.responseTime).toBe(5000);

      // Score formula: 70% correctness + 30% speed
      // Correctness: 0% = 0.0
      // Speed: (1 - 5000/15000) = 0.6667
      // Total: (0.0 * 0.7) + (0.6667 * 0.3) = 0 + 0.2 = 0.2 = 20%
      expect(result.score).toBeGreaterThanOrEqual(19);
      expect(result.score).toBeLessThanOrEqual(21);
    });

    it('should score incorrect "different" answer with 0% correctness', () => {
      const exercise: RotationExercise = {
        id: crypto.randomUUID(),
        type: 'same-different',
        difficulty: 'easy',
        shapeA: { svgPath: '/shapes/easy/easy-1.svg', rotation: 0, isMirrored: false },
        shapeB: { svgPath: '/shapes/easy/easy-1.svg', rotation: 45, isMirrored: false },
        correctAnswer: 'same',
        rotationAngle: 45,
        timeLimit: 15000,
      };

      const result = scoreRotationResponse(exercise, 'different', 3000);

      expect(result.correct).toBe(false);

      // Speed bonus still applies
      expect(result.score).toBeGreaterThanOrEqual(23);
      expect(result.score).toBeLessThanOrEqual(25); // ~24%
    });

    it('should give maximum score (100) for instant correct answer', () => {
      const exercise: RotationExercise = {
        id: crypto.randomUUID(),
        type: 'same-different',
        difficulty: 'easy',
        shapeA: { svgPath: '/shapes/easy/easy-1.svg', rotation: 0, isMirrored: false },
        shapeB: { svgPath: '/shapes/easy/easy-1.svg', rotation: 45, isMirrored: false },
        correctAnswer: 'same',
        rotationAngle: 45,
        timeLimit: 15000,
      };

      const result = scoreRotationResponse(exercise, 'same', 0);

      expect(result.correct).toBe(true);
      expect(result.score).toBe(100);
    });

    it('should give minimum speed bonus (70) for correct answer at time limit', () => {
      const exercise: RotationExercise = {
        id: crypto.randomUUID(),
        type: 'same-different',
        difficulty: 'easy',
        shapeA: { svgPath: '/shapes/easy/easy-1.svg', rotation: 0, isMirrored: false },
        shapeB: { svgPath: '/shapes/easy/easy-1.svg', rotation: 45, isMirrored: false },
        correctAnswer: 'same',
        rotationAngle: 45,
        timeLimit: 15000,
      };

      const result = scoreRotationResponse(exercise, 'same', 15000);

      expect(result.correct).toBe(true);
      expect(result.score).toBe(70); // 70% correctness, 0% speed
    });

    it('should give 0 score for incorrect answer at time limit', () => {
      const exercise: RotationExercise = {
        id: crypto.randomUUID(),
        type: 'same-different',
        difficulty: 'easy',
        shapeA: { svgPath: '/shapes/easy/easy-1.svg', rotation: 0, isMirrored: false },
        shapeB: { svgPath: '/shapes/easy/easy-1.svg', rotation: 45, isMirrored: true },
        correctAnswer: 'different',
        rotationAngle: 45,
        timeLimit: 15000,
      };

      const result = scoreRotationResponse(exercise, 'same', 15000);

      expect(result.correct).toBe(false);
      expect(result.score).toBe(0); // 0% correctness, 0% speed
    });
  });

  describe('calculateSpeedBonus', () => {
    it('should return 1.0 for instant response (0ms)', () => {
      expect(calculateSpeedBonus(0, 10000)).toBe(1.0);
    });

    it('should return 0.0 for response at time limit', () => {
      expect(calculateSpeedBonus(10000, 10000)).toBe(0.0);
    });

    it('should return 0.5 for response at halfway point', () => {
      expect(calculateSpeedBonus(5000, 10000)).toBe(0.5);
    });

    it('should return 0.0 for response beyond time limit', () => {
      expect(calculateSpeedBonus(12000, 10000)).toBe(0.0);
    });

    it('should apply linear decay from 1.0 to 0.0', () => {
      const timeLimit = 15000;

      expect(calculateSpeedBonus(0, timeLimit)).toBe(1.0);
      expect(calculateSpeedBonus(3750, timeLimit)).toBe(0.75);
      expect(calculateSpeedBonus(7500, timeLimit)).toBe(0.5);
      expect(calculateSpeedBonus(11250, timeLimit)).toBe(0.25);
      expect(calculateSpeedBonus(15000, timeLimit)).toBe(0.0);
    });
  });

  describe('Integration with generated exercises', () => {
    it('should score generated exercises correctly', () => {
      const exercise = generateRotationExercise('easy', 'same-different');

      // Test correct answer
      const correctResult = scoreRotationResponse(exercise, exercise.correctAnswer as 'same' | 'different', 5000);
      expect(correctResult.correct).toBe(true);
      expect(correctResult.score).toBeGreaterThan(70);

      // Test incorrect answer
      const incorrectAnswer = exercise.correctAnswer === 'same' ? 'different' : 'same';
      const incorrectResult = scoreRotationResponse(exercise, incorrectAnswer, 5000);
      expect(incorrectResult.correct).toBe(false);
      expect(incorrectResult.score).toBeLessThan(30);
    });
  });

  describe('scoreRotationResponse - angle-match type (Story 4.5)', () => {
    it('should score correct index answer with 100% correctness (AC-MR-2)', () => {
      const options: ShapeData[] = [
        { svgPath: '/shapes/easy/easy-2.svg', rotation: 45, isMirrored: false },
        { svgPath: '/shapes/easy/easy-1.svg', rotation: 90, isMirrored: false }, // Correct
        { svgPath: '/shapes/easy/easy-3.svg', rotation: 60, isMirrored: false },
        { svgPath: '/shapes/easy/easy-4.svg', rotation: 30, isMirrored: false },
      ];

      const exercise: RotationExercise = {
        id: crypto.randomUUID(),
        type: 'angle-match',
        difficulty: 'easy',
        shapeA: { svgPath: '/shapes/easy/easy-1.svg', rotation: 0, isMirrored: false },
        shapeB: { svgPath: '', rotation: 0, isMirrored: false }, // Not used for angle-match
        options,
        correctAnswer: 1, // Index of correct option
        rotationAngle: 90,
        timeLimit: 15000,
      };

      const result = scoreRotationResponse(exercise, 1, 5000);

      expect(result.correct).toBe(true);
      expect(result.responseTime).toBe(5000);

      // Score formula: 70% correctness + 30% speed
      // Correctness: 100% = 1.0
      // Speed: (1 - 5000/15000) = 0.6667
      // Total: (1.0 * 0.7) + (0.6667 * 0.3) = 0.7 + 0.2 = 0.9 = 90%
      expect(result.score).toBeGreaterThanOrEqual(89);
      expect(result.score).toBeLessThanOrEqual(91);
    });

    it('should score incorrect index answer with 0% correctness (wrong shape) (AC-MR-2)', () => {
      const options: ShapeData[] = [
        { svgPath: '/shapes/easy/easy-2.svg', rotation: 45, isMirrored: false },
        { svgPath: '/shapes/easy/easy-1.svg', rotation: 90, isMirrored: false }, // Correct
        { svgPath: '/shapes/easy/easy-3.svg', rotation: 60, isMirrored: false },
        { svgPath: '/shapes/easy/easy-4.svg', rotation: 30, isMirrored: false },
      ];

      const exercise: RotationExercise = {
        id: crypto.randomUUID(),
        type: 'angle-match',
        difficulty: 'easy',
        shapeA: { svgPath: '/shapes/easy/easy-1.svg', rotation: 0, isMirrored: false },
        shapeB: { svgPath: '', rotation: 0, isMirrored: false },
        options,
        correctAnswer: 1,
        rotationAngle: 90,
        timeLimit: 15000,
      };

      // User selects index 0 (different shape)
      const result = scoreRotationResponse(exercise, 0, 5000);

      expect(result.correct).toBe(false);
      expect(result.responseTime).toBe(5000);

      // Score formula: 70% correctness + 30% speed
      // Correctness: 0% = 0.0 (wrong shape)
      // Speed: (1 - 5000/15000) = 0.6667
      // Total: (0.0 * 0.7) + (0.6667 * 0.3) = 0 + 0.2 = 0.2 = 20%
      expect(result.score).toBeGreaterThanOrEqual(19);
      expect(result.score).toBeLessThanOrEqual(21);
    });

    it('should score correct shape but wrong angle with 30% partial credit (AC-MR-2)', () => {
      const options: ShapeData[] = [
        { svgPath: '/shapes/easy/easy-1.svg', rotation: 45, isMirrored: false }, // Same shape, wrong angle
        { svgPath: '/shapes/easy/easy-1.svg', rotation: 90, isMirrored: false }, // Correct
        { svgPath: '/shapes/easy/easy-3.svg', rotation: 60, isMirrored: false },
        { svgPath: '/shapes/easy/easy-4.svg', rotation: 30, isMirrored: false },
      ];

      const exercise: RotationExercise = {
        id: crypto.randomUUID(),
        type: 'angle-match',
        difficulty: 'easy',
        shapeA: { svgPath: '/shapes/easy/easy-1.svg', rotation: 0, isMirrored: false },
        shapeB: { svgPath: '', rotation: 0, isMirrored: false },
        options,
        correctAnswer: 1,
        rotationAngle: 90,
        timeLimit: 15000,
      };

      // User selects index 0 (same shape, wrong angle)
      const result = scoreRotationResponse(exercise, 0, 5000);

      expect(result.correct).toBe(false);
      expect(result.responseTime).toBe(5000);

      // Score formula: 70% correctness + 30% speed
      // Correctness: 30% = 0.3 (partial credit)
      // Speed: (1 - 5000/15000) = 0.6667
      // Total: (0.3 * 0.7) + (0.6667 * 0.3) = 0.21 + 0.2 = 0.41 = 41%
      expect(result.score).toBeGreaterThanOrEqual(40);
      expect(result.score).toBeLessThanOrEqual(42);
    });

    it('should score mirrored shape with 0% correctness (no partial credit for mirrors) (AC-MR-3)', () => {
      const options: ShapeData[] = [
        { svgPath: '/shapes/easy/easy-1.svg', rotation: 90, isMirrored: true }, // Mirror (incorrect)
        { svgPath: '/shapes/easy/easy-1.svg', rotation: 90, isMirrored: false }, // Correct
        { svgPath: '/shapes/easy/easy-3.svg', rotation: 60, isMirrored: false },
        { svgPath: '/shapes/easy/easy-4.svg', rotation: 30, isMirrored: false },
      ];

      const exercise: RotationExercise = {
        id: crypto.randomUUID(),
        type: 'angle-match',
        difficulty: 'medium',
        shapeA: { svgPath: '/shapes/easy/easy-1.svg', rotation: 0, isMirrored: false },
        shapeB: { svgPath: '', rotation: 0, isMirrored: false },
        options,
        correctAnswer: 1,
        rotationAngle: 90,
        timeLimit: 12000,
      };

      // User selects index 0 (mirrored version)
      const result = scoreRotationResponse(exercise, 0, 5000);

      expect(result.correct).toBe(false);

      // No partial credit for mirror selection
      // Score formula: 70% correctness + 30% speed
      // Correctness: 0% = 0.0
      // Speed: (1 - 5000/12000) = 0.5833
      // Total: (0.0 * 0.7) + (0.5833 * 0.3) = 0 + 0.175 = 0.175 = 17.5%
      expect(result.score).toBeGreaterThanOrEqual(16);
      expect(result.score).toBeLessThanOrEqual(19);
    });

    it('should apply 30% speed bonus weight (AC-MR-2)', () => {
      const options: ShapeData[] = [
        { svgPath: '/shapes/easy/easy-1.svg', rotation: 90, isMirrored: false }, // Correct
        { svgPath: '/shapes/easy/easy-2.svg', rotation: 45, isMirrored: false },
        { svgPath: '/shapes/easy/easy-3.svg', rotation: 60, isMirrored: false },
        { svgPath: '/shapes/easy/easy-4.svg', rotation: 30, isMirrored: false },
      ];

      const exercise: RotationExercise = {
        id: crypto.randomUUID(),
        type: 'angle-match',
        difficulty: 'easy',
        shapeA: { svgPath: '/shapes/easy/easy-1.svg', rotation: 0, isMirrored: false },
        shapeB: { svgPath: '', rotation: 0, isMirrored: false },
        options,
        correctAnswer: 0,
        rotationAngle: 90,
        timeLimit: 15000,
      };

      // Fast response (instant)
      const fastResult = scoreRotationResponse(exercise, 0, 100);
      expect(fastResult.score).toBeGreaterThanOrEqual(99);
      expect(fastResult.score).toBeLessThanOrEqual(100);

      // Slow response (at time limit)
      const slowResult = scoreRotationResponse(exercise, 0, 14900);
      expect(slowResult.score).toBeGreaterThanOrEqual(70);
      expect(slowResult.score).toBeLessThanOrEqual(71);
    });

    it('should handle generated exercises correctly', () => {
      const exercise = generateRotationExercise('easy', 'angle-match');

      // Test correct answer
      const correctResult = scoreRotationResponse(exercise, exercise.correctAnswer as number, 5000);
      expect(correctResult.correct).toBe(true);
      expect(correctResult.score).toBeGreaterThan(70);

      // Test incorrect answer (different index)
      const incorrectIndex = (exercise.correctAnswer as number) === 0 ? 1 : 0;
      const incorrectResult = scoreRotationResponse(exercise, incorrectIndex, 5000);
      expect(incorrectResult.correct).toBe(false);
    });
  });

  describe('Error handling', () => {
    it('should throw error for unsupported exercise type', () => {
      const exercise = {
        id: crypto.randomUUID(),
        type: 'unsupported' as any, // Intentionally invalid type for error testing
        difficulty: 'easy',
        shapeA: { svgPath: '/shapes/easy/easy-1.svg', rotation: 0, isMirrored: false },
        shapeB: { svgPath: '/shapes/easy/easy-1.svg', rotation: 45, isMirrored: false },
        correctAnswer: 'same',
        rotationAngle: 45,
        timeLimit: 15000,
      } as RotationExercise;

      expect(() => scoreRotationResponse(exercise, 'same', 5000)).toThrow('Unsupported exercise type');
    });
  });
});
