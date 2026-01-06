/**
 * Shape Library Utilities for Mental Rotation Exercises
 *
 * Provides functions to select random puzzle piece shapes categorized by difficulty.
 */

/**
 * Shape metadata
 */
interface ShapeMetadata {
  svgPath: string;
  complexity: 'easy' | 'medium' | 'hard';
  vertexCount: number;
}

/**
 * Available shape files organized by difficulty
 */
const SHAPE_LIBRARY: Record<'easy' | 'medium' | 'hard', string[]> = {
  easy: [
    '/shapes/easy/easy-1.svg', // 6 vertices
    '/shapes/easy/easy-2.svg', // 7 vertices
    '/shapes/easy/easy-3.svg', // 6 vertices
    '/shapes/easy/easy-4.svg', // 8 vertices
    '/shapes/easy/easy-5.svg', // 6 vertices
  ],
  medium: [
    '/shapes/medium/medium-1.svg', // 10 vertices
    '/shapes/medium/medium-2.svg', // 9 vertices
    '/shapes/medium/medium-3.svg', // 11 vertices
    '/shapes/medium/medium-4.svg', // 12 vertices
    '/shapes/medium/medium-5.svg', // 10 vertices
  ],
  hard: [
    '/shapes/hard/hard-1.svg', // 15 vertices
    '/shapes/hard/hard-2.svg', // 16 vertices
    '/shapes/hard/hard-3.svg', // 14 vertices
    '/shapes/hard/hard-4.svg', // 18 vertices
    '/shapes/hard/hard-5.svg', // 17 vertices
  ],
};

/**
 * Approximate vertex counts for validation
 * These correspond to the complexity tiers from AC-MR-3:
 * - Easy: 5-8 vertices
 * - Medium: 8-12 vertices
 * - Hard: 12-20 vertices
 */
const SHAPE_VERTEX_COUNTS: Record<string, number> = {
  '/shapes/easy/easy-1.svg': 6,
  '/shapes/easy/easy-2.svg': 7,
  '/shapes/easy/easy-3.svg': 6,
  '/shapes/easy/easy-4.svg': 8,
  '/shapes/easy/easy-5.svg': 6,
  '/shapes/medium/medium-1.svg': 10,
  '/shapes/medium/medium-2.svg': 9,
  '/shapes/medium/medium-3.svg': 11,
  '/shapes/medium/medium-4.svg': 12,
  '/shapes/medium/medium-5.svg': 10,
  '/shapes/hard/hard-1.svg': 15,
  '/shapes/hard/hard-2.svg': 16,
  '/shapes/hard/hard-3.svg': 14,
  '/shapes/hard/hard-4.svg': 18,
  '/shapes/hard/hard-5.svg': 17,
};

/**
 * Get a random shape from the specified difficulty tier
 *
 * @param difficulty - Shape complexity level ('easy' | 'medium' | 'hard')
 * @returns Shape metadata with SVG path and complexity info
 */
export function getRandomShape(difficulty: 'easy' | 'medium' | 'hard'): ShapeMetadata {
  const shapes = SHAPE_LIBRARY[difficulty];

  if (!shapes || shapes.length === 0) {
    throw new Error(`No shapes available for difficulty: ${difficulty}`);
  }

  // Select random shape from the difficulty tier
  const randomIndex = Math.floor(Math.random() * shapes.length);
  const svgPath = shapes[randomIndex];

  return {
    svgPath,
    complexity: difficulty,
    vertexCount: SHAPE_VERTEX_COUNTS[svgPath] || 0,
  };
}

/**
 * Load SVG path for a shape (returns the path string for use in components)
 *
 * In a client component, this path can be used with Next.js Image or inline SVG:
 * - <Image src={svgPath} alt="puzzle piece" width={200} height={200} />
 * - Or fetch and render inline for CSS transforms
 *
 * @param svgPath - Path to the SVG file
 * @returns The SVG path string
 */
export function loadShapeSVG(svgPath: string): string {
  // In browser environment, return the path directly
  // The component will handle loading via Image or inline rendering
  return svgPath;
}

/**
 * Validate that a shape's complexity matches the expected difficulty tier
 *
 * @param svgPath - Path to the SVG file
 * @param expectedComplexity - Expected difficulty level
 * @returns True if complexity matches, false otherwise
 */
export function validateShapeComplexity(
  svgPath: string,
  expectedComplexity: 'easy' | 'medium' | 'hard'
): boolean {
  const vertexCount = SHAPE_VERTEX_COUNTS[svgPath];

  if (vertexCount === undefined) {
    return false; // Unknown shape
  }

  // Validate complexity ranges per AC-MR-3:
  // Easy: 5-8 vertices
  // Medium: 8-12 vertices
  // Hard: 12-20 vertices
  switch (expectedComplexity) {
    case 'easy':
      return vertexCount >= 5 && vertexCount <= 8;
    case 'medium':
      return vertexCount >= 8 && vertexCount <= 12;
    case 'hard':
      return vertexCount >= 12 && vertexCount <= 20;
    default:
      return false;
  }
}

/**
 * Get all available shapes for a difficulty level (useful for testing)
 *
 * @param difficulty - Shape complexity level
 * @returns Array of SVG paths
 */
export function getAllShapes(difficulty: 'easy' | 'medium' | 'hard'): string[] {
  return SHAPE_LIBRARY[difficulty] || [];
}

/**
 * Get vertex count for a shape (useful for testing)
 *
 * @param svgPath - Path to the SVG file
 * @returns Number of vertices, or 0 if unknown
 */
export function getShapeVertexCount(svgPath: string): number {
  return SHAPE_VERTEX_COUNTS[svgPath] || 0;
}
