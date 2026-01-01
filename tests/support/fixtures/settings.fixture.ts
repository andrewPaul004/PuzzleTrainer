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
import { Page } from '@playwright/test';

/**
 * Settings page fixture type
 */
interface SettingsPageFixture {
  settingsPage: {
    goto: () => Promise<void>;
    selectTab: (tabName: 'profile' | 'preferences' | 'accessibility') => Promise<void>;
    isOnSettingsPage: () => Promise<boolean>;
    updateDisplayName: (newName: string) => Promise<void>;
    getDisplayName: () => Promise<string>;
    openChangePasswordDialog: () => Promise<void>;
    changePassword: (
      currentPassword: string,
      newPassword: string,
      confirmPassword: string
    ) => Promise<void>;
    closePasswordDialog: () => Promise<void>;
    openDeleteAccountDialog: () => Promise<void>;
    setDeleteConfirmationText: (text: string) => Promise<void>;
    clickExportDataButton: () => Promise<void>;
    clickLogoutButton: () => Promise<void>;
    getEmailDisplay: () => Promise<string>;
    getAccountCreatedDate: () => Promise<string>;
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
   *   await settingsPage.updateDisplayName('New Name');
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

      /**
       * Update display name field
       *
       * @param newName - New display name
       */
      updateDisplayName: async (newName: string) => {
        const displayNameInput = page.locator('[data-testid="displayname-input"]');
        await expect(displayNameInput).toBeVisible();
        await displayNameInput.clear();
        await displayNameInput.fill(newName);
      },

      /**
       * Get current display name value
       *
       * @returns Current display name
       */
      getDisplayName: async () => {
        const displayNameInput = page.locator('[data-testid="displayname-input"]');
        return await displayNameInput.inputValue();
      },

      /**
       * Open change password dialog
       */
      openChangePasswordDialog: async () => {
        const changePasswordButton = page.locator('[data-testid="change-password-button"]');
        await expect(changePasswordButton).toBeVisible();
        await changePasswordButton.click();

        // Wait for dialog to open
        const dialog = page.locator('[role="dialog"]');
        await expect(dialog).toBeVisible();
      },

      /**
       * Change password through dialog
       *
       * @param currentPassword - Current password
       * @param newPassword - New password
       * @param confirmPassword - Confirm new password
       */
      changePassword: async (
        currentPassword: string,
        newPassword: string,
        confirmPassword: string
      ) => {
        const dialog = page.locator('[role="dialog"]');

        // Fill in password fields
        await dialog.locator('[data-testid="current-password-input"]').fill(currentPassword);
        await dialog.locator('[data-testid="new-password-input"]').fill(newPassword);
        await dialog
          .locator('[data-testid="confirm-password-input"]')
          .fill(confirmPassword);

        // Submit
        await dialog.locator('[data-testid="password-change-submit"]').click();
      },

      /**
       * Close password dialog
       */
      closePasswordDialog: async () => {
        const dialog = page.locator('[role="dialog"]');
        const closeButton = dialog.locator('[aria-label="Close"], button:has-text("Close")').first();
        if (await closeButton.count() > 0) {
          await closeButton.click();
        }
        // Wait for dialog to close
        await page.waitForFunction(() => {
          const d = document.querySelector('[role="dialog"]');
          return !d || !window.getComputedStyle(d).display || window.getComputedStyle(d).display === 'none';
        });
      },

      /**
       * Open delete account confirmation dialog
       */
      openDeleteAccountDialog: async () => {
        const deleteButton = page.locator('[data-testid="delete-account-button"]');
        await expect(deleteButton).toBeVisible();
        await deleteButton.click();

        // Wait for dialog to open
        const dialog = page.locator('[role="dialog"]');
        await expect(dialog).toBeVisible();
      },

      /**
       * Set delete confirmation text
       *
       * @param text - Confirmation text to type
       */
      setDeleteConfirmationText: async (text: string) => {
        const dialog = page.locator('[role="dialog"]');
        const confirmInput = dialog.locator('[data-testid="delete-confirmation-input"]');
        await expect(confirmInput).toBeVisible();
        await confirmInput.clear();
        await confirmInput.fill(text);
      },

      /**
       * Click export data button
       */
      clickExportDataButton: async () => {
        const exportButton = page.locator('[data-testid="export-data-button"]');
        await expect(exportButton).toBeVisible();
        await exportButton.click();
      },

      /**
       * Click logout button
       */
      clickLogoutButton: async () => {
        const logoutButton = page.locator('[data-testid="logout-button"]');
        await expect(logoutButton).toBeVisible();
        await logoutButton.click();
      },

      /**
       * Get email address display text
       *
       * @returns Email address or null if not found
       */
      getEmailDisplay: async () => {
        const emailDisplay = page.locator('[data-testid="email-display"]');
        const text = await emailDisplay.textContent();
        return text || '';
      },

      /**
       * Get account created date display text
       *
       * @returns Created date text or empty string if not found
       */
      getAccountCreatedDate: async () => {
        const createdDate = page.locator('[data-testid="account-created-date"]');
        const text = await createdDate.textContent();
        return text || '';
      },
    };

    // Provide to test
    await use(settingsPage);

    // No cleanup needed (page navigation handled by test framework)
  },
});

export { expect };
