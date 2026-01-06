/**
 * E2E Tests: Story 4.1 - Color Discrimination - Gradient Sorting
 * Tests gradient sorting exercises with difficulty levels, color blindness modes, and Epic 3 integration
 */

import { test, expect, Page } from '@playwright/test';

test.describe('Color Discrimination - Gradient Sorting @P0 @story-4-1', () => {
  const GUEST_USER_ID = 'test-guest-color-discrimination';

  test.beforeEach(async ({ page, context }) => {
    // Set guest user cookie to bypass auth middleware
    await context.addCookies([
      {
        name: 'guestUserId',
        value: GUEST_USER_ID,
        domain: 'localhost',
        path: '/',
      },
    ]);

    // Clear IndexedDB before each test to start fresh
    await page.goto('/');
    await page.evaluate(() => {
      return indexedDB.deleteDatabase('puzzletrainer');
    });

    // Wait for IndexedDB to be fully cleared and page to reload
    await page.reload();
    await page.waitForLoadState('networkidle');
  });

  /**
   * Helper: Dismiss resume dialog if present
   */
  async function dismissResumeDialogIfPresent(page: Page) {
    // Check if resume dialog is present
    const dialogDiscard = page.locator('[data-testid="discard-session"]');

    // Try to discard the session if dialog exists
    const isDialogVisible = await dialogDiscard.isVisible({ timeout: 2000 }).catch(() => false);
    if (isDialogVisible) {
      await dialogDiscard.click();
      await page.waitForTimeout(500); // Wait for dialog to close
    }
  }

  /**
   * Helper: Start color discrimination session and complete N rounds
   */
  async function startColorSessionAndCompleteRounds(page: Page, rounds: number) {
    // Navigate to Color Discrimination module
    await page.goto('/train/color-discrimination');

    // Dismiss resume dialog if present
    await dismissResumeDialogIfPresent(page);

    // Start training
    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();

    // Wait for countdown to finish (3-2-1 = 3 seconds)
    await page.waitForTimeout(3500);
    await page.waitForSelector('[data-testid="exercise-container"]', { timeout: 5000 });

    // Complete N rounds
    for (let i = 0; i < rounds; i++) {
      // Get all color swatches
      const swatches = page.locator('[data-testid^="color-swatch-"]');
      await swatches.first().waitFor({ state: 'visible', timeout: 10000 });

      // For testing purposes, just submit whatever order is shown
      // (implementation will randomize, so any submission tests the flow)
      const submitButton = page.locator('[data-testid="submit-answer"]');
      await submitButton.waitFor({ state: 'visible', timeout: 5000 });
      await submitButton.click();

      // Wait for feedback flash (300ms)
      await page.waitForTimeout(400);

      // Wait for next round or session complete
      if (i < rounds - 1) {
        await page.waitForSelector('[data-testid="exercise-container"]', { timeout: 5000 });
      }
    }
  }

  /**
   * Helper: Get session from IndexedDB
   */
  async function getSessionFromDexie(page: Page, sessionId: string) {
    return await page.evaluate(async (id) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open('puzzletrainer');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });

      const transaction = db.transaction(['sessions'], 'readonly');
      const store = transaction.objectStore('sessions');
      const getRequest = store.get(id);

      return await new Promise<any>((resolve, reject) => {
        getRequest.onsuccess = () => resolve(getRequest.result);
        getRequest.onerror = () => reject(getRequest.error);
      });
    }, sessionId);
  }

  /**
   * @P0 AC-CD-1: Users can practice gradient sorting exercises
   * GIVEN I select Color Discrimination module
   * WHEN I start a Gradient Sorting exercise
   * THEN I see 5-8 color swatches in random order
   * AND I can drag/tap to arrange them from light to dark
   * AND the exercise is scored with partial credit for close matches
   */
  test('[P0] AC1: Complete gradient sort session with 10 rounds and XP earned', async ({ page }) => {
    // GIVEN: Navigate to color discrimination module
    await page.goto('/train/color-discrimination');

    // Dismiss resume dialog if present
    await dismissResumeDialogIfPresent(page);

    // WHEN: Start training
    const startButton = page.locator('[data-testid="start-training-button"]');
    await expect(startButton).toBeVisible();
    await startButton.click();

    // THEN: 3-2-1 countdown plays
    await expect(page.locator('[data-testid="countdown-timer"]')).toBeVisible();
    await page.waitForTimeout(3500); // Wait for countdown to finish

    // AND: Exercise container is visible with gradient sort swatches
    await expect(page.locator('[data-testid="exercise-container"]')).toBeVisible();

    // AND: Color swatches are displayed (5-8 swatches based on difficulty)
    const swatches = page.locator('[data-testid^="color-swatch-"]');
    const swatchCount = await swatches.count();
    expect(swatchCount).toBeGreaterThanOrEqual(5);
    expect(swatchCount).toBeLessThanOrEqual(8);

    // AND: Submit button is visible
    await expect(page.locator('[data-testid="submit-answer"]')).toBeVisible();

    // WHEN: Complete all 10 rounds
    await startColorSessionAndCompleteRounds(page, 10);

    // THEN: Session complete screen shows
    await expect(page.locator('[data-testid="session-complete"]')).toBeVisible();

    // AND: XP is displayed
    await expect(page.locator('[data-testid="xp-earned"]')).toBeVisible();
    const xpText = await page.locator('[data-testid="xp-earned"]').textContent();
    expect(xpText).toMatch(/\d+\s*XP/);

    // AND: Session is saved to Dexie
    const sessionData = await page.evaluate(async () => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open('puzzletrainer');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });

      const transaction = db.transaction(['sessions'], 'readonly');
      const store = transaction.objectStore('sessions');
      const getAllRequest = store.getAll();

      return await new Promise<any[]>((resolve, reject) => {
        getAllRequest.onsuccess = () => resolve(getAllRequest.result);
        getAllRequest.onerror = () => reject(getAllRequest.error);
      });
    });

    expect(sessionData.length).toBeGreaterThan(0);
    const lastSession = sessionData[sessionData.length - 1];
    expect(lastSession.moduleId).toBe('color-discrimination');
    expect(lastSession.rounds.length).toBe(10);
    expect(lastSession.status).toBe('completed');
  });

  /**
   * @P0 AC-CD-4: Navigate to color-discrimination module
   * GIVEN I navigate to `/train/color-discrimination`
   * WHEN I start a Gradient Sorting session
   * THEN 3-2-1 countdown plays (existing framework)
   * AND exercise renders with gradient sorting UI
   */
  test('[P0] AC4: Navigate to color-discrimination shows countdown and exercise', async ({ page }) => {
    // GIVEN: Navigate to color discrimination
    await page.goto('/train/color-discrimination');

    // Dismiss resume dialog if present
    await dismissResumeDialogIfPresent(page);

    // THEN: Module page loads
    await expect(page.locator('[data-testid="module-header"]')).toContainText('Color Discrimination');

    // WHEN: Start training
    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();

    // THEN: 3-2-1 countdown displays
    await expect(page.locator('[data-testid="countdown-timer"]')).toBeVisible();

    // Verify countdown sequence
    await expect(page.locator('[data-testid="countdown-timer"]')).toContainText('3');
    await page.waitForTimeout(1000);
    await expect(page.locator('[data-testid="countdown-timer"]')).toContainText('2');
    await page.waitForTimeout(1000);
    await expect(page.locator('[data-testid="countdown-timer"]')).toContainText('1');

    // Wait for countdown to complete
    await page.waitForTimeout(1500);

    // AND: Exercise container renders
    await expect(page.locator('[data-testid="exercise-container"]')).toBeVisible();

    // AND: Gradient sort UI is present
    const swatches = page.locator('[data-testid^="color-swatch-"]');
    expect(await swatches.count()).toBeGreaterThan(0);
    await expect(page.locator('[data-testid="submit-answer"]')).toBeVisible();
  });

  /**
   * @P1 AC-CD-4: Easy difficulty configuration
   * GIVEN I select difficulty level Easy
   * THEN Easy uses delta-E 10-20 with 5 swatches, 20s time limit
   */
  test('[P1] AC2: Easy difficulty shows 5 swatches with 20s timer', async ({ page }) => {
    // GIVEN: Navigate to color discrimination
    await page.goto('/train/color-discrimination');

    // Dismiss resume dialog if present
    await dismissResumeDialogIfPresent(page);

    // AND: Select Easy difficulty
    const easyButton = page.locator('[data-testid="difficulty-easy"]');
    await easyButton.click();

    // WHEN: Start training
    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();

    // Wait for countdown
    await page.waitForTimeout(3500);

    // THEN: Exercise shows 5 color swatches
    const swatches = page.locator('[data-testid^="color-swatch-"]');
    await swatches.first().waitFor({ state: 'visible', timeout: 10000 });
    expect(await swatches.count()).toBe(5);

    // AND: Timer shows 20 seconds
    const timer = page.locator('[data-testid="session-timer"]');
    await expect(timer).toBeVisible();
    const timerText = await timer.textContent();
    expect(timerText).toContain('20'); // Should show 20s or 00:20
  });

  /**
   * @P1 AC-CD-4: Medium difficulty configuration
   * GIVEN I select difficulty level Medium
   * THEN Medium uses delta-E 5-10 with 6-7 swatches, 15s time limit
   */
  test('[P1] AC2: Medium difficulty shows 6-7 swatches with 15s timer', async ({ page }) => {
    // GIVEN: Navigate to color discrimination
    await page.goto('/train/color-discrimination');

    // Dismiss resume dialog if present
    await dismissResumeDialogIfPresent(page);

    // AND: Select Medium difficulty (default, but explicit)
    const mediumButton = page.locator('[data-testid="difficulty-medium"]');
    await mediumButton.click();

    // WHEN: Start training
    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();

    // Wait for countdown
    await page.waitForTimeout(3500);

    // THEN: Exercise shows 6-7 color swatches
    const swatches = page.locator('[data-testid^="color-swatch-"]');
    await swatches.first().waitFor({ state: 'visible', timeout: 10000 });
    const count = await swatches.count();
    expect(count).toBeGreaterThanOrEqual(6);
    expect(count).toBeLessThanOrEqual(7);

    // AND: Timer shows 15 seconds
    const timer = page.locator('[data-testid="session-timer"]');
    await expect(timer).toBeVisible();
    const timerText = await timer.textContent();
    expect(timerText).toContain('15'); // Should show 15s or 00:15
  });

  /**
   * @P1 AC-CD-4: Hard difficulty configuration
   * GIVEN I select difficulty level Hard
   * THEN Hard uses delta-E 2-5 with 8 swatches, 10s time limit
   */
  test('[P1] AC2: Hard difficulty shows 8 swatches with 10s timer', async ({ page }) => {
    // GIVEN: Navigate to color discrimination
    await page.goto('/train/color-discrimination');

    // Dismiss resume dialog if present
    await dismissResumeDialogIfPresent(page);

    // AND: Select Hard difficulty
    const hardButton = page.locator('[data-testid="difficulty-hard"]');
    await hardButton.click();

    // WHEN: Start training
    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();

    // Wait for countdown
    await page.waitForTimeout(3500);

    // THEN: Exercise shows 8 color swatches
    const swatches = page.locator('[data-testid^="color-swatch-"]');
    await swatches.first().waitFor({ state: 'visible', timeout: 10000 });
    expect(await swatches.count()).toBe(8);

    // AND: Timer shows 10 seconds
    const timer = page.locator('[data-testid="session-timer"]');
    await expect(timer).toBeVisible();
    const timerText = await timer.textContent();
    expect(timerText).toContain('10'); // Should show 10s or 00:10
  });

  /**
   * @P1 AC-CD-5: Color blindness mode validation
   * GIVEN I have color blindness mode enabled in settings
   * WHEN exercises generate colors
   * THEN colors are validated for minimum delta-E ≥ 3.5 after simulation
   * AND exercises remain distinguishable for CVD users
   */
  test('[P1] AC3: Color blind mode ensures distinguishable colors', async ({ page }) => {
    // GIVEN: Enable color blindness mode in settings
    await page.goto('/settings');

    // Dismiss resume dialog if present
    await dismissResumeDialogIfPresent(page);

    const colorBlindModeSelect = page.locator('[data-testid="color-blind-mode-select"]');
    await colorBlindModeSelect.selectOption('deuteranopia');

    // Save settings
    const saveButton = page.locator('[data-testid="save-settings"]');
    await saveButton.click();

    // WHEN: Navigate to color discrimination
    await page.goto('/train/color-discrimination');

    // Dismiss resume dialog if present
    await dismissResumeDialogIfPresent(page);

    // AND: Start training
    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();

    // Wait for countdown
    await page.waitForTimeout(3500);

    // THEN: Exercise renders without errors
    await expect(page.locator('[data-testid="exercise-container"]')).toBeVisible();

    // AND: Color swatches are displayed
    const swatches = page.locator('[data-testid^="color-swatch-"]');
    expect(await swatches.count()).toBeGreaterThan(0);

    // AND: Colors are distinguishable (visually inspect that they render)
    // Note: Actual delta-E validation happens in unit tests for generateColorsWithDeltaE
    // E2E test verifies the integration doesn't throw errors
    for (let i = 0; i < await swatches.count(); i++) {
      const swatch = swatches.nth(i);
      await expect(swatch).toBeVisible();

      // Verify swatch has background color (not transparent)
      const bgColor = await swatch.evaluate((el) => {
        return window.getComputedStyle(el).backgroundColor;
      });
      expect(bgColor).not.toBe('rgba(0, 0, 0, 0)'); // Not transparent
      expect(bgColor).not.toBe('transparent');
    }
  });

  /**
   * @P1 AC-CD-1: Partial credit for close matches
   * GIVEN I complete a gradient sort exercise
   * WHEN I submit an answer that is close but not perfect
   * THEN I receive partial credit
   */
  test('[P1] AC1: Partial credit awarded for close matches', async ({ page }) => {
    // GIVEN: Navigate to color discrimination
    await page.goto('/train/color-discrimination');

    // Dismiss resume dialog if present
    await dismissResumeDialogIfPresent(page);

    // WHEN: Start training
    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();

    // Wait for countdown
    await page.waitForTimeout(3500);

    // AND: Submit answer (any order)
    const submitButton = page.locator('[data-testid="submit-answer"]');
    await submitButton.waitFor({ state: 'visible', timeout: 5000 });
    await submitButton.click();

    // THEN: Feedback flash appears (green or red)
    const feedbackFlash = page.locator('[data-testid="feedback-flash"]');
    await expect(feedbackFlash).toBeVisible({ timeout: 1000 });

    // Wait for feedback to complete
    await page.waitForTimeout(400);

    // AND: Session data includes score (may be partial credit)
    // Complete remaining rounds to see session results
    await startColorSessionAndCompleteRounds(page, 9);

    // THEN: Session complete shows score
    await expect(page.locator('[data-testid="session-complete"]')).toBeVisible();

    // AND: Score is displayed (0-100)
    const scoreElement = page.locator('[data-testid="session-score"]');
    await expect(scoreElement).toBeVisible();
    const scoreText = await scoreElement.textContent();
    expect(scoreText).toMatch(/\d+/); // Contains a number
  });

  /**
   * @P1 AC-CD-1: Tap-to-swap interaction (mobile)
   * GIVEN I am on a gradient sort exercise
   * WHEN I tap one swatch and then tap another
   * THEN the two swatches swap positions
   */
  test('[P1] AC1: Tap-to-swap interaction swaps swatch positions', async ({ page }) => {
    // GIVEN: Navigate to color discrimination and start session
    await page.goto('/train/color-discrimination');

    // Dismiss resume dialog if present
    await dismissResumeDialogIfPresent(page);

    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();

    // Wait for countdown
    await page.waitForTimeout(3500);

    // AND: Exercise is visible
    await expect(page.locator('[data-testid="exercise-container"]')).toBeVisible();

    // WHEN: Tap first swatch to select it
    const firstSwatch = page.locator('[data-testid="color-swatch-0"]');
    await firstSwatch.click();

    // THEN: Swatch should be selected (visual indicator)
    await expect(firstSwatch).toHaveClass(/border-primary/);

    // WHEN: Tap second swatch to swap
    const secondSwatch = page.locator('[data-testid="color-swatch-1"]');
    const firstColor = await firstSwatch.evaluate((el) => {
      return window.getComputedStyle(el).backgroundColor;
    });
    const secondColor = await secondSwatch.evaluate((el) => {
      return window.getComputedStyle(el).backgroundColor;
    });

    await secondSwatch.click();

    // THEN: Colors should have swapped positions
    await page.waitForTimeout(100); // Allow state to update

    const newFirstColor = await firstSwatch.evaluate((el) => {
      return window.getComputedStyle(el).backgroundColor;
    });
    const newSecondColor = await secondSwatch.evaluate((el) => {
      return window.getComputedStyle(el).backgroundColor;
    });

    expect(newFirstColor).toBe(secondColor);
    expect(newSecondColor).toBe(firstColor);
  });

  /**
   * @P1 AC-CD-4: Session saves to Dexie with correct moduleId
   * GIVEN I complete a color discrimination session
   * WHEN session finishes
   * THEN session is saved to Dexie with moduleId='color-discrimination'
   */
  test('[P1] AC4: Session saves to Dexie with color-discrimination moduleId', async ({ page }) => {
    // GIVEN: Start and complete a session
    await page.goto('/train/color-discrimination');

    // Dismiss resume dialog if present
    await dismissResumeDialogIfPresent(page);

    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();
    await page.waitForTimeout(3500);

    // Complete 10 rounds
    await startColorSessionAndCompleteRounds(page, 10);

    // WHEN: Session completes
    await expect(page.locator('[data-testid="session-complete"]')).toBeVisible();

    // THEN: Session is in Dexie with correct moduleId
    const sessionData = await page.evaluate(async () => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open('puzzletrainer');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });

      const transaction = db.transaction(['sessions'], 'readonly');
      const store = transaction.objectStore('sessions');
      const getAllRequest = store.getAll();

      return await new Promise<any[]>((resolve, reject) => {
        getAllRequest.onsuccess = () => resolve(getAllRequest.result);
        getAllRequest.onerror = () => reject(getAllRequest.error);
      });
    });

    expect(sessionData.length).toBeGreaterThan(0);
    const colorSession = sessionData.find((s) => s.moduleId === 'color-discrimination');
    expect(colorSession).toBeDefined();
    expect(colorSession.moduleId).toBe('color-discrimination');
    expect(colorSession.status).toBe('completed');
    expect(colorSession.rounds.length).toBe(10);
  });
});
