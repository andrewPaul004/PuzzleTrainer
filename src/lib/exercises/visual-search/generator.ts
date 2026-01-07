/**
 * Visual Search Exercise Generator
 *
 * Generates target-finding and color-hunt exercises with configurable difficulty.
 * Uses pure functions for deterministic, testable exercise creation.
 */

import type { VisualSearchExercise, SearchItem } from './types';
import { SEARCH_DIFFICULTY } from './types';

const SHAPES = ['circle', 'square', 'triangle', 'diamond'] as const;
const COLORS = [
  '#ef4444', // red
  '#3b82f6', // blue
  '#10b981', // green
  '#f59e0b', // amber
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#14b8a6', // teal
  '#f97316', // orange
] as const;

/**
 * Generate a random integer between min and max (inclusive)
 */
function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Select a random shape from available shapes
 */
function randomShape(): typeof SHAPES[number] {
  return SHAPES[Math.floor(Math.random() * SHAPES.length)];
}

/**
 * Select a random color from available colors
 */
function randomColor(): string {
  return COLORS[Math.floor(Math.random() * COLORS.length)];
}

/**
 * Check if two items overlap (simple overlap detection based on distance)
 */
function itemsOverlap(item1: SearchItem, item2: SearchItem, minDistance: number = 10): boolean {
  const dx = Math.abs(item1.x - item2.x);
  const dy = Math.abs(item1.y - item2.y);
  const distance = Math.sqrt(dx * dx + dy * dy);
  return distance < minDistance;
}

/**
 * Generate position ensuring minimum spacing from existing items
 */
function generateNonOverlappingPosition(
  existingItems: SearchItem[],
  maxAttempts: number = 100
): { x: number; y: number } {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const position = {
      x: Math.random() * 100,
      y: Math.random() * 100,
    };

    // Create a temporary item to check overlap
    const tempItem: SearchItem = {
      id: 'temp',
      x: position.x,
      y: position.y,
      color: '#000000',
      shape: 'circle',
      size: 40,
    };

    // Check if this position overlaps with any existing item
    const overlaps = existingItems.some(item => itemsOverlap(tempItem, item));

    if (!overlaps) {
      return position;
    }
  }

  // If we couldn't find a non-overlapping position after max attempts,
  // return a random position anyway
  return {
    x: Math.random() * 100,
    y: Math.random() * 100,
  };
}

/**
 * Generate a target-finding exercise
 *
 * Creates a cluttered field with target items (same shape + color) hidden among
 * distractors (different shape OR color).
 */
export function generateTargetFindingExercise(
  difficulty: 'easy' | 'medium' | 'hard'
): VisualSearchExercise {
  const config = SEARCH_DIFFICULTY[difficulty];

  // 1. Select target properties (shape + color)
  const targetShape = randomShape();
  const targetColor = randomColor();

  // 2. Generate N target items with target properties
  const targets: SearchItem[] = [];
  const allItems: SearchItem[] = []; // Track all items for overlap detection

  for (let i = 0; i < config.targetCount; i++) {
    const position = generateNonOverlappingPosition(allItems);
    const target: SearchItem = {
      id: crypto.randomUUID(),
      x: position.x,
      y: position.y,
      color: targetColor,
      shape: targetShape,
      size: 32 + Math.random() * 16, // 32-48px
    };
    targets.push(target);
    allItems.push(target);
  }

  // 3. Generate distractor items (similar but not matching)
  const itemCount = randomInt(config.itemCount.min, config.itemCount.max);
  const distractorCount = itemCount - targets.length;
  const distractors: SearchItem[] = [];

  for (let i = 0; i < distractorCount; i++) {
    // Create similar but NOT matching item
    let shape = randomShape();
    let color = randomColor();

    // Ensure distractors don't match target (different shape OR color)
    while (shape === targetShape && color === targetColor) {
      if (Math.random() < 0.5) {
        shape = randomShape();
      } else {
        color = randomColor();
      }
    }

    const position = generateNonOverlappingPosition(allItems);
    const distractor: SearchItem = {
      id: crypto.randomUUID(),
      x: position.x,
      y: position.y,
      color,
      shape,
      size: 32 + Math.random() * 16,
    };
    distractors.push(distractor);
    allItems.push(distractor);
  }

  // 4. Combine and create exercise
  // Targets first, then distractors, so correctAnswers = [0, 1, 2, ...]
  const correctAnswers = targets.map((_, idx) => idx);

  return {
    id: crypto.randomUUID(),
    type: 'target-finding',
    difficulty,
    targets,
    distractors,
    fieldSize: config.fieldSize,
    correctAnswers,
    timeLimit: config.timeLimit,
    targetDescription: `Find all ${targetColor} ${targetShape}s`,
  };
}

