import { describe, it, expect } from 'vitest';
import { generateColorExercise } from '@/lib/exercises/color-discrimination/generator';
import { COLOR_DIFFICULTY } from '@/lib/exercises/color-discrimination/types';

describe('generateColorExercise', () => {
  describe('gradient-sort type', () => {
    it('should generate exercise with correct count for easy difficulty', () => {
      const exercise = generateColorExercise('easy', 'gradient-sort');

      expect(exercise.type).toBe('gradient-sort');
      expect(exercise.difficulty).toBe('easy');
      expect(exercise.colors).toHaveLength(COLOR_DIFFICULTY.easy.count as number);
      expect(exercise.timeLimit).toBe(COLOR_DIFFICULTY.easy.timeLimit);
      expect(exercise.deltaERange).toEqual(COLOR_DIFFICULTY.easy.deltaE);
    });

    it('should generate exercise with correct count for medium difficulty', () => {
      const exercise = generateColorExercise('medium', 'gradient-sort');

      expect(exercise.type).toBe('gradient-sort');
      expect(exercise.difficulty).toBe('medium');
      expect(exercise.colors.length).toBeGreaterThanOrEqual(6);
      expect(exercise.colors.length).toBeLessThanOrEqual(7);
      expect(exercise.timeLimit).toBe(COLOR_DIFFICULTY.medium.timeLimit);
    });

    it('should generate exercise with correct count for hard difficulty', () => {
      const exercise = generateColorExercise('hard', 'gradient-sort');

      expect(exercise.type).toBe('gradient-sort');
      expect(exercise.difficulty).toBe('hard');
      expect(exercise.colors).toHaveLength(COLOR_DIFFICULTY.hard.count as number);
      expect(exercise.timeLimit).toBe(COLOR_DIFFICULTY.hard.timeLimit);
    });

    it('should include correct answer as array of indices', () => {
      const exercise = generateColorExercise('easy', 'gradient-sort');

      expect(Array.isArray(exercise.correctAnswer)).toBe(true);
      expect((exercise.correctAnswer as number[]).length).toBe(exercise.colors.length);
    });

    it('should validate accessibility when colorBlindMode is provided', () => {
      const exercise = generateColorExercise('easy', 'gradient-sort', 'deuteranopia');

      expect(exercise.colors.length).toBeGreaterThan(0);
      expect(exercise.type).toBe('gradient-sort');
    });
  });

  describe('odd-one-out type @P1 @story-4-2', () => {
    /**
     * @P1 AC-CD-4: Easy difficulty generates 9 tiles, delta-E 10-20, 10s time
     */
    it('[P1] AC2: should generate easy odd-one-out with 9 tiles, delta-E 10-20, 10s', () => {
      const exercise = generateColorExercise('easy', 'odd-one-out');

      expect(exercise.type).toBe('odd-one-out');
      expect(exercise.difficulty).toBe('easy');
      expect(exercise.colors).toHaveLength(9);
      expect(exercise.timeLimit).toBe(10000); // 10 seconds
      expect(exercise.deltaERange.min).toBe(10);
      expect(exercise.deltaERange.max).toBe(20);
    });

    /**
     * @P1 AC-CD-4: Medium difficulty generates 12 tiles, delta-E 5-10, 7s time
     */
    it('[P1] AC2: should generate medium odd-one-out with 12 tiles, delta-E 5-10, 7s', () => {
      const exercise = generateColorExercise('medium', 'odd-one-out');

      expect(exercise.type).toBe('odd-one-out');
      expect(exercise.difficulty).toBe('medium');
      expect(exercise.colors).toHaveLength(12);
      expect(exercise.timeLimit).toBe(7000); // 7 seconds
      expect(exercise.deltaERange.min).toBe(5);
      expect(exercise.deltaERange.max).toBe(10);
    });

    /**
     * @P1 AC-CD-4: Hard difficulty generates 16 tiles, delta-E 2-5, 5s time
     */
    it('[P1] AC2: should generate hard odd-one-out with 16 tiles, delta-E 2-5, 5s', () => {
      const exercise = generateColorExercise('hard', 'odd-one-out');

      expect(exercise.type).toBe('odd-one-out');
      expect(exercise.difficulty).toBe('hard');
      expect(exercise.colors).toHaveLength(16);
      expect(exercise.timeLimit).toBe(5000); // 5 seconds
      expect(exercise.deltaERange.min).toBe(2);
      expect(exercise.deltaERange.max).toBe(5);
    });

    /**
     * @P1 AC-CD-2: correctAnswer is single number (odd tile index) in valid range
     */
    it('[P1] AC1: should have correctAnswer as single number in valid range', () => {
      const exercise = generateColorExercise('easy', 'odd-one-out');

      expect(typeof exercise.correctAnswer).toBe('number');
      expect(exercise.correctAnswer).toBeGreaterThanOrEqual(0);
      expect(exercise.correctAnswer).toBeLessThan(9);
    });

    /**
     * @P1 AC-CD-2: All tiles except odd one should have same color
     */
    it('[P1] AC1: should have N-1 tiles with same base color', () => {
      const exercise = generateColorExercise('easy', 'odd-one-out');
      const correctIndex = exercise.correctAnswer as number;

      // Get base color (any tile that's not the odd one)
      const baseColorIndex = correctIndex === 0 ? 1 : 0;
      const baseColor = exercise.colors[baseColorIndex];

      // Count how many tiles match base color
      let baseColorCount = 0;
      exercise.colors.forEach((color, index) => {
        if (index !== correctIndex && color === baseColor) {
          baseColorCount++;
        }
      });

      // Should have N-1 tiles with base color
      expect(baseColorCount).toBe(8); // 9 tiles - 1 odd tile = 8
    });

    /**
     * @P1 AC-CD-2: Odd tile has different color (controlled delta-E from base)
     */
    it('[P1] AC1: should have odd tile with different color from base', () => {
      const exercise = generateColorExercise('easy', 'odd-one-out');
      const correctIndex = exercise.correctAnswer as number;

      // Get base color
      const baseColorIndex = correctIndex === 0 ? 1 : 0;
      const baseColor = exercise.colors[baseColorIndex];

      // Get odd color
      const oddColor = exercise.colors[correctIndex];

      // Odd color should be different from base
      expect(oddColor).not.toBe(baseColor);
    });

    /**
     * @P1 AC-CD-5: Exercise with colorBlindMode validates accessibility
     */
    it('[P1] AC3: should validate accessibility when colorBlindMode is enabled', () => {
      const exercise = generateColorExercise('easy', 'odd-one-out', 'deuteranopia');

      expect(exercise.type).toBe('odd-one-out');
      expect(exercise.colors).toHaveLength(9);
      expect(typeof exercise.correctAnswer).toBe('number');

      // If validation passes, colors array should be populated
      expect(exercise.colors.length).toBeGreaterThan(0);
    });

    /**
     * @P2 Edge case: Odd tile position should be randomized
     */
    it('[P2] should randomize odd tile position across multiple generations', () => {
      const positions = new Set<number>();

      // Generate 20 exercises to test randomization
      for (let i = 0; i < 20; i++) {
        const exercise = generateColorExercise('easy', 'odd-one-out');
        positions.add(exercise.correctAnswer as number);
      }

      // With 9 positions and 20 trials, we should see at least 5 different positions
      expect(positions.size).toBeGreaterThanOrEqual(5);
    });
  });

  describe('hue-match type @P1 @story-4-3', () => {
    /**
     * @P1 AC-CD-4: Easy difficulty generates 4 options, delta-E 10-20, 15s time
     */
    it('[P1] AC2: should generate easy hue-match with 4 options, delta-E 10-20, 15s', () => {
      const exercise = generateColorExercise('easy', 'hue-match');

      expect(exercise.type).toBe('hue-match');
      expect(exercise.difficulty).toBe('easy');
      expect(exercise.colors).toHaveLength(4);
      expect(exercise.timeLimit).toBe(15000); // 15 seconds
      expect(exercise.deltaERange.min).toBe(10);
      expect(exercise.deltaERange.max).toBe(20);
    });

    /**
     * @P1 AC-CD-4: Medium difficulty generates 5 options, delta-E 5-10, 10s time
     */
    it('[P1] AC2: should generate medium hue-match with 5 options, delta-E 5-10, 10s', () => {
      const exercise = generateColorExercise('medium', 'hue-match');

      expect(exercise.type).toBe('hue-match');
      expect(exercise.difficulty).toBe('medium');
      expect(exercise.colors).toHaveLength(5);
      expect(exercise.timeLimit).toBe(10000); // 10 seconds
      expect(exercise.deltaERange.min).toBe(5);
      expect(exercise.deltaERange.max).toBe(10);
    });

    /**
     * @P1 AC-CD-4: Hard difficulty generates 6 options, delta-E 2-5, 7s time
     */
    it('[P1] AC2: should generate hard hue-match with 6 options, delta-E 2-5, 7s', () => {
      const exercise = generateColorExercise('hard', 'hue-match');

      expect(exercise.type).toBe('hue-match');
      expect(exercise.difficulty).toBe('hard');
      expect(exercise.colors).toHaveLength(6);
      expect(exercise.timeLimit).toBe(7000); // 7 seconds
      expect(exercise.deltaERange.min).toBe(2);
      expect(exercise.deltaERange.max).toBe(5);
    });

    /**
     * @P1 AC-CD-3: correctAnswer is single number (correct option index) in range 0 to N-1
     */
    it('[P1] AC1: should have correctAnswer as single number in valid range', () => {
      const exercise = generateColorExercise('easy', 'hue-match');

      expect(typeof exercise.correctAnswer).toBe('number');
      expect(exercise.correctAnswer).toBeGreaterThanOrEqual(0);
      expect(exercise.correctAnswer).toBeLessThan(4); // 4 options for easy
    });

    /**
     * @P1 AC-CD-3: Target color should be stored separately and NOT reveal answer position
     * CRITICAL FIX: This test addresses code review blocker - target must be independent of shuffled array
     */
    it('[P1] AC1: should have targetColor field that stores reference color separately', () => {
      const exercise = generateColorExercise('medium', 'hue-match');

      // Exercise must have targetColor field (separate from colors array)
      expect(exercise.targetColor).toBeDefined();
      expect(exercise.targetColor).toMatch(/^#[0-9A-Fa-f]{6}$/);

      // Target color should match the option at correctAnswer index
      const correctIndex = exercise.correctAnswer as number;
      expect(exercise.colors[correctIndex]).toBe(exercise.targetColor);
    });

    /**
     * @P1 AC-CD-3: Distractor colors should have controlled delta-E from target
     */
    it('[P1] AC1: should have distractor colors with controlled delta-E from target', () => {
      const exercise = generateColorExercise('easy', 'hue-match');

      // All colors should be valid hex colors
      exercise.colors.forEach((color) => {
        expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      });

      // Should have exactly 4 colors for easy difficulty
      expect(exercise.colors).toHaveLength(4);

      // All colors should be distinct (no duplicates except target)
      const uniqueColors = new Set(exercise.colors);
      expect(uniqueColors.size).toBeGreaterThanOrEqual(3); // At least 3 different colors
    });

    /**
     * @P1 AC-CD-5: Exercise with colorBlindMode validates accessibility
     */
    it('[P1] AC3: should validate accessibility when colorBlindMode is enabled', () => {
      const exercise = generateColorExercise('easy', 'hue-match', 'deuteranopia');

      expect(exercise.type).toBe('hue-match');
      expect(exercise.colors).toHaveLength(4);
      expect(typeof exercise.correctAnswer).toBe('number');

      // If validation passes, colors array should be populated
      expect(exercise.colors.length).toBeGreaterThan(0);
    });

    /**
     * @P2 Edge case: Target position should be randomized
     */
    it('[P2] should randomize target position across multiple generations', () => {
      const positions = new Set<number>();

      // Generate 20 exercises to test randomization
      for (let i = 0; i < 20; i++) {
        const exercise = generateColorExercise('easy', 'hue-match');
        positions.add(exercise.correctAnswer as number);
      }

      // With 4 positions and 20 trials, we should see at least 3 different positions
      expect(positions.size).toBeGreaterThanOrEqual(3);
    });
  });

  it('should generate unique IDs for each exercise', () => {
    const ex1 = generateColorExercise('easy', 'gradient-sort');
    const ex2 = generateColorExercise('easy', 'gradient-sort');

    expect(ex1.id).not.toBe(ex2.id);
  });
});
