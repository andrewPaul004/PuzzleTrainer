/**
 * Design System Test Fixtures
 * Provides fixtures for design system testing with page setup and cleanup
 */

import { test as base, Page } from '@playwright/test';

type DesignSystemFixtures = {
  designSystemPage: Page;
  cssVariables: Record<string, string>;
};

export const test = base.extend<DesignSystemFixtures>({
  /**
   * Fixture: designSystemPage
   * Automatically navigates to /dev/design-system and waits for load
   * Auto-cleanup: Returns to home page after test
   */
  designSystemPage: async ({ page }, use) => {
    // Setup: Navigate to design system page
    await page.goto('/dev/design-system');
    await page.waitForLoadState('networkidle');

    // Provide to test
    await use(page);

    // Cleanup: Navigate back to home (optional, helps with test isolation)
    await page.goto('/');
  },

  /**
   * Fixture: cssVariables
   * Extracts all CSS custom properties from :root for validation
   * Returns object with variable names as keys (without -- prefix)
   */
  cssVariables: async ({ page }, use) => {
    // Setup: Extract all CSS variables from :root
    const variables = await page.evaluate(() => {
      const root = document.documentElement;
      const styles = getComputedStyle(root);
      const vars: Record<string, string> = {};

      // Get all CSS properties
      for (let i = 0; i < styles.length; i++) {
        const propertyName = styles[i];
        if (propertyName.startsWith('--')) {
          const value = styles.getPropertyValue(propertyName).trim();
          // Remove -- prefix for easier access in tests
          const key = propertyName.substring(2);
          vars[key] = value;
        }
      }

      return vars;
    });

    // Provide to test
    await use(variables);

    // No cleanup needed for read-only operation
  },
});

export { expect } from '@playwright/test';
