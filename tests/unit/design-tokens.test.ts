import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Story 1.2: Design Tokens Configuration', () => {
  let globalsCss: string;

  beforeAll(() => {
    // Read globals.css file
    const globalsPath = path.join(process.cwd(), 'src/app/globals.css');
    globalsCss = fs.readFileSync(globalsPath, 'utf-8');
  });

  describe('AC1: CSS variables defined matching UX spec section 9.3', () => {
    it('should define primary color as #8b5cf6 (Violet 500)', () => {
      // GIVEN: globals.css is loaded
      // WHEN: Checking for primary color variable
      // THEN: --color-primary should be defined with #8b5cf6
      expect(globalsCss).toContain('--color-primary');
      expect(globalsCss).toMatch(/--color-primary:\s*#8b5cf6/);
    });

    it('should define success color as #059669 (Emerald 600)', () => {
      // GIVEN: globals.css is loaded
      // WHEN: Checking for success color variable
      // THEN: --color-success should be defined with #059669 for better WCAG AA contrast
      expect(globalsCss).toContain('--color-success');
      expect(globalsCss).toMatch(/--color-success:\s*#059669/);
    });

    it('should define error color as #f43f5e (Rose 500)', () => {
      // GIVEN: globals.css is loaded
      // WHEN: Checking for error color variable
      // THEN: --color-error should be defined with #f43f5e
      expect(globalsCss).toContain('--color-error');
      expect(globalsCss).toMatch(/--color-error:\s*#f43f5e/);
    });

    it('should define warning color as #fbbf24 (Amber 400)', () => {
      // GIVEN: globals.css is loaded
      // WHEN: Checking for warning color variable
      // THEN: --color-warning should be defined
      expect(globalsCss).toContain('--color-warning');
      expect(globalsCss).toMatch(/--color-warning:\s*#fbbf24/);
    });

    it('should define all neutral palette colors for dark mode', () => {
      // GIVEN: globals.css is loaded
      // WHEN: Checking for neutral colors
      // THEN: All neutral colors should be defined
      const neutralColors = [
        '--color-bg',         // Deep Purple #0c0a1d
        '--color-card',       // Purple Gray #1a1333
        '--color-border',     // Purple Border #2e2550
        '--color-muted',      // Muted Purple #4c4270
        '--color-text',       // Purple White #f5f3ff
        '--color-text-muted'  // Purple Gray #a5a0c0
      ];

      for (const color of neutralColors) {
        expect(globalsCss, `${color} should be defined`).toContain(color);
      }
    });

    it('should define gradient for primary elements', () => {
      // GIVEN: globals.css is loaded
      // WHEN: Checking for gradients
      // THEN: Primary gradient should be defined
      expect(globalsCss).toContain('--gradient-primary');
      expect(globalsCss).toMatch(/--gradient-primary:\s*linear-gradient/);
    });

    it('should define gradient for XP bar', () => {
      // GIVEN: globals.css is loaded
      // WHEN: Checking for XP bar gradient
      // THEN: XP bar gradient should be defined
      expect(globalsCss).toContain('--gradient-xp-bar');
      expect(globalsCss).toMatch(/--gradient-xp-bar:\s*linear-gradient/);
    });

    it('should define gradient for achievement elements', () => {
      // GIVEN: globals.css is loaded
      // WHEN: Checking for achievement gradient
      // THEN: Achievement gradient should be defined
      expect(globalsCss).toContain('--gradient-achievement');
      expect(globalsCss).toMatch(/--gradient-achievement:\s*linear-gradient/);
    });
  });

  describe('AC3: Spacing tokens (xs through 2xl) defined in CSS variables', () => {
    it('should define all spacing tokens', () => {
      // GIVEN: globals.css is loaded
      // WHEN: Checking for spacing tokens
      // THEN: All spacing tokens should be defined
      const spacingTokens = [
        '--space-xs',   // 4px = 0.25rem
        '--space-sm',   // 8px = 0.5rem
        '--space-md',   // 16px = 1rem
        '--space-lg',   // 24px = 1.5rem
        '--space-xl',   // 32px = 2rem
        '--space-2xl'   // 48px = 3rem
      ];

      for (const token of spacingTokens) {
        expect(globalsCss, `${token} should be defined`).toContain(token);
      }
    });

    it('should use rem units for spacing tokens', () => {
      // GIVEN: globals.css is loaded
      // WHEN: Checking spacing token values
      // THEN: Spacing tokens should use rem units
      expect(globalsCss).toMatch(/--space-xs:\s*0\.25rem/);
      expect(globalsCss).toMatch(/--space-sm:\s*0\.5rem/);
      expect(globalsCss).toMatch(/--space-md:\s*1rem/);
      expect(globalsCss).toMatch(/--space-lg:\s*1\.5rem/);
      expect(globalsCss).toMatch(/--space-xl:\s*2rem/);
    });
  });

  describe('AC4: Border radius tokens defined in CSS variables', () => {
    it('should define all border radius tokens', () => {
      // GIVEN: globals.css is loaded
      // WHEN: Checking for border radius tokens
      // THEN: All border radius tokens should be defined
      const radiusTokens = [
        '--radius-sm',    // 4px
        '--radius-md',    // 8px
        '--radius-lg',    // 12px
        '--radius-full'   // 9999px
      ];

      for (const token of radiusTokens) {
        expect(globalsCss, `${token} should be defined`).toContain(token);
      }
    });

    it('should define correct border radius values', () => {
      // GIVEN: globals.css is loaded
      // WHEN: Checking border radius values
      // THEN: Values should match UX spec
      expect(globalsCss).toMatch(/--radius-sm:\s*4px/);
      expect(globalsCss).toMatch(/--radius-md:\s*8px/);
      expect(globalsCss).toMatch(/--radius-lg:\s*12px/);
      expect(globalsCss).toMatch(/--radius-full:\s*9999px/);
    });
  });

  describe('AC5: Transition tokens (fast: 150ms, normal: 200ms) defined', () => {
    it('should define fast transition token as 150ms', () => {
      // GIVEN: globals.css is loaded
      // WHEN: Checking for fast transition
      // THEN: --transition-fast should be 150ms
      expect(globalsCss).toContain('--transition-fast');
      expect(globalsCss).toMatch(/--transition-fast:\s*150ms/);
    });

    it('should define normal transition token as 200ms', () => {
      // GIVEN: globals.css is loaded
      // WHEN: Checking for normal transition
      // THEN: --transition-normal should be 200ms
      expect(globalsCss).toContain('--transition-normal');
      expect(globalsCss).toMatch(/--transition-normal:\s*200ms/);
    });
  });

  describe('AC9: WCAG AA contrast ratios verified', () => {
    // Helper function to convert hex to RGB
    const hexToRgb = (hex: string): { r: number; g: number; b: number } => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result
        ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16),
          }
        : { r: 0, g: 0, b: 0 };
    };

    // Helper function to calculate relative luminance
    const getLuminance = (rgb: { r: number; g: number; b: number }): number => {
      const { r, g, b } = rgb;
      const [rs, gs, bs] = [r, g, b].map((c) => {
        const sRGB = c / 255;
        return sRGB <= 0.03928 ? sRGB / 12.92 : Math.pow((sRGB + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
    };

    // Helper function to calculate contrast ratio
    const getContrastRatio = (color1: string, color2: string): number => {
      const rgb1 = hexToRgb(color1);
      const rgb2 = hexToRgb(color2);
      const lum1 = getLuminance(rgb1);
      const lum2 = getLuminance(rgb2);
      const lighter = Math.max(lum1, lum2);
      const darker = Math.min(lum1, lum2);
      return (lighter + 0.05) / (darker + 0.05);
    };

    it('should have 3:1 contrast ratio for primary used as UI accent', () => {
      // GIVEN: Primary color is used as accent/button on dark background
      const primaryColor = '#8b5cf6'; // Violet 500
      const bgColor = '#0c0a1d';      // Deep Purple background

      // WHEN: Calculating contrast ratio (accent vs background)
      const contrastRatio = getContrastRatio(primaryColor, bgColor);

      // THEN: Contrast ratio should be at least 3:1 for UI components
      expect(contrastRatio).toBeGreaterThanOrEqual(3.0);
    });

    it('should have 3:1 contrast ratio for success used as UI accent', () => {
      // GIVEN: Success color is used as accent/button on dark background
      const successColor = '#059669'; // Emerald 600
      const bgColor = '#0c0a1d';      // Deep Purple background

      // WHEN: Calculating contrast ratio (accent vs background)
      const contrastRatio = getContrastRatio(successColor, bgColor);

      // THEN: Contrast ratio should be at least 3:1 for UI components
      expect(contrastRatio).toBeGreaterThanOrEqual(3.0);
    });

    it('should have 3:1 contrast ratio for error used as UI accent', () => {
      // GIVEN: Error color is used as accent/button on dark background
      const errorColor = '#f43f5e';  // Rose 500
      const bgColor = '#0c0a1d';     // Deep Purple background

      // WHEN: Calculating contrast ratio (accent vs background)
      const contrastRatio = getContrastRatio(errorColor, bgColor);

      // THEN: Contrast ratio should be at least 3:1 for UI components
      expect(contrastRatio).toBeGreaterThanOrEqual(3.0);
    });

    it('should have 3:1 contrast ratio for muted text (large text minimum)', () => {
      // GIVEN: Background and muted text color
      const bgColor = '#0c0a1d';        // Deep Purple
      const mutedTextColor = '#a5a0c0'; // Purple Gray

      // WHEN: Calculating contrast ratio
      const contrastRatio = getContrastRatio(bgColor, mutedTextColor);

      // THEN: Contrast ratio should be at least 3:1 for large text
      expect(contrastRatio).toBeGreaterThanOrEqual(3);
    });

    it('should have 4.5:1 contrast ratio for normal text on background', () => {
      // GIVEN: Background and normal text color
      const bgColor = '#0c0a1d';    // Deep Purple
      const textColor = '#f5f3ff';  // Purple White

      // WHEN: Calculating contrast ratio
      const contrastRatio = getContrastRatio(bgColor, textColor);

      // THEN: Contrast ratio should be at least 4.5:1
      expect(contrastRatio).toBeGreaterThanOrEqual(4.5);
    });
  });
});
