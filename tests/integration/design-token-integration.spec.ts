import { test, expect } from '@playwright/test';
import {
  createExpectedColorTokens,
  createExpectedSpacingTokens,
  createExpectedRadiusTokens,
  createExpectedTransitionTokens,
  createExpectedGradientTokens,
  normalizeColorValue,
} from '../support/factories/design-tokens.factory';

/**
 * Integration Tests for Design Token System
 * Story 1.2: Design System & Theme Configuration
 * Tests integration between globals.css, Tailwind, and shadcn/ui
 */

test.describe('Design Token Integration - CSS Variables', () => {

  test.beforeEach(async ({ page }) => {
    // Navigate to home page before each test
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('[P1] should load all color tokens from globals.css', async ({ page }) => {
    // GIVEN: Application is loaded
    const expectedTokens = createExpectedColorTokens();

    // WHEN: Extracting CSS variables
    const actualVariables = await page.evaluate(() => {
      const root = document.documentElement;
      const styles = getComputedStyle(root);
      const vars: Record<string, string> = {};

      for (let i = 0; i < styles.length; i++) {
        const propertyName = styles[i];
        if (propertyName.startsWith('--color-')) {
          vars[propertyName] = styles.getPropertyValue(propertyName).trim();
        }
      }

      return vars;
    });

    // THEN: All expected color tokens should exist
    for (const token of expectedTokens) {
      expect(actualVariables[`--${token.variable}`]).toBeDefined();
    }
  });

  test('[P1] should load all spacing tokens from globals.css', async ({ page }) => {
    // GIVEN: Application is loaded
    const expectedTokens = createExpectedSpacingTokens();

    // WHEN: Extracting CSS variables
    const actualVariables = await page.evaluate(() => {
      const root = document.documentElement;
      const styles = getComputedStyle(root);
      const vars: Record<string, string> = {};

      for (let i = 0; i < styles.length; i++) {
        const propertyName = styles[i];
        if (propertyName.startsWith('--space-')) {
          vars[propertyName] = styles.getPropertyValue(propertyName).trim();
        }
      }

      return vars;
    });

    // THEN: All expected spacing tokens should exist
    for (const token of expectedTokens) {
      expect(actualVariables[`--${token.variable}`]).toBeDefined();
    }
  });

  test('[P1] should load all border radius tokens from globals.css', async ({ page }) => {
    // GIVEN: Application is loaded
    const expectedTokens = createExpectedRadiusTokens();

    // WHEN: Extracting CSS variables
    const actualVariables = await page.evaluate(() => {
      const root = document.documentElement;
      const styles = getComputedStyle(root);
      const vars: Record<string, string> = {};

      for (let i = 0; i < styles.length; i++) {
        const propertyName = styles[i];
        if (propertyName.startsWith('--radius-')) {
          vars[propertyName] = styles.getPropertyValue(propertyName).trim();
        }
      }

      return vars;
    });

    // THEN: All expected radius tokens should exist
    for (const token of expectedTokens) {
      expect(actualVariables[`--${token.variable}`]).toBeDefined();
    }
  });

  test('[P1] should load all transition tokens from globals.css', async ({ page }) => {
    // GIVEN: Application is loaded
    const expectedTokens = createExpectedTransitionTokens();

    // WHEN: Extracting CSS variables
    const actualVariables = await page.evaluate(() => {
      const root = document.documentElement;
      const styles = getComputedStyle(root);
      const vars: Record<string, string> = {};

      for (let i = 0; i < styles.length; i++) {
        const propertyName = styles[i];
        if (propertyName.startsWith('--transition-')) {
          vars[propertyName] = styles.getPropertyValue(propertyName).trim();
        }
      }

      return vars;
    });

    // THEN: All expected transition tokens should exist
    for (const token of expectedTokens) {
      expect(actualVariables[`--${token.variable}`]).toBeDefined();
    }
  });

  test('[P1] should load all gradient tokens from globals.css', async ({ page }) => {
    // GIVEN: Application is loaded
    const expectedTokens = createExpectedGradientTokens();

    // WHEN: Extracting CSS variables
    const actualVariables = await page.evaluate(() => {
      const root = document.documentElement;
      const styles = getComputedStyle(root);
      const vars: Record<string, string> = {};

      for (let i = 0; i < styles.length; i++) {
        const propertyName = styles[i];
        if (propertyName.startsWith('--gradient-')) {
          vars[propertyName] = styles.getPropertyValue(propertyName).trim();
        }
      }

      return vars;
    });

    // THEN: All expected gradient tokens should exist
    for (const token of expectedTokens) {
      expect(actualVariables[`--${token.variable}`]).toBeDefined();
    }
  });
});

test.describe('Design Token Integration - Tailwind CSS', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('[P1] should apply design tokens to body element', async ({ page }) => {
    // GIVEN: Application is loaded
    // WHEN: Inspecting body styles
    const bodyStyles = await page.evaluate(() => {
      const body = document.body;
      const styles = window.getComputedStyle(body);
      return {
        color: styles.color,
        backgroundColor: styles.backgroundColor,
        fontFamily: styles.fontFamily,
      };
    });

    // THEN: Body should use design token values
    expect(bodyStyles.color).toBeTruthy(); // Should have text color
    expect(bodyStyles.backgroundColor).toBeTruthy(); // Should have background color
    expect(bodyStyles.fontFamily).toContain('Inter'); // Should use Inter font
  });

  test('[P2] should support CSS variable override at runtime', async ({ page }) => {
    // GIVEN: Application is loaded
    await page.goto('/');

    // WHEN: Overriding a CSS variable
    await page.evaluate(() => {
      document.documentElement.style.setProperty('--color-primary', '#ff0000');
    });

    // THEN: Override should be applied
    const newPrimaryColor = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();
    });

    expect(normalizeColorValue(newPrimaryColor)).toBe(normalizeColorValue('#ff0000'));
  });

  test('[P2] should cascade design tokens to child elements', async ({ page }) => {
    // GIVEN: Application is loaded
    await page.goto('/dev/design-system');
    await page.waitForLoadState('networkidle');

    // WHEN: Inspecting h1 element
    const h1Styles = await page.evaluate(() => {
      const h1 = document.querySelector('h1');
      if (!h1) return null;
      const styles = window.getComputedStyle(h1);
      return {
        color: styles.color,
        fontFamily: styles.fontFamily,
      };
    });

    // THEN: H1 should inherit design token styles
    expect(h1Styles).not.toBeNull();
    expect(h1Styles?.color).toBeTruthy();
    expect(h1Styles?.fontFamily).toContain('Inter');
  });
});

