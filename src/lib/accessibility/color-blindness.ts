/**
 * Color Blindness Accessibility Utilities
 * Story 8.4: Color Blindness Accessibility
 *
 * Provides utilities for transforming and validating colors for users with
 * color vision deficiency (deuteranopia, protanopia, tritanopia).
 *
 * Integration with Epic 4 color discrimination exercises:
 * - Increases minimum delta-E from 2.5 to 5.0 for accessibility modes
 * - Validates colors remain distinguishable after simulation
 * - Uses color-blind library for accurate simulation
 */

import { differenceEuclidean } from 'culori';
import Blind from 'color-blind';

/**
 * Color blindness mode types
 * - none: Normal vision (no color blindness)
 * - deuteranopia: Red-green color blindness (green-weak, most common ~5% of males)
 * - protanopia: Red-green color blindness (red-weak, ~1% of males)
 * - tritanopia: Blue-yellow color blindness (rare, ~0.001% of population)
 */
export type ColorBlindnessMode = 'none' | 'deuteranopia' | 'protanopia' | 'tritanopia';

/**
 * Configuration for each color blindness mode
 */
export interface ColorBlindnessConfig {
  mode: ColorBlindnessMode;
  description: string;
  affectedColors: string[];
  minDeltaE: number;
}

/**
 * Color blindness mode configurations
 * Defines parameters for each mode including minimum perceptual distance (delta-E)
 */
export const COLOR_BLINDNESS_CONFIGS: Record<ColorBlindnessMode, ColorBlindnessConfig> = {
  none: {
    mode: 'none',
    description: 'Normal vision',
    affectedColors: [],
    minDeltaE: 2.5,
  },
  deuteranopia: {
    mode: 'deuteranopia',
    description: 'Red-green (green-weak)',
    affectedColors: ['red', 'green'],
    minDeltaE: 5.0,
  },
  protanopia: {
    mode: 'protanopia',
    description: 'Red-green (red-weak)',
    affectedColors: ['red', 'green'],
    minDeltaE: 5.0,
  },
  tritanopia: {
    mode: 'tritanopia',
    description: 'Blue-yellow',
    affectedColors: ['blue', 'yellow'],
    minDeltaE: 5.0,
  },
};

/**
 * Get minimum delta-E threshold for a color blindness mode
 *
 * Delta-E is the perceptual distance between two colors in CIELAB color space.
 * Higher values mean more distinguishable colors.
 *
 * @param mode - Color blindness mode
 * @returns Minimum delta-E threshold (2.5 for normal, 5.0 for accessibility modes)
 *
 * @example
 * ```ts
 * getMinDeltaE('none') // 2.5
 * getMinDeltaE('deuteranopia') // 5.0
 * ```
 */
export function getMinDeltaE(mode: ColorBlindnessMode): number {
  return COLOR_BLINDNESS_CONFIGS[mode].minDeltaE;
}

/**
 * Simulate color blindness transformation on a color
 *
 * Uses the color-blind library to accurately simulate how a color appears
 * to someone with the specified type of color vision deficiency.
 *
 * @param color - Input color in any CSS format (hex, rgb, hsl)
 * @param mode - Color blindness mode (not 'none')
 * @returns Simulated color in hex format
 *
 * @example
 * ```ts
 * simulateColorBlindness('#ff0000', 'deuteranopia')
 * // Returns hex color as it appears to someone with deuteranopia
 * ```
 */
export function simulateColorBlindness(
  color: string,
  mode: Exclude<ColorBlindnessMode, 'none'>
): string {
  // Use color-blind library to simulate the color transformation
  const simulated = Blind[mode](color);

  // Ensure result is in hex format
  return simulated.toLowerCase();
}

/**
 * Validate that colors remain distinguishable for a color blindness mode
 *
 * Checks all color pairs to ensure they meet the minimum delta-E threshold
 * when simulated for the specified color blindness mode.
 *
 * Algorithm:
 * 1. For each pair of colors:
 *    a. If mode is not 'none', simulate both colors
 *    b. Calculate delta-E (perceptual distance) in LAB color space
 *    c. Check if delta-E >= mode's minimum threshold
 * 2. Return true only if ALL pairs pass
 *
 * @param colors - Array of colors to validate
 * @param mode - Color blindness mode
 * @returns true if all color pairs are distinguishable, false otherwise
 *
 * @example
 * ```ts
 * // Colors distinguishable in normal vision
 * validateColorsForMode(['#ff0000', '#00ff00'], 'none') // true
 *
 * // Check if colors remain distinguishable for deuteranopia
 * validateColorsForMode(['#ff0000', '#00ff00'], 'deuteranopia') // may be false
 * ```
 */
export function validateColorsForMode(
  colors: string[],
  mode: ColorBlindnessMode
): boolean {
  // Empty or single color arrays are always valid
  if (colors.length <= 1) {
    return true;
  }

  const minDeltaE = getMinDeltaE(mode);

  // Check all pairs of colors
  for (let i = 0; i < colors.length; i++) {
    for (let j = i + 1; j < colors.length; j++) {
      let color1 = colors[i];
      let color2 = colors[j];

      // Simulate colors if mode is not 'none'
      if (mode !== 'none') {
        color1 = simulateColorBlindness(color1, mode);
        color2 = simulateColorBlindness(color2, mode);
      }

      // Calculate delta-E (perceptual distance) using culori
      // differenceEuclidean gives us CIELAB delta-E
      const deltaE = differenceEuclidean('lab')(color1, color2);

      // If any pair fails the threshold, colors are not distinguishable
      if (deltaE === undefined || deltaE < minDeltaE) {
        return false;
      }
    }
  }

  return true;
}
