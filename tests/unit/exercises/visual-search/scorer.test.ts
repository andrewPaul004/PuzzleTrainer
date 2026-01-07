/**
 * @vitest-environment node
 */

import { describe, it, expect } from 'vitest';
import { scoreVisualSearchResponse } from '@/lib/exercises/visual-search/scorer';
import type { VisualSearchExercise } from '@/lib/exercises/visual-search/types';

describe('Visual Search Scorer', () => {
  // Helper to create a mock exercise
  const createMockExercise = (targetCount: number): VisualSearchExercise => ({
    id: 'test-exercise',
    type: 'target-finding',
    difficulty: 'medium',
    targets: Array.from({ length: targetCount }, (_, i) => ({
      id: `target-${i}`,
      x: Math.random() * 100,
      y: Math.random() * 100,
      color: '#ff0000',
      shape: 'circle' as const,
      size: 40
    })),
    distractors: Array.from({ length: 5 }, (_, i) => ({
      id: `distractor-${i}`,
      x: Math.random() * 100,
      y: Math.random() * 100,
      color: '#0000ff',
      shape: 'square' as const,
      size: 40
    })),
    fieldSize: { width: 800, height: 600 },
    correctAnswers: targetCount === 1 ? [0] : targetCount === 2 ? [0, 1] : [0, 1, 2],
    timeLimit: 25000,
    targetDescription: 'Find all red circles'
  });

  describe('Perfect score scenarios', () => {
    it('should return score=100 and correct=true when all targets found with no false positives', () => {
      const exercise = createMockExercise(2);
      const result = scoreVisualSearchResponse(exercise, [0, 1], 5000);

      expect(result.score).toBe(100);
      expect(result.correct).toBe(true);
      expect(result.targetsFound).toBe(2);
      expect(result.falsePositives).toBe(0);
    });

    it('should award speed bonus when all targets found quickly', () => {
      const exercise = createMockExercise(1);
      const fastResult = scoreVisualSearchResponse(exercise, [0], 2000);
      const slowResult = scoreVisualSearchResponse(exercise, [0], 15000);

      // Fast completion should have higher or equal score due to speed bonus
      expect(fastResult.score).toBeGreaterThanOrEqual(slowResult.score);
    });
  });

  describe('Partial credit scenarios', () => {
    it('should give partial score when some targets found (1 of 2)', () => {
      const exercise = createMockExercise(2);
      const result = scoreVisualSearchResponse(exercise, [0], 10000);

      expect(result.correct).toBe(false);
      expect(result.targetsFound).toBe(1);
      expect(result.falsePositives).toBe(0);

      // Completeness: (1/2) * 100 = 50, Weight: 50 * 0.7 = 35
      // Accuracy: (1/1) * 100 = 100, Weight: 100 * 0.3 = 30
      // Base: 35 + 30 = 65
      expect(result.score).toBeGreaterThanOrEqual(60);
      expect(result.score).toBeLessThanOrEqual(75); // Allow for speed bonus
    });

    it('should give partial score when 2 of 3 targets found', () => {
      const exercise = createMockExercise(3);
      const result = scoreVisualSearchResponse(exercise, [0, 1], 12000);

      expect(result.correct).toBe(false);
      expect(result.targetsFound).toBe(2);

      // Completeness: (2/3) * 100 ≈ 67, Weight: 67 * 0.7 ≈ 47
      // Accuracy: (2/2) * 100 = 100, Weight: 100 * 0.3 = 30
      // Base: 47 + 30 = 77
      expect(result.score).toBeGreaterThanOrEqual(70);
      expect(result.score).toBeLessThanOrEqual(87); // Allow for speed bonus
    });

    it('should return score=0 when no targets found', () => {
      const exercise = createMockExercise(2);
      const result = scoreVisualSearchResponse(exercise, [], 10000);

      expect(result.score).toBe(0);
      expect(result.correct).toBe(false);
      expect(result.targetsFound).toBe(0);
      expect(result.falsePositives).toBe(0);
    });
  });

  describe('False positive scenarios', () => {
    it('should reduce accuracy when false positives are present', () => {
      const exercise = createMockExercise(2);

      // All targets found but with 1 false positive
      const withFalsePositive = scoreVisualSearchResponse(exercise, [0, 1, 2], 8000);
      // All targets found with no false positives
      const withoutFalsePositive = scoreVisualSearchResponse(exercise, [0, 1], 8000);

      expect(withFalsePositive.falsePositives).toBe(1);
      expect(withFalsePositive.correct).toBe(false); // Not perfect due to FP
      expect(withFalsePositive.score).toBeLessThan(withoutFalsePositive.score);
    });

    it('should apply false positive penalty correctly', () => {
      const exercise = createMockExercise(1);
      const result = scoreVisualSearchResponse(exercise, [0, 1, 2], 10000);

      expect(result.targetsFound).toBe(1);
      expect(result.falsePositives).toBe(2);

      // Completeness: (1/1) * 100 = 100, Weight: 100 * 0.7 = 70
      // Accuracy: (1 correct / 3 total clicks) * 100 = 33.33, Weight: 33.33 * 0.3 = 10
      // Base: 70 + 10 = 80
      expect(result.score).toBeGreaterThanOrEqual(75);
      expect(result.score).toBeLessThanOrEqual(85);
    });

    it('should count false positive when non-target indices selected', () => {
      const exercise = createMockExercise(2);
      // Indices 0, 1 are targets (correctAnswers)
      // Indices 2+ are distractors
      const result = scoreVisualSearchResponse(exercise, [0, 2, 3], 10000);

      expect(result.targetsFound).toBe(1); // Only index 0 is correct
      expect(result.falsePositives).toBe(2); // Indices 2, 3 are wrong
    });
  });

  describe('Edge cases', () => {
    it('should handle empty user selections', () => {
      const exercise = createMockExercise(1);
      const result = scoreVisualSearchResponse(exercise, [], 5000);

      expect(result.score).toBe(0);
      expect(result.correct).toBe(false);
      expect(result.targetsFound).toBe(0);
      expect(result.falsePositives).toBe(0);
    });

    it('should handle duplicate selections (user clicks same item twice)', () => {
      const exercise = createMockExercise(1);
      const result = scoreVisualSearchResponse(exercise, [0, 0, 0], 5000);

      // Duplicate clicks are deduplicated via Set
      expect(result.targetsFound).toBe(1);
      // Since duplicates are removed, this becomes perfect: 1/1 targets, 1/1 accuracy
      // Completeness: 100*0.7 = 70, Accuracy: 100*0.3 = 30, Base = 100
      // Plus speed bonus could push it to 100
      expect(result.score).toBe(100);
      expect(result.correct).toBe(true);
    });

    it('should cap score at 100 even with speed bonus', () => {
      const exercise = createMockExercise(1);
      const result = scoreVisualSearchResponse(exercise, [0], 500); // Very fast

      expect(result.score).toBeLessThanOrEqual(100);
    });

    it('should handle zero response time', () => {
      const exercise = createMockExercise(1);
      const result = scoreVisualSearchResponse(exercise, [0], 0);

      expect(result.score).toBeGreaterThan(0);
      expect(result.correct).toBe(true);
    });
  });

  describe('Scoring formula validation', () => {
    it('should weight completeness at 70% and accuracy at 30%', () => {
      const exercise = createMockExercise(2);

      // Perfect completeness (2/2), perfect accuracy (2/2)
      const perfect = scoreVisualSearchResponse(exercise, [0, 1], 10000);

      // 50% completeness (1/2), 100% accuracy (1/1)
      const halfComplete = scoreVisualSearchResponse(exercise, [0], 10000);

      // Base score should reflect weighting:
      // Perfect: 100*0.7 + 100*0.3 = 100
      // Half: 50*0.7 + 100*0.3 = 35 + 30 = 65
      expect(perfect.score).toBeGreaterThanOrEqual(95);
      expect(halfComplete.score).toBeGreaterThanOrEqual(60);
      expect(halfComplete.score).toBeLessThanOrEqual(75);
    });
  });

  describe('Color-hunt specific scenarios', () => {
    // Helper to create a color-hunt exercise
    const createColorHuntExercise = (targetCount: number): VisualSearchExercise => ({
      id: 'test-color-hunt',
      type: 'color-hunt',
      difficulty: 'medium',
      targets: Array.from({ length: targetCount }, (_, i) => ({
        id: `target-${i}`,
        x: Math.random() * 100,
        y: Math.random() * 100,
        color: '#ff0000', // All targets same color
        shape: ['circle', 'square', 'triangle', 'diamond'][i % 4] as any, // Different shapes
        size: 40
      })),
      distractors: Array.from({ length: 5 }, (_, i) => ({
        id: `distractor-${i}`,
        x: Math.random() * 100,
        y: Math.random() * 100,
        color: '#0000ff', // Different color from targets
        shape: 'circle' as const,
        size: 40
      })),
      fieldSize: { width: 800, height: 600 },
      correctAnswers: Array.from({ length: targetCount }, (_, i) => i),
      timeLimit: 25000,
      targetDescription: 'Find all red items'
    });

    it('should score color-hunt with all color targets found → score=100, correct=true', () => {
      const exercise = createColorHuntExercise(3);
      const result = scoreVisualSearchResponse(exercise, [0, 1, 2], 5000);

      expect(result.score).toBe(100);
      expect(result.correct).toBe(true);
      expect(result.targetsFound).toBe(3);
      expect(result.falsePositives).toBe(0);
    });

    it('should score color-hunt with partial color targets found → partial score', () => {
      const exercise = createColorHuntExercise(5);
      const result = scoreVisualSearchResponse(exercise, [0, 1, 2], 10000);

      expect(result.correct).toBe(false);
      expect(result.targetsFound).toBe(3);
      expect(result.falsePositives).toBe(0);

      // Completeness: (3/5) * 100 = 60, Weight: 60 * 0.7 = 42
      // Accuracy: (3/3) * 100 = 100, Weight: 100 * 0.3 = 30
      // Base: 42 + 30 = 72
      expect(result.score).toBeGreaterThanOrEqual(70);
      expect(result.score).toBeLessThanOrEqual(82);
    });

    it('should score color-hunt with false positives (wrong color) → accuracy penalty', () => {
      const exercise = createColorHuntExercise(3);
      // Indices 0,1,2 are targets (red), indices 3+ are distractors (blue)
      const result = scoreVisualSearchResponse(exercise, [0, 1, 2, 3, 4], 8000);

      expect(result.targetsFound).toBe(3);
      expect(result.falsePositives).toBe(2);
      expect(result.correct).toBe(false);

      // Completeness: (3/3) * 100 = 100, Weight: 100 * 0.7 = 70
      // Accuracy: (3/5) * 100 = 60, Weight: 60 * 0.3 = 18
      // Base: 70 + 18 = 88
      expect(result.score).toBeGreaterThanOrEqual(85);
      expect(result.score).toBeLessThanOrEqual(98);
    });

    it('should score color-hunt with no targets found → score=0', () => {
      const exercise = createColorHuntExercise(4);
      const result = scoreVisualSearchResponse(exercise, [], 10000);

      expect(result.score).toBe(0);
      expect(result.correct).toBe(false);
      expect(result.targetsFound).toBe(0);
      expect(result.falsePositives).toBe(0);
    });
  });
});
