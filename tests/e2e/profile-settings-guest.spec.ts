/**
 * E2E Tests - Story 2.7: Profile Settings for Guest Users
 *
 * Tests guest user restrictions and upgrade prompts in settings:
 * - Display name editing (allowed for guests, local only)
 * - Password change hidden for guests
 * - Data export hidden for guests (no cloud sync)
 * - Account deletion available for guests
 * - Upgrade to Full Account CTA shown
 *
 * @see docs/tests/atdd-checklist-2-7-user-profile-settings-page.md
 */

import { test, expect } from '@playwright/test';

test.describe('Story 2.7: Profile Settings - Guest User Handling', () => {
  test.beforeEach(async ({ page }) => {
    // Create guest user and navigate to settings
    await page.goto('/');

    // Click "Continue as Guest" button to enter guest mode
    await page.click('[data-testid="guest-mode-button"]');

    // Wait for guest session to be established
    await page.waitForURL(/\/(assessment|dashboard)/, { timeout: 10000 });

    // Navigate to settings page
    await page.goto('/settings');
    await page.waitForLoadState('networkidle');
  });

  /**
   * [P1] Guest users can edit display name (local only)
   *
   * Given: Guest user is on settings page
   * When: Guest edits display name
   * Then: Display name is editable and saves locally
   */
  test('[P1] Guest can edit display name locally', async ({ page }) => {
    // Given: Display name input is visible
    const displayNameInput = page.locator('[data-testid="displayname-input"]');
    await expect(displayNameInput).toBeVisible();

    // And: Input is enabled
    await expect(displayNameInput).toBeEnabled();

    // When: Guest changes display name
    const newDisplayName = `Guest User ${Date.now()}`;
    await displayNameInput.clear();
    await displayNameInput.fill(newDisplayName);

    // Then: Input value is updated
    const inputValue = await displayNameInput.inputValue();
    expect(inputValue).toBe(newDisplayName);

    // And: Success toast appears (local save)
    await page.waitForTimeout(1000); // Debounce + save
    const toast = await page.waitForSelector('[data-sonner-toast]', { timeout: 5000 });
    const toastText = await toast.textContent();
    expect(toastText).toMatch(/profile updated|saved/i);
  });

  /**
   * [P0] Change Password button hidden for guest users
   *
   * Given: Guest user is on settings page
   * When: Profile tab is visible
   * Then: "Change Password" button is NOT displayed
   */
  test('[P0] Change Password button hidden for guests', async ({ page }) => {
    // Then: Change password button is NOT visible
    const changePasswordButton = page.locator('[data-testid="change-password-button"]');
    await expect(changePasswordButton).not.toBeVisible();
  });

  /**
   * [P0] Export My Data button hidden for guest users
   *
   * Given: Guest user is on settings page
   * When: Profile tab is visible
   * Then: "Export My Data" button is NOT displayed
   */
  test('[P0] Export Data button hidden for guests', async ({ page }) => {
    // Then: Export data button is NOT visible
    const exportButton = page.locator('[data-testid="export-data-button"]');
    await expect(exportButton).not.toBeVisible();
  });

  /**
   * [P1] Upgrade to Full Account CTA shown for guests
   *
   * Given: Guest user is on settings page
   * When: Profile tab is visible
   * Then: "Upgrade to Full Account" banner is displayed
   */
  test('[P1] Upgrade Account CTA shown for guests', async ({ page }) => {
    // Then: Upgrade banner is visible
    const upgradeBanner = page.locator('[data-testid="upgrade-account-banner"]');
    await expect(upgradeBanner).toBeVisible();

    // And: Banner contains upgrade message
    const bannerText = await upgradeBanner.textContent();
    expect(bannerText).toMatch(/upgrade.*account|create.*account|full account/i);

    // And: Upgrade button is visible
    const upgradeButton = page.locator('[data-testid="upgrade-account-button"]');
    await expect(upgradeButton).toBeVisible();
  });

  /**
   * [P1] Upgrade button navigates to signup with conversion flag
   *
   * Given: Guest user is on settings page
   * When: Guest clicks "Upgrade Account" button
   * Then: User is redirected to signup page with conversion=true query param
   */
  test('[P1] Upgrade button navigates to signup conversion', async ({ page }) => {
    // When: Guest clicks upgrade button
    await page.click('[data-testid="upgrade-account-button"]');

    // Then: User is redirected to signup with conversion flag
    await page.waitForURL(/\/signup\?.*conversion=true/, { timeout: 5000 });

    // And: URL contains conversion parameter
    expect(page.url()).toMatch(/conversion=true/);
  });

  /**
   * [P2] Delete Account available for guests (deletes local data)
   *
   * Given: Guest user is on settings page
   * When: Profile tab is visible
   * Then: "Delete Account" button is available
   */
  test('[P2] Delete Account button available for guests', async ({ page }) => {
    // Then: Delete account button is visible
    const deleteButton = page.locator('[data-testid="delete-account-button"]');
    await expect(deleteButton).toBeVisible();

    // And: Button is enabled
    await expect(deleteButton).toBeEnabled();
  });

  /**
   * [P2] Guest email displayed as "Guest User" or similar
   *
   * Given: Guest user is on settings page
   * When: Profile tab is visible
   * Then: Email field shows "Guest User" or "No email (guest mode)"
   */
  test('[P2] Guest email shows guest indicator', async ({ page }) => {
    // Then: Email display is visible
    const emailDisplay = page.locator('[data-testid="email-display"]');
    await expect(emailDisplay).toBeVisible();

    // And: Email shows guest indicator (not an actual email)
    const emailText = await emailDisplay.textContent();
    expect(emailText).toMatch(/guest|no email|not set/i);
  });

  /**
   * [P2] Account created date shown for guests (local creation)
   *
   * Given: Guest user is on settings page
   * When: Profile tab is visible
   * Then: Account creation date is displayed (local storage timestamp)
   */
  test('[P2] Account created date shown for guests', async ({ page }) => {
    // Then: Created date is visible
    const createdDate = page.locator('[data-testid="account-created-date"]');
    await expect(createdDate).toBeVisible();

    // And: Date is in readable format
    const dateText = await createdDate.textContent();
    expect(dateText).toBeTruthy();
    // Guest users created "just now" or "a few seconds ago"
    expect(dateText).toMatch(/just now|ago|seconds|minutes/i);
  });

  /**
   * [P1] Log Out button available for guests (clears local session)
   *
   * Given: Guest user is on settings page
   * When: Profile tab is visible
   * Then: "Log Out" button is available
   */
  test('[P1] Log Out button available for guests', async ({ page }) => {
    // Then: Logout button is visible
    const logoutButton = page.locator('[data-testid="logout-button"]');
    await expect(logoutButton).toBeVisible();

    // And: Button is enabled
    await expect(logoutButton).toBeEnabled();
  });

  /**
   * [P1] Guest logout redirects to home page
   *
   * Given: Guest user is on settings page
   * When: Guest clicks "Log Out"
   * Then: User is redirected to home/landing page (not login)
   */
  test('[P1] Guest logout redirects to home', async ({ page }) => {
    // When: Guest clicks logout button
    await page.click('[data-testid="logout-button"]');

    // Then: User is redirected to home page
    await page.waitForURL('/', { timeout: 5000 });

    // And: URL is home/landing page
    expect(page.url()).toMatch(/\/$|\/home/);
  });
});
