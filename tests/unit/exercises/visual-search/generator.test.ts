/**
 * @vitest-environment node
 */

import { describe, it, expect } from 'vitest';
import { generateTargetFindingExercise, generateVisualSearchExercise } from '@/lib/exercises/visual-search/generator';

describe('Visual Search Generator', () => {
  describe('generateTargetFindingExercise', () => {
    describe('Easy difficulty', () => {
      it('should generate 10-20 items total', () => {
        const exercise = generateTargetFindingExercise('easy');
        const totalItems = exercise.targets.length + exercise.distractors.length;
        expect(totalItems).toBeGreaterThanOrEqual(10);
        expect(totalItems).toBeLessThanOrEqual(20);
      });

      it('should generate exactly 1 target', () => {
        const exercise = generateTargetFindingExercise('easy');
        expect(exercise.targets).toHaveLength(1);
      });

      it('should have 20s (20000ms) time limit', () => {
        const exercise = generateTargetFindingExercise('easy');
        expect(exercise.timeLimit).toBe(20000);
      });

      it('should have field size 600x400', () => {
        const exercise = generateTargetFindingExercise('easy');
        expect(exercise.fieldSize).toEqual({ width: 600, height: 400 });
      });
    });

    describe('Medium difficulty', () => {
      it('should generate 30-50 items total', () => {
        const exercise = generateTargetFindingExercise('medium');
        const totalItems = exercise.targets.length + exercise.distractors.length;
        expect(totalItems).toBeGreaterThanOrEqual(30);
        expect(totalItems).toBeLessThanOrEqual(50);
      });

      it('should generate exactly 2 targets', () => {
        const exercise = generateTargetFindingExercise('medium');
        expect(exercise.targets).toHaveLength(2);
      });

      it('should have 25s (25000ms) time limit', () => {
        const exercise = generateTargetFindingExercise('medium');
        expect(exercise.timeLimit).toBe(25000);
      });

      it('should have field size 800x600', () => {
        const exercise = generateTargetFindingExercise('medium');
        expect(exercise.fieldSize).toEqual({ width: 800, height: 600 });
      });
    });

    describe('Hard difficulty', () => {
      it('should generate 60-100 items total', () => {
        const exercise = generateTargetFindingExercise('hard');
        const totalItems = exercise.targets.length + exercise.distractors.length;
        expect(totalItems).toBeGreaterThanOrEqual(60);
        expect(totalItems).toBeLessThanOrEqual(100);
      });

      it('should generate exactly 3 targets', () => {
        const exercise = generateTargetFindingExercise('hard');
        expect(exercise.targets).toHaveLength(3);
      });

      it('should have 30s (30000ms) time limit', () => {
        const exercise = generateTargetFindingExercise('hard');
        expect(exercise.timeLimit).toBe(30000);
      });

      it('should have field size 1000x800', () => {
        const exercise = generateTargetFindingExercise('hard');
        expect(exercise.fieldSize).toEqual({ width: 1000, height: 800 });
      });
    });

    describe('Target properties', () => {
      it('should have all target items with same shape and color', () => {
        const exercise = generateTargetFindingExercise('medium');
        const firstTarget = exercise.targets[0];

        exercise.targets.forEach(target => {
          expect(target.shape).toBe(firstTarget.shape);
          expect(target.color).toBe(firstTarget.color);
        });
      });

      it('should have distractor items that do NOT match target (different shape OR color)', () => {
        const exercise = generateTargetFindingExercise('easy');
        const target = exercise.targets[0];

        exercise.distractors.forEach(distractor => {
          const matches = distractor.shape === target.shape && distractor.color === target.color;
          expect(matches).toBe(false);
        });
      });

      it('should set correctAnswers to indices of targets (0 to targetCount-1)', () => {
        const exercise = generateTargetFindingExercise('medium');
        expect(exercise.correctAnswers).toEqual([0, 1]);
      });

      it('should generate target description like "Find all <color> <shape>s"', () => {
        const exercise = generateTargetFindingExercise('easy');
        expect(exercise.targetDescription).toMatch(/^Find all .+ (circle|square|triangle|diamond)s$/);
      });
    });

    describe('Item validation', () => {
      it('should assign unique IDs to all items', () => {
        const exercise = generateTargetFindingExercise('medium');
        const allItems = [...exercise.targets, ...exercise.distractors];
        const ids = allItems.map(item => item.id);
        const uniqueIds = new Set(ids);

        expect(uniqueIds.size).toBe(ids.length);
      });

      it('should position items within field bounds (x: 0-100, y: 0-100)', () => {
        const exercise = generateTargetFindingExercise('easy');
        const allItems = [...exercise.targets, ...exercise.distractors];

        allItems.forEach(item => {
          expect(item.x).toBeGreaterThanOrEqual(0);
          expect(item.x).toBeLessThanOrEqual(100);
          expect(item.y).toBeGreaterThanOrEqual(0);
          expect(item.y).toBeLessThanOrEqual(100);
        });
      });

      it('should set item sizes between 32-48px', () => {
        const exercise = generateTargetFindingExercise('medium');
        const allItems = [...exercise.targets, ...exercise.distractors];

        allItems.forEach(item => {
          expect(item.size).toBeGreaterThanOrEqual(32);
          expect(item.size).toBeLessThanOrEqual(48);
        });
      });
    });

    describe('Exercise structure', () => {
      it('should have type "target-finding"', () => {
        const exercise = generateTargetFindingExercise('easy');
        expect(exercise.type).toBe('target-finding');
      });

      it('should have correct difficulty property', () => {
        const easyEx = generateTargetFindingExercise('easy');
        const mediumEx = generateTargetFindingExercise('medium');
        const hardEx = generateTargetFindingExercise('hard');

        expect(easyEx.difficulty).toBe('easy');
        expect(mediumEx.difficulty).toBe('medium');
        expect(hardEx.difficulty).toBe('hard');
      });

      it('should have a unique ID', () => {
        const ex1 = generateTargetFindingExercise('easy');
        const ex2 = generateTargetFindingExercise('easy');

        expect(ex1.id).not.toBe(ex2.id);
      });
    });
  });

  describe('generateVisualSearchExercise', () => {
    it('should generate target-finding exercise when type is "target-finding"', () => {
      const exercise = generateVisualSearchExercise('medium', 'target-finding');
      expect(exercise.type).toBe('target-finding');
      expect(exercise.targets.length).toBe(2);
    });

    it('should default to target-finding if no type provided', () => {
      const exercise = generateVisualSearchExercise('easy');
      expect(exercise.type).toBe('target-finding');
    });
  });
});
