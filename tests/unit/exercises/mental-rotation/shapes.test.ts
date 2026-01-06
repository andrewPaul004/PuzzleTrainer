/**
 * Shape Utilities Unit Tests
 * Story 4.4: Mental Rotation - Same or Different
 * Priority: @P2
 */

import { describe, it, expect } from 'vitest';
import {
  getRandomShape,
  loadShapeSVG,
  validateShapeComplexity,
  getAllShapes,
  getShapeVertexCount,
} from '@/lib/exercises/mental-rotation/shapes';

describe('Shape Utilities (@P2)', () => {
  describe('getRandomShape', () => {
    it('should return a shape for easy difficulty', () => {
      const shape = getRandomShape('easy');

      expect(shape).toBeDefined();
      expect(shape.svgPath).toMatch(/^\/shapes\/easy\//);
      expect(shape.complexity).toBe('easy');
      expect(shape.vertexCount).toBeGreaterThanOrEqual(5);
      expect(shape.vertexCount).toBeLessThanOrEqual(8);
    });

    it('should return a shape for medium difficulty', () => {
      const shape = getRandomShape('medium');

      expect(shape).toBeDefined();
      expect(shape.svgPath).toMatch(/^\/shapes\/medium\//);
      expect(shape.complexity).toBe('medium');
      expect(shape.vertexCount).toBeGreaterThanOrEqual(8);
      expect(shape.vertexCount).toBeLessThanOrEqual(12);
    });

    it('should return a shape for hard difficulty', () => {
      const shape = getRandomShape('hard');

      expect(shape).toBeDefined();
      expect(shape.svgPath).toMatch(/^\/shapes\/hard\//);
      expect(shape.complexity).toBe('hard');
      expect(shape.vertexCount).toBeGreaterThanOrEqual(12);
      expect(shape.vertexCount).toBeLessThanOrEqual(20);
    });

    it('should return different shapes across multiple calls (randomness)', () => {
      const shapes = new Set<string>();

      // Call 20 times to ensure variance
      for (let i = 0; i < 20; i++) {
        const shape = getRandomShape('easy');
        shapes.add(shape.svgPath);
      }

      // Should have at least 2 different shapes (likely all 5, but randomness)
      expect(shapes.size).toBeGreaterThanOrEqual(2);
    });

    it('should throw error for invalid difficulty', () => {
      // @ts-expect-error - Testing invalid input
      expect(() => getRandomShape('invalid')).toThrow();
    });
  });

  describe('loadShapeSVG', () => {
    it('should return the SVG path string', () => {
      const svgPath = '/shapes/easy/easy-1.svg';
      const result = loadShapeSVG(svgPath);

      expect(result).toBe(svgPath);
    });

    it('should work for all difficulty paths', () => {
      expect(loadShapeSVG('/shapes/easy/easy-1.svg')).toBe('/shapes/easy/easy-1.svg');
      expect(loadShapeSVG('/shapes/medium/medium-1.svg')).toBe('/shapes/medium/medium-1.svg');
      expect(loadShapeSVG('/shapes/hard/hard-1.svg')).toBe('/shapes/hard/hard-1.svg');
    });
  });

  describe('validateShapeComplexity', () => {
    it('should validate easy shapes (5-8 vertices)', () => {
      expect(validateShapeComplexity('/shapes/easy/easy-1.svg', 'easy')).toBe(true); // 6 vertices
      expect(validateShapeComplexity('/shapes/easy/easy-2.svg', 'easy')).toBe(true); // 7 vertices
      expect(validateShapeComplexity('/shapes/easy/easy-3.svg', 'easy')).toBe(true); // 6 vertices
      expect(validateShapeComplexity('/shapes/easy/easy-4.svg', 'easy')).toBe(true); // 8 vertices
      expect(validateShapeComplexity('/shapes/easy/easy-5.svg', 'easy')).toBe(true); // 6 vertices
    });

    it('should validate medium shapes (8-12 vertices)', () => {
      expect(validateShapeComplexity('/shapes/medium/medium-1.svg', 'medium')).toBe(true); // 10 vertices
      expect(validateShapeComplexity('/shapes/medium/medium-2.svg', 'medium')).toBe(true); // 9 vertices
      expect(validateShapeComplexity('/shapes/medium/medium-3.svg', 'medium')).toBe(true); // 11 vertices
      expect(validateShapeComplexity('/shapes/medium/medium-4.svg', 'medium')).toBe(true); // 12 vertices
      expect(validateShapeComplexity('/shapes/medium/medium-5.svg', 'medium')).toBe(true); // 10 vertices
    });

    it('should validate hard shapes (12-20 vertices)', () => {
      expect(validateShapeComplexity('/shapes/hard/hard-1.svg', 'hard')).toBe(true); // 15 vertices
      expect(validateShapeComplexity('/shapes/hard/hard-2.svg', 'hard')).toBe(true); // 16 vertices
      expect(validateShapeComplexity('/shapes/hard/hard-3.svg', 'hard')).toBe(true); // 14 vertices
      expect(validateShapeComplexity('/shapes/hard/hard-4.svg', 'hard')).toBe(true); // 18 vertices
      expect(validateShapeComplexity('/shapes/hard/hard-5.svg', 'hard')).toBe(true); // 17 vertices
    });

    it('should reject incorrect complexity matching', () => {
      // Easy shape validated as medium should fail (6 < 8)
      expect(validateShapeComplexity('/shapes/easy/easy-1.svg', 'medium')).toBe(false);

      // Hard shape validated as easy should fail (15 > 8)
      expect(validateShapeComplexity('/shapes/hard/hard-1.svg', 'easy')).toBe(false);

      // Unknown shape should fail
      expect(validateShapeComplexity('/shapes/unknown/unknown.svg', 'easy')).toBe(false);
    });
  });

  describe('getAllShapes', () => {
    it('should return all easy shapes', () => {
      const shapes = getAllShapes('easy');

      expect(shapes).toHaveLength(5);
      expect(shapes).toContain('/shapes/easy/easy-1.svg');
      expect(shapes).toContain('/shapes/easy/easy-2.svg');
      expect(shapes).toContain('/shapes/easy/easy-3.svg');
      expect(shapes).toContain('/shapes/easy/easy-4.svg');
      expect(shapes).toContain('/shapes/easy/easy-5.svg');
    });

    it('should return all medium shapes', () => {
      const shapes = getAllShapes('medium');

      expect(shapes).toHaveLength(5);
      expect(shapes).toContain('/shapes/medium/medium-1.svg');
      expect(shapes).toContain('/shapes/medium/medium-2.svg');
      expect(shapes).toContain('/shapes/medium/medium-3.svg');
      expect(shapes).toContain('/shapes/medium/medium-4.svg');
      expect(shapes).toContain('/shapes/medium/medium-5.svg');
    });

    it('should return all hard shapes', () => {
      const shapes = getAllShapes('hard');

      expect(shapes).toHaveLength(5);
      expect(shapes).toContain('/shapes/hard/hard-1.svg');
      expect(shapes).toContain('/shapes/hard/hard-2.svg');
      expect(shapes).toContain('/shapes/hard/hard-3.svg');
      expect(shapes).toContain('/shapes/hard/hard-4.svg');
      expect(shapes).toContain('/shapes/hard/hard-5.svg');
    });
  });

  describe('getShapeVertexCount', () => {
    it('should return vertex count for known shapes', () => {
      expect(getShapeVertexCount('/shapes/easy/easy-1.svg')).toBe(6);
      expect(getShapeVertexCount('/shapes/easy/easy-4.svg')).toBe(8);
      expect(getShapeVertexCount('/shapes/medium/medium-1.svg')).toBe(10);
      expect(getShapeVertexCount('/shapes/medium/medium-4.svg')).toBe(12);
      expect(getShapeVertexCount('/shapes/hard/hard-1.svg')).toBe(15);
      expect(getShapeVertexCount('/shapes/hard/hard-4.svg')).toBe(18);
    });

    it('should return 0 for unknown shapes', () => {
      expect(getShapeVertexCount('/shapes/unknown/unknown.svg')).toBe(0);
    });
  });
});
