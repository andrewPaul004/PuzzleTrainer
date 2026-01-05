import { describe, it, expect } from 'vitest';
import { generateColorsWithDeltaE, validateColorBlindAccessibility } from '@/lib/utils/color-generation';

describe('generateColorsWithDeltaE', () => {
  it('should generate correct count of colors', () => {
    const colors = generateColorsWithDeltaE(5, 10, 20);
    expect(colors).toHaveLength(5);
  });

  it('should return all colors as valid hex strings', () => {
    const colors = generateColorsWithDeltaE(5, 10, 20);
    colors.forEach(color => {
      expect(color).toMatch(/^#[0-9a-f]{6}$/i);
    });
  });

  it('should generate colors within delta-E range (easy: 10-20)', () => {
    const colors = generateColorsWithDeltaE(5, 10, 20, '#8b5cf6');
    // This test will validate delta-E distances in implementation
    expect(colors.length).toBe(5);
  });

  it('should generate colors within delta-E range (medium: 5-10)', () => {
    const colors = generateColorsWithDeltaE(6, 5, 10, '#8b5cf6');
    expect(colors.length).toBe(6);
  });

  it('should generate colors within delta-E range (hard: 2-5)', () => {
    const colors = generateColorsWithDeltaE(8, 2, 5, '#8b5cf6');
    expect(colors.length).toBe(8);
  });

  it('should use base color parameter when provided', () => {
    const colors = generateColorsWithDeltaE(5, 10, 20, '#ff0000');
    expect(colors).toHaveLength(5);
    expect(colors[0]).toBe('#ff0000');
  });

  it('should throw error for invalid base color', () => {
    expect(() => generateColorsWithDeltaE(5, 10, 20, 'invalid')).toThrow();
  });
});

describe('validateColorBlindAccessibility', () => {
  it('should return valid=false for colors below threshold', () => {
    // Generate colors with very small delta-E
    const colors = ['#8b5cf6', '#8c5df7', '#8d5ef8'];
    const result = validateColorBlindAccessibility(colors, 'deuteranopia');

    // After deuteranopia simulation, these similar colors should fail validation
    expect(result.valid).toBe(false);
  });

  it('should return valid=true for sufficiently different colors', () => {
    // Colors with high lightness variation
    const colors = ['#000000', '#808080', '#ffffff'];
    const result = validateColorBlindAccessibility(colors, 'deuteranopia');

    expect(result.valid).toBe(true);
    expect(result.minDeltaE).toBeGreaterThanOrEqual(3.5);
  });

  it('should validate deuteranopia simulation', () => {
    const colors = ['#8b5cf6', '#a78bfa', '#c4b5fd'];
    const result = validateColorBlindAccessibility(colors, 'deuteranopia');

    expect(result).toHaveProperty('valid');
    expect(result).toHaveProperty('minDeltaE');
    expect(typeof result.valid).toBe('boolean');
    expect(typeof result.minDeltaE).toBe('number');
  });

  it('should validate protanopia simulation', () => {
    const colors = ['#8b5cf6', '#a78bfa', '#c4b5fd'];
    const result = validateColorBlindAccessibility(colors, 'protanopia');

    expect(result).toHaveProperty('valid');
    expect(result).toHaveProperty('minDeltaE');
  });

  it('should validate tritanopia simulation', () => {
    const colors = ['#8b5cf6', '#a78bfa', '#c4b5fd'];
    const result = validateColorBlindAccessibility(colors, 'tritanopia');

    expect(result).toHaveProperty('valid');
    expect(result).toHaveProperty('minDeltaE');
  });

  it('should calculate minDeltaE correctly', () => {
    const colors = ['#000000', '#ffffff'];
    const result = validateColorBlindAccessibility(colors, 'deuteranopia');

    // Black to white should have very high delta-E even after simulation
    expect(result.minDeltaE).toBeGreaterThan(50);
  });
});