/**
 * Get target count for color hunt exercises based on difficulty
 * AC-VS-3: Easy: 1-2 targets, Medium: 3-5 targets, Hard: 6-10 targets
 */
function getColorHuntTargetCount(difficulty: 'easy' | 'medium' | 'hard'): number {
  switch (difficulty) {
    case 'easy':
      return randomInt(1, 2);
    case 'medium':
      return randomInt(3, 5);
    case 'hard':
      return randomInt(6, 10);
  }
}

/**
 * Map hex color to readable color name for instructions
 */
function getColorName(hexColor: string): string {
  const colorMap: Record<string, string> = {
    '#ef4444': 'red',
    '#3b82f6': 'blue',
    '#10b981': 'green',
    '#f59e0b': 'yellow',  // amber -> yellow for user-friendly naming
    '#8b5cf6': 'purple',
    '#ec4899': 'pink',
    '#14b8a6': 'cyan',
    '#f97316': 'orange',
  };

  return colorMap[hexColor.toLowerCase()] || 'colored';
}

/**
 * Generate a color-hunt exercise
 *
 * Creates a cluttered field with target items (same color, any shape) hidden among
 * distractors (different colors, any shape).
 *
 * AC-VS-2: Color target hunts with "Find all [color] items" instruction
 * AC-VS-3: Difficulty scales via target count (1-2, 3-5, 6-10) and field size
 */
export function generateColorHuntExercise(
  difficulty: 'easy' | 'medium' | 'hard'
): VisualSearchExercise {
  const config = SEARCH_DIFFICULTY[difficulty];

  // 1. Select target color
  const targetColor = randomColor();

  // 2. Generate target items (N based on difficulty)
  const targetCount = getColorHuntTargetCount(difficulty);
  const targets: SearchItem[] = [];
  const allItems: SearchItem[] = []; // Track all items for overlap detection

  for (let i = 0; i < targetCount; i++) {
    const position = generateNonOverlappingPosition(allItems);
    const target: SearchItem = {
      id: crypto.randomUUID(),
      x: position.x,
      y: position.y,
      color: targetColor,
      shape: randomShape(), // Any shape (color-only matching)
      size: 32 + Math.random() * 16, // 32-48px
    };
    targets.push(target);
    allItems.push(target);
  }

  // 3. Generate distractor items with DIFFERENT colors
  const itemCount = randomInt(config.itemCount.min, config.itemCount.max);
  const distractorCount = itemCount - targets.length;
  const distractors: SearchItem[] = [];

  for (let i = 0; i < distractorCount; i++) {
    // Generate color that's different from target
    let color = randomColor();
    while (color === targetColor) {
      color = randomColor();
    }

    const position = generateNonOverlappingPosition(allItems);
    const distractor: SearchItem = {
      id: crypto.randomUUID(),
      x: position.x,
      y: position.y,
      color,
      shape: randomShape(), // Any shape
      size: 32 + Math.random() * 16,
    };
    distractors.push(distractor);
    allItems.push(distractor);
  }

  // 4. Combine and create exercise
  // Targets first, then distractors, so correctAnswers = [0, 1, 2, ...]
  const correctAnswers = targets.map((_, idx) => idx);

  return {
    id: crypto.randomUUID(),
    type: 'color-hunt',
    difficulty,
    targets,
    distractors,
    fieldSize: config.fieldSize,
    correctAnswers,
    timeLimit: config.timeLimit,
    targetDescription: `Find all ${getColorName(targetColor)} items`,
  };
}

/**
 * Main generator function with type switch
 */
export function generateVisualSearchExercise(
  difficulty: 'easy' | 'medium' | 'hard',
  type?: 'target-finding' | 'color-hunt'
): VisualSearchExercise {
  const exerciseType = type || 'target-finding';

  switch (exerciseType) {
    case 'target-finding':
      return generateTargetFindingExercise(difficulty);
    case 'color-hunt':
      return generateColorHuntExercise(difficulty);
    default:
      return generateTargetFindingExercise(difficulty);
  }
}
