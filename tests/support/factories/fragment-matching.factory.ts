/**
 * Factory functions for Fragment Matching exercise test data
 * Story 3.5: Pattern Recognition - Fragment Matching Exercise
 *
 * Factories for:
 * - FragmentMatchingExercise test data
 * - FragmentOption test data
 */

import { faker } from '@faker-js/faker';

/**
 * FragmentOption factory
 * Creates fragment option data for testing
 */
export interface FragmentOption {
  id: string;
  imageUrl: string;
}

export const createFragmentOption = (
  overrides: Partial<FragmentOption> = {}
): FragmentOption => ({
  id: faker.string.uuid(),
  imageUrl: `data:image/png;base64,${faker.string.alphanumeric(20)}`,
  ...overrides,
});

/**
 * Creates multiple fragment options
 */
export const createFragmentOptions = (count: number): FragmentOption[] =>
  Array.from({ length: count }, () => createFragmentOption());

/**
 * FragmentMatchingExercise factory
 * Creates complete exercise data for testing
 */
export interface FragmentMatchingExercise {
  type: 'fragment-matching';
  targetFragment: string;
  options: FragmentOption[];
  correctIndex: number;
  timeLimit: number;
  difficulty: 'easy' | 'medium' | 'hard';
}

export const createFragmentMatchingExercise = (
  overrides: Partial<FragmentMatchingExercise> = {}
): FragmentMatchingExercise => {
  const difficulty = overrides.difficulty || 'easy';

  // Difficulty-based defaults
  const difficultyDefaults = {
    easy: { optionCount: 4, timeLimit: 15 },
    medium: { optionCount: 5, timeLimit: 10 },
    hard: { optionCount: 6, timeLimit: 5 },
  };

  const defaults = difficultyDefaults[difficulty];
  const optionCount = overrides.options?.length || defaults.optionCount;
  const options = overrides.options || createFragmentOptions(optionCount);
  const correctIndex = overrides.correctIndex ?? faker.number.int({ min: 0, max: options.length - 1 });

  return {
    type: 'fragment-matching',
    targetFragment: `data:image/png;base64,${faker.string.alphanumeric(30)}`,
    options,
    correctIndex,
    timeLimit: defaults.timeLimit,
    difficulty,
    ...overrides,
  };
};

/**
 * Creates easy difficulty exercise
 */
export const createEasyFragmentExercise = (): FragmentMatchingExercise =>
  createFragmentMatchingExercise({ difficulty: 'easy' });

/**
 * Creates medium difficulty exercise
 */
export const createMediumFragmentExercise = (): FragmentMatchingExercise =>
  createFragmentMatchingExercise({ difficulty: 'medium' });

/**
 * Creates hard difficulty exercise
 */
export const createHardFragmentExercise = (): FragmentMatchingExercise =>
  createFragmentMatchingExercise({ difficulty: 'hard' });

/**
 * Creates exercise with specific correct answer
 */
export const createFragmentExerciseWithCorrectAnswer = (
  correctIndex: number
): FragmentMatchingExercise =>
  createFragmentMatchingExercise({ correctIndex });
