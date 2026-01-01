/**
 * E2E Tests - Story 2.7: User Profile & Settings Page
 *
 * Tests the complete profile and settings management including:
 * - Email display (read-only)
 * - Display name editing with auto-save
 * - Account created date display
 * - Password change dialog and flow
 * - Account deletion with confirmation
 * - Data export functionality
 * - Logout functionality
 * - Guest user handling (feature restrictions)
 * - Profile updates syncing to Supabase
 *
 * @see docs/tests/atdd-checklist-2-7-user-profile-settings-page.md
 */

import { test, expect } from '../support/fixtures/auth.fixture';

test.describe('Story 2.7: User Profile & Settings Page', () => {
  test.beforeEach(async ({ page, authenticatedUser }) => {
    // Navigate to settings page as authenticated user
    await page.goto('/settings');
    await page.waitForLoadState('networkidle');
  });

  /**
   * [P0] AC1: Email address displayed (read-only)
   *
   * Given: User is on settings page
   * When: Profile tab is visible
   * Then: User's email address is displayed as read-only
   */
  test('[P0] Email address displayed as read-only', async ({ page, authenticatedUser }) => {
    // Then: Email field is visible
    const emailDisplay = page.locator('[data-testid="email-display"]');
    await expect(emailDisplay).toBeVisible();

    // And: Email value matches authenticated user
    const emailText = await emailDisplay.textContent();
    expect(emailText).toContain(authenticatedUser.email);

    // And: Email is read-only (not an input field or disabled input)
    const emailInput = page.locator('input[data-testid="email-display"]');
    const emailInputCount = await emailInput.count();
    if (emailInputCount > 0) {
      // If it's an input, it should be disabled
      await expect(emailInput).toBeDisabled();
    }
  });

  /**
   * [P0] AC2: Display name is editable
   *
   * Given: User is on settings page
   * When: User changes display name
   * Then: Input field is editable and accepts changes
   */
  test('[P0] Display name is editable', async ({ page, authenticatedUser }) => {
    // Given: Display name input is visible
    const displayNameInput = page.locator('[data-testid="displayname-input"]');
    await expect(displayNameInput).toBeVisible();

    // And: Input is not disabled
    await expect(displayNameInput).toBeEnabled();

    // When: User changes display name
    const newDisplayName = `Updated Name ${Date.now()}`;
    await displayNameInput.clear();
    await displayNameInput.fill(newDisplayName);

    // Then: Input value is updated
    const inputValue = await displayNameInput.inputValue();
    expect(inputValue).toBe(newDisplayName);
  });

  /**
   * [P0] AC3: Account created date shown
   *
   * Given: User is on settings page
   * When: Profile tab is visible
   * Then: Account creation date is displayed in relative format
   */
  test('[P0] Account created date is displayed', async ({ page }) => {
    // Then: Created date label is visible
    const createdDateLabel = page.locator('[data-testid="account-created-label"]');
    await expect(createdDateLabel).toBeVisible();

    // And: Created date value is displayed
    const createdDate = page.locator('[data-testid="account-created-date"]');
    await expect(createdDate).toBeVisible();

    // And: Date is in readable format (e.g., "2 days ago" or specific date)
    const dateText = await createdDate.textContent();
    expect(dateText).toBeTruthy();
    expect(dateText!.length).toBeGreaterThan(0);
  });

  /**
   * [P1] AC4: Change Password button available
   *
   * Given: User is on settings page (authenticated, not guest)
   * When: Profile tab is visible
   * Then: "Change Password" button is available
   */
  test('[P1] Change Password button is available', async ({ page }) => {
    // Then: Change password button is visible
    const changePasswordButton = page.locator('[data-testid="change-password-button"]');
    await expect(changePasswordButton).toBeVisible();

    // And: Button is enabled
    await expect(changePasswordButton).toBeEnabled();

    // And: Button text is correct
    const buttonText = await changePasswordButton.textContent();
    expect(buttonText).toMatch(/change password/i);
  });

  /**
   * [P1] AC4: Change Password dialog opens and functions
   *
   * Given: User clicks "Change Password" button
   * When: Dialog opens
   * Then: Current password, new password, and confirm password fields are visible
   */
  test('[P1] Change Password dialog opens with required fields', async ({ page }) => {
    // Given: User clicks change password button
    await page.click('[data-testid="change-password-button"]');

    // Then: Dialog is visible
    const dialog = page.locator('[role="dialog"]');
    await expect(dialog).toBeVisible();

    // And: Dialog title is correct
    const dialogTitle = dialog.locator('[data-testid="dialog-title"]');
    const titleText = await dialogTitle.textContent();
    expect(titleText).toMatch(/change password/i);

    // And: Current password field is visible
    const currentPasswordInput = dialog.locator('[data-testid="current-password-input"]');
    await expect(currentPasswordInput).toBeVisible();

    // And: New password field is visible
    const newPasswordInput = dialog.locator('[data-testid="new-password-input"]');
    await expect(newPasswordInput).toBeVisible();

    // And: Confirm password field is visible
    const confirmPasswordInput = dialog.locator('[data-testid="confirm-password-input"]');
    await expect(confirmPasswordInput).toBeVisible();

    // And: Submit button is visible
    const submitButton = dialog.locator('[data-testid="password-change-submit"]');
    await expect(submitButton).toBeVisible();
  });

  /**
   * [P1] AC5: Delete Account button with confirmation available
   *
   * Given: User is on settings page
   * When: Profile tab is visible
   * Then: "Delete Account" button is available with destructive styling
   */
  test('[P1] Delete Account button is available', async ({ page }) => {
    // Then: Delete account button is visible
    const deleteButton = page.locator('[data-testid="delete-account-button"]');
    await expect(deleteButton).toBeVisible();

    // And: Button is enabled
    await expect(deleteButton).toBeEnabled();

    // And: Button text is correct
    const buttonText = await deleteButton.textContent();
    expect(buttonText).toMatch(/delete account/i);

    // And: Button has destructive styling (variant="destructive")
    const buttonClass = await deleteButton.getAttribute('class');
    expect(buttonClass).toMatch(/destructive|danger|error/i);
  });

  /**
   * [P0] AC5: Delete Account requires text confirmation
   *
   * Given: User clicks "Delete Account" button
   * When: Confirmation dialog opens
   * Then: User must type "DELETE" to enable deletion
   */
  test('[P0] Delete Account requires confirmation text', async ({ page }) => {
    // Given: User clicks delete account button
    await page.click('[data-testid="delete-account-button"]');

    // Then: Confirmation dialog is visible
    const dialog = page.locator('[role="dialog"]');
    await expect(dialog).toBeVisible();

    // And: Warning message is displayed
    const warningMessage = dialog.locator('[data-testid="delete-warning"]');
    await expect(warningMessage).toBeVisible();

    // And: Confirmation input field is visible
    const confirmInput = dialog.locator('[data-testid="delete-confirmation-input"]');
    await expect(confirmInput).toBeVisible();

    // And: Delete button is disabled initially
    const confirmButton = dialog.locator('[data-testid="delete-confirm-button"]');
    await expect(confirmButton).toBeDisabled();

    // When: User types incorrect text
    await confirmInput.fill('DELETE ME');

    // Then: Delete button remains disabled
    await expect(confirmButton).toBeDisabled();

    // When: User types correct confirmation text "DELETE"
    await confirmInput.clear();
    await confirmInput.fill('DELETE');

    // Then: Delete button becomes enabled
    await expect(confirmButton).toBeEnabled();
  });

  /**
   * [P1] AC6: Export My Data button available
   *
   * Given: User is on settings page (authenticated, not guest)
   * When: Profile tab is visible
   * Then: "Export My Data" button is available
   */
  test('[P1] Export My Data button is available', async ({ page }) => {
    // Then: Export data button is visible
    const exportButton = page.locator('[data-testid="export-data-button"]');
    await expect(exportButton).toBeVisible();

    // And: Button is enabled
    await expect(exportButton).toBeEnabled();

    // And: Button text is correct
    const buttonText = await exportButton.textContent();
    expect(buttonText).toMatch(/export.*data/i);
  });

  /**
   * [P1] AC7: Log Out button available
   *
   * Given: User is on settings page
   * When: Profile tab is visible
   * Then: "Log Out" button is available
   */
  test('[P1] Log Out button is available', async ({ page }) => {
    // Then: Logout button is visible
    const logoutButton = page.locator('[data-testid="logout-button"]');
    await expect(logoutButton).toBeVisible();

    // And: Button is enabled
    await expect(logoutButton).toBeEnabled();

    // And: Button text is correct
    const buttonText = await logoutButton.textContent();
    expect(buttonText).toMatch(/log out|logout/i);
  });

  /**
   * [P0] AC7: Log Out redirects to login page
   *
   * Given: User is on settings page
   * When: User clicks "Log Out" button
   * Then: User is redirected to login page
   */
  test('[P0] Log Out redirects to login page', async ({ page }) => {
    // When: User clicks logout button
    await page.click('[data-testid="logout-button"]');

    // Then: User is redirected to login page
    await page.waitForURL('/login', { timeout: 5000 });

    // And: URL is correct
    expect(page.url()).toContain('/login');
  });

  /**
   * [P1] AC8: Changes save immediately with success feedback
   *
   * Given: User edits display name
   * When: User stops typing (debounce 500ms)
   * Then: Success toast appears confirming save
   */
  test('[P1] Display name changes save with success feedback', async ({ page }) => {
    // Given: User changes display name
    const displayNameInput = page.locator('[data-testid="displayname-input"]');
    const newDisplayName = `Auto Save Test ${Date.now()}`;
    await displayNameInput.clear();
    await displayNameInput.fill(newDisplayName);

    // When: User stops typing (wait for debounce + save)
    await page.waitForTimeout(1000); // 500ms debounce + 500ms for save

    // Then: Success toast appears
    const toast = await page.waitForSelector('[data-sonner-toast]', { timeout: 5000 });
    const toastText = await toast.textContent();
    expect(toastText).toMatch(/profile updated|saved/i);
  });

  /**
   * [P1] AC8: Loading indicator shown during save
   *
   * Given: User edits display name
   * When: Save is in progress
   * Then: Loading spinner is visible
   */
  test('[P1] Loading indicator shown during save', async ({ page }) => {
    // Given: User changes display name
    const displayNameInput = page.locator('[data-testid="displayname-input"]');
    const newDisplayName = `Loading Test ${Date.now()}`;
    await displayNameInput.clear();
    await displayNameInput.fill(newDisplayName);

    // When: Save is triggered (after debounce)
    await page.waitForTimeout(600); // Just after debounce

    // Then: Loading spinner should be visible
    const loadingSpinner = page.locator('[data-testid="profile-save-loading"]');
    await expect(loadingSpinner).toBeVisible({ timeout: 2000 });
  });

  /**
   * [P1] AC9: Profile updates sync to Supabase
   *
   * Given: User updates display name
   * When: Save completes
   * Then: Sync queue indicator shows synced state
   *
   * Note: This is a visual check. Full sync verification is in integration tests.
   */
  test('[P1] Profile updates queued for sync', async ({ page }) => {
    // Given: User changes display name
    const displayNameInput = page.locator('[data-testid="displayname-input"]');
    const newDisplayName = `Sync Test ${Date.now()}`;
    await displayNameInput.clear();
    await displayNameInput.fill(newDisplayName);

    // When: Save completes
    await page.waitForTimeout(1000);

    // Then: Success toast confirms save
    const toast = await page.waitForSelector('[data-sonner-toast]', { timeout: 5000 });
    const toastText = await toast.textContent();
    expect(toastText).toMatch(/profile updated|saved/i);

    // And: Sync status indicator shows synced (if implemented)
    // This is optional - may be implemented as sync indicator in UI
    const syncIndicator = page.locator('[data-testid="sync-status"]');
    if (await syncIndicator.count() > 0) {
      await expect(syncIndicator).toContainText(/synced|up to date/i);
    }
  });

  /**
   * [P2] Settings page has Tabs component
   *
   * Given: User is on settings page
   * When: Page loads
   * Then: Tabs for Profile, Preferences, Accessibility are visible
   */
  test('[P2] Settings page has tabs layout', async ({ page }) => {
    // Then: Tabs container is visible
    const tabs = page.locator('[role="tablist"]');
    await expect(tabs).toBeVisible();

    // And: Profile tab is visible
    const profileTab = page.locator('[role="tab"]', { hasText: /profile/i });
    await expect(profileTab).toBeVisible();

    // And: Preferences tab is visible (may be disabled/placeholder)
    const preferencesTab = page.locator('[role="tab"]', { hasText: /preferences/i });
    await expect(preferencesTab).toBeVisible();

    // And: Accessibility tab is visible (may be disabled/placeholder)
    const accessibilityTab = page.locator('[role="tab"]', { hasText: /accessibility/i });
    await expect(accessibilityTab).toBeVisible();
  });

  /**
   * [P2] Password change validates minimum length
   *
   * Given: User opens change password dialog
   * When: User enters weak password (< 8 chars)
   * Then: Validation error shown, submit disabled
   */
  test('[P2] Password change validates minimum length', async ({ page, authenticatedUser }) => {
    // Given: User opens change password dialog
    await page.click('[data-testid="change-password-button"]');
    const dialog = page.locator('[role="dialog"]');

    // When: User enters weak password
    await dialog.locator('[data-testid="current-password-input"]').fill(authenticatedUser.password);
    await dialog.locator('[data-testid="new-password-input"]').fill('weak');
    await dialog.locator('[data-testid="confirm-password-input"]').fill('weak');

    // Then: Validation error shown
    const passwordError = dialog.locator('[data-testid="new-password-error"]');
    await expect(passwordError).toBeVisible();
    const errorText = await passwordError.textContent();
    expect(errorText).toMatch(/at least 8 characters|too short/i);
  });

  /**
   * [P2] Password change validates confirmation match
   *
   * Given: User opens change password dialog
   * When: New password and confirm password don't match
   * Then: Validation error shown
   */
  test('[P2] Password change validates confirmation match', async ({ page, authenticatedUser }) => {
    // Given: User opens change password dialog
    await page.click('[data-testid="change-password-button"]');
    const dialog = page.locator('[role="dialog"]');

    // When: User enters mismatched passwords
    await dialog.locator('[data-testid="current-password-input"]').fill(authenticatedUser.password);
    await dialog.locator('[data-testid="new-password-input"]').fill('NewSecure123!');
    await dialog.locator('[data-testid="confirm-password-input"]').fill('DifferentPass123!');

    // And: User clicks submit
    await dialog.locator('[data-testid="password-change-submit"]').click();

    // Then: Validation error shown
    const confirmError = dialog.locator('[data-testid="confirm-password-error"]');
    await expect(confirmError).toBeVisible();
    const errorText = await confirmError.textContent();
    expect(errorText).toMatch(/passwords.*match|do not match/i);
  });

  /**
   * [P1] Password change shows success toast
   *
   * Given: User submits valid password change
   * When: Password update succeeds
   * Then: Success toast shown and dialog closes
   */
  test('[P1] Password change shows success feedback', async ({ page, authenticatedUser }) => {
    // Given: User opens change password dialog
    await page.click('[data-testid="change-password-button"]');
    const dialog = page.locator('[role="dialog"]');

    // When: User submits valid password change
    await dialog.locator('[data-testid="current-password-input"]').fill(authenticatedUser.password);
    const newPassword = `NewSecure${Date.now()}!`;
    await dialog.locator('[data-testid="new-password-input"]').fill(newPassword);
    await dialog.locator('[data-testid="confirm-password-input"]').fill(newPassword);
    await dialog.locator('[data-testid="password-change-submit"]').click();

    // Then: Success toast appears
    const toast = await page.waitForSelector('[data-sonner-toast]', { timeout: 5000 });
    const toastText = await toast.textContent();
    expect(toastText).toMatch(/password.*changed|password updated/i);

    // And: Dialog closes
    await expect(dialog).not.toBeVisible({ timeout: 3000 });
  });

  /**
   * [P1] Data export triggers download
   *
   * Given: User clicks "Export My Data" button
   * When: Export completes
   * Then: JSON file downloads with correct format
   */
  test('[P1] Data export triggers download', async ({ page }) => {
    // Setup download listener
    const downloadPromise = page.waitForEvent('download');

    // When: User clicks export data button
    await page.click('[data-testid="export-data-button"]');

    // Then: Download is triggered
    const download = await downloadPromise;

    // And: Filename is correct format
    const filename = download.suggestedFilename();
    expect(filename).toMatch(/puzzletrainer-export-\d{4}-\d{2}-\d{2}\.json/);

    // And: Success toast appears
    const toast = await page.waitForSelector('[data-sonner-toast]', { timeout: 5000 });
    const toastText = await toast.textContent();
    expect(toastText).toMatch(/export.*success|data exported/i);
  });

  /**
   * [P2] Responsive layout on mobile
   *
   * Given: User is on settings page on mobile viewport
   * When: Page loads
   * Then: Layout is full-width, stacked vertically
   */
  test('[P2] Settings page is responsive on mobile', async ({ page }) => {
    // Given: Mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/settings');

    // Then: Settings container is full-width on mobile
    const container = page.locator('[data-testid="settings-container"]');
    await expect(container).toBeVisible();

    // And: Tabs are visible and stacked (mobile layout)
    const tabs = page.locator('[role="tablist"]');
    await expect(tabs).toBeVisible();
  });

  /**
   * [P2] Desktop layout max-width constraint
   *
   * Given: User is on settings page on desktop viewport
   * When: Page loads
   * Then: Content is max-width 600px and centered
   */
  test('[P2] Settings page has max-width on desktop', async ({ page }) => {
    // Given: Desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/settings');

    // Then: Settings container has max-width constraint
    const container = page.locator('[data-testid="settings-container"]');
    await expect(container).toBeVisible();

    // Note: CSS max-width verification would require computed styles
    // This test verifies the container exists; visual regression would verify sizing
  });
});