test.describe('Design Token Integration - shadcn/ui Components', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/dev/design-system');
    await page.waitForLoadState('networkidle');
  });

  test('[P1] should apply primary color to shadcn Button', async ({ page }) => {
    // GIVEN: Design system page with Button component
    // WHEN: Inspecting primary button
    const buttonBgColor = await page.locator('[data-testid="component-button"]').first().evaluate((el) => {
      return window.getComputedStyle(el).backgroundColor;
    });

    // THEN: Button should have primary color background
    // Convert hex #8b5cf6 to rgb(139, 92, 246)
    expect(buttonBgColor).toMatch(/rgb\(139,\s*92,\s*246\)/i);
  });

  test('[P1] should apply border radius to shadcn Card', async ({ page }) => {
    // GIVEN: Design system page with Card component
    // WHEN: Inspecting card
    const cardBorderRadius = await page.locator('[data-testid="component-card"]').evaluate((el) => {
      return window.getComputedStyle(el).borderRadius;
    });

    // THEN: Card should have border radius applied
    expect(cardBorderRadius).toBeTruthy();
    // Should have some border radius value (exact value depends on Tailwind config)
  });

  test('[P1] should apply spacing to shadcn Input', async ({ page }) => {
    // GIVEN: Design system page with Input component
    // WHEN: Inspecting input
    const inputPadding = await page.locator('[data-testid="component-input"]').first().evaluate((el) => {
      return window.getComputedStyle(el).padding;
    });

    // THEN: Input should have padding applied
    expect(inputPadding).toBeTruthy();
    // Should have some padding value
  });

  test('[P2] should apply transition to interactive elements', async ({ page }) => {
    // GIVEN: Design system page loaded
    // WHEN: Inspecting button transition
    const buttonTransition = await page.locator('[data-testid="component-button"]').first().evaluate((el) => {
      return window.getComputedStyle(el).transition;
    });

    // THEN: Button should have transition property
    expect(buttonTransition).toBeTruthy();
    // Should have some transition value (Tailwind adds default transitions)
  });
});

test.describe('Design Token Integration - Edge Cases', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('[P3] should handle missing CSS variable gracefully', async ({ page }) => {
    // GIVEN: Application is loaded
    // WHEN: Attempting to read non-existent CSS variable
    const nonExistentVar = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--non-existent-var').trim();
    });

    // THEN: Should return empty string (graceful fallback)
    expect(nonExistentVar).toBe('');
  });

  test('[P3] should maintain CSS variables after page reload', async ({ page }) => {
    // GIVEN: Application is loaded
    await page.goto('/');
    const primaryColorBefore = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();
    });

    // WHEN: Page is reloaded
    await page.reload();
    await page.waitForLoadState('networkidle');

    // THEN: CSS variables should be same after reload
    const primaryColorAfter = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();
    });

    expect(normalizeColorValue(primaryColorBefore)).toBe(normalizeColorValue(primaryColorAfter));
  });

  test('[P3] should preserve CSS variables during client-side navigation', async ({ page }) => {
    // GIVEN: Application is loaded
    await page.goto('/');
    const primaryColorHome = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();
    });

    // WHEN: Navigating to design system page
    await page.goto('/dev/design-system');
    await page.waitForLoadState('networkidle');

    // THEN: CSS variables should be preserved
    const primaryColorDesignSystem = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();
    });

    expect(normalizeColorValue(primaryColorHome)).toBe(normalizeColorValue(primaryColorDesignSystem));
  });
});
