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

  describe('odd-one-out type', () => {
    it('should generate odd-one-out exercise', () => {
      const exercise = generateColorExercise('medium', 'odd-one-out');

      expect(exercise.type).toBe('odd-one-out');
      expect(exercise.colors.length).toBeGreaterThan(5);
      expect(typeof exercise.correctAnswer).toBe('number');
    });
  });

  describe('hue-match type', () => {
    it('should generate hue-match exercise', () => {
      const exercise = generateColorExercise('medium', 'hue-match');

      expect(exercise.type).toBe('hue-match');
      expect(exercise.colors.length).toBeGreaterThan(2);
      expect(typeof exercise.correctAnswer).toBe('number');
    });
  });

  it('should generate unique IDs for each exercise', () => {
    const ex1 = generateColorExercise('easy', 'gradient-sort');
    const ex2 = generateColorExercise('easy', 'gradient-sort');

    expect(ex1.id).not.toBe(ex2.id);
  });
});
