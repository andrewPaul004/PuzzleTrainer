/**
 * Settings Page Fixtures - Story 2.7: User Profile & Settings Page
 *
 * Provides settings page navigation and state fixtures for E2E tests.
 * Follows fixture-architecture pattern: setup → use → cleanup.
 *
 * @see docs/tests/atdd-checklist-2-7-user-profile-settings-page.md
 * @see .bmad/bmm/testarch/knowledge/fixture-architecture.md
 */

import { test as base, expect } from './auth.fixture';

/**
 * Settings page fixture type
 */
interface SettingsPageFixture {
  settingsPage: {
    goto: () => Promise<void>;
    selectTab: (tabName: 'profile' | 'preferences' | 'accessibility') => Promise<void>;
    isOnSettingsPage: () => Promise<boolean>;
  };
}

/**
 * Extended test with settings page fixture
 * Combines with auth fixture for authenticated settings access
 */
export const test = base.extend<SettingsPageFixture>({
  /**
   * Settings page helper fixture
   *
   * Provides navigation and interaction helpers for settings page
   *
   * Usage:
   * ```typescript
   * test('edit profile', async ({ page, authenticatedUser, settingsPage }) => {
   *   await settingsPage.goto();
   *   await settingsPage.selectTab('profile');
   *   // Test profile editing
   * });
   * ```
   */
  settingsPage: async ({ page }, use) => {
    const settingsPage = {
      /**
       * Navigate to settings page
       */
      goto: async () => {
        await page.goto('/settings');
        await page.waitForLoadState('networkidle');
      },

      /**
       * Select a specific tab in settings
       *
       * @param tabName - Tab to select (profile, preferences, accessibility)
       */
      selectTab: async (tabName: 'profile' | 'preferences' | 'accessibility') => {
        const tab = page.locator('[role="tab"]', {
          hasText: new RegExp(tabName, 'i'),
        });
        await tab.click();

        // Wait for tab panel to be visible
        const tabPanel = page.locator('[role="tabpanel"]', {
          hasText: new RegExp(tabName, 'i'),
        });
        await expect(tabPanel).toBeVisible();
      },

      /**
       * Check if currently on settings page
       *
       * @returns True if on settings page
       */
      isOnSettingsPage: async () => {
        const url = page.url();
        return url.includes('/settings');
      },
    };

    // Provide to test
    await use(settingsPage);

    // No cleanup needed (page navigation handled by test framework)
  },
});

export { expect };
