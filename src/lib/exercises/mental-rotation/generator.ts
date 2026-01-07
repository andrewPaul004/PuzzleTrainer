/**
 * Mental Rotation Exercise Generator
 *
 * Generates mental rotation exercises for training spatial reasoning skills.
 * Follows the exercise generator pattern established in color-discrimination exercises.
 */

import type { RotationExercise, ShapeData } from './types';
import { ROTATION_DIFFICULTY_SAME_DIFFERENT, ROTATION_DIFFICULTY_ANGLE_MATCH } from './types';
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

  if (type === 'angle-match') {
    return generateAngleMatchExercise(difficulty);
  }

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

/**
 * Generate an angle-match exercise (Story 4.5)
 *
 * Workflow (from story 4-5):
 * 1. Select random puzzle piece SVG (complexity based on difficulty)
 * 2. Select target angle from difficulty range
 * 3. Generate N options (4/5/6 based on difficulty)
 * 4. One option matches target (same shape, target angle)
 * 5. Others are distractors (different shapes OR mirror images)
 * 6. Medium/Hard: Include mirror-image distractors (40% chance per distractor)
 * 7. User selects one of the options
 * 8. Score: correct index with partial credit for same shape/wrong angle
 *
 * @param difficulty - Exercise difficulty level
 * @returns Generated angle-match exercise
 */
function generateAngleMatchExercise(difficulty: 'easy' | 'medium' | 'hard'): RotationExercise {
  // Get difficulty configuration
  const config = ROTATION_DIFFICULTY_ANGLE_MATCH[difficulty];

  // Select random shape from difficulty tier
  const shape = getRandomShape(config.shapeComplexity);

  // Select random target angle from difficulty range
  const targetAngle = config.angles[Math.floor(Math.random() * config.angles.length)];

  // Generate options: 1 correct + (optionCount-1) distractors
  const options: ShapeData[] = [];
  const correctIndex = Math.floor(Math.random() * config.optionCount);

  for (let i = 0; i < config.optionCount; i++) {
    if (i === correctIndex) {
      // Correct option: same shape at target angle
      options.push({
        svgPath: shape.svgPath,
        rotation: targetAngle,
        isMirrored: false,
      });
    } else {
      // Distractor: different shape OR mirror
      const useMirror = config.includeMirrors && Math.random() < 0.4;

      if (useMirror) {
        // Mirror distractor: same shape, mirrored
        const distractorAngle = config.angles[Math.floor(Math.random() * config.angles.length)];
        options.push({
          svgPath: shape.svgPath,
          rotation: distractorAngle,
          isMirrored: true,
        });
      } else {
        // Shape distractor: different shape, any angle
        const distractorShape = getRandomShape(config.shapeComplexity);
        const distractorAngle = config.angles[Math.floor(Math.random() * config.angles.length)];
        options.push({
          svgPath: distractorShape.svgPath,
          rotation: distractorAngle,
          isMirrored: false,
        });
      }
    }
  }

  // Shape A: target shape at target angle
  const shapeA: ShapeData = {
    svgPath: shape.svgPath,
    rotation: targetAngle,
    isMirrored: false,
  };

  // Shape B: not used for angle-match
  const shapeB: ShapeData = {
    svgPath: '',
    rotation: 0,
    isMirrored: false,
  };

  return {
    id: crypto.randomUUID(),
    type: 'angle-match',
    difficulty,
    shapeA,
    shapeB,
    options,
    correctAnswer: correctIndex,
    rotationAngle: targetAngle,
    timeLimit: config.timeLimit,
  };
}
