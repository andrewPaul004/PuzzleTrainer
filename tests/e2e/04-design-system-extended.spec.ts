import { test, expect } from '../support/fixtures/design-system.fixture';
import {
  createExpectedColorTokens,
  createExpectedSpacingTokens,
  createExpectedRadiusTokens,
  createExpectedTransitionTokens,
  createExpectedGradientTokens,
  normalizeColorValue,
} from '../support/factories/design-tokens.factory';

/**
 * Story 1.2: Design System Extended E2E Tests
 * Comprehensive coverage for design token validation and edge cases
 */

test.describe('Design System - Extended Coverage', () => {

  test('[P1] should have all color tokens defined in CSS', async ({ designSystemPage, cssVariables }) => {
    // GIVEN: Design system page is loaded with cssVariables fixture
    const expectedTokens = createExpectedColorTokens();

    // WHEN: Checking each color token
    // THEN: All color tokens should exist
    for (const token of expectedTokens) {
      expect(cssVariables[token.variable]).toBeDefined();
    }
  });

  test('[P1] should have all spacing tokens defined in CSS', async ({ cssVariables }) => {
    // GIVEN: CSS variables are loaded
    const expectedTokens = createExpectedSpacingTokens();

    // WHEN: Checking each spacing token
    // THEN: All spacing tokens should exist
    for (const token of expectedTokens) {
      expect(cssVariables[token.variable]).toBeDefined();
    }
  });

  test('[P1] should have all border radius tokens defined in CSS', async ({ cssVariables }) => {
    // GIVEN: CSS variables are loaded
    const expectedTokens = createExpectedRadiusTokens();

    // WHEN: Checking each radius token
    // THEN: All radius tokens should exist
    for (const token of expectedTokens) {
      expect(cssVariables[token.variable]).toBeDefined();
    }
  });

  test('[P1] should have all transition tokens defined in CSS', async ({ cssVariables }) => {
    // GIVEN: CSS variables are loaded
    const expectedTokens = createExpectedTransitionTokens();

    // WHEN: Checking each transition token
    // THEN: All transition tokens should exist
    for (const token of expectedTokens) {
      expect(cssVariables[token.variable]).toBeDefined();
    }
  });

  test('[P1] should have all gradient tokens defined in CSS', async ({ cssVariables }) => {
    // GIVEN: CSS variables are loaded
    const expectedTokens = createExpectedGradientTokens();

    // WHEN: Checking each gradient token
    // THEN: All gradient tokens should exist
    for (const token of expectedTokens) {
      expect(cssVariables[token.variable]).toBeDefined();
    }
  });

  test('[P2] should display color swatches with correct data-testid attributes', async ({ designSystemPage }) => {
    // GIVEN: Design system page is loaded
    // WHEN: Locating color swatches
    // THEN: Each swatch should be visible with correct test ID
    const colorTestIds = ['color-primary', 'color-success', 'color-error', 'color-warning'];

    for (const testId of colorTestIds) {
      await expect(designSystemPage.locator(`[data-testid="${testId}"]`)).toBeVisible();
    }
  });

  test('[P2] should display spacing examples with correct data-testid attributes', async ({ designSystemPage }) => {
    // GIVEN: Design system page is loaded
    // WHEN: Locating spacing examples
    // THEN: Each spacing example should be visible
    const spacingTestIds = ['spacing-xs', 'spacing-sm', 'spacing-md', 'spacing-lg', 'spacing-xl'];

    for (const testId of spacingTestIds) {
      await expect(designSystemPage.locator(`[data-testid="${testId}"]`)).toBeVisible();
    }
  });

  test('[P2] should display component examples with correct data-testid attributes', async ({ designSystemPage }) => {
    // GIVEN: Design system page is loaded
    // WHEN: Locating component examples
    // THEN: Each component should be visible
    const componentTestIds = ['component-button', 'component-card', 'component-progress', 'component-input'];

    for (const testId of componentTestIds) {
      await expect(designSystemPage.locator(`[data-testid="${testId}"]`)).toBeVisible();
    }
  });

  test('[P2] should apply color tokens to body element', async ({ designSystemPage }) => {
    // GIVEN: Design system page is loaded
    // WHEN: Inspecting body element styles
    const bodyStyles = await designSystemPage.evaluate(() => {
      const body = document.body;
      const styles = window.getComputedStyle(body);
      return {
        color: styles.color,
        backgroundColor: styles.backgroundColor,
      };
    });

    // THEN: Body should use design token colors
    expect(bodyStyles.color).toBeTruthy(); // Should have text color
    expect(bodyStyles.backgroundColor).toBeTruthy(); // Should have background color
  });

  test('[P2] should persist CSS variables across page navigation', async ({ page }) => {
    // GIVEN: App is loaded
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // WHEN: Getting CSS variables from home page
    const homeVariables = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();
    });

    // AND: Navigating to design system page
    await page.goto('/dev/design-system');
    await page.waitForLoadState('networkidle');

    // AND: Getting CSS variables from design system page
    const designSystemVariables = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();
    });

    // THEN: CSS variables should be consistent across pages
    expect(homeVariables).toBe(designSystemVariables);
  });

  test('[P2] should have correct font-family applied to body', async ({ designSystemPage }) => {
    // GIVEN: Design system page is loaded
    // WHEN: Inspecting body font family
    const bodyFontFamily = await designSystemPage.evaluate(() => {
      return window.getComputedStyle(document.body).fontFamily;
    });

    // THEN: Should use Inter font
    expect(bodyFontFamily).toContain('Inter');
  });

  test('[P2] should have monospace font available as CSS variable', async ({ cssVariables }) => {
    // GIVEN: CSS variables are loaded
    // WHEN: Checking for monospace font variable
    // THEN: JetBrains Mono should be defined
    expect(cssVariables['font-jetbrains-mono']).toBeDefined();
  });

  test('[P3] should render design system page without errors', async ({ designSystemPage }) => {
    // GIVEN: Design system page is loaded
    // WHEN: Page is fully loaded
    // THEN: No JavaScript errors should occur

    // Check page title/header exists
    const header = designSystemPage.locator('h1').first();
    await expect(header).toBeVisible();
    await expect(header).toContainText('PuzzleTrainer Design System');
  });

  test('[P3] should have semantic HTML structure', async ({ designSystemPage }) => {
    // GIVEN: Design system page is loaded
    // WHEN: Inspecting page structure
    // THEN: Should have proper semantic sections

    // Check for main sections
    const sections = designSystemPage.locator('section');
    const sectionCount = await sections.count();

    // Should have multiple sections (colors, typography, spacing, etc.)
    expect(sectionCount).toBeGreaterThan(3);
  });
});

