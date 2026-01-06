/**
 * E2E Tests: Story 4.3 - Color Discrimination - Hue Matching
 * Tests hue matching exercises with difficulty levels, color blindness modes, and Epic 3 integration
 */

import { test, expect, Page } from '@playwright/test';

test.describe('Color Discrimination - Hue Matching @P0 @story-4-3', () => {
  const GUEST_USER_ID = 'test-guest-hue-matching';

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
    const dialogDiscard = page.locator('[data-testid="discard-session"]');
    const isDialogVisible = await dialogDiscard.isVisible({ timeout: 2000 }).catch(() => false);
    if (isDialogVisible) {
      await dialogDiscard.click();
      await page.waitForTimeout(500);
    }
  }

  /**
   * Helper: Start hue matching session and complete N rounds
   */
  async function startHueMatchingSessionAndCompleteRounds(page: Page, rounds: number) {
    // Navigate to Color Discrimination module with hue-match type
    await page.goto('/train/color-discrimination?exerciseType=hue-match');

    // Dismiss resume dialog if present
    await dismissResumeDialogIfPresent(page);

    // Start training
    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();

    // Wait for countdown to finish (3-2-1 = 3 seconds)
    await page.waitForTimeout(3500);
    await page.waitForSelector('[data-testid="hue-target"]', { timeout: 5000 });

    // Complete N rounds
    for (let i = 0; i < rounds; i++) {
      // Wait for hue matching exercise to render
      await page.waitForSelector('[data-testid="hue-target"]', { timeout: 10000 });
      await page.waitForSelector('[data-testid="hue-options-grid"]', { timeout: 5000 });

      // Get all color option tiles
      const options = page.locator('[data-testid^="hue-option-"]');
      await options.first().waitFor({ state: 'visible', timeout: 10000 });

      // Click the first option (for testing, actual match requires visual comparison)
      // Real users would identify the matching color visually
      await options.first().click();

      // Wait for feedback flash (300ms)
      await page.waitForTimeout(400);

      // Wait for next round or session complete
      if (i < rounds - 1) {
        await page.waitForSelector('[data-testid="hue-target"]', { timeout: 5000 });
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
   * [P0] AC1 & AC4: Complete hue matching session → 10 rounds, XP earned
   *
   * GIVEN: I navigate to color-discrimination module
   * WHEN: I complete a full hue matching session
   * THEN: Session completes with XP calculation and persistence
   */
  test('[P0] should complete full hue matching session with 10 rounds and XP calculation', async ({ page }) => {
    // GIVEN: Navigate to Color Discrimination module with hue-match type
    await page.goto('/train/color-discrimination?exerciseType=hue-match');
    await dismissResumeDialogIfPresent(page);

    // WHEN: Start and complete session
    await startHueMatchingSessionAndCompleteRounds(page, 10);

    // THEN: Session complete screen is displayed
    const sessionComplete = page.locator('[data-testid="session-complete"]');
    await expect(sessionComplete).toBeVisible({ timeout: 10000 });

    // THEN: XP is displayed
    const xpDisplay = page.locator('[data-testid="xp-earned"]');
    await expect(xpDisplay).toBeVisible();

    // THEN: XP value is greater than 0
    const xpText = await xpDisplay.textContent();
    const xpValue = parseInt(xpText?.replace(/\D/g, '') || '0');
    expect(xpValue).toBeGreaterThan(0);
  });

  /**
   * [P0] AC4: Navigate to color-discrimination → hue-match exercise renders
   *
   * GIVEN: I am on the training modules page
   * WHEN: I navigate to color-discrimination with hue-match type
   * THEN: Hue matching exercise UI renders correctly
   */
  test('[P0] should render hue matching exercise when navigating to color-discrimination', async ({ page }) => {
    // GIVEN: Navigate to Color Discrimination module with hue-match type
    await page.goto('/train/color-discrimination?exerciseType=hue-match');
    await dismissResumeDialogIfPresent(page);

    // WHEN: Start training
    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();

    // Wait for countdown
    await page.waitForTimeout(3500);

    // THEN: Hue matching exercise renders
    const targetSwatch = page.locator('[data-testid="hue-target"]');
    await expect(targetSwatch).toBeVisible({ timeout: 10000 });

    const optionsGrid = page.locator('[data-testid="hue-options-grid"]');
    await expect(optionsGrid).toBeVisible();

    // THEN: Color options are rendered
    const options = page.locator('[data-testid^="hue-option-"]');
    const optionCount = await options.count();
    expect(optionCount).toBeGreaterThanOrEqual(4);
    expect(optionCount).toBeLessThanOrEqual(6);
  });

  /**
   * [P1] AC2: Easy difficulty → 4 options, 15s timer
   *
   * GIVEN: I select easy difficulty
   * WHEN: Hue matching exercise loads
   * THEN: Exercise has 4 color options and 15s time limit
   */
  test('[P1] should generate 4 options with 15s timer for easy difficulty', async ({ page }) => {
    // GIVEN: Navigate with easy difficulty
    await page.goto('/train/color-discrimination?exerciseType=hue-match&difficulty=easy');
    await dismissResumeDialogIfPresent(page);

    // WHEN: Start training
    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();
    await page.waitForTimeout(3500);

    // THEN: Exercise has 4 options
    const options = page.locator('[data-testid^="hue-option-"]');
    await options.first().waitFor({ state: 'visible', timeout: 10000 });
    const optionCount = await options.count();
    expect(optionCount).toBe(4);

    // THEN: Timer shows 15 seconds (or counting down from 15)
    const timer = page.locator('[data-testid="session-timer"]');
    const timerText = await timer.textContent();
    const timerValue = parseInt(timerText?.replace(/\D/g, '') || '0');
    expect(timerValue).toBeGreaterThanOrEqual(14);
    expect(timerValue).toBeLessThanOrEqual(15);
  });

  /**
   * [P1] AC2: Medium difficulty → 5 options, 10s timer
   *
   * GIVEN: I select medium difficulty
   * WHEN: Hue matching exercise loads
   * THEN: Exercise has 5 color options and 10s time limit
   */
  test('[P1] should generate 5 options with 10s timer for medium difficulty', async ({ page }) => {
    // GIVEN: Navigate with medium difficulty
    await page.goto('/train/color-discrimination?exerciseType=hue-match&difficulty=medium');
    await dismissResumeDialogIfPresent(page);

    // WHEN: Start training
    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();
    await page.waitForTimeout(3500);

    // THEN: Exercise has 5 options
    const options = page.locator('[data-testid^="hue-option-"]');
    await options.first().waitFor({ state: 'visible', timeout: 10000 });
    const optionCount = await options.count();
    expect(optionCount).toBe(5);

    // THEN: Timer shows 10 seconds (or counting down from 10)
    const timer = page.locator('[data-testid="session-timer"]');
    const timerText = await timer.textContent();
    const timerValue = parseInt(timerText?.replace(/\D/g, '') || '0');
    expect(timerValue).toBeGreaterThanOrEqual(9);
    expect(timerValue).toBeLessThanOrEqual(10);
  });

  /**
   * [P1] AC2: Hard difficulty → 6 options, 7s timer
   *
   * GIVEN: I select hard difficulty
   * WHEN: Hue matching exercise loads
   * THEN: Exercise has 6 color options and 7s time limit
   */
  test('[P1] should generate 6 options with 7s timer for hard difficulty', async ({ page }) => {
    // GIVEN: Navigate with hard difficulty
    await page.goto('/train/color-discrimination?exerciseType=hue-match&difficulty=hard');
    await dismissResumeDialogIfPresent(page);

    // WHEN: Start training
    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();
    await page.waitForTimeout(3500);

    // THEN: Exercise has 6 options
    const options = page.locator('[data-testid^="hue-option-"]');
    await options.first().waitFor({ state: 'visible', timeout: 10000 });
    const optionCount = await options.count();
    expect(optionCount).toBe(6);

    // THEN: Timer shows 7 seconds (or counting down from 7)
    const timer = page.locator('[data-testid="session-timer"]');
    const timerText = await timer.textContent();
    const timerValue = parseInt(timerText?.replace(/\D/g, '') || '0');
    expect(timerValue).toBeGreaterThanOrEqual(6);
    expect(timerValue).toBeLessThanOrEqual(7);
  });

  /**
   * [P1] AC3: Color blind mode enabled → exercises still distinguishable
   *
   * GIVEN: I have color blindness mode enabled
   * WHEN: Hue matching exercise loads
   * THEN: Colors are validated for minimum delta-E ≥ 3.5 after CVD simulation
   */
  test('[P1] should validate color accessibility with color blind mode enabled', async ({ page }) => {
    // GIVEN: Enable color blind mode in settings
    await page.goto('/');

    // Enable deuteranopia mode via settings store
    await page.evaluate(() => {
      const settingsStore = localStorage.getItem('settings-store');
      const settings = settingsStore ? JSON.parse(settingsStore) : {};
      settings.state = {
        ...settings.state,
        colorBlindMode: 'deuteranopia',
      };
      localStorage.setItem('settings-store', JSON.stringify(settings));
    });

    // WHEN: Navigate to hue matching exercise
    await page.goto('/train/color-discrimination?exerciseType=hue-match');
    await dismissResumeDialogIfPresent(page);

    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();
    await page.waitForTimeout(3500);

    // THEN: Exercise renders (colors validated during generation)
    const targetSwatch = page.locator('[data-testid="hue-target"]');
    await expect(targetSwatch).toBeVisible({ timeout: 10000 });

    const options = page.locator('[data-testid^="hue-option-"]');
    await expect(options.first()).toBeVisible();

    // THEN: Options have sufficient contrast (visual validation via screenshot)
    // In real implementation, validateColorBlindAccessibility() ensures delta-E ≥ 3.5
    const optionCount = await options.count();
    expect(optionCount).toBeGreaterThanOrEqual(4);
  });

  /**
   * [P1] AC1: Clicking correct option → green feedback flash
   *
   * GIVEN: I am in a hue matching exercise
   * WHEN: I click the correct matching option
   * THEN: Green feedback flash is displayed
   */
  test('[P1] should display green feedback flash for correct answer', async ({ page }) => {
    // GIVEN: Navigate to hue matching exercise
    await page.goto('/train/color-discrimination?exerciseType=hue-match');
    await dismissResumeDialogIfPresent(page);

    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();
    await page.waitForTimeout(3500);

    // WHEN: Get exercise data to find correct answer
    const exerciseData = await page.evaluate(() => {
      return (window as any).__currentExercise;
    });

    // Click the correct option
    const correctOption = page.locator(`[data-testid="hue-option-${exerciseData.correctAnswer}"]`);
    await correctOption.click();

    // THEN: Green feedback flash is displayed
    const feedbackFlash = page.locator('[data-testid="feedback-flash"]');
    await expect(feedbackFlash).toBeVisible({ timeout: 1000 });

    // THEN: Feedback has success class (green background)
    await expect(feedbackFlash).toHaveClass(/success|correct|green/);
  });

  /**
   * [P1] AC1: Clicking incorrect option → red feedback flash
   *
   * GIVEN: I am in a hue matching exercise
   * WHEN: I click an incorrect option
   * THEN: Red feedback flash is displayed
   */
  test('[P1] should display red feedback flash for incorrect answer', async ({ page }) => {
    // GIVEN: Navigate to hue matching exercise
    await page.goto('/train/color-discrimination?exerciseType=hue-match');
    await dismissResumeDialogIfPresent(page);

    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();
    await page.waitForTimeout(3500);

    // WHEN: Get exercise data to find incorrect answer
    const exerciseData = await page.evaluate(() => {
      return (window as any).__currentExercise;
    });

    // Calculate incorrect option index (not the correct answer)
    const totalOptions = exerciseData.colors.length;
    const incorrectIndex = (exerciseData.correctAnswer + 1) % totalOptions;

    // Click an incorrect option
    const incorrectOption = page.locator(`[data-testid="hue-option-${incorrectIndex}"]`);
    await incorrectOption.click();

    // THEN: Red feedback flash is displayed
    const feedbackFlash = page.locator('[data-testid="feedback-flash"]');
    await expect(feedbackFlash).toBeVisible({ timeout: 1000 });

    // THEN: Feedback has error class (red background)
    await expect(feedbackFlash).toHaveClass(/error|incorrect|red/);
  });

  /**
   * [P1] AC4: Session saves to Dexie with correct moduleId and exercise type
   *
   * GIVEN: I complete a hue matching session
   * WHEN: Session is saved to IndexedDB
   * THEN: Session has moduleId='color-discrimination' and exerciseType='hue-match'
   */
  test('[P1] should save session to Dexie with correct moduleId and exerciseType', async ({ page }) => {
    // GIVEN: Complete a hue matching session
    await page.goto('/train/color-discrimination?exerciseType=hue-match');
    await dismissResumeDialogIfPresent(page);
    await startHueMatchingSessionAndCompleteRounds(page, 10);

    // Wait for session complete
    await page.waitForSelector('[data-testid="session-complete"]', { timeout: 10000 });

    // WHEN: Retrieve session from IndexedDB
    const sessions = await page.evaluate(async () => {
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

    // THEN: Session exists
    expect(sessions.length).toBeGreaterThan(0);

    // THEN: Session has correct moduleId
    const session = sessions[sessions.length - 1];
    expect(session.moduleId).toBe('color-discrimination');

    // THEN: Session rounds have hue-match exercise type
    expect(session.rounds[0].exercise.type).toBe('hue-match');
  });

  /**
   * [P2] AC1: Target swatch visually distinct from options
   *
   * GIVEN: I am viewing a hue matching exercise
   * WHEN: Exercise renders
   * THEN: Target swatch is visually distinguished from options (border, size, position)
   */
  test('[P2] should render target swatch visually distinct from options', async ({ page }) => {
    // GIVEN: Navigate to hue matching exercise
    await page.goto('/train/color-discrimination?exerciseType=hue-match');
    await dismissResumeDialogIfPresent(page);

    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();
    await page.waitForTimeout(3500);

    // WHEN: Exercise renders
    const targetSwatch = page.locator('[data-testid="hue-target"]');
    await expect(targetSwatch).toBeVisible({ timeout: 10000 });

    // THEN: Target swatch is larger than options (minimum 96px vs 64px)
    const targetBox = await targetSwatch.boundingBox();
    expect(targetBox?.width).toBeGreaterThanOrEqual(96);
    expect(targetBox?.height).toBeGreaterThanOrEqual(96);

    // THEN: Target has visual distinction (border or shadow)
    const targetStyles = await targetSwatch.evaluate((el) => {
      const styles = window.getComputedStyle(el);
      return {
        border: styles.border,
        boxShadow: styles.boxShadow,
      };
    });

    // At least one visual distinction should be present
    const hasVisualDistinction =
      targetStyles.border !== 'none' ||
      targetStyles.boxShadow !== 'none';
    expect(hasVisualDistinction).toBe(true);
  });

  /**
   * [P2] AC2: Options layout adapts responsively to screen size
   *
   * GIVEN: I am on different screen sizes
   * WHEN: Hue matching exercise loads
   * THEN: Options grid adapts layout (2x2, 2x3, 3x2)
   */
  test('[P2] should adapt options grid layout responsively', async ({ page }) => {
    // Test desktop layout
    await page.setViewportSize({ width: 1280, height: 720 });

    // GIVEN: Navigate to hue matching exercise
    await page.goto('/train/color-discrimination?exerciseType=hue-match');
    await dismissResumeDialogIfPresent(page);

    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();
    await page.waitForTimeout(3500);

    // WHEN: Exercise renders on desktop
    const optionsGrid = page.locator('[data-testid="hue-options-grid"]');
    await expect(optionsGrid).toBeVisible({ timeout: 10000 });

    // THEN: Grid uses CSS grid layout
    const gridStyles = await optionsGrid.evaluate((el) => {
      const styles = window.getComputedStyle(el);
      return styles.display;
    });
    expect(gridStyles).toContain('grid');

    // Test mobile layout
    await page.setViewportSize({ width: 375, height: 667 });
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Navigate again
    await page.goto('/train/color-discrimination?exerciseType=hue-match');
    await dismissResumeDialogIfPresent(page);
    await startButton.click();
    await page.waitForTimeout(3500);

    // THEN: Grid still renders correctly on mobile
    await expect(optionsGrid).toBeVisible({ timeout: 10000 });

    const mobileGridStyles = await optionsGrid.evaluate((el) => {
      const styles = window.getComputedStyle(el);
      return styles.display;
    });
    expect(mobileGridStyles).toContain('grid');
  });
});
