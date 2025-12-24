/**
 * Design Token Test Helpers
 * Story 1.2 - AC9: WCAG AA Contrast Ratio Utilities
 */

/**
 * Convert hex color to RGB
 */
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 0, g: 0, b: 0 };
}

/**
 * Calculate relative luminance of a color
 * Based on WCAG 2.1 specification
 */
export function getLuminance(rgb: { r: number; g: number; b: number }): number {
  const { r, g, b } = rgb;
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const sRGB = c / 255;
    return sRGB <= 0.03928 ? sRGB / 12.92 : Math.pow((sRGB + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/**
 * Calculate contrast ratio between two colors
 * Based on WCAG 2.1 specification
 * Returns a ratio between 1:1 (no contrast) and 21:1 (maximum contrast)
 */
export function getContrastRatio(color1: string, color2: string): number {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);
  const lum1 = getLuminance(rgb1);
  const lum2 = getLuminance(rgb2);
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Check if contrast ratio meets WCAG AA for normal text (4.5:1)
 */
export function meetsWCAGAANormalText(color1: string, color2: string): boolean {
  return getContrastRatio(color1, color2) >= 4.5;
}

/**
 * Check if contrast ratio meets WCAG AA for large text (3:1)
 */
export function meetsWCAGAALargeText(color1: string, color2: string): boolean {
  return getContrastRatio(color1, color2) >= 3.0;
}

/**
 * Check if contrast ratio meets WCAG AAA for normal text (7:1)
 */
export function meetsWCAGAAANormalText(color1: string, color2: string): boolean {
  return getContrastRatio(color1, color2) >= 7.0;
}

/**
 * Design token reference values from UX spec section 9.3
 */
export const DESIGN_TOKENS = {
  colors: {
    primary: '#8b5cf6',          // Violet 500
    primaryLight: '#a78bfa',     // Violet 400
    success: '#059669',          // Emerald 600
    error: '#f43f5e',            // Rose 500
    warning: '#fbbf24',          // Amber 400
    info: '#a78bfa',             // Violet 400
    bg: '#0c0a1d',               // Deep Purple
    card: '#1a1333',             // Purple Gray
    border: '#2e2550',           // Purple Border
    muted: '#4c4270',            // Muted Purple
    text: '#f5f3ff',             // Purple White
    textMuted: '#a5a0c0',        // Purple Gray
  },
  spacing: {
    xs: '0.25rem',   // 4px
    sm: '0.5rem',    // 8px
    md: '1rem',      // 16px
    lg: '1.5rem',    // 24px
    xl: '2rem',      // 32px
    '2xl': '3rem',   // 48px
  },
  borderRadius: {
    sm: '4px',
    md: '8px',
    lg: '12px',
    full: '9999px',
  },
  transitions: {
    fast: '150ms ease',
    normal: '200ms ease',
  },
};

/**
 * Expected CSS variable names
 */
export const CSS_VARIABLES = {
  colors: [
    '--color-primary',
    '--color-primary-light',
    '--color-primary-muted',
    '--color-success',
    '--color-error',
    '--color-warning',
    '--color-bg',
    '--color-card',
    '--color-border',
    '--color-muted',
    '--color-text',
    '--color-text-muted',
  ],
  gradients: [
    '--gradient-primary',
    '--gradient-xp-bar',
    '--gradient-achievement',
  ],
  spacing: [
    '--space-xs',
    '--space-sm',
    '--space-md',
    '--space-lg',
    '--space-xl',
    '--space-2xl',
  ],
  borderRadius: [
    '--radius-sm',
    '--radius-md',
    '--radius-lg',
    '--radius-full',
  ],
  transitions: [
    '--transition-fast',
    '--transition-normal',
  ],
};
