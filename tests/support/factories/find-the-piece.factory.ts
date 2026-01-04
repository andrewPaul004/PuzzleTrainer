/**
 * Factory functions for Find the Piece exercise test data
 * Story 3.6: Pattern Recognition - Find the Piece Exercise
 *
 * Factories for:
 * - FindThePieceExercise test data
 * - Piece test data
 * - Difficulty-specific exercise variations
 */

import { faker } from '@faker-js/faker';

/**
 * Piece factory
 * Creates piece data for testing
 */
export interface Piece {
  id: string;
  imageUrl: string;
}

export const createPiece = (
  overrides: Partial<Piece> = {}
): Piece => ({
  id: faker.string.uuid(),
  imageUrl: `data:image/png;base64,${faker.string.alphanumeric(20)}`,
  ...overrides,
});

/**
 * Creates multiple pieces
 */
export const createPieces = (count: number): Piece[] =>
  Array.from({ length: count }, () => createPiece());

/**
 * FindThePieceExercise factory
 * Creates complete exercise data for testing
 */
export interface FindThePieceExercise {
  type: 'find-the-piece';
  targetPiece: string;
  field: {
    pieces: Piece[];
  };
  correctPieceId: string;
  timeLimit: number;
  difficulty: 'easy' | 'medium' | 'hard';
}

export const createFindThePieceExercise = (
  overrides: Partial<FindThePieceExercise> = {}
): FindThePieceExercise => {
  const difficulty = overrides.difficulty || 'easy';

  // Difficulty-based defaults
  const difficultyDefaults = {
    easy: { pieceCount: 6, timeLimit: 20 },
    medium: { pieceCount: 12, timeLimit: 12 },
    hard: { pieceCount: 25, timeLimit: 5 },
  };

  const defaults = difficultyDefaults[difficulty];
  const pieceCount = overrides.field?.pieces.length || defaults.pieceCount;

  // Create pieces, ensuring one is the correct answer
  let pieces = overrides.field?.pieces || createPieces(pieceCount);
  const correctPieceId = overrides.correctPieceId || pieces[0]?.id || faker.string.uuid();

  // Ensure correct piece is in the field
  if (!pieces.find(p => p.id === correctPieceId)) {
    pieces = [{ id: correctPieceId, imageUrl: `data:image/png;base64,${faker.string.alphanumeric(20)}` }, ...pieces.slice(1)];
  }

  return {
    type: 'find-the-piece',
    targetPiece: `data:image/png;base64,${faker.string.alphanumeric(30)}`,
    field: { pieces },
    correctPieceId,
    timeLimit: defaults.timeLimit,
    difficulty,
    ...overrides,
  };
};

/**
 * Creates easy difficulty exercise
 */
export const createEasyFindThePieceExercise = (): FindThePieceExercise =>
  createFindThePieceExercise({ difficulty: 'easy' });

/**
 * Creates medium difficulty exercise
 */
export const createMediumFindThePieceExercise = (): FindThePieceExercise =>
  createFindThePieceExercise({ difficulty: 'medium' });

/**
 * Creates hard difficulty exercise
 */
export const createHardFindThePieceExercise = (): FindThePieceExercise =>
  createFindThePieceExercise({ difficulty: 'hard' });

/**
 * Creates exercise with specific correct answer
 */
export const createFindThePieceExerciseWithCorrectAnswer = (
  correctPieceId: string
): FindThePieceExercise =>
  createFindThePieceExercise({ correctPieceId });

/**
 * Creates exercise with exact piece count
 */
export const createFindThePieceExerciseWithPieceCount = (
  count: number,
  difficulty: 'easy' | 'medium' | 'hard' = 'medium'
): FindThePieceExercise => {
  const pieces = createPieces(count);
  const correctPieceId = pieces[Math.floor(count / 2)].id; // Put correct answer in middle
  return createFindThePieceExercise({
    field: { pieces },
    correctPieceId,
    difficulty
  });
};
