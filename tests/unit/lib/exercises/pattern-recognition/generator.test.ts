/**
 * Unit Tests for Fragment Matching Generator
 * Story 3.5: Pattern Recognition - Fragment Matching Exercise
 *
 * RED PHASE: These tests will fail until implementation is created
 *
 * Tests validate:
 * - AC1-AC7: Exercise structure, difficulty scaling, variety
 * - Exercise generation with correct types
 * - Difficulty-based time limits and distractor counts
 * - Procedural variety (no repetitive exercises)
 *
 * @priority P1 (Core business logic - ATDD)
 */

import { describe, it, expect } from 'vitest';
import { generateFragmentMatching } from '@/lib/exercises/pattern-recognition/generator';

describe('Pattern Recognition - Fragment Matching Generator (TDD RED PHASE)', () => {
  describe('Exercise Structure Validation (AC1, AC2, AC3)', () => {
    it('should generate valid exercise with all required fields', async () => {
      // RED: This will fail - no implementation exists yet
      const exercise = await generateFragmentMatching('easy');

      expect(exercise).toMatchObject({
        type: 'fragment-matching',
        targetFragment: expect.any(String),
        options: expect.any(Array),
        correctIndex: expect.any(Number),
        timeLimit: expect.any(Number),
        difficulty: 'easy',
      });
    });

    it('should generate 4 options for easy difficulty (3 distractors + 1 correct)', async () => {
      const exercise = await generateFragmentMatching('easy');
      expect(exercise.options).toHaveLength(4);
    });

    it('should generate 5 options for medium difficulty (4 distractors + 1 correct)', async () => {
      const exercise = await generateFragmentMatching('medium');
      expect(exercise.options).toHaveLength(5);
    });

    it('should generate 6 options for hard difficulty (5 distractors + 1 correct)', async () => {
      const exercise = await generateFragmentMatching('hard');
      expect(exercise.options).toHaveLength(6);
    });

    it('should have correctIndex within options array bounds', async () => {
      const exercise = await generateFragmentMatching('medium');

      expect(exercise.correctIndex).toBeGreaterThanOrEqual(0);
      expect(exercise.correctIndex).toBeLessThan(exercise.options.length);
    });

    it('should have unique option IDs', async () => {
      const exercise = await generateFragmentMatching('hard');

      const ids = exercise.options.map(opt => opt.id);
      const uniqueIds = new Set(ids);

      expect(uniqueIds.size).toBe(ids.length);
    });
  });

  describe('Difficulty Time Limits (AC5, AC6)', () => {
    it('should set 15 second time limit for easy difficulty', async () => {
      const exercise = await generateFragmentMatching('easy');
      expect(exercise.timeLimit).toBe(15);
    });

    it('should set 10 second time limit for medium difficulty', async () => {
      const exercise = await generateFragmentMatching('medium');
      expect(exercise.timeLimit).toBe(10);
    });

    it('should set 5 second time limit for hard difficulty', async () => {
      const exercise = await generateFragmentMatching('hard');
      expect(exercise.timeLimit).toBe(5);
    });
  });

  describe('Procedural Variety (AC7)', () => {
    it('should return different targetFragments across multiple calls', async () => {
      const fragments = await Promise.all([
        generateFragmentMatching('medium'),
        generateFragmentMatching('medium'),
        generateFragmentMatching('medium'),
        generateFragmentMatching('medium'),
        generateFragmentMatching('medium'),
      ]);

      const uniqueFragments = new Set(fragments.map(f => f.targetFragment));

      // At least 2 different fragments in 5 generations
      expect(uniqueFragments.size).toBeGreaterThan(1);
    }, 30000); // Increased timeout for multiple image generations

    it('should vary correctIndex positions (shuffling works)', async () => {
      const exercises = await Promise.all(
        Array(10).fill(null).map(() => generateFragmentMatching('easy'))
      );

      const correctIndices = exercises.map(e => e.correctIndex);
      const uniqueIndices = new Set(correctIndices);

      // Should have at least 2 different positions in 10 tries
      expect(uniqueIndices.size).toBeGreaterThan(1);
    }, 30000); // Increased timeout for multiple image generations

    it('should not repeat the same source image consecutively', async () => {
      const exercises = [];

      for (let i = 0; i < 6; i++) {
        exercises.push(await generateFragmentMatching('easy'));
      }

      // Check no back-to-back duplicates
      let hasConsecutiveDuplicate = false;
      for (let i = 1; i < exercises.length; i++) {
        if (exercises[i].targetFragment === exercises[i - 1].targetFragment) {
          hasConsecutiveDuplicate = true;
          break;
        }
      }

      expect(hasConsecutiveDuplicate).toBe(false);
    }, 30000); // Increased timeout for multiple image generations
  });

  describe('Data Integrity', () => {
    it('should return data URLs for targetFragment', async () => {
      const exercise = await generateFragmentMatching('easy');

      expect(typeof exercise.targetFragment).toBe('string');
      expect(exercise.targetFragment.length).toBeGreaterThan(0);
      expect(exercise.targetFragment.startsWith('data:image')).toBe(true);
    }, 15000); // Increased timeout for image generation

    it('should return data URLs for all option imageUrls', async () => {
      const exercise = await generateFragmentMatching('medium');

      exercise.options.forEach(option => {
        expect(typeof option.imageUrl).toBe('string');
        expect(option.imageUrl.length).toBeGreaterThan(0);
        expect(option.imageUrl.startsWith('data:image')).toBe(true);
      });
    }, 15000); // Increased timeout for image generation

    it('should have valid FragmentOption structure for all options', async () => {
      const exercise = await generateFragmentMatching('hard');

      exercise.options.forEach(option => {
        expect(option).toHaveProperty('id');
        expect(option).toHaveProperty('imageUrl');
        expect(typeof option.id).toBe('string');
        expect(option.id.length).toBeGreaterThan(0);
      });
    }, 30000); // Increased timeout for hard difficulty (6 options)

    it('should not have duplicate option imageUrls', async () => {
      const exercise = await generateFragmentMatching('medium');

      const imageUrls = exercise.options.map(opt => opt.imageUrl);
      const uniqueUrls = new Set(imageUrls);

      expect(uniqueUrls.size).toBe(imageUrls.length);
    }, 30000); // Increased timeout for medium difficulty (5 options)
  });

  describe('Error Handling', () => {
    it('should throw error for invalid difficulty', async () => {
      // @ts-expect-error Testing runtime validation
      await expect(generateFragmentMatching('invalid')).rejects.toThrow();
    });

    it('should throw error for undefined difficulty', async () => {
      // @ts-expect-error Testing runtime validation
      await expect(generateFragmentMatching(undefined)).rejects.toThrow();
    });
  });
});
