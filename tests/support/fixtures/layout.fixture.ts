/**
 * Layout test fixtures
 * Provides reusable test fixtures for layout and navigation testing
 * Following pure function → fixture → mergeTests pattern from fixture-architecture.md
 */

import { test as base } from '@playwright/test';

/**
 * Fixture types for layout testing
 */
type LayoutFixtures = {
  mobileViewport: void;
  tabletViewport: void;
  desktopViewport: void;
  largeViewport: void;
  authenticatedPage: void;
  reducedMotionPage: void;
  darkModePage: void;
};

/**
 * Extended test with common layout viewport configurations
 */
export const test = base.extend<LayoutFixtures>({
  /**
   * Mobile viewport (375x667 - iPhone SE)
   * Auto-configures before test, restores after
   */
  mobileViewport: async ({ page }, use) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await use();
    // Auto-cleanup: viewport resets between tests automatically
  },

  /**
   * Tablet viewport (768x1024 - iPad)
   */
  tabletViewport: async ({ page }, use) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await use();
  },

  /**
   * Desktop viewport (1280x720 - Standard desktop)
   */
  desktopViewport: async ({ page }, use) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await use();
  },

  /**
   * Large desktop viewport (1920x1080 - Full HD)
   */
  largeViewport: async ({ page }, use) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await use();
  },

  /**
   * Authenticated user session
   * Creates session, provides to test, auto-cleans up
   */
  authenticatedPage: async ({ page }, use) => {
    // Setup: Navigate to app and set auth token
    // In future: await login(page, testUser)
    await page.goto('/dashboard');
    await use();
    // Cleanup: Session clears automatically with page context
  },

  /**
   * Page with reduced motion preference
   */
  reducedMotionPage: async ({ page }, use) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await use();
    // Auto-cleanup: preference resets between tests
  },

  /**
   * Page with dark mode preference
   */
  darkModePage: async ({ page }, use) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await use();
  },
});

export { expect } from '@playwright/test';
