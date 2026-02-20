/**
 * Unit Tests: Color Blindness Utilities
 * Story 8.4: Color Blindness Accessibility
 * Tests color-blindness utility functions
 */

import { describe, it, expect } from 'vitest';
import {
  ColorBlindnessMode,
  COLOR_BLINDNESS_CONFIGS,
  getMinDeltaE,
  simulateColorBlindness,
  validateColorsForMode,
} from '@/lib/accessibility/color-blindness';

describe('Color Blindness Utilities', () => {
  describe('COLOR_BLINDNESS_CONFIGS', () => {
    it('should have configuration for all four modes', () => {
      expect(COLOR_BLINDNESS_CONFIGS.none).toBeDefined();
      expect(COLOR_BLINDNESS_CONFIGS.deuteranopia).toBeDefined();
      expect(COLOR_BLINDNESS_CONFIGS.protanopia).toBeDefined();
      expect(COLOR_BLINDNESS_CONFIGS.tritanopia).toBeDefined();
    });

    it('should define description for each mode', () => {
      expect(COLOR_BLINDNESS_CONFIGS.none.description).toBe('Normal vision');
      expect(COLOR_BLINDNESS_CONFIGS.deuteranopia.description).toContain('green-weak');
      expect(COLOR_BLINDNESS_CONFIGS.protanopia.description).toContain('red-weak');
      expect(COLOR_BLINDNESS_CONFIGS.tritanopia.description).toContain('Blue-yellow');
    });

    it('should define minDeltaE for each mode', () => {
      expect(COLOR_BLINDNESS_CONFIGS.none.minDeltaE).toBe(2.5);
      expect(COLOR_BLINDNESS_CONFIGS.deuteranopia.minDeltaE).toBe(5.0);
      expect(COLOR_BLINDNESS_CONFIGS.protanopia.minDeltaE).toBe(5.0);
      expect(COLOR_BLINDNESS_CONFIGS.tritanopia.minDeltaE).toBe(5.0);
    });

    it('should define affected colors for each mode', () => {
      expect(COLOR_BLINDNESS_CONFIGS.none.affectedColors).toEqual([]);
      expect(COLOR_BLINDNESS_CONFIGS.deuteranopia.affectedColors).toContain('red');
      expect(COLOR_BLINDNESS_CONFIGS.deuteranopia.affectedColors).toContain('green');
      expect(COLOR_BLINDNESS_CONFIGS.protanopia.affectedColors).toContain('red');
      expect(COLOR_BLINDNESS_CONFIGS.protanopia.affectedColors).toContain('green');
      expect(COLOR_BLINDNESS_CONFIGS.tritanopia.affectedColors).toContain('blue');
      expect(COLOR_BLINDNESS_CONFIGS.tritanopia.affectedColors).toContain('yellow');
    });
  });

  describe('getMinDeltaE', () => {
    it('should return 2.5 for none mode', () => {
      expect(getMinDeltaE('none')).toBe(2.5);
    });

    it('should return 5.0 for deuteranopia mode', () => {
      expect(getMinDeltaE('deuteranopia')).toBe(5.0);
    });

    it('should return 5.0 for protanopia mode', () => {
      expect(getMinDeltaE('protanopia')).toBe(5.0);
    });

    it('should return 5.0 for tritanopia mode', () => {
      expect(getMinDeltaE('tritanopia')).toBe(5.0);
    });
  });

  describe('simulateColorBlindness', () => {
    it('should return different color when simulating deuteranopia', () => {
      const originalColor = '#ff0000'; // Red
      const simulatedColor = simulateColorBlindness(originalColor, 'deuteranopia');

      expect(simulatedColor).toBeDefined();
      expect(simulatedColor).not.toBe(originalColor);
      // Simulated colors should be in hex format
      expect(simulatedColor).toMatch(/^#[0-9a-f]{6}$/i);
    });

    it('should return different color when simulating protanopia', () => {
      const originalColor = '#00ff00'; // Green
      const simulatedColor = simulateColorBlindness(originalColor, 'protanopia');

      expect(simulatedColor).toBeDefined();
      expect(simulatedColor).not.toBe(originalColor);
      expect(simulatedColor).toMatch(/^#[0-9a-f]{6}$/i);
    });

    it('should return different color when simulating tritanopia', () => {
      const originalColor = '#0000ff'; // Blue
      const simulatedColor = simulateColorBlindness(originalColor, 'tritanopia');

      expect(simulatedColor).toBeDefined();
      expect(simulatedColor).not.toBe(originalColor);
      expect(simulatedColor).toMatch(/^#[0-9a-f]{6}$/i);
    });

    it('should handle RGB color format', () => {
      const originalColor = 'rgb(255, 0, 0)';
      const simulatedColor = simulateColorBlindness(originalColor, 'deuteranopia');

      expect(simulatedColor).toBeDefined();
      expect(simulatedColor).toMatch(/^#[0-9a-f]{6}$/i);
    });

    it('should handle HSL color format', () => {
      const originalColor = 'hsl(0, 100%, 50%)';
      const simulatedColor = simulateColorBlindness(originalColor, 'deuteranopia');

      expect(simulatedColor).toBeDefined();
      expect(simulatedColor).toMatch(/^#[0-9a-f]{6}$/i);
    });
  });

  describe('validateColorsForMode', () => {
    it('should return true for distinguishable colors in none mode', () => {
      const colors = ['#ff0000', '#00ff00', '#0000ff'];
      const result = validateColorsForMode(colors, 'none');

      expect(result).toBe(true);
    });

    it('should return true for distinguishable colors in deuteranopia mode', () => {
      // Colors with high delta-E difference
      const colors = ['#ff0000', '#0000ff', '#ffff00'];
      const result = validateColorsForMode(colors, 'deuteranopia');

      expect(result).toBe(true);
    });

    it('should return false for too-similar colors in deuteranopia mode', () => {
      // Red and green may appear similar in deuteranopia
      const colors = ['#ff0000', '#ff2200']; // Very similar reds
      const result = validateColorsForMode(colors, 'deuteranopia');

      expect(result).toBe(false);
    });

    it('should return true for single color array', () => {
      const colors = ['#ff0000'];
      const result = validateColorsForMode(colors, 'deuteranopia');

      expect(result).toBe(true);
    });

    it('should return true for empty color array', () => {
      const colors: string[] = [];
      const result = validateColorsForMode(colors, 'none');

      expect(result).toBe(true);
    });

    it('should validate all color pairs against minimum delta-E', () => {
      // Test that validation checks all pairs, not just adjacent colors
      const colors = ['#ff0000', '#00ff00', '#ff0001']; // First and third are very similar
      const result = validateColorsForMode(colors, 'none');

      expect(result).toBe(false);
    });

    it('should use mode-specific minimum delta-E threshold', () => {
      // Colors that pass with minDeltaE=2.5 but fail with minDeltaE=5.0
      const colors = ['#ff0000', '#ff3300']; // Delta-E around 3-4

      const noneResult = validateColorsForMode(colors, 'none'); // Should pass (minDeltaE=2.5)
      const deutResult = validateColorsForMode(colors, 'deuteranopia'); // Should fail (minDeltaE=5.0)

      expect(noneResult).toBe(true);
      expect(deutResult).toBe(false);
    });
  });
});
