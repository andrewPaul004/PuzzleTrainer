/**
 * Design Token Factory
 * Provides expected design token values for validation
 * Based on UX Design Specification v1.0 Section 9.3
 */

export interface DesignToken {
  variable: string;
  value: string;
  category: 'color' | 'spacing' | 'radius' | 'transition' | 'gradient';
}

/**
 * Factory: createExpectedColorTokens
 * Returns all expected color tokens from UX spec
 */
export const createExpectedColorTokens = (): DesignToken[] => [
  // Primary Colors
  { variable: 'color-primary', value: '#8b5cf6', category: 'color' },
  { variable: 'color-primary-light', value: '#a78bfa', category: 'color' },
  { variable: 'color-primary-muted', value: 'rgba(139, 92, 246, 0.15)', category: 'color' },

  // Semantic Colors
  { variable: 'color-success', value: '#059669', category: 'color' },
  { variable: 'color-error', value: '#f43f5e', category: 'color' },
  { variable: 'color-warning', value: '#fbbf24', category: 'color' },
  { variable: 'color-info', value: '#a78bfa', category: 'color' },

  // Dark Mode Neutrals
  { variable: 'color-bg', value: '#0c0a1d', category: 'color' },
  { variable: 'color-card', value: '#1a1333', category: 'color' },
  { variable: 'color-border', value: '#2e2550', category: 'color' },
  { variable: 'color-muted', value: '#4c4270', category: 'color' },
  { variable: 'color-text', value: '#f5f3ff', category: 'color' },
  { variable: 'color-text-muted', value: '#a5a0c0', category: 'color' },
];

/**
 * Factory: createExpectedSpacingTokens
 * Returns all expected spacing tokens from UX spec
 */
export const createExpectedSpacingTokens = (): DesignToken[] => [
  { variable: 'space-xs', value: '0.25rem', category: 'spacing' },
  { variable: 'space-sm', value: '0.5rem', category: 'spacing' },
  { variable: 'space-md', value: '1rem', category: 'spacing' },
  { variable: 'space-lg', value: '1.5rem', category: 'spacing' },
  { variable: 'space-xl', value: '2rem', category: 'spacing' },
  { variable: 'space-2xl', value: '3rem', category: 'spacing' },
];

/**
 * Factory: createExpectedRadiusTokens
 * Returns all expected border radius tokens from UX spec
 */
export const createExpectedRadiusTokens = (): DesignToken[] => [
  { variable: 'radius-sm', value: '4px', category: 'radius' },
  { variable: 'radius-md', value: '8px', category: 'radius' },
  { variable: 'radius-lg', value: '12px', category: 'radius' },
  { variable: 'radius-full', value: '9999px', category: 'radius' },
];

/**
 * Factory: createExpectedTransitionTokens
 * Returns all expected transition tokens from UX spec
 */
export const createExpectedTransitionTokens = (): DesignToken[] => [
  { variable: 'transition-fast', value: '150ms ease', category: 'transition' },
  { variable: 'transition-normal', value: '200ms ease', category: 'transition' },
];

/**
 * Factory: createExpectedGradientTokens
 * Returns all expected gradient tokens from UX spec
 */
export const createExpectedGradientTokens = (): DesignToken[] => [
  { variable: 'gradient-primary', value: 'linear-gradient(135deg, #8b5cf6, #3b82f6)', category: 'gradient' },
  { variable: 'gradient-xp-bar', value: 'linear-gradient(90deg, #8b5cf6, #3b82f6)', category: 'gradient' },
  { variable: 'gradient-achievement', value: 'linear-gradient(135deg, #8b5cf6, #ec4899)', category: 'gradient' },
];

/**
 * Factory: createAllExpectedTokens
 * Returns all design tokens for comprehensive validation
 */
export const createAllExpectedTokens = (): DesignToken[] => [
  ...createExpectedColorTokens(),
  ...createExpectedSpacingTokens(),
  ...createExpectedRadiusTokens(),
  ...createExpectedTransitionTokens(),
  ...createExpectedGradientTokens(),
];

/**
 * Helper: normalizeColorValue
 * Normalizes color values for comparison (handles rgb/rgba/hex variations)
 */
export const normalizeColorValue = (value: string): string => {
  // Remove whitespace
  const normalized = value.replace(/\s+/g, '');

  // Convert rgb(139, 92, 246) to rgb(139,92,246)
  return normalized.toLowerCase();
};

/**
 * Helper: compareColorValues
 * Compares two color values with normalization
 */
export const compareColorValues = (expected: string, actual: string): boolean => {
  const normalizedExpected = normalizeColorValue(expected);
  const normalizedActual = normalizeColorValue(actual);

  // Direct match
  if (normalizedExpected === normalizedActual) {
    return true;
  }

  // Check if both represent same hex color (with or without #)
  const hexMatch = /^#?([0-9a-f]{6})$/i;
  const expectedHex = normalizedExpected.match(hexMatch);
  const actualHex = normalizedActual.match(hexMatch);

  if (expectedHex && actualHex) {
    return expectedHex[1] === actualHex[1];
  }

  return false;
};
