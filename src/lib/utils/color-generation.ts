/**
 * Color Generation Utilities for Color Discrimination Module
 * Uses culori library for CIEDE2000 delta-E calculations
 * Supports color blindness accessibility validation
 */

import {
  differenceCiede2000,
  converter,
  formatHex,
  type Lab65,
} from 'culori';
import colorBlind from 'color-blind';

// Create the delta-E comparison function once
const deltaE = differenceCiede2000();

/**
 * Generate colors with controlled CIEDE2000 delta-E distance
 * @param count Number of colors to generate
 * @param minDeltaE Minimum delta-E distance between colors
 * @param maxDeltaE Maximum delta-E distance between colors
 * @param baseColor Base color to generate variations from (defaults to primary theme color)
 * @returns Array of hex color strings
 */
export function generateColorsWithDeltaE(
  count: number,
  minDeltaE: number,
  maxDeltaE: number,
  baseColor: string = '#8b5cf6'
): string[] {
  const toLab = converter('lab65');
  const baseLab = toLab(baseColor);

  if (!baseLab) {
    throw new Error(`Invalid base color: ${baseColor}`);
  }

  const colors: string[] = [baseColor];

  for (let i = 0; i < count - 1; i++) {
    let attempts = 0;
    let generated = false;

    while (attempts < 1000 && !generated) {
      const variation = generateLabVariation(baseLab, minDeltaE, maxDeltaE);
      const variationDeltaE = deltaE(baseLab, variation);

      if (variationDeltaE >= minDeltaE && variationDeltaE <= maxDeltaE) {
        // Check if too close to existing colors
        const tooClose = colors.some(c => {
          const existingLab = toLab(c);
          if (!existingLab) return false;
          return deltaE(existingLab, variation) < minDeltaE * 0.8;
        });

        if (!tooClose) {
          const hex = formatHex(variation);
          if (hex) {
            colors.push(hex);
            generated = true;
          }
        }
      }
      attempts++;
    }

    if (!generated && attempts >= 1000) {
      console.warn(`Failed to generate color ${i + 1} after 1000 attempts. Using fallback.`);
      // Fallback: generate with larger delta-E
      const fallbackVariation = generateLabVariation(baseLab, maxDeltaE, maxDeltaE * 1.5);
      const hex = formatHex(fallbackVariation);
      if (hex) {
        colors.push(hex);
      }
    }
  }

  return colors;
}

/**
 * Generate a LAB color variation within specified delta-E range
 * Uses spherical distribution in LAB space for more reliable generation
 */
function generateLabVariation(
  baseLab: Lab65,
  minDeltaE: number,
  maxDeltaE: number
): Lab65 {
  const { l, a, b } = baseLab;

  // Random spherical coordinates
  const theta = Math.random() * 2 * Math.PI;  // Azimuthal angle
  const phi = Math.acos(2 * Math.random() - 1); // Polar angle
  const radius = minDeltaE + Math.random() * (maxDeltaE - minDeltaE);

  // Convert to Cartesian offsets
  const deltaL = radius * Math.cos(phi) * 0.5; // Reduced L impact for better color variation
  const deltaA = radius * Math.sin(phi) * Math.cos(theta);
  const deltaB = radius * Math.sin(phi) * Math.sin(theta);

  return {
    mode: 'lab65',
    l: Math.max(0, Math.min(100, (l ?? 50) + deltaL)),
    a: (a ?? 0) + deltaA,
    b: (b ?? 0) + deltaB,
  };
}

/**
 * Validate color accessibility for color blind users
 * @param colors Array of hex colors to validate
 * @param mode Color vision deficiency mode
 * @returns Validation result with minimum delta-E after simulation
 */
export function validateColorBlindAccessibility(
  colors: string[],
  mode: 'deuteranopia' | 'protanopia' | 'tritanopia'
): { valid: boolean; minDeltaE: number } {
  const toLab = converter('lab65');

  // Simulate color blindness - normalize to uppercase hex
  const simulatedColors = colors.map(color => {
    let simulated: string;
    switch (mode) {
      case 'deuteranopia':
        simulated = colorBlind.deuteranopia(color);
        break;
      case 'protanopia':
        simulated = colorBlind.protanopia(color);
        break;
      case 'tritanopia':
        simulated = colorBlind.tritanopia(color);
        break;
    }
    // Ensure uppercase hex format for consistent parsing
    return simulated.toUpperCase();
  });

  // Calculate minimum delta-E between all pairs
  let minDeltaE = Infinity;
  for (let i = 0; i < simulatedColors.length; i++) {
    for (let j = i + 1; j < simulatedColors.length; j++) {
      const lab1 = toLab(simulatedColors[i]);
      const lab2 = toLab(simulatedColors[j]);

      if (lab1 && lab2) {
        const pairDeltaE = deltaE(lab1, lab2);
        if (!isNaN(pairDeltaE) && isFinite(pairDeltaE)) {
          minDeltaE = Math.min(minDeltaE, pairDeltaE);
        }
      }
    }
  }

  // Minimum delta-E threshold for accessibility
  const ACCESSIBILITY_THRESHOLD = 3.5;

  return {
    valid: minDeltaE !== Infinity && minDeltaE >= ACCESSIBILITY_THRESHOLD,
    minDeltaE: minDeltaE === Infinity ? 0 : minDeltaE,
  };
}
