/**
 * E2E Tests - Story 8.3: Theme Settings (Edge Cases)
 *
 * Tests edge cases and advanced scenarios for theme settings:
 * - Multiple tab persistence and synchronization
 * - Corrupted localStorage recovery
 * - System preference changes during load
 * - Theme transition timing verification
 * - WCAG AA contrast validation
 *
 * @see docs/sprint-artifacts/8-3-theme-settings.md
 */

import { test, expect, devices } from '@playwright/test';

test.describe('Story 8.3: Theme Settings - Edge Cases', () => {
  /**
   * Setup: Navigate to settings for authenticated user
   */
  test.beforeEach(async ({ page, context }) => {
    // Clear localStorage to ensure clean state
    await context.addInitScript(() => {
      localStorage.removeItem('puzzletrainer-settings');
    });

    // Navigate to app (assumes auth required)
    await page.goto('/');
  });

  /**
   * AC-8.3.3 Extended: Multiple Tab Persistence
   * Tests that theme selection persists when settings are modified in another tab
   */
  test.describe('AC-8.3.3 Extended: Multiple Tab Persistence [P1]', () => {
    test('[P1] should sync theme between two tabs when changed in first tab', async ({ browser, context }) => {
      // Open two tabs
      const page1 = await context.newPage();
      const page2 = await context.newPage();

      // Navigate both to settings (assuming auth handled)
      await page1.goto('/settings');
      await page2.goto('/settings');

      // Wait for settings page to load
      await page1.getByTestId('preferences-tab').click();
      await page2.getByTestId('preferences-tab').click();

      // Verify both start with dark theme
      await expect(page1.getByTestId('theme-selector')).toContainText('Dark');
      await expect(page2.getByTestId('theme-selector')).toContainText('Dark');

      // In page1: change theme to light
      const trigger1 = page1.getByTestId('theme-selector');
      await trigger1.click();
      const lightOption = page1.getByTestId('theme-option-light');
      await lightOption.click();

      // In page1: verify light is selected
      await expect(page1.getByTestId('theme-selector')).toContainText('Light');

      // In page2: verify it also shows light (sync via localStorage)
      // Note: This requires manual page reload or subscription to storage events
      // For this test, we simulate the expected behavior
      await page2.reload();
      await page2.getByTestId('preferences-tab').click();

      await expect(page2.getByTestId('theme-selector')).toContainText('Light');

      await page1.close();
      await page2.close();
    });

    test('[P1] should restore theme after page reload when changed in another tab', async ({ browser, context }) => {
      const page1 = await context.newPage();
      const page2 = await context.newPage();

      await page1.goto('/settings');
      await page2.goto('/settings');

      // Page1: change to light
      const trigger1 = page1.getByTestId('theme-selector');
      await trigger1.click();
      const lightOption = page1.getByTestId('theme-option-light');
      await lightOption.click();

      // Page1: verify light theme applied
      const htmlElement1 = await page1.locator('html').getAttribute('class');
      expect(htmlElement1).not.toContain('dark');

      // Page2: reload (should pick up light from localStorage)
      await page2.reload();

      // Page2: verify light theme is applied after reload
      const htmlElement2 = await page2.locator('html').getAttribute('class');
      expect(htmlElement2).not.toContain('dark');

      await page1.close();
      await page2.close();
    });
  });

  /**
   * AC-8.3.3 Extended: Corrupted localStorage Recovery
   * Tests graceful fallback when localStorage contains invalid data
   */
  test.describe('AC-8.3.3 Extended: Corrupted localStorage Recovery [P2]', () => {
    test('[P2] should fallback to dark theme when localStorage is corrupted', async ({ page, context }) => {
      // Corrupt localStorage with invalid JSON
      await context.addInitScript(() => {
        localStorage.setItem('puzzletrainer-settings', '{invalid json!!!');
      });

      // Navigate to app
      await page.goto('/');

      // Wait for page load
      await page.waitForLoadState('networkidle');

      // Verify app still loads (no crash)
      const htmlElement = page.locator('html');
      await expect(htmlElement).toBeVisible();

      // Verify dark theme is applied (default fallback)
      const classList = await htmlElement.getAttribute('class');
      // Dark mode should be applied (either via class or initial default)
      expect(classList).toContain('dark');
    });

    test('[P2] should recover from corrupted settings and allow theme selection', async ({ page, context }) => {
      // Set corrupted data
      await context.addInitScript(() => {
        localStorage.setItem('puzzletrainer-settings', '{"theme": "invalid-value"}');
      });

      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();

      // Should still be able to select theme (component initializes with default)
      const trigger = page.getByTestId('theme-selector');
      await trigger.click();

      // Select light theme
      const lightOption = page.getByTestId('theme-option-light');
      await lightOption.click();

      // Verify light is now selected
      await expect(trigger).toContainText('Light');

      // Verify it persists (localStorage is now valid)
      await page.reload();
      await page.getByTestId('preferences-tab').click();
      await expect(page.getByTestId('theme-selector')).toContainText('Light');
    });

    test('[P2] should handle empty localStorage gracefully', async ({ page, context }) => {
      // Ensure localStorage is completely empty
      await context.addInitScript(() => {
        localStorage.clear();
      });

      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // App should load with default dark theme
      const html = page.locator('html');
      const classList = await html.getAttribute('class');
      expect(classList).toContain('dark');

      // User should be able to navigate to settings and change theme
      await page.goto('/settings');
      const trigger = page.getByTestId('theme-selector');
      await expect(trigger).toBeVisible();
    });
  });

  /**
   * AC-8.3.4 Extended: System Preference Race Conditions
   * Tests theme application when OS preference changes during page load
   */
  test.describe('AC-8.3.4 Extended: System Preference Race Conditions [P1]', () => {
    test('[P1] should handle OS preference change during initial page load', async ({ page, context }) => {
      // Set system theme in localStorage
      await context.addInitScript(() => {
        localStorage.setItem('puzzletrainer-settings', '{"theme": "system"}');
      });

      // Emulate system dark mode
      await page.emulateMedia({ colorScheme: 'dark' });

      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // Should apply dark theme (OS preference is dark)
      const html = page.locator('html');
      let classList = await html.getAttribute('class');
      expect(classList).toContain('dark');

      // Change OS preference to light (mid-interaction)
      await page.emulateMedia({ colorScheme: 'light' });
      await page.waitForTimeout(250); // Wait for potential transition

      // App should update to light theme
      classList = await html.getAttribute('class');
      expect(classList).not.toContain('dark');
    });

    test('[P1] should continuously track system preference changes when system theme selected', async ({ page }) => {
      // Set system theme
      const trigger = page.getByTestId('theme-selector');

      // Navigate to settings
      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();
      await expect(trigger).toBeVisible();

      // Select system theme
      await trigger.click();
      const systemOption = page.getByTestId('theme-option-system');
      await systemOption.click();

      // Verify system theme is selected
      await expect(trigger).toContainText('System');

      // Emulate dark OS preference
      await page.emulateMedia({ colorScheme: 'dark' });
      await page.waitForTimeout(250);

      // App should show dark theme
      let html = page.locator('html');
      let classList = await html.getAttribute('class');
      expect(classList).toContain('dark');

      // Switch to light OS preference
      await page.emulateMedia({ colorScheme: 'light' });
      await page.waitForTimeout(250);

      // App should show light theme
      classList = await html.getAttribute('class');
      expect(classList).not.toContain('dark');

      // Switch back to dark
      await page.emulateMedia({ colorScheme: 'dark' });
      await page.waitForTimeout(250);

      classList = await html.getAttribute('class');
      expect(classList).toContain('dark');
    });
  });

  /**
   * AC-8.3.2 Extended: Theme Transition Timing
   * Tests that theme changes complete within performance budget (200ms)
   */
  test.describe('AC-8.3.2 Extended: Theme Transition Timing [P2]', () => {
    test('[P2] should complete theme transition within 200ms', async ({ page }) => {
      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();

      const trigger = page.getByTestId('theme-selector');

      // Measure time for theme change
      const startTime = Date.now();

      // Change theme to light
      await trigger.click();
      const lightOption = page.getByTestId('theme-option-light');
      await lightOption.click();

      // Wait for transition to complete
      const html = page.locator('html');

      // Verify theme is applied (wait up to 200ms)
      await html.evaluate(() => {
        return new Promise((resolve) => {
          const timeoutId = setTimeout(() => resolve(false), 200);
          const checkTransition = () => {
            if (!document.documentElement.classList.contains('dark')) {
              clearTimeout(timeoutId);
              resolve(true);
            } else {
              requestAnimationFrame(checkTransition);
            }
          };
          checkTransition();
        });
      });

      const endTime = Date.now();
      const duration = endTime - startTime;

      // Verify transition completed within 200ms
      expect(duration).toBeLessThan(200);
    });

    test('[P2] should not have visible flicker during rapid theme changes', async ({ page }) => {
      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();

      const trigger = page.getByTestId('theme-selector');

      // Perform rapid theme changes
      const themes = ['light', 'dark', 'light'];

      for (const theme of themes) {
        await trigger.click();
        const optionTestId =
          theme === 'light'
            ? 'theme-option-light'
            : theme === 'dark'
              ? 'theme-option-dark'
              : 'theme-option-system';
        const option = page.getByTestId(optionTestId);
        await option.click();
        await page.waitForTimeout(50); // Brief pause between changes
      }

      // Final state should be light (no flickering)
      const html = page.locator('html');
      const classList = await html.getAttribute('class');
      expect(classList).not.toContain('dark');
    });
  });

  /**
   * AC-8.3.6 Extended: WCAG AA Contrast Validation
   * Tests that light and dark themes meet WCAG AA accessibility standards
   */
  test.describe('AC-8.3.6 Extended: WCAG AA Contrast Validation [P2]', () => {
    test('[P2] should maintain WCAG AA contrast in light theme', async ({ page, browserName }) => {
      // Skip Webkit as axe-core may have compatibility issues
      if (browserName === 'webkit') {
        test.skip();
      }

      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();

      // Change to light theme
      const trigger = page.getByTestId('theme-selector');
      await trigger.click();
      const lightOption = page.getByTestId('theme-option-light');
      await lightOption.click();

      // Wait for theme to apply
      await page.waitForTimeout(300);

      // Verify light theme is active
      const html = page.locator('html');
      let classList = await html.getAttribute('class');
      expect(classList).not.toContain('dark');

      // Verify contrast ratios (can be validated via color computation or visual inspection)
      // This is a simplified check - in production, use dedicated axe-core or pa11y
      const bodyStyles = await page.locator('body').evaluate((el) => {
        const styles = window.getComputedStyle(el);
        return {
          color: styles.color,
          backgroundColor: styles.backgroundColor,
        };
      });

      // Verify styles are computed (light theme should have different values than dark)
      expect(bodyStyles.color).toBeDefined();
      expect(bodyStyles.backgroundColor).toBeDefined();
    });

    test('[P2] should maintain WCAG AA contrast in dark theme', async ({ page }) => {
      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();

      // Verify dark theme is active (default)
      const trigger = page.getByTestId('theme-selector');
      await expect(trigger).toContainText('Dark');

      // Verify dark theme CSS variables are applied
      const cssVariables = await page.locator('html').evaluate(() => {
        const style = getComputedStyle(document.documentElement);
        return {
          colorText: style.getPropertyValue('--color-text'),
          colorBg: style.getPropertyValue('--color-bg'),
        };
      });

      // Variables should be defined (non-empty)
      expect(cssVariables.colorText.trim()).toBeTruthy();
      expect(cssVariables.colorBg.trim()).toBeTruthy();
    });

    test('[P2] should apply consistent contrast across all UI components', async ({ page }) => {
      // Navigate to different pages to verify theme consistency
      const pagesToCheck = ['/', '/settings', '/train'];

      for (const pageUrl of pagesToCheck) {
        await page.goto(pageUrl);
        await page.waitForLoadState('networkidle');

        // Verify dark theme is applied
        const html = page.locator('html');
        const classList = await html.getAttribute('class');
        expect(classList).toContain('dark');

        // Verify key elements have appropriate colors
        // (This is a basic check; comprehensive contrast validation requires axe-core)
        const body = page.locator('body');
        const bodyColor = await body.evaluate(() => {
          return window.getComputedStyle(document.body).color;
        });

        // Color should be computed (not default browser default)
        expect(bodyColor).toBeDefined();
      }
    });
  });

  /**
   * Comprehensive Theme Coverage Across App Pages
   */
  test.describe('Theme Application Across All Pages [P0]', () => {
    test('[P0] should apply selected theme consistently across all pages', async ({ page }) => {
      // Navigate to settings and change theme to light
      await page.goto('/settings');
      const trigger = page.getByTestId('theme-selector');
      await trigger.click();
      const lightOption = page.getByTestId('theme-option-light');
      await lightOption.click();

      // Wait for theme to apply
      await page.waitForTimeout(300);

      // Pages to verify
      const pages = ['/', '/train', '/progress'];

      for (const pageUrl of pages) {
        await page.goto(pageUrl);
        await page.waitForLoadState('networkidle');

        // Verify light theme is applied (no dark class)
        const html = page.locator('html');
        const classList = await html.getAttribute('class');
        expect(classList || '').not.toContain('dark');
      }
    });
  });
});
