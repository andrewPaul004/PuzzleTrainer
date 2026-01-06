/**
 * Mental Rotation Exercise Generator
 *
 * Generates mental rotation exercises for training spatial reasoning skills.
 * Follows the exercise generator pattern established in color-discrimination exercises.
 */

import type { RotationExercise, ShapeData } from './types';
import { ROTATION_DIFFICULTY_SAME_DIFFERENT } from './types';
import { getRandomShape } from './shapes';

/**
 * Generate a mental rotation exercise
 *
 * @param difficulty - Exercise difficulty level
 * @param type - Type of rotation exercise ('same-different' or 'angle-match')
 * @returns Generated rotation exercise
 */
export function generateRotationExercise(
  difficulty: 'easy' | 'medium' | 'hard',
  type: 'same-different' | 'angle-match' = 'same-different'
): RotationExercise {
  if (type === 'same-different') {
    return generateSameDifferentExercise(difficulty);
  }

  // angle-match will be implemented in Story 4.5
  throw new Error(`Unsupported exercise type: ${type}`);
}

/**
 * Generate a same/different exercise
 *
 * Workflow (from tech-spec-epic-4.md lines 278-295):
 * 1. Select random puzzle piece SVG (complexity based on difficulty)
 * 2. Rotation angle selected from difficulty angles
 * 3. If "same": rotate shapeA → shapeB (same path)
 * 4. If "different": mirror shapeA (scaleX(-1)) → shapeB
 * 5. User selects "Same" or "Different"
 * 6. Score: correct/incorrect (binary)
 *
 * @param difficulty - Exercise difficulty level
 * @returns Generated same/different exercise
 */
function generateSameDifferentExercise(difficulty: 'easy' | 'medium' | 'hard'): RotationExercise {
  // Get difficulty configuration
  const config = ROTATION_DIFFICULTY_SAME_DIFFERENT[difficulty];

  // Select random shape from difficulty tier
  const shape = getRandomShape(config.shapeComplexity);

  // Select random rotation angle from difficulty range
  const rotationAngle = config.angles[Math.floor(Math.random() * config.angles.length)];

  // 50/50 same vs different distribution
  const isSame = Math.random() < 0.5;

  // Shape A: base shape with no rotation or mirroring
  const shapeA: ShapeData = {
    svgPath: shape.svgPath,
    rotation: 0,
    isMirrored: false,
  };

  // Shape B: rotated and optionally mirrored
  const shapeB: ShapeData = {
    svgPath: shape.svgPath,
    rotation: rotationAngle,
    isMirrored: !isSame, // If different, mirror the shape
  };

  return {
    id: crypto.randomUUID(),
    type: 'same-different',
    difficulty,
    shapeA,
    shapeB,
    correctAnswer: isSame ? 'same' : 'different',
    rotationAngle,
    timeLimit: config.timeLimit,
  };
}
