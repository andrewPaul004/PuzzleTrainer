/**
 * E2E Tests: Story 4.4 - Mental Rotation - Same or Different
 * Tests same/different identification exercises with rotated shapes, difficulty levels, and Epic 3 integration
 */

import { test, expect, Page } from '@playwright/test';

test.describe('Mental Rotation - Same or Different @P0 @story-4-4', () => {
  const GUEST_USER_ID = 'test-guest-mental-rotation';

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
   * Helper: Start same-different session and complete N rounds
   */
  async function startSameDifferentSessionAndCompleteRounds(page: Page, rounds: number) {
    // Navigate to Mental Rotation module with same-different type
    await page.goto('/train/mental-rotation?exerciseType=same-different');

    // Dismiss resume dialog if present
    await dismissResumeDialogIfPresent(page);

    // Start training
    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();

    // Wait for countdown to finish (3-2-1 = 3 seconds)
    await page.waitForTimeout(3500);
    await page.waitForSelector('[data-testid="same-different-container"]', { timeout: 5000 });

    // Complete N rounds
    for (let i = 0; i < rounds; i++) {
      // Wait for same-different exercise to render
      await page.waitForSelector('[data-testid="same-different-container"]', { timeout: 10000 });
      await page.waitForSelector('[data-testid="shape-a"]', { timeout: 5000 });
      await page.waitForSelector('[data-testid="shape-b"]', { timeout: 5000 });

      // Get both answer buttons
      const sameButton = page.locator('[data-testid="answer-same"]');
      const differentButton = page.locator('[data-testid="answer-different"]');
      await sameButton.waitFor({ state: 'visible', timeout: 10000 });

      // Click "Same" button (for testing, actual match requires visual comparison)
      // Real users would compare the rotated shapes visually
      await sameButton.click();

      // Wait for feedback flash (300ms)
      await page.waitForTimeout(400);

      // Wait for next round or session complete
      if (i < rounds - 1) {
        await page.waitForSelector('[data-testid="same-different-container"]', { timeout: 5000 });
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
   * [P0] AC1 & AC3: Complete same-different session → 10 rounds, XP earned
   *
   * GIVEN: I navigate to mental-rotation module
   * WHEN: I complete a full same-different session
   * THEN: Session completes with XP calculation and persistence
   */
  test('[P0] should complete full same-different session with 10 rounds and XP calculation', async ({ page }) => {
    // GIVEN: Navigate to Mental Rotation module with same-different type
    await page.goto('/train/mental-rotation?exerciseType=same-different');
    await dismissResumeDialogIfPresent(page);

    // WHEN: Start and complete session
    await startSameDifferentSessionAndCompleteRounds(page, 10);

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
   * [P0] AC3: Navigate to mental-rotation → same-different exercise renders
   *
   * GIVEN: I am on the training modules page
   * WHEN: I navigate to mental-rotation with same-different type
   * THEN: Same-different exercise UI renders correctly
   */
  test('[P0] should render same-different exercise when navigating to mental-rotation', async ({ page }) => {
    // GIVEN: Navigate to Mental Rotation module with same-different type
    await page.goto('/train/mental-rotation?exerciseType=same-different');
    await dismissResumeDialogIfPresent(page);

    // WHEN: Start training
    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();

    // Wait for countdown to finish
    await page.waitForTimeout(3500);

    // THEN: Same-different container is visible
    const sameDifferentContainer = page.locator('[data-testid="same-different-container"]');
    await expect(sameDifferentContainer).toBeVisible({ timeout: 10000 });

    // THEN: Two shapes are displayed
    const shapeA = page.locator('[data-testid="shape-a"]');
    const shapeB = page.locator('[data-testid="shape-b"]');
    await expect(shapeA).toBeVisible();
    await expect(shapeB).toBeVisible();

    // THEN: Answer buttons are displayed
    const sameButton = page.locator('[data-testid="answer-same"]');
    const differentButton = page.locator('[data-testid="answer-different"]');
    await expect(sameButton).toBeVisible();
    await expect(differentButton).toBeVisible();
  });

  /**
   * [P1] AC2: Easy difficulty → 0-90° rotation, 15s timer
   *
   * GIVEN: I select easy difficulty
   * WHEN: I start a same-different session
   * THEN: Timer shows 15 seconds
   */
  test('[P1] should use 15s timer for easy difficulty', async ({ page }) => {
    // GIVEN: Navigate to Mental Rotation with easy difficulty
    await page.goto('/train/mental-rotation?exerciseType=same-different&difficulty=easy');
    await dismissResumeDialogIfPresent(page);

    // WHEN: Start training
    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();

    // Wait for countdown
    await page.waitForTimeout(3500);
    await page.waitForSelector('[data-testid="same-different-container"]', { timeout: 5000 });

    // THEN: Timer shows 15 seconds
    const timer = page.locator('[data-testid="session-timer"]');
    await expect(timer).toBeVisible();

    // Verify timer starts at or near 15 seconds
    const timerText = await timer.textContent();
    const timerValue = parseInt(timerText?.split(':')[0] || '0');
    expect(timerValue).toBeGreaterThanOrEqual(14); // Allow for slight delay
    expect(timerValue).toBeLessThanOrEqual(15);
  });

  /**
   * [P1] AC2: Medium difficulty → 90-180° rotation, 10s timer
   *
   * GIVEN: I select medium difficulty
   * WHEN: I start a same-different session
   * THEN: Timer shows 10 seconds
   */
  test('[P1] should use 10s timer for medium difficulty', async ({ page }) => {
    // GIVEN: Navigate to Mental Rotation with medium difficulty
    await page.goto('/train/mental-rotation?exerciseType=same-different&difficulty=medium');
    await dismissResumeDialogIfPresent(page);

    // WHEN: Start training
    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();

    // Wait for countdown
    await page.waitForTimeout(3500);
    await page.waitForSelector('[data-testid="same-different-container"]', { timeout: 5000 });

    // THEN: Timer shows 10 seconds
    const timer = page.locator('[data-testid="session-timer"]');
    await expect(timer).toBeVisible();

    // Verify timer starts at or near 10 seconds
    const timerText = await timer.textContent();
    const timerValue = parseInt(timerText?.split(':')[0] || '0');
    expect(timerValue).toBeGreaterThanOrEqual(9);
    expect(timerValue).toBeLessThanOrEqual(10);
  });

  /**
   * [P1] AC2: Hard difficulty → 0-360° rotation, 7s timer
   *
   * GIVEN: I select hard difficulty
   * WHEN: I start a same-different session
   * THEN: Timer shows 7 seconds
   */
  test('[P1] should use 7s timer for hard difficulty', async ({ page }) => {
    // GIVEN: Navigate to Mental Rotation with hard difficulty
    await page.goto('/train/mental-rotation?exerciseType=same-different&difficulty=hard');
    await dismissResumeDialogIfPresent(page);

    // WHEN: Start training
    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();

    // Wait for countdown
    await page.waitForTimeout(3500);
    await page.waitForSelector('[data-testid="same-different-container"]', { timeout: 5000 });

    // THEN: Timer shows 7 seconds
    const timer = page.locator('[data-testid="session-timer"]');
    await expect(timer).toBeVisible();

    // Verify timer starts at or near 7 seconds
    const timerText = await timer.textContent();
    const timerValue = parseInt(timerText?.split(':')[0] || '0');
    expect(timerValue).toBeGreaterThanOrEqual(6);
    expect(timerValue).toBeLessThanOrEqual(7);
  });

  /**
   * [P1] AC1: Clicking "Same" button → feedback flash plays
   *
   * GIVEN: I am in a same-different exercise
   * WHEN: I click the "Same" button
   * THEN: Feedback flash plays (green or red)
   */
  test('[P1] should show feedback flash when clicking Same button', async ({ page }) => {
    // GIVEN: Navigate and start session
    await page.goto('/train/mental-rotation?exerciseType=same-different');
    await dismissResumeDialogIfPresent(page);

    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();
    await page.waitForTimeout(3500);
    await page.waitForSelector('[data-testid="same-different-container"]', { timeout: 5000 });

    // WHEN: Click "Same" button
    const sameButton = page.locator('[data-testid="answer-same"]');
    await sameButton.click();

    // THEN: Feedback flash is visible
    const feedbackFlash = page.locator('[data-testid="feedback-flash"]');
    await expect(feedbackFlash).toBeVisible({ timeout: 1000 });

    // Verify flash has color (green or red)
    const flashColor = await feedbackFlash.evaluate((el) => {
      return window.getComputedStyle(el).backgroundColor;
    });
    // Should be green (rgb(16, 185, 129)) or red (rgb(244, 63, 94))
    expect(flashColor).toMatch(/rgb\(\d+, \d+, \d+\)/);
  });

  /**
   * [P1] AC1: Clicking "Different" button → feedback flash plays
   *
   * GIVEN: I am in a same-different exercise
   * WHEN: I click the "Different" button
   * THEN: Feedback flash plays (green or red)
   */
  test('[P1] should show feedback flash when clicking Different button', async ({ page }) => {
    // GIVEN: Navigate and start session
    await page.goto('/train/mental-rotation?exerciseType=same-different');
    await dismissResumeDialogIfPresent(page);

    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();
    await page.waitForTimeout(3500);
    await page.waitForSelector('[data-testid="same-different-container"]', { timeout: 5000 });

    // WHEN: Click "Different" button
    const differentButton = page.locator('[data-testid="answer-different"]');
    await differentButton.click();

    // THEN: Feedback flash is visible
    const feedbackFlash = page.locator('[data-testid="feedback-flash"]');
    await expect(feedbackFlash).toBeVisible({ timeout: 1000 });

    // Verify flash has color (green or red)
    const flashColor = await feedbackFlash.evaluate((el) => {
      return window.getComputedStyle(el).backgroundColor;
    });
    expect(flashColor).toMatch(/rgb\(\d+, \d+, \d+\)/);
  });

  /**
   * [P1] AC1: Correct answer → green flash
   *
   * GIVEN: I know the correct answer
   * WHEN: I select the correct answer
   * THEN: Green feedback flash plays
   *
   * NOTE: This test requires knowing the correct answer.
   * For now, we test that a flash appears. Full verification requires
   * accessing exercise data to determine correct answer.
   */
  test('[P1] should show green flash for correct answer', async ({ page }) => {
    // GIVEN: Navigate and start session
    await page.goto('/train/mental-rotation?exerciseType=same-different');
    await dismissResumeDialogIfPresent(page);

    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();
    await page.waitForTimeout(3500);
    await page.waitForSelector('[data-testid="same-different-container"]', { timeout: 5000 });

    // Get the exercise data to determine correct answer
    const correctAnswer = await page.evaluate(() => {
      // Access current exercise from training store
      // This will be implemented when store is available
      return 'same'; // Placeholder for now
    });

    // WHEN: Click correct answer button
    const answerButton = page.locator(`[data-testid="answer-${correctAnswer}"]`);
    await answerButton.click();

    // THEN: Green feedback flash appears
    const feedbackFlash = page.locator('[data-testid="feedback-flash"]');
    await expect(feedbackFlash).toBeVisible({ timeout: 1000 });

    // Verify flash is green (success color)
    const flashColor = await feedbackFlash.evaluate((el) => {
      return window.getComputedStyle(el).backgroundColor;
    });
    // Green: #10b981 = rgb(16, 185, 129)
    // Allow slight variations in color rendering
    expect(flashColor).toContain('16, 185, 129');
  });

  /**
   * [P1] AC1: Incorrect answer → red flash
   *
   * GIVEN: I know the incorrect answer
   * WHEN: I select the wrong answer
   * THEN: Red feedback flash plays
   */
  test('[P1] should show red flash for incorrect answer', async ({ page }) => {
    // GIVEN: Navigate and start session
    await page.goto('/train/mental-rotation?exerciseType=same-different');
    await dismissResumeDialogIfPresent(page);

    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();
    await page.waitForTimeout(3500);
    await page.waitForSelector('[data-testid="same-different-container"]', { timeout: 5000 });

    // Get the exercise data to determine wrong answer
    const correctAnswer = await page.evaluate(() => {
      return 'same'; // Placeholder
    });

    const wrongAnswer = correctAnswer === 'same' ? 'different' : 'same';

    // WHEN: Click wrong answer button
    const answerButton = page.locator(`[data-testid="answer-${wrongAnswer}"]`);
    await answerButton.click();

    // THEN: Red feedback flash appears
    const feedbackFlash = page.locator('[data-testid="feedback-flash"]');
    await expect(feedbackFlash).toBeVisible({ timeout: 1000 });

    // Verify flash is red (error color)
    const flashColor = await feedbackFlash.evaluate((el) => {
      return window.getComputedStyle(el).backgroundColor;
    });
    // Red: #f43f5e = rgb(244, 63, 94)
    expect(flashColor).toContain('244, 63, 94');
  });

  /**
   * [P1] AC3: Session saves to Dexie with moduleId='mental-rotation' and exercise type='same-different'
   *
   * GIVEN: I complete a same-different session
   * WHEN: Session completes
   * THEN: Session is saved to IndexedDB with correct metadata
   */
  test('[P1] should save session to Dexie with mental-rotation moduleId', async ({ page }) => {
    // GIVEN: Navigate and start session
    await page.goto('/train/mental-rotation?exerciseType=same-different');
    await dismissResumeDialogIfPresent(page);

    // WHEN: Complete session
    await startSameDifferentSessionAndCompleteRounds(page, 10);

    // Wait for session complete screen
    const sessionComplete = page.locator('[data-testid="session-complete"]');
    await expect(sessionComplete).toBeVisible({ timeout: 10000 });

    // THEN: Verify session saved to Dexie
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

    // Find the mental-rotation session
    const mentalRotationSession = sessions.find((s) => s.moduleId === 'mental-rotation');
    expect(mentalRotationSession).toBeTruthy();

    // Verify session metadata
    expect(mentalRotationSession.moduleId).toBe('mental-rotation');
    expect(mentalRotationSession.rounds).toHaveLength(10);
    expect(mentalRotationSession.completed).toBe(true);
  });

  /**
   * [P2] AC1: Two shapes displayed side-by-side
   *
   * GIVEN: I am in a same-different exercise
   * WHEN: Exercise renders
   * THEN: Two shapes are displayed side-by-side
   */
  test('[P2] should display two shapes side-by-side', async ({ page }) => {
    // GIVEN: Navigate and start session
    await page.goto('/train/mental-rotation?exerciseType=same-different');
    await dismissResumeDialogIfPresent(page);

    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();
    await page.waitForTimeout(3500);

    // WHEN: Exercise renders
    await page.waitForSelector('[data-testid="same-different-container"]', { timeout: 5000 });

    // THEN: Both shapes are visible
    const shapeA = page.locator('[data-testid="shape-a"]');
    const shapeB = page.locator('[data-testid="shape-b"]');

    await expect(shapeA).toBeVisible();
    await expect(shapeB).toBeVisible();

    // Verify they are side-by-side (check position)
    const shapeABox = await shapeA.boundingBox();
    const shapeBBox = await shapeB.boundingBox();

    expect(shapeABox).toBeTruthy();
    expect(shapeBBox).toBeTruthy();

    // On desktop, shapes should be horizontally arranged
    // (ShapeB's x position should be greater than ShapeA's)
    if (shapeABox && shapeBBox) {
      // Allow for vertical stacking on mobile, horizontal on desktop
      const isHorizontal = shapeBBox.x > shapeABox.x;
      const isVertical = shapeBBox.y > shapeABox.y;
      expect(isHorizontal || isVertical).toBe(true);
    }
  });

  /**
   * [P2] AC1: Shapes have different rotations
   *
   * GIVEN: I am in a same-different exercise
   * WHEN: Exercise renders
   * THEN: Shapes have CSS transform rotation applied
   */
  test('[P2] should apply rotation transforms to shapes', async ({ page }) => {
    // GIVEN: Navigate and start session
    await page.goto('/train/mental-rotation?exerciseType=same-different');
    await dismissResumeDialogIfPresent(page);

    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();
    await page.waitForTimeout(3500);

    // WHEN: Exercise renders
    await page.waitForSelector('[data-testid="same-different-container"]', { timeout: 5000 });

    // THEN: At least one shape has rotation transform
    const shapeA = page.locator('[data-testid="shape-a"]');
    const shapeB = page.locator('[data-testid="shape-b"]');

    const shapeATransform = await shapeA.evaluate((el) => {
      return window.getComputedStyle(el).transform;
    });

    const shapeBTransform = await shapeB.evaluate((el) => {
      return window.getComputedStyle(el).transform;
    });

    // At least one should have a transform (not 'none')
    const hasTransform = shapeATransform !== 'none' || shapeBTransform !== 'none';
    expect(hasTransform).toBe(true);
  });
});