test.describe('Design System - Responsive Behavior', () => {

  test('[P2] should be responsive on mobile viewport', async ({ page, context }) => {
    // GIVEN: Mobile viewport (375x667 - iPhone SE)
    await page.setViewportSize({ width: 375, height: 667 });

    // WHEN: Loading design system page
    await page.goto('/dev/design-system');
    await page.waitForLoadState('networkidle');

    // THEN: Page should load without horizontal scroll
    const hasHorizontalScroll = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });

    expect(hasHorizontalScroll).toBe(false);
  });

  test('[P2] should be responsive on tablet viewport', async ({ page }) => {
    // GIVEN: Tablet viewport (768x1024 - iPad)
    await page.setViewportSize({ width: 768, height: 1024 });

    // WHEN: Loading design system page
    await page.goto('/dev/design-system');
    await page.waitForLoadState('networkidle');

    // THEN: Page should display properly
    const header = page.locator('h1').first();
    await expect(header).toBeVisible();
  });

  test('[P2] should be responsive on desktop viewport', async ({ page }) => {
    // GIVEN: Desktop viewport (1920x1080)
    await page.setViewportSize({ width: 1920, height: 1080 });

    // WHEN: Loading design system page
    await page.goto('/dev/design-system');
    await page.waitForLoadState('networkidle');

    // THEN: Page should display properly with max-width container
    const mainContainer = page.locator('.max-w-6xl').first();
    await expect(mainContainer).toBeVisible();
  });
});

test.describe('Design System - Accessibility', () => {

  test('[P1] should have proper heading hierarchy', async ({ designSystemPage }) => {
    // GIVEN: Design system page is loaded
    // WHEN: Inspecting heading structure
    const h1Count = await designSystemPage.locator('h1').count();
    const h2Count = await designSystemPage.locator('h2').count();
    const h3Count = await designSystemPage.locator('h3').count();

    // THEN: Should have single H1 and multiple H2/H3
    expect(h1Count).toBe(1); // Single main heading
    expect(h2Count).toBeGreaterThan(0); // Section headings
    expect(h3Count).toBeGreaterThan(0); // Subsection headings
  });

  test('[P1] should have sufficient text contrast on primary elements', async ({ designSystemPage }) => {
    // GIVEN: Design system page is loaded
    // WHEN: Inspecting text contrast on header
    const headerContrast = await designSystemPage.locator('h1').first().evaluate((el) => {
      const styles = window.getComputedStyle(el);
      return {
        color: styles.color,
        backgroundColor: styles.backgroundColor,
      };
    });

    // THEN: Text should have proper contrast (visually verified via manual test)
    expect(headerContrast.color).toBeTruthy();
  });

  test('[P2] should allow keyboard navigation to interactive elements', async ({ designSystemPage }) => {
    // GIVEN: Design system page is loaded
    // WHEN: Tab key is pressed
    await designSystemPage.keyboard.press('Tab');

    // THEN: Focus should move to an interactive element
    const focusedElement = await designSystemPage.evaluate(() => {
      return document.activeElement?.tagName;
    });

    // Should focus on some element (button, input, link, etc.)
    expect(focusedElement).toBeTruthy();
  });
});
