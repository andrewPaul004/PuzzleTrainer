import { test, expect } from '@playwright/test';

/**
 * E2E Tests: Session Completion & Scoring
 * Story 3.4 - Acceptance Tests (RED Phase)
 *
 * These tests WILL FAIL until implementation is complete.
 * This is intentional - we're following TDD red-green-refactor cycle.
 */

test.describe('Session Completion & Scoring - Story 3.4', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to training session and complete setup
    await page.goto('/train/pattern-recognition');

    // Select difficulty and start session
    await page.click('[data-testid="difficulty-easy"]');
    await page.click('[data-testid="start-training-button"]');

    // Wait for countdown to complete
    await page.waitForTimeout(4000);
  });

  test('[AC1] @P1 After completing all rounds → session complete screen shows total score (percentage correct)', async ({ page }) => {
    // GIVEN: User has completed all 10 rounds
    // Simulate completing all rounds by answering exercises
    for (let i = 0; i < 10; i++) {
      // Wait for exercise to appear
      await expect(page.getByTestId('exercise-container')).toBeVisible();

      // Click an answer option (first option for simplicity)
      await page.click('[data-testid^="option-"]');

      // Wait for feedback to clear
      await page.waitForTimeout(1000);
    }

    // THEN: Session complete screen is displayed
    await expect(page.getByTestId('session-complete-container')).toBeVisible({ timeout: 5000 });

    // AND: Total score is displayed as percentage (0-100%)
    const scoreElement = page.getByTestId('session-score');
    await expect(scoreElement).toBeVisible();

    const scoreText = await scoreElement.textContent();
    expect(scoreText).toMatch(/\d+%/); // Matches "85%" or "100%" etc
  });

  test('[AC2] @P1 Session complete screen shows XP earned (base 10 + score% * 40)', async ({ page }) => {
    // GIVEN: User has completed all 10 rounds
    for (let i = 0; i < 10; i++) {
      await expect(page.getByTestId('exercise-container')).toBeVisible();
      await page.click('[data-testid^="option-"]');
      await page.waitForTimeout(1000);
    }

    // THEN: XP earned is displayed
    await expect(page.getByTestId('xp-earned')).toBeVisible({ timeout: 5000 });

    // AND: XP value is within valid range (10-50 XP)
    const xpText = await page.getByTestId('xp-earned').textContent();
    const xpMatch = xpText?.match(/\+?(\d+)\s*XP/);
    expect(xpMatch).toBeTruthy();

    const xpValue = parseInt(xpMatch![1]);
    expect(xpValue).toBeGreaterThanOrEqual(10);
    expect(xpValue).toBeLessThanOrEqual(50);
  });

  test('[AC3] @P1 Session complete screen shows time taken', async ({ page }) => {
    // GIVEN: User has completed all 10 rounds
    for (let i = 0; i < 10; i++) {
      await expect(page.getByTestId('exercise-container')).toBeVisible();
      await page.click('[data-testid^="option-"]');
      await page.waitForTimeout(1000);
    }

    // THEN: Time taken is displayed in MM:SS format
    await expect(page.getByTestId('session-time')).toBeVisible({ timeout: 5000 });

    const timeText = await page.getByTestId('session-time').textContent();
    expect(timeText).toMatch(/\d{1,2}:\d{2}/); // Matches "5:23" or "05:23"
  });

  test('[AC4] @P1 Session complete screen shows accuracy breakdown (correct/incorrect/timed out)', async ({ page }) => {
    // GIVEN: User has completed all 10 rounds
    for (let i = 0; i < 10; i++) {
      await expect(page.getByTestId('exercise-container')).toBeVisible();
      await page.click('[data-testid^="option-"]');
      await page.waitForTimeout(1000);
    }

    // THEN: Accuracy breakdown is visible
    await expect(page.getByTestId('accuracy-breakdown')).toBeVisible({ timeout: 5000 });

    // AND: Shows correct count
    await expect(page.getByTestId('accuracy-correct')).toBeVisible();
    const correctText = await page.getByTestId('accuracy-correct').textContent();
    expect(correctText).toMatch(/\d+/);

    // AND: Shows incorrect count
    await expect(page.getByTestId('accuracy-incorrect')).toBeVisible();
    const incorrectText = await page.getByTestId('accuracy-incorrect').textContent();
    expect(incorrectText).toMatch(/\d+/);

    // AND: Shows timed out count (if any)
    await expect(page.getByTestId('accuracy-timedout')).toBeVisible();
  });

  test('[AC5] @P1 Session complete screen shows personal best indicator if achieved', async ({ page }) => {
    // GIVEN: User is completing their FIRST session for this module (always a personal best)
    for (let i = 0; i < 10; i++) {
      await expect(page.getByTestId('exercise-container')).toBeVisible();
      await page.click('[data-testid^="option-"]');
      await page.waitForTimeout(1000);
    }

    // THEN: Personal best badge is displayed (first session always qualifies)
    await expect(page.getByTestId('personal-best-badge')).toBeVisible({ timeout: 5000 });

    // AND: Badge contains appropriate text
    const badgeText = await page.getByTestId('personal-best-badge').textContent();
    expect(badgeText).toMatch(/personal best/i);
  });

  test('[AC6] @P1 "Train Again" button available', async ({ page }) => {
    // GIVEN: User has completed session
    for (let i = 0; i < 10; i++) {
      await expect(page.getByTestId('exercise-container')).toBeVisible();
      await page.click('[data-testid^="option-"]');
      await page.waitForTimeout(1000);
    }

    // THEN: "Train Again" button is visible
    await expect(page.getByTestId('train-again-button')).toBeVisible({ timeout: 5000 });

    // AND: Button is enabled
    await expect(page.getByTestId('train-again-button')).toBeEnabled();
  });

  test('[AC7] @P1 "Back to Modules" button available', async ({ page }) => {
    // GIVEN: User has completed session
    for (let i = 0; i < 10; i++) {
      await expect(page.getByTestId('exercise-container')).toBeVisible();
      await page.click('[data-testid^="option-"]');
      await page.waitForTimeout(1000);
    }

    // THEN: "Back to Modules" button is visible
    await expect(page.getByTestId('back-to-modules-button')).toBeVisible({ timeout: 5000 });

    // AND: Button is enabled
    await expect(page.getByTestId('back-to-modules-button')).toBeEnabled();
  });

  test('[AC6] @P1 "Train Again" button resets session and returns to intro', async ({ page }) => {
    // GIVEN: User has completed session
    for (let i = 0; i < 10; i++) {
      await expect(page.getByTestId('exercise-container')).toBeVisible();
      await page.click('[data-testid^="option-"]');
      await page.waitForTimeout(1000);
    }

    // WHEN: User clicks "Train Again"
    await page.click('[data-testid="train-again-button"]');

    // THEN: Returns to module intro screen
    await expect(page.getByRole('heading', { name: /pattern recognition/i })).toBeVisible();
    await expect(page.getByTestId('start-training-button')).toBeVisible();
  });

  test('[AC7] @P1 "Back to Modules" button navigates to training browser', async ({ page }) => {
    // GIVEN: User has completed session
    for (let i = 0; i < 10; i++) {
      await expect(page.getByTestId('exercise-container')).toBeVisible();
      await page.click('[data-testid^="option-"]');
      await page.waitForTimeout(1000);
    }

    // WHEN: User clicks "Back to Modules"
    await page.click('[data-testid="back-to-modules-button"]');

    // THEN: Navigate to training browser
    await expect(page).toHaveURL('/train');
  });

  test('[AC8] @P2 Celebratory animation for scores >80%', async ({ page }) => {
    // GIVEN: User completes session with high score (>80%)
    // Answer all questions correctly
    for (let i = 0; i < 10; i++) {
      await expect(page.getByTestId('exercise-container')).toBeVisible();

      // Click the correct answer (would need to know which is correct)
      // For now, click first option and hope for >80%
      await page.click('[data-testid^="option-"]');
      await page.waitForTimeout(1000);
    }

    // THEN: If score >80%, confetti animation is visible
    const scoreText = await page.getByTestId('session-score').textContent();
    const scoreMatch = scoreText?.match(/(\d+)%/);

    if (scoreMatch && parseInt(scoreMatch[1]) > 80) {
      // Confetti animation should be present (check for animation element)
      await expect(page.getByTestId('confetti-animation')).toBeVisible();
    }
  });

  test('[AC9] @P1 Session saved to Dexie with all round results', async ({ page }) => {
    // GIVEN: User completes session
    for (let i = 0; i < 10; i++) {
      await expect(page.getByTestId('exercise-container')).toBeVisible();
      await page.click('[data-testid^="option-"]');
      await page.waitForTimeout(1000);
    }

    // Wait for session complete screen
    await expect(page.getByTestId('session-complete-container')).toBeVisible({ timeout: 5000 });

    // THEN: Session is saved to Dexie
    const savedSession = await page.evaluate(async () => {
      const { db } = await import('@/lib/db');

      // Get all sessions (should have the completed one)
      const sessions = await db.sessions
        .where('status')
        .equals('completed')
        .reverse()
        .limit(1)
        .toArray();

      return sessions[0];
    });

    // Verify session was saved
    expect(savedSession).toBeTruthy();
    expect(savedSession.status).toBe('completed');
    expect(savedSession.completedAt).toBeTruthy();
    expect(savedSession.rounds).toHaveLength(10);
    expect(savedSession.score).toBeGreaterThanOrEqual(0);
    expect(savedSession.score).toBeLessThanOrEqual(100);
    expect(savedSession.xpEarned).toBeGreaterThanOrEqual(10);
    expect(savedSession.xpEarned).toBeLessThanOrEqual(50);
  });

  test('[AC10] @P1 Session queued for cloud sync', async ({ page }) => {
    // GIVEN: User completes session
    for (let i = 0; i < 10; i++) {
      await expect(page.getByTestId('exercise-container')).toBeVisible();
      await page.click('[data-testid^="option-"]');
      await page.waitForTimeout(1000);
    }

    // Wait for session complete screen
    await expect(page.getByTestId('session-complete-container')).toBeVisible({ timeout: 5000 });

    // THEN: Session is queued for sync
    const syncQueueEntry = await page.evaluate(async () => {
      const { db } = await import('@/lib/db');

      // Get latest sync queue entry for session
      const entries = await db.syncQueue
        .where('entityType')
        .equals('session')
        .reverse()
        .limit(1)
        .toArray();

      return entries[0];
    });

    // Verify sync queue entry exists
    expect(syncQueueEntry).toBeTruthy();
    expect(syncQueueEntry.operation).toBe('update');
    expect(syncQueueEntry.table).toBe('sessions');
    expect(syncQueueEntry.recordId).toBeTruthy();
  });

  test('[AC11] @P1 Skill progress updated after session completion', async ({ page }) => {
    // GIVEN: Get initial skill progress
    const initialProgress = await page.evaluate(async () => {
      const { db } = await import('@/lib/db');

      const progress = await db.progress
        .where('skillId')
        .equals('pattern-recognition')
        .first();

      return progress;
    });

    // WHEN: User completes session
    for (let i = 0; i < 10; i++) {
      await expect(page.getByTestId('exercise-container')).toBeVisible();
      await page.click('[data-testid^="option-"]');
      await page.waitForTimeout(1000);
    }

    // Wait for session complete screen
    await expect(page.getByTestId('session-complete-container')).toBeVisible({ timeout: 5000 });

    // THEN: Skill progress is updated
    const updatedProgress = await page.evaluate(async () => {
      const { db } = await import('@/lib/db');

      const progress = await db.progress
        .where('skillId')
        .equals('pattern-recognition')
        .first();

      return progress;
    });

    // Verify progress was updated
    expect(updatedProgress).toBeTruthy();

    if (initialProgress && updatedProgress) {
      // Sessions completed should increment
      expect(updatedProgress.sessionsCompleted).toBeGreaterThan(initialProgress.sessionsCompleted);
    } else if (updatedProgress) {
      // First session for this skill
      expect(updatedProgress.sessionsCompleted).toBe(1);
    }

    // lastTrainedAt should be recent
    if (updatedProgress) {
      const lastTrainedMs = new Date(updatedProgress.lastTrainedAt).getTime();
      const nowMs = Date.now();
      expect(nowMs - lastTrainedMs).toBeLessThan(10000); // Within 10 seconds
    }
  });
});
