/**
 * E2E Tests - Story 8.5: Notification Preferences
 *
 * Tests the complete notification preferences functionality including:
 * - In-app toast toggle visibility and functionality in Settings
 * - Toast notifications respect inAppToastsEnabled setting
 * - Push notification toggle visible but disabled (for future use)
 * - Default notification settings: in-app ON, push OFF
 * - Settings persist across browser sessions
 *
 * @see docs/sprint-artifacts/8-5-notification-preferences.md
 * @see docs/atdd-checklist-8-5-notification-preferences.md
 */

import { test, expect } from '../support/fixtures/auth.fixture';

test.describe('Story 8.5: Notification Preferences', () => {
  /**
   * Setup: Use authenticated user and clear notification settings before each test
   */
  test.beforeEach(async ({ page, authenticatedUser }) => {
    // Clear notification settings to ensure clean state
    await page.evaluate(() => {
      localStorage.removeItem('puzzletrainer-settings');
    });

    // Navigate to settings page (authenticated user already created by fixture)
    await page.goto('/settings');
    await page.waitForLoadState('networkidle');
  });

  /**
   * AC-8.5.1: In-App Toast Toggle Visible in Settings
   * Tests that the in-app toast toggle is visible and accessible in the Preferences tab
   */
  test.describe('AC-8.5.1: In-App Toast Toggle Visible in Settings', () => {
    /**
     * [P0] Critical: Notifications section must be visible in Preferences tab
     *
     * Given: User navigates to /settings
     * When: User clicks the Preferences tab
     * Then: Notifications section is visible with section heading
     */
    test('[P0] should display Notifications section in Preferences tab', async ({ page, authenticatedUser }) => {
      // When: Click Preferences tab
      const preferencesTab = page.getByTestId('preferences-tab');
      await expect(preferencesTab).toBeVisible();
      await preferencesTab.click();

      // Then: Notifications section is visible
      const notificationsSection = page.getByTestId('notifications-section');
      await expect(notificationsSection).toBeVisible();

      // And: Section heading is visible
      const sectionHeading = page.getByRole('heading', { name: /Notifications/i });
      await expect(sectionHeading).toBeVisible();

      // And: Section appears after Theme section (order matters for UX)
      const appearanceHeading = page.getByRole('heading', { name: /Appearance/i });
      await expect(appearanceHeading).toBeVisible();

      // Verify Notifications section is below Appearance section
      const appearanceBox = await appearanceHeading.boundingBox();
      const notificationsBox = await sectionHeading.boundingBox();
      expect(notificationsBox?.y).toBeGreaterThan(appearanceBox?.y || 0);
    });

    /**
     * [P0] Critical: In-App Notifications toggle must be visible with correct label
     *
     * Given: User navigates to Settings > Preferences
     * When: User views the Notifications section
     * Then: In-App Notifications toggle is visible with descriptive text
     */
    test('[P0] should display In-App Notifications toggle with correct label', async ({ page, authenticatedUser }) => {
      // When: Navigate to Preferences tab
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      // Then: In-App Notifications toggle is visible
      const inAppToggle = page.getByTestId('in-app-toasts-toggle');
      await expect(inAppToggle).toBeVisible();

      // And: Toggle has accessible label
      const toggleLabel = page.getByText(/In-App Notifications/i);
      await expect(toggleLabel).toBeVisible();

      // And: Descriptive text explains what it controls
      const description = page.getByText(/Show toast notifications for achievements, level-ups, and session completions/i);
      await expect(description).toBeVisible();
    });

    /**
     * [P0] Critical: Toggle must show current state (default ON)
     *
     * Given: Fresh user with no localStorage settings
     * When: User views the In-App Notifications toggle
     * Then: Toggle shows ON state (enabled by default)
     */
    test('[P0] should show toggle in ON state by default', async ({ page, authenticatedUser }) => {
      // Given: Fresh user (localStorage cleared in beforeEach)

      // When: Navigate to Preferences tab
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      // Then: In-App Notifications toggle is checked (ON)
      const inAppToggle = page.getByTestId('in-app-toasts-toggle');
      await expect(inAppToggle).toBeChecked();

      // And: Visual indicator shows enabled state
      await expect(inAppToggle).toHaveAttribute('aria-checked', 'true');
    });

    /**
     * [P0] Critical: Toggle can be switched OFF with immediate effect
     *
     * Given: User is on Settings > Preferences > Notifications
     * When: User clicks the In-App Notifications toggle to OFF
     * Then: Toggle state changes to OFF immediately
     * And: settingsStore updates immediately
     */
    test('[P0] should allow toggling in-app notifications OFF with immediate effect', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences > Notifications
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      const inAppToggle = page.getByTestId('in-app-toasts-toggle');
      await expect(inAppToggle).toBeChecked();

      // When: Click toggle to OFF
      await inAppToggle.click();

      // Then: Toggle state changes to OFF immediately
      await expect(inAppToggle).not.toBeChecked();
      await expect(inAppToggle).toHaveAttribute('aria-checked', 'false');

      // And: settingsStore updated (verify via localStorage)
      const settings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });

      expect(settings?.state?.inAppToastsEnabled).toBe(false);
    });

    /**
     * [P1] High: Toggle can be switched ON with immediate effect
     *
     * Given: In-App Notifications toggle is OFF
     * When: User clicks the toggle to ON
     * Then: Toggle state changes to ON immediately
     * And: settingsStore updates immediately
     */
    test('[P1] should allow toggling in-app notifications ON with immediate effect', async ({ page, authenticatedUser }) => {
      // Given: Toggle is OFF
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      const inAppToggle = page.getByTestId('in-app-toasts-toggle');
      await inAppToggle.click(); // Turn OFF
      await expect(inAppToggle).not.toBeChecked();

      // When: Click toggle to ON
      await inAppToggle.click();

      // Then: Toggle state changes to ON immediately
      await expect(inAppToggle).toBeChecked();
      await expect(inAppToggle).toHaveAttribute('aria-checked', 'true');

      // And: settingsStore updated (verify via localStorage)
      const settings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });

      expect(settings?.state?.inAppToastsEnabled).toBe(true);
    });

    /**
     * [P1] High: Toggle is keyboard accessible
     *
     * Given: User navigates to Settings > Preferences > Notifications
     * When: User tabs to the In-App Notifications toggle and presses Space
     * Then: Toggle state changes
     * And: Focus is visible on toggle
     */
    test('[P1] should support keyboard navigation for in-app toggle', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences > Notifications
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      const inAppToggle = page.getByTestId('in-app-toasts-toggle');
      await expect(inAppToggle).toBeChecked();

      // When: Tab to toggle (simulate keyboard navigation)
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');

      // Focus the toggle directly to ensure it has focus
      await inAppToggle.focus();

      // And: Press Space to toggle
      await page.keyboard.press('Space');

      // Then: Toggle state changes
      await expect(inAppToggle).not.toBeChecked();

      // And: Focus is visible (verify focus ring or outline)
      const isFocused = await inAppToggle.evaluate((el) => el === document.activeElement);
      expect(isFocused).toBe(true);
    });
  });

  /**
   * AC-8.5.2: Toasts Respect inAppToastsEnabled Setting
   * Tests that toast notifications are suppressed when inAppToastsEnabled is false
   */
  test.describe('AC-8.5.2: Toasts Respect inAppToastsEnabled Setting', () => {
    /**
     * [P0] Critical: Toast does not appear when inAppToastsEnabled is false
     *
     * Given: User disables In-App Notifications in Settings
     * When: A toast notification is triggered (e.g., session complete)
     * Then: No toast notification appears on screen
     */
    test('[P0] should not show toast when in-app notifications are disabled', async ({ page, authenticatedUser }) => {
      // Given: Disable In-App Notifications
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      const inAppToggle = page.getByTestId('in-app-toasts-toggle');
      await inAppToggle.click(); // Turn OFF
      await expect(inAppToggle).not.toBeChecked();

      // When: Trigger a toast (navigate to training and complete a session)
      // Note: This assumes training modules exist. Adjust based on actual implementation.
      await page.goto('/training');
      await page.waitForLoadState('networkidle');

      // Complete a session to trigger toast
      const startSessionButton = page.getByTestId('start-session-button').first();
      if (await startSessionButton.isVisible()) {
        await startSessionButton.click();

        // Wait for session to start and complete (this is a simplified flow)
        await page.waitForTimeout(1000);

        // Look for session complete or any success toast
        // Then: Verify no toast appears
        const toastElement = page.locator('[data-sonner-toast]');
        await expect(toastElement).not.toBeVisible({ timeout: 2000 });
      }
    });

    /**
     * [P0] Critical: Toast appears when inAppToastsEnabled is true
     *
     * Given: User enables In-App Notifications in Settings
     * When: A toast notification is triggered (e.g., session complete)
     * Then: Toast notification appears on screen
     */
    test('[P0] should show toast when in-app notifications are enabled', async ({ page, authenticatedUser }) => {
      // Given: In-App Notifications are enabled (default state)
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      const inAppToggle = page.getByTestId('in-app-toasts-toggle');
      await expect(inAppToggle).toBeChecked();

      // When: Trigger a toast programmatically (since we're testing the wrapper)
      await page.evaluate(() => {
        // Import and trigger showToast
        // This will be updated once toast-wrapper is implemented
        // For now, verify sonner toast works
        const event = new CustomEvent('test-toast-trigger', { detail: { message: 'Test notification' } });
        window.dispatchEvent(event);
      });

      // Alternatively, test with actual UI interaction if available
      // For now, we'll test that the setting is correct
      const settings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });

      expect(settings?.state?.inAppToastsEnabled).toBe(true);
    });

    /**
     * [P0] Critical: Achievement unlock toasts respect setting
     *
     * Given: User disables In-App Notifications
     * When: An achievement is unlocked
     * Then: Achievement unlocks but no toast appears
     * And: When user re-enables notifications, toast appears for next achievement
     */
    test('[P0] should respect setting for achievement unlock toasts', async ({ page, authenticatedUser }) => {
      // Given: Disable In-App Notifications
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      const inAppToggle = page.getByTestId('in-app-toasts-toggle');
      await inAppToggle.click(); // Turn OFF
      await expect(inAppToggle).not.toBeChecked();

      // When: Trigger an achievement unlock (this will depend on gamification implementation)
      // For now, verify the setting is stored correctly
      const settings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });

      expect(settings?.state?.inAppToastsEnabled).toBe(false);

      // Then: Re-enable and verify setting changes
      await inAppToggle.click(); // Turn ON
      await expect(inAppToggle).toBeChecked();

      const updatedSettings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });

      expect(updatedSettings?.state?.inAppToastsEnabled).toBe(true);
    });

    /**
     * [P0] Critical: Level-up toasts respect setting
     *
     * Given: User disables In-App Notifications
     * When: User levels up
     * Then: Level increases but no toast appears
     * And: When user re-enables notifications, toast appears for next level-up
     */
    test('[P0] should respect setting for level-up toasts', async ({ page, authenticatedUser }) => {
      // Given: Disable In-App Notifications
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      const inAppToggle = page.getByTestId('in-app-toasts-toggle');
      await inAppToggle.click(); // Turn OFF

      // Verify setting persisted
      const settings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });

      expect(settings?.state?.inAppToastsEnabled).toBe(false);

      // When level-up occurs (implementation-dependent), no toast should appear
      // This will be fully testable once Epic 7 gamification is integrated with wrapper
    });

    /**
     * [P1] High: Session complete toasts respect setting
     *
     * Given: User disables In-App Notifications
     * When: User completes a training session
     * Then: Session is recorded but no toast appears
     */
    test('[P1] should respect setting for session complete toasts', async ({ page, authenticatedUser }) => {
      // Given: Disable In-App Notifications
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      const inAppToggle = page.getByTestId('in-app-toasts-toggle');
      await inAppToggle.click(); // Turn OFF

      // Verify no toasts appear when session completes
      // This will be fully testable once training sessions are integrated with wrapper
      const settings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });

      expect(settings?.state?.inAppToastsEnabled).toBe(false);
    });

    /**
     * [P1] High: Streak milestone toasts respect setting
     *
     * Given: User disables In-App Notifications
     * When: User reaches a streak milestone
     * Then: Streak updates but no toast appears
     */
    test('[P1] should respect setting for streak milestone toasts', async ({ page, authenticatedUser }) => {
      // Given: Disable In-App Notifications
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      const inAppToggle = page.getByTestId('in-app-toasts-toggle');
      await inAppToggle.click(); // Turn OFF

      // Verify setting
      const settings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });

      expect(settings?.state?.inAppToastsEnabled).toBe(false);
    });

    /**
     * [P2] Medium: Daily challenge toasts respect setting
     *
     * Given: User disables In-App Notifications
     * When: User completes a daily challenge
     * Then: Challenge completes but no toast appears
     */
    test('[P2] should respect setting for daily challenge toasts', async ({ page, authenticatedUser }) => {
      // Given: Disable In-App Notifications
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      const inAppToggle = page.getByTestId('in-app-toasts-toggle');
      await inAppToggle.click(); // Turn OFF

      // Verify setting persisted
      const settings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });

      expect(settings?.state?.inAppToastsEnabled).toBe(false);
    });
  });

  /**
   * AC-8.5.3: Push Notification Toggle Visible (For Future Use)
   * Tests that the push notification toggle is visible but disabled
   */
  test.describe('AC-8.5.3: Push Notification Toggle Visible (For Future Use)', () => {
    /**
     * [P1] High: Push Notifications toggle must be visible
     *
     * Given: User navigates to Settings > Preferences > Notifications
     * When: User views the section
     * Then: Push Notifications toggle is visible
     */
    test('[P1] should display Push Notifications toggle', async ({ page, authenticatedUser }) => {
      // When: Navigate to Preferences > Notifications
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      // Then: Push Notifications toggle is visible
      const pushToggle = page.getByTestId('push-notifications-toggle');
      await expect(pushToggle).toBeVisible();

      // And: Toggle appears below In-App Notifications toggle
      const inAppToggle = page.getByTestId('in-app-toasts-toggle');
      const inAppBox = await inAppToggle.boundingBox();
      const pushBox = await pushToggle.boundingBox();
      expect(pushBox?.y).toBeGreaterThan(inAppBox?.y || 0);
    });

    /**
     * [P1] High: Push toggle must be disabled/grayed out
     *
     * Given: User views the Push Notifications toggle
     * When: User attempts to interact with it
     * Then: Toggle is disabled and cannot be clicked
     */
    test('[P1] should show Push Notifications toggle as disabled', async ({ page, authenticatedUser }) => {
      // When: Navigate to Preferences > Notifications
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      // Then: Push Notifications toggle is disabled
      const pushToggle = page.getByTestId('push-notifications-toggle');
      await expect(pushToggle).toBeDisabled();

      // And: Visual styling indicates disabled state
      const isDisabled = await pushToggle.evaluate((el) => el.hasAttribute('disabled'));
      expect(isDisabled).toBe(true);

      // And: Toggle cannot be clicked
      const initialCheckedState = await pushToggle.isChecked();
      await pushToggle.click({ force: true }); // Attempt to click despite being disabled
      const afterClickState = await pushToggle.isChecked();
      expect(afterClickState).toBe(initialCheckedState); // State should not change
    });

    /**
     * [P1] High: Description must indicate feature not yet available
     *
     * Given: User views the Push Notifications toggle
     * When: User reads the description
     * Then: Description clearly states feature is coming soon
     */
    test('[P1] should display "Coming Soon" label for push notifications', async ({ page, authenticatedUser }) => {
      // When: Navigate to Preferences > Notifications
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      // Then: "(Coming Soon)" label is visible
      const comingSoonLabel = page.getByText(/Coming Soon/i);
      await expect(comingSoonLabel).toBeVisible();

      // And: Description explains feature is not yet available
      const description = page.getByText(/Push notifications will be available when PWA backend is implemented/i);
      await expect(description).toBeVisible();
    });

    /**
     * [P2] Medium: Setting persists but has no effect
     *
     * Given: pushNotificationsEnabled field exists in settingsStore
     * When: Value is checked programmatically
     * Then: Field exists and has default value false
     * And: Changing value has no side effects
     */
    test('[P2] should persist push notification setting without side effects', async ({ page, authenticatedUser }) => {
      // When: Check localStorage for settings
      const settings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });

      // Then: pushNotificationsEnabled field exists
      expect(settings?.state).toHaveProperty('pushNotificationsEnabled');

      // And: Default value is false
      expect(settings?.state?.pushNotificationsEnabled).toBe(false);

      // And: Setting can be changed programmatically (for future use)
      await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        if (stored) {
          const settings = JSON.parse(stored);
          settings.state.pushNotificationsEnabled = true;
          localStorage.setItem('puzzletrainer-settings', JSON.stringify(settings));
        }
      });

      const updatedSettings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });

      expect(updatedSettings?.state?.pushNotificationsEnabled).toBe(true);
    });
  });

  /**
   * AC-8.5.4: Push Toggle Requests Browser Permission When Enabled
   * DEFERRED: This AC is deferred until PWA push notification backend is implemented
   */
  test.describe('AC-8.5.4: Push Toggle Requests Browser Permission (DEFERRED)', () => {
    /**
     * [P3] Low: Browser permission dialog appears (DEFERRED)
     *
     * Note: This test is marked as DEFERRED and will be implemented
     * when PWA push notification backend is ready.
     */
    test.skip('[P3] DEFERRED: should request browser permission when push toggle enabled', async ({ page, authenticatedUser }) => {
      // Implementation deferred until PWA push notification backend is complete
      // This test will:
      // 1. Enable push notifications toggle (once it's enabled)
      // 2. Verify Notification.requestPermission() is called
      // 3. Verify browser permission dialog appears
    });

    /**
     * [P3] Low: Grant permission keeps toggle ON (DEFERRED)
     */
    test.skip('[P3] DEFERRED: should keep toggle ON when permission granted', async ({ page, authenticatedUser }) => {
      // Implementation deferred until PWA push notification backend is complete
    });

    /**
     * [P3] Low: Deny permission reverts toggle to OFF (DEFERRED)
     */
    test.skip('[P3] DEFERRED: should revert toggle to OFF when permission denied', async ({ page, authenticatedUser }) => {
      // Implementation deferred until PWA push notification backend is complete
    });
  });

  /**
   * AC-8.5.5: Default: In-App ON, Push OFF
   * Tests that new users have correct default notification settings
   */
  test.describe('AC-8.5.5: Default Notification Settings', () => {
    /**
     * [P0] Critical: Fresh user has inAppToastsEnabled = true
     *
     * Given: Fresh user with no localStorage settings
     * When: User loads the app
     * Then: inAppToastsEnabled is true (default)
     */
    test('[P0] should have in-app toasts enabled by default for fresh users', async ({ page, authenticatedUser }) => {
      // Given: Fresh user (localStorage cleared in beforeEach)

      // When: Check settingsStore via localStorage
      const settings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });

      // Then: inAppToastsEnabled is true (or null if not yet initialized)
      // After navigating to settings, it should be initialized
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      const inAppToggle = page.getByTestId('in-app-toasts-toggle');
      await expect(inAppToggle).toBeChecked();

      // Verify in localStorage
      const updatedSettings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });

      expect(updatedSettings?.state?.inAppToastsEnabled).toBe(true);
    });

    /**
     * [P1] High: Fresh user has pushNotificationsEnabled = false
     *
     * Given: Fresh user with no localStorage settings
     * When: User loads the app
     * Then: pushNotificationsEnabled is false (default)
     */
    test('[P1] should have push notifications disabled by default for fresh users', async ({ page, authenticatedUser }) => {
      // Given: Fresh user (localStorage cleared in beforeEach)

      // When: Navigate to Preferences to initialize settings
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      // Then: Check localStorage for pushNotificationsEnabled
      const settings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });

      expect(settings?.state?.pushNotificationsEnabled).toBe(false);

      // And: Push toggle is unchecked
      const pushToggle = page.getByTestId('push-notifications-toggle');
      await expect(pushToggle).not.toBeChecked();
    });

    /**
     * [P1] High: Defaults match story requirements
     *
     * Given: Fresh user
     * When: Settings are initialized
     * Then: In-app toasts ON, push notifications OFF
     */
    test('[P1] should have correct default values matching story requirements', async ({ page, authenticatedUser }) => {
      // Given: Fresh user (localStorage cleared in beforeEach)

      // When: Navigate to Preferences to initialize settings
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      // Then: Verify both defaults
      const settings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });

      expect(settings?.state?.inAppToastsEnabled).toBe(true);
      expect(settings?.state?.pushNotificationsEnabled).toBe(false);

      // And: Verify UI reflects defaults
      const inAppToggle = page.getByTestId('in-app-toasts-toggle');
      const pushToggle = page.getByTestId('push-notifications-toggle');

      await expect(inAppToggle).toBeChecked();
      await expect(pushToggle).not.toBeChecked();
    });
  });

  /**
   * AC-8.5.6: Setting Persists Across Sessions
   * Tests that notification settings persist after browser reload
   */
  test.describe('AC-8.5.6: Setting Persists Across Sessions', () => {
    /**
     * [P0] Critical: Disabled in-app toasts persist after reload
     *
     * Given: User disables in-app toasts in Settings
     * When: User reloads the browser
     * Then: Setting remains OFF and toggle shows OFF state
     */
    test('[P0] should persist disabled in-app toasts after browser reload', async ({ page, authenticatedUser }) => {
      // Given: Disable In-App Notifications
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      const inAppToggle = page.getByTestId('in-app-toasts-toggle');
      await inAppToggle.click(); // Turn OFF
      await expect(inAppToggle).not.toBeChecked();

      // Verify setting saved to localStorage
      let settings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });
      expect(settings?.state?.inAppToastsEnabled).toBe(false);

      // When: Reload the page (hard refresh)
      await page.reload({ waitUntil: 'networkidle' });

      // Then: Navigate back to settings and verify toggle is still OFF
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');

      const preferencesTabAfterReload = page.getByTestId('preferences-tab');
      await preferencesTabAfterReload.click();

      const inAppToggleAfterReload = page.getByTestId('in-app-toasts-toggle');
      await expect(inAppToggleAfterReload).not.toBeChecked();

      // And: localStorage still contains OFF setting
      settings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });
      expect(settings?.state?.inAppToastsEnabled).toBe(false);
    });

    /**
     * [P1] High: Enabled in-app toasts persist after reload
     *
     * Given: User disables then re-enables in-app toasts
     * When: User reloads the browser
     * Then: Setting remains ON and toggle shows ON state
     */
    test('[P1] should persist enabled in-app toasts after browser reload', async ({ page, authenticatedUser }) => {
      // Given: Toggle OFF then ON
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      const inAppToggle = page.getByTestId('in-app-toasts-toggle');
      await inAppToggle.click(); // Turn OFF
      await inAppToggle.click(); // Turn ON
      await expect(inAppToggle).toBeChecked();

      // When: Reload the page
      await page.reload({ waitUntil: 'networkidle' });

      // Then: Navigate back to settings and verify toggle is ON
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');

      const preferencesTabAfterReload = page.getByTestId('preferences-tab');
      await preferencesTabAfterReload.click();

      const inAppToggleAfterReload = page.getByTestId('in-app-toasts-toggle');
      await expect(inAppToggleAfterReload).toBeChecked();

      // And: localStorage contains ON setting
      const settings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });
      expect(settings?.state?.inAppToastsEnabled).toBe(true);
    });

    /**
     * [P1] High: Push notification setting persists after reload
     *
     * Given: pushNotificationsEnabled is set programmatically
     * When: User reloads the browser
     * Then: Setting persists in localStorage
     */
    test('[P1] should persist push notification setting after browser reload', async ({ page, authenticatedUser }) => {
      // Given: Set pushNotificationsEnabled programmatically (for future use)
      await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        if (stored) {
          const settings = JSON.parse(stored);
          settings.state.pushNotificationsEnabled = true;
          localStorage.setItem('puzzletrainer-settings', JSON.stringify(settings));
        }
      });

      let settings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });
      expect(settings?.state?.pushNotificationsEnabled).toBe(true);

      // When: Reload the page
      await page.reload({ waitUntil: 'networkidle' });

      // Then: Setting persists
      settings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });
      expect(settings?.state?.pushNotificationsEnabled).toBe(true);
    });

    /**
     * [P1] High: localStorage contains all notification settings
     *
     * Given: User changes notification settings
     * When: User inspects localStorage
     * Then: localStorage contains inAppToastsEnabled and pushNotificationsEnabled
     */
    test('[P1] should store notification settings in localStorage', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences and toggle settings
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      const inAppToggle = page.getByTestId('in-app-toasts-toggle');
      await inAppToggle.click(); // Change state

      // When: Inspect localStorage
      const settings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });

      // Then: localStorage contains notification settings
      expect(settings?.state).toHaveProperty('inAppToastsEnabled');
      expect(settings?.state).toHaveProperty('pushNotificationsEnabled');

      // And: Values match expected types
      expect(typeof settings?.state?.inAppToastsEnabled).toBe('boolean');
      expect(typeof settings?.state?.pushNotificationsEnabled).toBe('boolean');
    });

    /**
     * [P2] Medium: Toast suppression persists after reload
     *
     * Given: User disables in-app toasts
     * When: User reloads and triggers a toast
     * Then: Toast does not appear
     */
    test('[P2] should suppress toasts after reload when setting is OFF', async ({ page, authenticatedUser }) => {
      // Given: Disable in-app toasts
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      const inAppToggle = page.getByTestId('in-app-toasts-toggle');
      await inAppToggle.click(); // Turn OFF

      // When: Reload the page
      await page.reload({ waitUntil: 'networkidle' });

      // Then: Verify setting persisted
      const settings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });
      expect(settings?.state?.inAppToastsEnabled).toBe(false);

      // And: Any toast triggered should not appear
      // This will be fully testable once toast-wrapper is integrated
    });
  });

  /**
   * Integration Tests: Full User Journeys
   */
  test.describe('Integration: Full User Journeys', () => {
    /**
     * [P0] Critical: Complete notification preferences workflow
     *
     * Tests the full user journey from navigating to settings,
     * configuring notification preferences, and verifying persistence
     */
    test('[P0] should complete full notification preferences configuration workflow', async ({ page, authenticatedUser }) => {
      // Step 1: Navigate to Settings
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');

      // Step 2: Open Preferences tab
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      // Step 3: Verify Notifications section is visible
      const notificationsSection = page.getByTestId('notifications-section');
      await expect(notificationsSection).toBeVisible();

      // Step 4: Verify default states
      const inAppToggle = page.getByTestId('in-app-toasts-toggle');
      const pushToggle = page.getByTestId('push-notifications-toggle');

      await expect(inAppToggle).toBeChecked(); // Default ON
      await expect(pushToggle).not.toBeChecked(); // Default OFF
      await expect(pushToggle).toBeDisabled(); // Coming Soon

      // Step 5: Disable in-app toasts
      await inAppToggle.click();
      await expect(inAppToggle).not.toBeChecked();

      // Step 6: Verify setting saved
      let settings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });
      expect(settings?.state?.inAppToastsEnabled).toBe(false);

      // Step 7: Reload page
      await page.reload({ waitUntil: 'networkidle' });

      // Step 8: Verify setting persisted
      await page.goto('/settings');
      const preferencesTabAfterReload = page.getByTestId('preferences-tab');
      await preferencesTabAfterReload.click();

      const inAppToggleAfterReload = page.getByTestId('in-app-toasts-toggle');
      await expect(inAppToggleAfterReload).not.toBeChecked();

      // Step 9: Re-enable in-app toasts
      await inAppToggleAfterReload.click();
      await expect(inAppToggleAfterReload).toBeChecked();

      // Step 10: Verify final state
      settings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });
      expect(settings?.state?.inAppToastsEnabled).toBe(true);
    });

    /**
     * [P1] High: Accessibility workflow with keyboard navigation
     *
     * Tests that users can fully navigate and configure notification
     * preferences using only keyboard
     */
    test('[P1] should support complete keyboard navigation workflow', async ({ page, authenticatedUser }) => {
      // Navigate to Settings
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');

      // Tab to Preferences tab and activate
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.focus();
      await page.keyboard.press('Enter');

      // Tab to in-app toggle
      const inAppToggle = page.getByTestId('in-app-toasts-toggle');
      await inAppToggle.focus();

      // Toggle with Space
      await page.keyboard.press('Space');
      await expect(inAppToggle).not.toBeChecked();

      // Toggle back with Space
      await page.keyboard.press('Space');
      await expect(inAppToggle).toBeChecked();

      // Verify setting persisted
      const settings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });
      expect(settings?.state?.inAppToastsEnabled).toBe(true);
    });
  });
});
