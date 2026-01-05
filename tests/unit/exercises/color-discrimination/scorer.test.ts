import { describe, it, expect } from 'vitest';
import { scoreColorResponse } from '@/lib/exercises/color-discrimination/scorer';
import type { ColorExercise } from '@/lib/exercises/color-discrimination/types';

describe('scoreColorResponse', () => {
  describe('gradient-sort scoring', () => {
    const baseExercise: ColorExercise = {
      id: 'test-1',
      type: 'gradient-sort',
      difficulty: 'easy',
      colors: ['#000000', '#333333', '#666666', '#999999', '#cccccc'],
      correctAnswer: [0, 1, 2, 3, 4],
      timeLimit: 20000,
      deltaERange: { min: 10, max: 20 },
    };

    it('should score perfect order with instant response as 100', () => {
      const result = scoreColorResponse(baseExercise, [0, 1, 2, 3, 4], 100);
      expect(result.correct).toBe(true);
      expect(result.score).toBeGreaterThanOrEqual(98);
    });

    it('should score one swap with partial credit', () => {
      const result = scoreColorResponse(baseExercise, [0, 2, 1, 3, 4], 5000);
      expect(result.correct).toBe(false);
      expect(result.score).toBeLessThan(100);
      expect(result.partialCredit).toBeDefined();
    });

    it('should apply speed bonus', () => {
      const slow = scoreColorResponse(baseExercise, [0, 1, 2, 3, 4], 19000);
      const fast = scoreColorResponse(baseExercise, [0, 1, 2, 3, 4], 1000);
      expect(fast.score).toBeGreaterThan(slow.score);
    });
  });

  describe('exact match scoring', () => {
    const exercise: ColorExercise = {
      id: 'test-2',
      type: 'odd-one-out',
      difficulty: 'medium',
      colors: ['#ff0000', '#00ff00'],
      correctAnswer: 0,
      timeLimit: 15000,
      deltaERange: { min: 5, max: 10 },
    };

    it('should score correct answer with instant response as 100', () => {
      const result = scoreColorResponse(exercise, 0, 100);
      expect(result.correct).toBe(true);
      expect(result.score).toBeGreaterThanOrEqual(98);
    });

    it('should score incorrect answer low', () => {
      const result = scoreColorResponse(exercise, 1, 5000);
      expect(result.correct).toBe(false);
      expect(result.score).toBeLessThan(50);
    });
  });
});
