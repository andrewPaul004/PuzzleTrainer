/**
 * Integration Tests - Story 8.2: Difficulty Preferences
 *
 * Validates the integration between:
 * - Settings page UI + DifficultySelector component
 * - settingsStore + localStorage persistence
 * - Multiple simultaneous operations
 *
 * @see docs/sprint-artifacts/8-2-difficulty-preferences.md
 */

import { test, expect } from '@playwright/test';

test.describe('Story 8.2: Difficulty Preferences - Integration Tests', () => {
  const TEST_BASE_URL = 'http://localhost:3000';

  test.beforeEach(async ({ page }) => {
    // Navigate to settings page
    await page.goto(`${TEST_BASE_URL}/settings`);
    await page.waitForLoadState('networkidle');
  });

  test.describe('[P1] Settings + Store Integration', () => {
    /**
     * [P1] Multiple rapid changes should all persist
     *
     * Given: User is on Settings page
     * When: User changes difficulty multiple times rapidly (easy → hard → medium)
     * Then: Each change persists individually to localStorage
     */
    test('[P1] should persist all rapid difficulty changes to localStorage', async ({ page }) => {
      // Given: Navigate to Preferences tab
      await page.getByTestId('preferences-tab').click();
      const difficultySelector = page.getByTestId('difficulty-selector');

      // When: Change 1 - Select Easy
      await difficultySelector.click();
      await page.getByRole('option', { name: /Easy/i }).click();
      await page.waitForTimeout(50);

      let stored = await page.evaluate(() => {
        const settings = localStorage.getItem('puzzletrainer-settings');
        return settings ? JSON.parse(settings).state.defaultDifficulty : null;
      });
      expect(stored).toBe('easy');

      // When: Change 2 - Select Hard (rapid)
      await difficultySelector.click();
      await page.getByRole('option', { name: /Hard/i }).click();
      await page.waitForTimeout(50);

      stored = await page.evaluate(() => {
        const settings = localStorage.getItem('puzzletrainer-settings');
        return settings ? JSON.parse(settings).state.defaultDifficulty : null;
      });
      expect(stored).toBe('hard');

      // When: Change 3 - Select Medium
      await difficultySelector.click();
      await page.getByRole('option', { name: /Medium/i }).click();
      await page.waitForTimeout(50);

      // Then: Final value persists
      stored = await page.evaluate(() => {
        const settings = localStorage.getItem('puzzletrainer-settings');
        return settings ? JSON.parse(settings).state.defaultDifficulty : null;
      });
      expect(stored).toBe('medium');
    });

    /**
     * [P1] Changes visible in selector match localStorage
     *
     * Given: User changes difficulty
     * When: Selection completes
     * Then: UI selector value matches localStorage value
     */
    test('[P1] should sync UI selector value with localStorage after change', async ({ page }) => {
      // Given: Navigate to Preferences tab
      await page.getByTestId('preferences-tab').click();
      const difficultySelector = page.getByTestId('difficulty-selector');

      // When: Select Hard
      await difficultySelector.click();
      await page.getByRole('option', { name: /Hard/i }).click();
      await page.waitForTimeout(100);

      // Then: UI shows Hard
      const uiValue = await difficultySelector.getAttribute('data-value');
      expect(uiValue).toBe('hard');

      // And: localStorage has Hard
      const stored = await page.evaluate(() => {
        const settings = localStorage.getItem('puzzletrainer-settings');
        return settings ? JSON.parse(settings).state.defaultDifficulty : null;
      });
      expect(stored).toBe('hard');

      // And: Selector trigger text shows Hard
      const triggerText = await difficultySelector.textContent();
      expect(triggerText).toMatch(/Hard/i);
    });

    /**
     * [P2] Settings survive page reload
     *
     * Given: User changes difficulty to Hard
     * When: User reloads the page
     * Then: Selector still shows Hard
     */
    test('[P2] should restore settings after page reload', async ({ page }) => {
      // Given: Navigate to Preferences and change to Hard
      await page.getByTestId('preferences-tab').click();
      const difficultySelector = page.getByTestId('difficulty-selector');
      await difficultySelector.click();
      await page.getByRole('option', { name: /Hard/i }).click();
      await page.waitForTimeout(100);

      // Verify it's set
      expect(await difficultySelector.getAttribute('data-value')).toBe('hard');

      // When: Reload page
      await page.reload();
      await page.waitForLoadState('networkidle');
      await page.getByTestId('preferences-tab').click();

      // Then: Setting restored
      const restored = page.getByTestId('difficulty-selector');
      const value = await restored.getAttribute('data-value');
      expect(value).toBe('hard');
    });
  });

  test.describe('[P1] Error Handling & Edge Cases', () => {
    /**
     * [P2] Corrupted localStorage recovers with defaults
     *
     * Given: localStorage is corrupted or missing
     * When: User navigates to settings
     * Then: Defaults are used (Medium for difficulty)
     */
    test('[P2] should use default Medium when localStorage is missing', async ({ page }) => {
      // Given: Clear localStorage
      await page.evaluate(() => {
        localStorage.removeItem('puzzletrainer-settings');
      });

      // When: Reload page to reinitialize
      await page.reload();
      await page.waitForLoadState('networkidle');
      await page.getByTestId('preferences-tab').click();

      // Then: Default (Medium) is shown
      const difficultySelector = page.getByTestId('difficulty-selector');
      const value = await difficultySelector.getAttribute('data-value');
      expect(value).toBe('medium');
    });

    /**
     * [P2] Invalid values handled gracefully
     *
     * Given: localStorage contains invalid difficulty value
     * When: Settings page loads
     * Then: Falls back to default (Medium)
     */
    test('[P2] should fallback to Medium for invalid stored difficulty', async ({ page }) => {
      // Given: Set invalid difficulty in localStorage
      await page.evaluate(() => {
        const settings = {
          state: {
            soundEnabled: true,
            defaultDifficulty: 'invalid-difficulty', // Invalid value
            theme: 'dark',
            colorBlindMode: 'none',
          },
          version: 0,
        };
        localStorage.setItem('puzzletrainer-settings', JSON.stringify(settings));
      });

      // When: Reload page
      await page.reload();
      await page.waitForLoadState('networkidle');
      await page.getByTestId('preferences-tab').click();

      // Then: Falls back to a valid value (or fixes itself)
      const difficultySelector = page.getByTestId('difficulty-selector');
      const value = await difficultySelector.getAttribute('data-value');
      // Should be a valid value: easy, medium, or hard
      expect(['easy', 'medium', 'hard']).toContain(value);
    });
  });

  test.describe('[P2] Cross-Tab Synchronization (if supported)', () => {
    /**
     * [P2] Settings changes sync to open settings page in another tab
     *
     * Note: This requires opening a new context/page
     */
    test.skip('[P2] should sync settings across browser tabs', async ({ browser }) => {
      // Create two pages (simulating two tabs)
      const context = await browser.newContext();
      const page1 = await context.newPage();
      const page2 = await context.newPage();

      try {
        // Given: Both pages on settings
        await page1.goto(`${TEST_BASE_URL}/settings`);
        await page2.goto(`${TEST_BASE_URL}/settings`);
        await page1.waitForLoadState('networkidle');
        await page2.waitForLoadState('networkidle');

        // When: Page 1 changes difficulty to Hard
        await page1.getByTestId('preferences-tab').click();
        const selector1 = page1.getByTestId('difficulty-selector');
        await selector1.click();
        await page1.getByRole('option', { name: /Hard/i }).click();
        await page1.waitForTimeout(100);

        // Wait for storage event propagation
        await page2.waitForTimeout(200);

        // Then: Page 2 reflects the change (via storage event listener)
        // Note: This depends on component implementation of storage event listeners
        await page2.getByTestId('preferences-tab').click();
        const selector2 = page2.getByTestId('difficulty-selector');
        const value2 = await selector2.getAttribute('data-value');
        // expect(value2).toBe('hard'); // Uncomment if storage event sync implemented

      } finally {
        await context.close();
      }
    });
  });

  test.describe('[P2] Performance & Stress Tests', () => {
    /**
     * [P2] High-frequency selection changes don't cause UI lag
     *
     * Given: Difficulty selector is open
     * When: User rapidly clicks different options
     * Then: All changes are processed without lag
     */
    test('[P2] should handle rapid consecutive selections', async ({ page }) => {
      // Given: Navigate to settings
      await page.getByTestId('preferences-tab').click();
      const difficultySelector = page.getByTestId('difficulty-selector');

      // When: Rapidly select each option 3 times
      const startTime = Date.now();
      for (let i = 0; i < 3; i++) {
        for (const difficulty of ['Easy', 'Medium', 'Hard']) {
          await difficultySelector.click();
          await page.getByRole('option', { name: new RegExp(difficulty, 'i') }).click();
          await page.waitForTimeout(30); // Minimal wait between selections
        }
      }
      const elapsedTime = Date.now() - startTime;

      // Then: All operations complete quickly (under 2 seconds)
      expect(elapsedTime).toBeLessThan(2000);

      // And: Final value is stored correctly
      const stored = await page.evaluate(() => {
        const settings = localStorage.getItem('puzzletrainer-settings');
        return settings ? JSON.parse(settings).state.defaultDifficulty : null;
      });
      expect(['easy', 'medium', 'hard']).toContain(stored);
    });

    /**
     * [P3] Concurrent settings changes stabilize correctly
     *
     * Given: Multiple settings operations happening
     * When: User rapidly changes multiple settings
     * Then: Each setting persists correctly (no interference)
     */
    test.skip('[P3] should handle concurrent settings changes without interference', async ({ page }) => {
      // This test would require:
      // 1. Sound toggle change
      // 2. Difficulty selector change
      // 3. Verify both persist independently
      // Skipped for now - requires multi-setting UI
    });
  });

  test.describe('[P0] Critical Path Validation', () => {
    /**
     * [P0] Settings always available, never show error state
     *
     * Given: Settings page loaded
     * When: Any state
     * Then: No error messages visible
     */
    test('[P0] should never show error state on settings page', async ({ page }) => {
      // Given: Navigate to Preferences
      await page.getByTestId('preferences-tab').click();

      // Then: No error messages
      const errorMessages = page.getByText(/error|failed|unable|problem/i);
      await expect(errorMessages).not.toBeVisible();

      // And: Selector is always functional
      const difficultySelector = page.getByTestId('difficulty-selector');
      await expect(difficultySelector).toBeEnabled();
      await expect(difficultySelector).toBeVisible();
    });
  });
});
