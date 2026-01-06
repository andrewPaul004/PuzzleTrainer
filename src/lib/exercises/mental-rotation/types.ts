/**
 * Mental Rotation Exercise Types
 *
 * Data structures for mental rotation exercises that test spatial reasoning
 * through shape rotation and mirroring tasks.
 */

/**
 * Shape data for mental rotation exercises
 */
export interface ShapeData {
  /** Path to the SVG file in public/shapes/ */
  svgPath: string;
  /** Rotation angle in degrees (0-360) */
  rotation: number;
  /** Whether the shape is mirrored (scaleX(-1)) */
  isMirrored: boolean;
}

/**
 * Mental rotation exercise structure
 */
export interface RotationExercise {
  /** Unique exercise identifier */
  id: string;
  /** Type of rotation exercise */
  type: 'same-different' | 'angle-match';
  /** Difficulty level */
  difficulty: 'easy' | 'medium' | 'hard';
  /** First shape to compare */
  shapeA: ShapeData;
  /** Second shape to compare */
  shapeB: ShapeData;
  /** Additional shape options (for angle-match type) */
  options?: ShapeData[];
  /** Correct answer: 'same'|'different' for same-different, index for angle-match */
  correctAnswer: 'same' | 'different' | number;
  /** Rotation angle applied (in degrees) */
  rotationAngle: number;
  /** Time limit for the exercise in milliseconds */
  timeLimit: number;
}

/**
 * Difficulty configuration for same/different exercises
 *
 * Based on research (docs/epic-4-prep/mental-rotation-research.md):
 * - Easy: 0-90° rotations, simple shapes (5-8 vertices), 15s time limit
 * - Medium: 90-180° rotations, moderate complexity (8-12 vertices), 10s time limit
 * - Hard: 0-360° rotations, intricate shapes (12-20 vertices), 7s time limit
 */
export const ROTATION_DIFFICULTY_SAME_DIFFERENT = {
  easy: {
    angles: [0, 30, 60, 90],
    shapeComplexity: 'easy' as const,
    timeLimit: 15000, // 15 seconds
  },
  medium: {
    angles: [90, 120, 150, 180],
    shapeComplexity: 'medium' as const,
    timeLimit: 10000, // 10 seconds
  },
  hard: {
    // 0-360° in 15° steps
    angles: Array.from({ length: 24 }, (_, i) => i * 15),
    shapeComplexity: 'hard' as const,
    timeLimit: 7000, // 7 seconds
  },
} as const;

/**
 * Difficulty configuration for angle-match exercises (Story 4.5)
 * Placeholder for future implementation
 */
export const ROTATION_DIFFICULTY_ANGLE_MATCH = {
  easy: {
    angles: [0, 45, 90, 135, 180],
    shapeComplexity: 'easy' as const,
    optionCount: 4,
    timeLimit: 20000,
  },
  medium: {
    angles: [0, 30, 60, 90, 120, 150, 180],
    shapeComplexity: 'medium' as const,
    optionCount: 5,
    timeLimit: 15000,
  },
  hard: {
    angles: Array.from({ length: 24 }, (_, i) => i * 15),
    shapeComplexity: 'hard' as const,
    optionCount: 6,
    timeLimit: 10000,
  },
} as const;
