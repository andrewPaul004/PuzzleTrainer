/**
 * Visual Search Exercise Types
 *
 * Defines interfaces and constants for visual search exercises including
 * target finding and color hunt variants.
 */

export interface SearchItem {
  id: string;
  x: number; // Position X (0-100% of field width)
  y: number; // Position Y (0-100% of field height)
  color: string; // Hex color
  shape: 'circle' | 'square' | 'triangle' | 'diamond';
  size: number; // Base size in px
}

export interface VisualSearchExercise {
  id: string;
  type: 'target-finding' | 'color-hunt';
  difficulty: 'easy' | 'medium' | 'hard';
  targets: SearchItem[]; // Items to find
  distractors: SearchItem[]; // Non-target items
  fieldSize: { width: number; height: number }; // px
  correctAnswers: number[]; // Indices of targets in combined array
  timeLimit: number; // milliseconds
  targetDescription: string; // e.g., "Find all red circles"
}

export const SEARCH_DIFFICULTY = {
  easy: {
    itemCount: { min: 10, max: 20 },
    targetCount: 1,
    timeLimit: 20000,
    fieldSize: { width: 600, height: 400 },
  },
  medium: {
    itemCount: { min: 30, max: 50 },
    targetCount: 2,
    timeLimit: 25000,
    fieldSize: { width: 800, height: 600 },
  },
  hard: {
    itemCount: { min: 60, max: 100 },
    targetCount: 3,
    timeLimit: 30000,
    fieldSize: { width: 1000, height: 800 },
  },
} as const;
