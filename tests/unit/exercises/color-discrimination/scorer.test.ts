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

  describe('odd-one-out scoring @P1 @story-4-2', () => {
    const baseExercise: ColorExercise = {
      id: 'test-odd-1',
      type: 'odd-one-out',
      difficulty: 'easy',
      colors: [
        '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ee1111',
      ],
      correctAnswer: 8,
      timeLimit: 10000,
      deltaERange: { min: 10, max: 20 },
    };

    /**
     * @P1 AC-CD-2: Correct selection → score=100, correct=true
     */
    it('[P1] AC1: should score correct selection as 100 with instant response', () => {
      const result = scoreColorResponse(baseExercise, 8, 100);

      expect(result.correct).toBe(true);
      expect(result.score).toBeGreaterThanOrEqual(98); // Near 100 with fast response
      expect(result.score).toBeLessThanOrEqual(100);
    });

    /**
     * @P1 AC-CD-2: Incorrect selection → low score, correct=false
     */
    it('[P1] AC1: should score incorrect selection as 0 correctness, low overall score', () => {
      const result = scoreColorResponse(baseExercise, 3, 5000); // Wrong tile

      expect(result.correct).toBe(false);
      expect(result.score).toBeLessThan(50); // Only speed bonus component
    });

    /**
     * @P1 AC-CD-2: Speed bonus applied correctly (30% weight)
     */
    it('[P1] AC1: should apply speed bonus with 30% weight', () => {
      // Correct answer with slow response
      const slowResult = scoreColorResponse(baseExercise, 8, 9500); // Near timeout

      // Correct answer with fast response
      const fastResult = scoreColorResponse(baseExercise, 8, 500); // Very fast

      expect(fastResult.score).toBeGreaterThan(slowResult.score);

      // Fast should be near 100 (70% correctness + 30% speed)
      expect(fastResult.score).toBeGreaterThanOrEqual(95);

      // Slow should be lower (70% correctness + low speed bonus)
      expect(slowResult.score).toBeLessThan(95);
      expect(slowResult.score).toBeGreaterThan(70); // At least correctness score
    });

    /**
     * @P1 AC-CD-2: No partial credit for wrong answer
     */
    it('[P1] AC1: should not give partial credit for incorrect answer', () => {
      const result = scoreColorResponse(baseExercise, 2, 1000); // Wrong tile, fast response

      expect(result.correct).toBe(false);
      expect(result.partialCredit).toBeUndefined(); // No partial credit for odd-one-out

      // Score should only reflect speed component (30% of 100)
      expect(result.score).toBeLessThan(40);
      expect(result.score).toBeGreaterThan(0); // Some speed bonus
    });

    /**
     * @P2 Edge case: Score at exactly timeout should still process
     */
    it('[P2] should score answer submitted at timeout boundary', () => {
      const result = scoreColorResponse(baseExercise, 8, 10000); // Exactly at timeout

      expect(result.correct).toBe(true);
      expect(result.score).toBeGreaterThanOrEqual(70); // Correctness score (70%) with zero speed bonus
    });

    /**
     * @P2 Edge case: Very fast incorrect answer still scores low
     */
    it('[P2] should score incorrect answer low even with fast response', () => {
      const result = scoreColorResponse(baseExercise, 0, 100); // Wrong tile, instant response

      expect(result.correct).toBe(false);
      // Even with perfect speed, correctness is 0, so max score is 30% (speed component)
      expect(result.score).toBeLessThanOrEqual(30);
    });
  });

  describe('hue-match scoring @P1 @story-4-3', () => {
    const baseExercise: ColorExercise = {
      id: 'test-hue-1',
      type: 'hue-match',
      difficulty: 'easy',
      colors: ['#FF6B6B', '#FF7B7B', '#FF8B8B', '#FF9B9B'],
      correctAnswer: 2, // Third color is target match
      timeLimit: 15000,
      deltaERange: { min: 10, max: 20 },
    };

    /**
     * @P1 AC-CD-3: Correct selection → score=100, correct=true
     */
    it('[P1] AC1: should score correct selection as 100 with instant response', () => {
      const result = scoreColorResponse(baseExercise, 2, 100);

      expect(result.correct).toBe(true);
      expect(result.score).toBeGreaterThanOrEqual(98); // Near 100 with fast response
      expect(result.score).toBeLessThanOrEqual(100);
    });

    /**
     * @P1 AC-CD-3: Incorrect selection → low score, correct=false
     */
    it('[P1] AC1: should score incorrect selection as 0 correctness, low overall score', () => {
      const result = scoreColorResponse(baseExercise, 0, 5000); // Wrong option

      expect(result.correct).toBe(false);
      expect(result.score).toBeLessThan(50); // Only speed bonus component
    });

    /**
     * @P1 AC-CD-3: Speed bonus applied correctly (30% weight)
     */
    it('[P1] AC1: should apply speed bonus with 30% weight', () => {
      // Correct answer with slow response
      const slowResult = scoreColorResponse(baseExercise, 2, 14500); // Near timeout

      // Correct answer with fast response
      const fastResult = scoreColorResponse(baseExercise, 2, 500); // Very fast

      expect(fastResult.score).toBeGreaterThan(slowResult.score);

      // Fast should be near 100 (70% correctness + 30% speed)
      expect(fastResult.score).toBeGreaterThanOrEqual(95);

      // Slow should be lower (70% correctness + low speed bonus)
      expect(slowResult.score).toBeLessThan(95);
      expect(slowResult.score).toBeGreaterThan(70); // At least correctness score
    });

    /**
     * @P1 AC-CD-3: No partial credit for wrong answer
     */
    it('[P1] AC1: should not give partial credit for incorrect answer', () => {
      const result = scoreColorResponse(baseExercise, 1, 1000); // Wrong option, fast response

      expect(result.correct).toBe(false);
      expect(result.partialCredit).toBeUndefined(); // No partial credit for hue-match

      // Score should only reflect speed component (30% of 100)
      expect(result.score).toBeLessThan(40);
      expect(result.score).toBeGreaterThan(0); // Some speed bonus
    });

    /**
     * @P2 Edge case: Score at exactly timeout should still process
     */
    it('[P2] should score answer submitted at timeout boundary', () => {
      const result = scoreColorResponse(baseExercise, 2, 15000); // Exactly at timeout

      expect(result.correct).toBe(true);
      expect(result.score).toBeGreaterThanOrEqual(70); // Correctness score (70%) with zero speed bonus
    });

    /**
     * @P2 Edge case: Very fast incorrect answer still scores low
     */
    it('[P2] should score incorrect answer low even with fast response', () => {
      const result = scoreColorResponse(baseExercise, 3, 100); // Wrong option, instant response

      expect(result.correct).toBe(false);
      // Even with perfect speed, correctness is 0, so max score is 30% (speed component)
      expect(result.score).toBeLessThanOrEqual(30);
    });

    /**
     * @P2 Edge case: Test with different difficulty (medium - 5 options)
     */
    it('[P2] should score medium difficulty hue-match correctly', () => {
      const mediumExercise: ColorExercise = {
        ...baseExercise,
        difficulty: 'medium',
        colors: ['#FF6B6B', '#FF7B7B', '#FF8B8B', '#FF9B9B', '#FFABAB'],
        correctAnswer: 3,
        timeLimit: 10000,
        deltaERange: { min: 5, max: 10 },
      };

      const result = scoreColorResponse(mediumExercise, 3, 2000);

      expect(result.correct).toBe(true);
      expect(result.score).toBeGreaterThan(80);
    });

    /**
     * @P2 Edge case: Test with hard difficulty (6 options)
     */
    it('[P2] should score hard difficulty hue-match correctly', () => {
      const hardExercise: ColorExercise = {
        ...baseExercise,
        difficulty: 'hard',
        colors: ['#FF6B6B', '#FF7B7B', '#FF8B8B', '#FF9B9B', '#FFABAB', '#FFBBBB'],
        correctAnswer: 5,
        timeLimit: 7000,
        deltaERange: { min: 2, max: 5 },
      };

      const result = scoreColorResponse(hardExercise, 5, 1500);

      expect(result.correct).toBe(true);
      expect(result.score).toBeGreaterThan(85);
    });
  });

  describe('exact match scoring (legacy)', () => {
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
