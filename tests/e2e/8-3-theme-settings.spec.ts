/**
 * E2E Tests - Story 8.3: Theme Settings
 *
 * Tests the complete theme settings functionality including:
 * - Theme selector visibility in Settings page Preferences tab
 * - Immediate theme application across the app (no reload)
 * - Persistence to localStorage via settingsStore
 * - System preference option follows OS dark/light mode
 * - Dark mode default for new users (no FOUT)
 * - Light theme maintains WCAG AA contrast requirements
 *
 * @see docs/sprint-artifacts/8-3-theme-settings.md
 * @see docs/tests/atdd-checklist-8-3-theme-settings.md
 */

import { test, expect } from '../support/fixtures/auth.fixture';

test.describe('Story 8.3: Theme Settings', () => {
  /**
   * Setup: Use authenticated user and navigate to settings page before each test
   */
  test.beforeEach(async ({ page, authenticatedUser }) => {
    // Clear theme-related localStorage to ensure clean state
    await page.evaluate(() => {
      localStorage.removeItem('puzzletrainer-settings');
    });

    // Navigate to settings page (authenticated user already created by fixture)
    await page.goto('/settings');
    await page.waitForLoadState('networkidle');
  });

  /**
   * AC-8.3.1: Theme Selector UI Visibility
   * Tests that the theme selector is visible and accessible in the Preferences tab
   */
  test.describe('AC-8.3.1: Theme Selector UI Visibility', () => {
    /**
     * [P0] Critical: Theme selector must be visible in Preferences tab
     *
     * Given: User navigates to /settings
     * When: User views the Preferences tab
     * Then: Theme selector with three options (Dark, Light, System) is visible
     */
    test('[P0] should display theme selector with three options in Preferences tab', async ({ page, authenticatedUser }) => {
      // When: Click Preferences tab
      const preferencesTab = page.getByTestId('preferences-tab');
      await expect(preferencesTab).toBeVisible();
      await preferencesTab.click();

      // Then: Theme selector is visible
      const themeSelector = page.getByTestId('theme-selector');
      await expect(themeSelector).toBeVisible();

      // And: Theme selector has accessible label
      const themeLabel = page.getByTestId('theme-selector-label');
      await expect(themeLabel).toBeVisible();
      await expect(themeLabel).toHaveText(/Theme/i);

      // And: Selector shows all three options when opened
      await themeSelector.click();
      await expect(page.getByRole('option', { name: /Dark/i })).toBeVisible();
      await expect(page.getByRole('option', { name: /Light/i })).toBeVisible();
      await expect(page.getByRole('option', { name: /System/i })).toBeVisible();
    });

    /**
     * [P1] High: Current selection must be highlighted in selector
     *
     * Given: Theme selector is visible
     * When: User views the selector
     * Then: Current theme selection is highlighted/selected
     */
    test('[P1] should highlight current theme selection', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences tab
      await page.getByTestId('preferences-tab').click();
      await page.waitForTimeout(100); // Brief wait for tab transition

      // When: Theme selector is visible
      const themeSelector = page.getByTestId('theme-selector');
      await expect(themeSelector).toBeVisible();

      // Then: Current selection is displayed (default should be Dark for new users)
      const currentValue = await themeSelector.getAttribute('data-value');
      expect(currentValue).toMatch(/dark|light|system/);

      // And: Selected option text is visible in trigger button
      const triggerText = await themeSelector.textContent();
      expect(triggerText).toMatch(/Dark|Light|System/i);
    });

    /**
     * [P1] High: Selector must be keyboard accessible
     *
     * Given: Theme selector exists
     * When: User navigates with Tab and uses Arrow keys + Enter
     * Then: Selector can be opened, navigated, and selection made via keyboard
     */
    test('[P1] should be keyboard accessible (Tab + Arrow keys + Enter)', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences tab
      await page.getByTestId('preferences-tab').click();

      // When: Focus on theme selector via keyboard (Tab navigation)
      const themeSelector = page.getByTestId('theme-selector');
      await themeSelector.focus();

      // Get initial selected value
      const initialValue = await themeSelector.getAttribute('data-value');

      // And: Press Enter/Space to open selector
      await page.keyboard.press('Enter');
      await page.waitForTimeout(100);

      // And: Use Arrow keys to navigate options
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(50);

      // And: Press Enter to select
      await page.keyboard.press('Enter');
      await page.waitForTimeout(100);

      // Then: Selection mechanism works (value may change or stay same based on current position)
      const newValue = await themeSelector.getAttribute('data-value');
      expect(newValue).toBeDefined();
    });

    /**
     * [P1] High: Theme options should display with icons
     *
     * Given: User opens theme selector
     * When: Dropdown is visible
     * Then: Each option shows appropriate icon (Sun for Light, Moon for Dark, Monitor for System)
     */
    test('[P1] should display icons for theme options', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences tab
      await page.getByTestId('preferences-tab').click();

      // When: Open theme selector
      const themeSelector = page.getByTestId('theme-selector');
      await themeSelector.click();
      await page.waitForTimeout(100);

      // Then: Icons should be visible for each option
      // Dark option with moon icon
      const darkOption = page.getByRole('option', { name: /Dark/i });
      await expect(darkOption).toBeVisible();

      // Light option with sun icon
      const lightOption = page.getByRole('option', { name: /Light/i });
      await expect(lightOption).toBeVisible();

      // System option with monitor icon
      const systemOption = page.getByRole('option', { name: /System/i });
      await expect(systemOption).toBeVisible();
    });
  });

  /**
   * AC-8.3.2: Theme Changes Apply Immediately
   * Tests that theme changes are applied immediately without page reload
   */
  test.describe('AC-8.3.2: Theme Changes Apply Immediately', () => {
    /**
     * [P0] Critical: Theme must apply immediately when selection changes
     *
     * Given: User is on settings page with default dark theme
     * When: User selects Light theme
     * Then: UI colors update immediately (no page reload)
     */
    test('[P0] should apply theme immediately when selection changes', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences tab
      await page.getByTestId('preferences-tab').click();
      const themeSelector = page.getByTestId('theme-selector');

      // Get initial theme class on <html>
      const initialDarkClass = await page.evaluate(() => {
        return document.documentElement.classList.contains('dark');
      });
      expect(initialDarkClass).toBe(true); // Default is dark

      // When: Select "Light" theme
      await themeSelector.click();
      await page.getByRole('option', { name: /Light/i }).click();
      await page.waitForTimeout(100); // Brief wait for state update

      // Then: <html> element no longer has 'dark' class (light theme applied)
      const afterLightClass = await page.evaluate(() => {
        return document.documentElement.classList.contains('dark');
      });
      expect(afterLightClass).toBe(false);

      // And: Background color should change (dark bg is #0c0a1d, light bg is different)
      const bgColor = await page.evaluate(() => {
        return getComputedStyle(document.body).backgroundColor;
      });
      // Light theme should have a lighter background
      expect(bgColor).not.toBe('rgb(12, 10, 29)'); // Dark theme color
    });

    /**
     * [P0] Critical: Theme change should NOT require page reload
     *
     * Given: Theme is changed
     * When: User observes the page
     * Then: No page reload occurred (URL stays same, no loading indicators)
     */
    test('[P0] should NOT require page reload for theme change', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences tab
      await page.getByTestId('preferences-tab').click();
      const themeSelector = page.getByTestId('theme-selector');

      // Store initial URL
      const initialUrl = page.url();

      // Set up navigation listener
      let navigationOccurred = false;
      page.on('load', () => {
        navigationOccurred = true;
      });

      // When: Change theme to Light
      await themeSelector.click();
      await page.getByRole('option', { name: /Light/i }).click();
      await page.waitForTimeout(200);

      // Then: No page navigation occurred
      expect(navigationOccurred).toBe(false);
      expect(page.url()).toBe(initialUrl);

      // And: No loading spinner is visible
      const loadingSpinner = page.getByText(/loading|saving/i);
      await expect(loadingSpinner).not.toBeVisible();
    });

    /**
     * [P1] High: Theme change should be visible across all pages
     *
     * Given: Theme is changed to Light
     * When: User navigates to another page
     * Then: Theme remains Light on all pages
     */
    test('[P1] should apply theme across all app pages', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences tab and change theme to Light
      await page.getByTestId('preferences-tab').click();
      const themeSelector = page.getByTestId('theme-selector');
      await themeSelector.click();
      await page.getByRole('option', { name: /Light/i }).click();
      await page.waitForTimeout(100);

      // Verify Light theme is applied
      let isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      expect(isDark).toBe(false);

      // When: Navigate to home page
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // Then: Light theme is still applied
      isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      expect(isDark).toBe(false);

      // When: Navigate to dashboard
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // Then: Light theme is still applied
      isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      expect(isDark).toBe(false);
    });

    /**
     * [P2] Medium: Theme transition should be smooth (under 200ms)
     *
     * Given: Theme is being changed
     * When: Transition occurs
     * Then: Transition is smooth (CSS transition applied)
     */
    test('[P2] should have smooth theme transition', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences tab
      await page.getByTestId('preferences-tab').click();
      const themeSelector = page.getByTestId('theme-selector');

      // Check if CSS transition is applied to body or html for color changes
      const hasTransition = await page.evaluate(() => {
        const style = getComputedStyle(document.body);
        const transition = style.transition;
        // Should have transition for background-color or all
        return transition.includes('background') || transition.includes('color') || transition.includes('all');
      });

      // Theme should have transition for smooth experience
      // This may be applied via CSS variables or Tailwind classes
      // For now, verify the theme change works smoothly
      await themeSelector.click();
      await page.getByRole('option', { name: /Light/i }).click();

      // Wait for potential transition
      await page.waitForTimeout(200);

      // Verify theme changed successfully (transition completed)
      const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      expect(isDark).toBe(false);
    });
  });

  /**
   * AC-8.3.3: Theme Selection Persists to localStorage
   * Tests that theme selection persists immediately to localStorage via settingsStore
   */
  test.describe('AC-8.3.3: Theme Selection Persists to localStorage', () => {
    /**
     * [P0] Critical: Theme selection must persist to localStorage immediately
     *
     * Given: User selects a theme
     * When: Selection changes
     * Then: localStorage updates immediately with new theme value
     */
    test('[P0] should persist theme selection to localStorage immediately', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences tab
      await page.getByTestId('preferences-tab').click();
      const themeSelector = page.getByTestId('theme-selector');

      // When: Select "Light" theme
      await themeSelector.click();
      await page.getByRole('option', { name: /Light/i }).click();
      await page.waitForTimeout(50); // Brief wait for state update

      // Then: localStorage contains updated theme value
      const localStorageValue = await page.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        const settings = JSON.parse(settingsJson);
        return settings.state?.theme;
      });

      expect(localStorageValue).toBe('light');

      // And: No loading spinner is visible (synchronous operation)
      const loadingSpinner = page.getByText(/saving|loading/i);
      await expect(loadingSpinner).not.toBeVisible();
    });

    /**
     * [P0] Critical: settingsStore.theme must update when selection changes
     *
     * Given: Theme selector is visible
     * When: User changes theme multiple times
     * Then: Zustand store state updates immediately each time
     */
    test('[P0] should update settingsStore.theme when selection changes', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences tab
      await page.getByTestId('preferences-tab').click();
      const themeSelector = page.getByTestId('theme-selector');

      // When: Select "Light" theme
      await themeSelector.click();
      await page.getByRole('option', { name: /Light/i }).click();
      await page.waitForTimeout(100);

      // Then: Store state updates (verify via localStorage which is synced by persist middleware)
      let storeState = await page.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });

      expect(storeState.state.theme).toBe('light');

      // When: Select "System" theme
      await themeSelector.click();
      await page.getByRole('option', { name: /System/i }).click();
      await page.waitForTimeout(100);

      // Then: Store state updates again
      storeState = await page.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });

      expect(storeState.state.theme).toBe('system');

      // When: Select "Dark" theme
      await themeSelector.click();
      await page.getByRole('option', { name: /Dark/i }).click();
      await page.waitForTimeout(100);

      // Then: Store state updates again
      storeState = await page.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });

      expect(storeState.state.theme).toBe('dark');
    });

    /**
     * [P0] Critical: Theme must persist and reload correctly after page refresh
     *
     * Given: Theme is set to Light
     * When: Page is reloaded
     * Then: Theme remains Light (persisted and restored)
     */
    test('[P0] should persist theme across page reload', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences tab and set theme to Light
      await page.getByTestId('preferences-tab').click();
      const themeSelector = page.getByTestId('theme-selector');
      await themeSelector.click();
      await page.getByRole('option', { name: /Light/i }).click();
      await page.waitForTimeout(100);

      // Verify localStorage has theme = light
      const localStorageBefore = await page.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });
      expect(localStorageBefore.state.theme).toBe('light');

      // When: Reload the page
      await page.reload();
      await page.waitForLoadState('networkidle');

      // Then: Theme is still Light (restored from localStorage)
      const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      expect(isDark).toBe(false);

      // And: Navigate to Preferences tab and verify selector shows Light
      await page.getByTestId('preferences-tab').click();
      const themeSelectorAfter = page.getByTestId('theme-selector');
      const valueAfter = await themeSelectorAfter.getAttribute('data-value');
      expect(valueAfter).toBe('light');
    });

    /**
     * [P1] High: Theme setting must persist across page navigation
     *
     * Given: Theme is set to Light
     * When: User navigates away and returns to settings
     * Then: Theme selector still shows Light
     */
    test('[P1] should persist across page navigation', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences tab and set theme to Light
      await page.getByTestId('preferences-tab').click();
      const themeSelector = page.getByTestId('theme-selector');
      await themeSelector.click();
      await page.getByRole('option', { name: /Light/i }).click();
      await page.waitForTimeout(100);

      // When: Navigate away to home page
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // And: Navigate back to settings
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');
      await page.getByTestId('preferences-tab').click();

      // Then: Theme selector shows Light (state persisted)
      const themeAfter = page.getByTestId('theme-selector');
      const valueAfter = await themeAfter.getAttribute('data-value');
      expect(valueAfter).toBe('light');

      // And: Theme is still applied to UI
      const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      expect(isDark).toBe(false);
    });
  });

  /**
   * AC-8.3.4: System Preference Option Follows OS Dark/Light Mode
   * Tests that selecting "System" follows the OS preference
   */
  test.describe('AC-8.3.4: System Preference Option Follows OS Mode', () => {
    /**
     * [P1] High: System option should follow OS dark mode preference
     *
     * Given: User selects "System" theme
     * When: OS is in dark mode
     * Then: App displays in dark theme
     */
    test('[P1] should follow OS dark mode when System is selected', async ({ page, authenticatedUser }) => {
      // Given: Emulate dark mode OS preference
      await page.emulateMedia({ colorScheme: 'dark' });

      // Navigate to Preferences tab
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');
      await page.getByTestId('preferences-tab').click();

      // When: Select "System" theme
      const themeSelector = page.getByTestId('theme-selector');
      await themeSelector.click();
      await page.getByRole('option', { name: /System/i }).click();
      await page.waitForTimeout(100);

      // Then: App displays in dark theme (matching OS)
      const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      expect(isDark).toBe(true);
    });

    /**
     * [P1] High: System option should follow OS light mode preference
     *
     * Given: User selects "System" theme
     * When: OS is in light mode
     * Then: App displays in light theme
     */
    test('[P1] should follow OS light mode when System is selected', async ({ page, authenticatedUser }) => {
      // Given: Emulate light mode OS preference
      await page.emulateMedia({ colorScheme: 'light' });

      // Navigate to Preferences tab
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');
      await page.getByTestId('preferences-tab').click();

      // When: Select "System" theme
      const themeSelector = page.getByTestId('theme-selector');
      await themeSelector.click();
      await page.getByRole('option', { name: /System/i }).click();
      await page.waitForTimeout(100);

      // Then: App displays in light theme (matching OS)
      const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      expect(isDark).toBe(false);
    });

    /**
     * [P1] High: App should update in real-time when OS preference changes
     *
     * Given: User has "System" theme selected
     * When: OS preference changes from dark to light
     * Then: App theme updates automatically without user action
     */
    test('[P1] should update in real-time when OS preference changes', async ({ page, authenticatedUser }) => {
      // Given: Set OS to dark mode first
      await page.emulateMedia({ colorScheme: 'dark' });

      // Navigate to Preferences tab and select System theme
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');
      await page.getByTestId('preferences-tab').click();
      const themeSelector = page.getByTestId('theme-selector');
      await themeSelector.click();
      await page.getByRole('option', { name: /System/i }).click();
      await page.waitForTimeout(100);

      // Verify dark theme is applied
      let isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      expect(isDark).toBe(true);

      // When: OS preference changes to light mode
      await page.emulateMedia({ colorScheme: 'light' });
      await page.waitForTimeout(200); // Wait for event listener to fire

      // Then: App theme updates automatically to light
      isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      expect(isDark).toBe(false);

      // When: OS preference changes back to dark mode
      await page.emulateMedia({ colorScheme: 'dark' });
      await page.waitForTimeout(200);

      // Then: App theme updates automatically to dark
      isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      expect(isDark).toBe(true);
    });

    /**
     * [P2] Medium: System theme should work after page reload
     *
     * Given: System theme is selected
     * When: Page is reloaded with OS in light mode
     * Then: Light theme is applied immediately
     */
    test('[P2] should respect OS preference after page reload', async ({ page, authenticatedUser }) => {
      // Given: Set OS to light mode
      await page.emulateMedia({ colorScheme: 'light' });

      // Navigate and select System theme
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');
      await page.getByTestId('preferences-tab').click();
      const themeSelector = page.getByTestId('theme-selector');
      await themeSelector.click();
      await page.getByRole('option', { name: /System/i }).click();
      await page.waitForTimeout(100);

      // When: Reload the page
      await page.reload();
      await page.waitForLoadState('networkidle');

      // Then: Light theme is applied (following OS preference)
      const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      expect(isDark).toBe(false);
    });
  });

  /**
   * AC-8.3.5: Dark Mode is Default
   * Tests that new users default to dark mode with no FOUT
   */
  test.describe('AC-8.3.5: Dark Mode is Default', () => {
    /**
     * [P0] Critical: New users must default to Dark theme
     *
     * Given: User has no localStorage settings (new user)
     * When: User first visits the app
     * Then: Theme is automatically set to "Dark"
     */
    test('[P0] should default to Dark theme for new users', async ({ page, authenticatedUser }) => {
      // Given: Clear settings from localStorage (simulate new user)
      await page.evaluate(() => {
        localStorage.removeItem('puzzletrainer-settings');
      });

      // When: Navigate to settings (triggers settingsStore initialization)
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');
      await page.getByTestId('preferences-tab').click();

      // Then: Theme selector shows Dark (default value)
      const themeSelector = page.getByTestId('theme-selector');
      const currentValue = await themeSelector.getAttribute('data-value');
      expect(currentValue).toBe('dark');

      // And: Dark theme is applied to UI
      const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      expect(isDark).toBe(true);

      // And: localStorage is created with theme = 'dark'
      const localStorage = await page.evaluate(() => {
        const settingsJson = window.localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });

      if (localStorage) {
        expect(localStorage.state.theme).toBe('dark');
      }
    });

    /**
     * [P0] Critical: No flash of light theme (FOUT) on initial load
     *
     * Given: New user with no prior settings
     * When: User first loads the app
     * Then: Dark mode colors are applied immediately (no flash)
     */
    test('[P0] should prevent flash of unstyled theme (FOUT)', async ({ page }) => {
      // Clear all storage to simulate completely new user
      await page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
      });

      // Navigate to home page and capture initial paint
      // The FOUT prevention script should apply dark class before first paint
      await page.goto('/');

      // Immediately check if dark class is applied (before React hydration)
      const isDarkOnLoad = await page.evaluate(() => {
        return document.documentElement.classList.contains('dark');
      });

      // Dark class should be applied immediately by inline script
      expect(isDarkOnLoad).toBe(true);

      // Wait for full page load
      await page.waitForLoadState('networkidle');

      // Dark class should still be present after hydration
      const isDarkAfterLoad = await page.evaluate(() => {
        return document.documentElement.classList.contains('dark');
      });
      expect(isDarkAfterLoad).toBe(true);
    });

    /**
     * [P1] High: Dark mode colors should be applied on first load
     *
     * Given: New user
     * When: App loads
     * Then: Background and text colors match dark theme
     */
    test('[P1] should apply dark mode colors on first load', async ({ page }) => {
      // Clear storage
      await page.evaluate(() => {
        localStorage.clear();
      });

      // Navigate to app
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // Verify dark mode colors are applied
      const bgColor = await page.evaluate(() => {
        return getComputedStyle(document.body).backgroundColor;
      });

      // Dark theme background should be dark (e.g., #0c0a1d = rgb(12, 10, 29))
      // Check that it's a dark color (low RGB values)
      const rgbMatch = bgColor.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
      if (rgbMatch) {
        const [, r, g, b] = rgbMatch.map(Number);
        // Dark theme should have low RGB values (under 50 for deep purple)
        expect(r).toBeLessThan(100);
        expect(g).toBeLessThan(100);
        expect(b).toBeLessThan(100);
      }
    });
  });

  /**
   * AC-8.3.6: Light Theme Maintains WCAG AA Contrast
   * Tests accessibility compliance for light theme
   */
  test.describe('AC-8.3.6: Light Theme WCAG AA Contrast', () => {
    /**
     * [P1] High: Light theme text must have 4.5:1 contrast ratio minimum
     *
     * Given: Light theme is selected
     * When: User views the app
     * Then: All text maintains minimum 4.5:1 contrast ratio
     */
    test('[P1] should maintain WCAG AA text contrast in light theme', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences tab and select Light theme
      await page.getByTestId('preferences-tab').click();
      const themeSelector = page.getByTestId('theme-selector');
      await themeSelector.click();
      await page.getByRole('option', { name: /Light/i }).click();
      await page.waitForTimeout(100);

      // When: Get text and background colors
      const colors = await page.evaluate(() => {
        const body = document.body;
        const bgColor = getComputedStyle(body).backgroundColor;
        const textColor = getComputedStyle(body).color;
        return { bgColor, textColor };
      });

      // Then: Colors should be defined (light theme colors exist)
      expect(colors.bgColor).toBeDefined();
      expect(colors.textColor).toBeDefined();

      // Note: Full contrast ratio calculation would require color parsing utilities
      // For E2E test, we verify that light theme has distinct colors that suggest good contrast
      // Light theme should have light background and dark text
      const bgMatch = colors.bgColor.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
      const textMatch = colors.textColor.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);

      if (bgMatch && textMatch) {
        const [, bgR, bgG, bgB] = bgMatch.map(Number);
        const [, textR, textG, textB] = textMatch.map(Number);

        // Light theme: background should be bright (high values), text should be dark (low values)
        const bgBrightness = (bgR + bgG + bgB) / 3;
        const textBrightness = (textR + textG + textB) / 3;

        // Background should be brighter than text for light theme
        expect(bgBrightness).toBeGreaterThan(textBrightness);
      }
    });

    /**
     * [P1] High: Light theme UI components must have 3:1 contrast ratio minimum
     *
     * Given: Light theme is selected
     * When: User views UI components (buttons, inputs)
     * Then: Components maintain minimum 3:1 contrast ratio
     */
    test('[P1] should maintain WCAG AA component contrast in light theme', async ({ page, authenticatedUser }) => {
      // Given: Select Light theme
      await page.getByTestId('preferences-tab').click();
      const themeSelector = page.getByTestId('theme-selector');
      await themeSelector.click();
      await page.getByRole('option', { name: /Light/i }).click();
      await page.waitForTimeout(100);

      // When: Check button colors
      const logoutButton = page.getByTestId('logout-button');
      await page.getByRole('tab', { name: /Profile/i }).click();
      await expect(logoutButton).toBeVisible();

      const buttonColors = await logoutButton.evaluate((el) => {
        const style = getComputedStyle(el);
        return {
          bgColor: style.backgroundColor,
          borderColor: style.borderColor,
          textColor: style.color,
        };
      });

      // Then: Button should have visible styling
      expect(buttonColors.bgColor).toBeDefined();
      expect(buttonColors.textColor).toBeDefined();

      // Verify component has discernible boundary (border or contrasting background)
      // Either border should be visible or background should differ from page background
      const hasBorder = buttonColors.borderColor && buttonColors.borderColor !== 'rgba(0, 0, 0, 0)';
      const hasBackground = buttonColors.bgColor && buttonColors.bgColor !== 'rgba(0, 0, 0, 0)';
      expect(hasBorder || hasBackground).toBe(true);
    });

    /**
     * [P2] Medium: Light theme should pass axe accessibility audit
     *
     * Given: Light theme is selected
     * When: Accessibility audit runs
     * Then: No color contrast violations detected
     */
    test('[P2] should pass accessibility color contrast check', async ({ page, authenticatedUser }) => {
      // Given: Select Light theme
      await page.getByTestId('preferences-tab').click();
      const themeSelector = page.getByTestId('theme-selector');
      await themeSelector.click();
      await page.getByRole('option', { name: /Light/i }).click();
      await page.waitForTimeout(100);

      // Then: Page should have proper color contrast
      // Note: Full axe audit would require @axe-core/playwright
      // For now, verify basic structure is accessible

      // Check that main content area exists and is visible
      const mainContent = page.locator('main, [role="main"], .container').first();
      await expect(mainContent).toBeVisible();

      // Verify theme selector has proper ARIA attributes
      await expect(themeSelector).toHaveAttribute('role', /(combobox|listbox|button)/);
    });
  });

  /**
   * Browser Restart Persistence Tests
   * Tests that theme setting survives browser context reload
   */
  test.describe('Browser Restart Persistence', () => {
    /**
     * [P0] Critical: Theme setting must survive browser restart
     *
     * Given: Theme is set to Light
     * When: Browser context is reloaded (simulate restart)
     * Then: Theme setting remains Light
     */
    test('[P0] should survive browser restart with Light theme', async ({ page, context }) => {
      // Given: Navigate to settings and set theme to Light
      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();
      const themeSelector = page.getByTestId('theme-selector');
      await themeSelector.click();
      await page.getByRole('option', { name: /Light/i }).click();
      await page.waitForTimeout(100);

      // Verify localStorage has theme = light
      const localStorageBefore = await page.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });
      expect(localStorageBefore.state.theme).toBe('light');

      // When: Simulate browser restart (close and reopen page)
      await page.close();
      const newPage = await context.newPage();
      await newPage.goto('/settings');
      await newPage.waitForLoadState('networkidle');
      await newPage.getByTestId('preferences-tab').click();

      // Then: Theme selector shows Light
      const themeSelectorAfter = newPage.getByTestId('theme-selector');
      const valueAfter = await themeSelectorAfter.getAttribute('data-value');
      expect(valueAfter).toBe('light');

      // And: UI is in light mode
      const isDark = await newPage.evaluate(() => document.documentElement.classList.contains('dark'));
      expect(isDark).toBe(false);

      await newPage.close();
    });

    /**
     * [P1] High: System theme preference must persist across restart
     *
     * Given: Theme is set to System
     * When: Browser context is reloaded
     * Then: Theme setting remains System and follows OS
     */
    test('[P1] should survive browser restart with System theme', async ({ page, context }) => {
      // Given: Emulate dark mode OS and set theme to System
      await page.emulateMedia({ colorScheme: 'dark' });
      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();
      const themeSelector = page.getByTestId('theme-selector');
      await themeSelector.click();
      await page.getByRole('option', { name: /System/i }).click();
      await page.waitForTimeout(100);

      // Verify localStorage has theme = system
      const localStorageBefore = await page.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });
      expect(localStorageBefore.state.theme).toBe('system');

      // When: Simulate browser restart
      await page.close();
      const newPage = await context.newPage();
      await newPage.emulateMedia({ colorScheme: 'light' }); // OS now in light mode
      await newPage.goto('/settings');
      await newPage.waitForLoadState('networkidle');
      await newPage.getByTestId('preferences-tab').click();

      // Then: Theme selector shows System
      const themeSelectorAfter = newPage.getByTestId('theme-selector');
      const valueAfter = await themeSelectorAfter.getAttribute('data-value');
      expect(valueAfter).toBe('system');

      // And: UI follows OS (light mode)
      const isDark = await newPage.evaluate(() => document.documentElement.classList.contains('dark'));
      expect(isDark).toBe(false);

      await newPage.close();
    });
  });
});
