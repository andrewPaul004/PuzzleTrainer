/**
 * Type definitions for Color Discrimination exercises
 */

export type ColorDifficulty = 'easy' | 'medium' | 'hard';

export type ColorExerciseType = 'gradient-sort' | 'odd-one-out' | 'hue-match';

export type ColorBlindMode = 'none' | 'deuteranopia' | 'protanopia' | 'tritanopia';

export interface ColorExercise {
  id: string;
  type: ColorExerciseType;
  difficulty: ColorDifficulty;
  colors: string[]; // Hex color array
  correctAnswer: number[] | number; // Index(es) of correct color(s)
  targetColor?: string; // Optional: For hue-match, stores reference color separate from shuffled options
  timeLimit: number; // Milliseconds
  deltaERange: { min: number; max: number };
}

export interface ColorDifficultyConfig {
  deltaE: { min: number; max: number };
  count: number | { min: number; max: number };
  timeLimit: number; // Milliseconds
}

export const COLOR_DIFFICULTY: Record<ColorDifficulty, ColorDifficultyConfig> = {
  easy: {
    deltaE: { min: 10, max: 20 },
    count: 5,
    timeLimit: 20000, // 20 seconds
  },
  medium: {
    deltaE: { min: 5, max: 10 },
    count: { min: 6, max: 7 },
    timeLimit: 15000, // 15 seconds
  },
  hard: {
    deltaE: { min: 2, max: 5 },
    count: 8,
    timeLimit: 10000, // 10 seconds
  },
};

// Odd-one-out specific difficulty configuration (AC-CD-4)
export const COLOR_DIFFICULTY_ODD_OUT: Record<ColorDifficulty, ColorDifficultyConfig> = {
  easy: {
    deltaE: { min: 10, max: 20 },
    count: 9,
    timeLimit: 10000, // 10 seconds
  },
  medium: {
    deltaE: { min: 5, max: 10 },
    count: 12,
    timeLimit: 7000, // 7 seconds
  },
  hard: {
    deltaE: { min: 2, max: 5 },
    count: 16,
    timeLimit: 5000, // 5 seconds
  },
};

// Hue-match specific difficulty configuration (AC-CD-4, Story 4.3)
export const COLOR_DIFFICULTY_HUE_MATCH: Record<ColorDifficulty, ColorDifficultyConfig> = {
  easy: {
    deltaE: { min: 10, max: 20 },
    count: 4,
    timeLimit: 15000, // 15 seconds
  },
  medium: {
    deltaE: { min: 5, max: 10 },
    count: 5,
    timeLimit: 10000, // 10 seconds
  },
  hard: {
    deltaE: { min: 2, max: 5 },
    count: 6,
    timeLimit: 7000, // 7 seconds
  },
};

export interface ColorResponse {
  score: number; // 0-100
  correct: boolean;
  partialCredit?: number; // 0-1 for gradient sort
  responseTime: number; // Milliseconds
}
