/**
 * E2E Tests: Story 3.8 - Training Session Persistence
 * Tests incremental saves, crash recovery, resume/discard, and offline persistence
 */

import { test, expect, Page } from '@playwright/test';

test.describe('Training Session Persistence @P0 @story-3-8', () => {
  const GUEST_USER_ID = 'test-guest-persistence-3-8';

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
  });

  /**
   * Helper: Start a training session and complete N rounds
   * BLOCKER #2 FIX: Search for both fragment-option and piece-option test IDs
   * Fragment Matching uses fragment-option-*, Find the Piece uses piece-option-*
   */
  async function startSessionAndCompleteRounds(page: Page, rounds: number) {
    // Navigate to Pattern Recognition module
    await page.goto('/train/pattern-recognition');

    // Start training (uses default Medium difficulty)
    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();

    // Wait for countdown to finish
    await page.waitForTimeout(3500);
    await page.waitForSelector('[data-testid="exercise-container"]', { timeout: 5000 });

    // Complete N rounds
    for (let i = 0; i < rounds; i++) {
      // Find an enabled option (fragment-option or piece-option) and click it
      // Round 1, 3, 5, 7, 9 = Find the Piece (piece-option)
      // Round 2, 4, 6, 8, 10 = Fragment Matching (fragment-option)
      const currentRound = i + 1;
      const testId = currentRound % 2 === 1 ? 'piece-option-' : 'fragment-option-';
      const firstOption = page.locator(`[data-testid^="${testId}"]:not([disabled])`).first();

      // Wait for option to be available (exercise might still be generating)
      await firstOption.waitFor({ state: 'visible', timeout: 10000 });
      await firstOption.click();

      // Wait for feedback flash to complete (300ms)
      await page.waitForTimeout(400);

      // Wait for next round to load (or session complete screen)
      if (i < rounds - 1) {
        await page.waitForSelector('[data-testid="exercise-container"]', { timeout: 5000 });
      }
    }
  }

  /**
   * Helper: Get session data from IndexedDB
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
   * Helper: Get all sessions with specific status from IndexedDB
   */
  async function getSessionsByStatus(page: Page, status: string) {
    return await page.evaluate(async (statusValue) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open('puzzletrainer');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });

      const transaction = db.transaction(['sessions'], 'readonly');
      const store = transaction.objectStore('sessions');
      const getAllRequest = store.getAll();

      const allSessions = await new Promise<any[]>((resolve, reject) => {
        getAllRequest.onsuccess = () => resolve(getAllRequest.result);
        getAllRequest.onerror = () => reject(getAllRequest.error);
      });

      return allSessions.filter((session) => session.status === statusValue);
    }, status);
  }

  test('[P0] AC1: Complete round → verify incremental save to Dexie', async ({ page }) => {
    // GIVEN: User starts a training session
    await page.goto('/train/pattern-recognition');
    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();

    // Wait for countdown and first exercise
    await page.waitForTimeout(3500);
    await page.waitForSelector('[data-testid="exercise-container"]', { timeout: 5000 });

    // WHEN: User completes first round
    const firstOption = page.locator('[data-testid^="piece-option-"]:not([disabled])').first();
    await firstOption.click();
    await page.waitForTimeout(400); // Wait for feedback

    // THEN: Round result is saved to Dexie immediately
    const sessions = await getSessionsByStatus(page, 'in_progress');
    expect(sessions.length).toBeGreaterThan(0);

    const session = sessions[0];
    expect(session.rounds).toHaveLength(1);
    expect(session.rounds[0]).toHaveProperty('correct');
    expect(session.rounds[0]).toHaveProperty('responseTimeMs');
    expect(session.status).toBe('in_progress');
  });

  test('[P0] AC2: Exit mid-session → partial progress saved with status=abandoned', async ({ page }) => {
    // GIVEN: User has completed 3 rounds
    await startSessionAndCompleteRounds(page, 3);

    // WHEN: User clicks Exit button and confirms
    const exitButton = page.locator('[data-testid="exit-button"]');
    await exitButton.click();

    const confirmExit = page.locator('[data-testid="confirm-exit"]');
    await confirmExit.click();

    // THEN: Session is saved with status='abandoned'
    const abandonedSessions = await getSessionsByStatus(page, 'abandoned');
    expect(abandonedSessions.length).toBe(1);

    const session = abandonedSessions[0];
    expect(session.rounds).toHaveLength(3);
    expect(session.status).toBe('abandoned');
    expect(session.synced).toBe(false);

    // AND: User is redirected away from training page
    await expect(page).toHaveURL(/\/train$/);
  });

  test('[P0] AC3: Browser crash → reload → resume dialog appears', async ({ page }) => {
    // GIVEN: User has completed 3 rounds in an active session
    await startSessionAndCompleteRounds(page, 3);

    // Get the session ID before simulating crash
    const inProgressSessions = await getSessionsByStatus(page, 'in_progress');
    expect(inProgressSessions.length).toBe(1);
    const sessionId = inProgressSessions[0].id;

    // WHEN: Browser crashes (simulate by reloading page)
    await page.reload();

    // THEN: Resume dialog appears on app load
    const resumeDialog = page.locator('[data-testid="resume-session-dialog"]');
    await expect(resumeDialog).toBeVisible({ timeout: 5000 });

    // AND: Dialog shows session details
    await expect(resumeDialog).toContainText('pattern-recognition');
    await expect(resumeDialog).toContainText('3/10 rounds');

    // AND: Dialog has Resume, Discard, and Cancel buttons
    await expect(page.locator('[data-testid="resume-session"]')).toBeVisible();
    await expect(page.locator('[data-testid="discard-session"]')).toBeVisible();
    await expect(page.locator('[data-testid="cancel-resume"]')).toBeVisible();
  });

  test('[P0] AC3: Click Resume → session continues from last round', async ({ page }) => {
    // GIVEN: User has incomplete session and sees resume dialog
    await startSessionAndCompleteRounds(page, 3);
    await page.reload();

    const resumeDialog = page.locator('[data-testid="resume-session-dialog"]');
    await expect(resumeDialog).toBeVisible({ timeout: 5000 });

    // WHEN: User clicks "Resume Session"
    const resumeButton = page.locator('[data-testid="resume-session"]');
    await resumeButton.click();

    // Wait for dialog to fully close (overlay should be detached)
    await page.waitForSelector('[data-testid="resume-session-dialog"]', { state: 'detached', timeout: 5000 });

    // THEN: User is navigated to training page
    await expect(page).toHaveURL(/\/train\/pattern-recognition/);

    // AND: Session continues from round 4 (after 3 completed rounds)
    await page.waitForSelector('[data-testid="exercise-container"]', { timeout: 5000 });

    // AND: Session shows progress (session timer and round counter would reflect continuation)
    const exerciseContainer = page.locator('[data-testid="exercise-container"]');
    await expect(exerciseContainer).toBeVisible();

    // Complete another round to verify state is restored
    // Round 4 is EVEN, so it should be Fragment Matching (fragment-option)
    const firstOption = page.locator('[data-testid^="fragment-option-"]:not([disabled])').first();
    await firstOption.waitFor({ state: 'visible', timeout: 10000 });
    await firstOption.click();
    await page.waitForTimeout(400);

    // Verify session now has 4 rounds
    const sessions = await getSessionsByStatus(page, 'in_progress');
    expect(sessions[0].rounds).toHaveLength(4);
  });

  test('[P1] AC3: Click Discard → session marked abandoned', async ({ page }) => {
    // GIVEN: User has incomplete session and sees resume dialog
    await startSessionAndCompleteRounds(page, 3);
    await page.reload();

    const resumeDialog = page.locator('[data-testid="resume-session-dialog"]');
    await expect(resumeDialog).toBeVisible({ timeout: 5000 });

    // WHEN: User clicks "Discard"
    const discardButton = page.locator('[data-testid="discard-session"]');
    await discardButton.click();

    // THEN: Session status is updated to 'abandoned'
    const abandonedSessions = await getSessionsByStatus(page, 'abandoned');
    expect(abandonedSessions.length).toBe(1);
    expect(abandonedSessions[0].rounds).toHaveLength(3);

    // AND: Resume dialog closes
    await expect(resumeDialog).not.toBeVisible();

    // AND: No incomplete sessions remain
    const inProgressSessions = await getSessionsByStatus(page, 'in_progress');
    expect(inProgressSessions.length).toBe(0);
  });

  test('[P1] AC4: Complete session offline → saved to Dexie with synced=false', async ({ page, context }) => {
    // GIVEN: User goes offline
    await context.setOffline(true);

    // WHEN: User completes a full training session (10 rounds)
    await startSessionAndCompleteRounds(page, 10);

    // Wait for session complete screen
    await page.waitForSelector('[data-testid="session-complete"]', { timeout: 5000 });

    // THEN: Session is saved to Dexie
    const completedSessions = await getSessionsByStatus(page, 'completed');
    expect(completedSessions.length).toBe(1);

    const session = completedSessions[0];
    expect(session.rounds).toHaveLength(10);
    expect(session.status).toBe('completed');

    // AND: Session is marked for sync (synced=false)
    expect(session.synced).toBe(false);

    // AND: Session has completedAt timestamp
    expect(session.completedAt).toBeDefined();
  });

  test('[P1] AC5: Navigate to progress → see session history with status badges', async ({ page }) => {
    // GIVEN: User has completed a session and abandoned a session
    await startSessionAndCompleteRounds(page, 10);
    await page.waitForSelector('[data-testid="session-complete"]', { timeout: 5000 });

    // Start another session and abandon it
    await page.goto('/train/pattern-recognition');
    await page.locator('[data-testid="start-training-button"]').click();
    await page.waitForTimeout(3500);
    await page.waitForSelector('[data-testid="exercise-container"]', { timeout: 5000 });

    const firstOption = page.locator('[data-testid^="piece-option-"]:not([disabled])').first();
    await firstOption.click();
    await page.waitForTimeout(400);

    await page.locator('[data-testid="exit-button"]').click();
    await page.locator('[data-testid="confirm-exit"]').click();

    // WHEN: User navigates to progress section
    await page.goto('/progress');

    // THEN: Session history is displayed
    const sessionHistory = page.locator('[data-testid="session-history"]');
    await expect(sessionHistory).toBeVisible();

    // AND: Both sessions are visible with status badges
    const completedBadge = page.locator('[data-testid="status-badge-completed"]');
    const abandonedBadge = page.locator('[data-testid="status-badge-abandoned"]');

    await expect(completedBadge).toBeVisible();
    await expect(abandonedBadge).toBeVisible();

    // AND: Completed session shows score
    const completedSession = page.locator('[data-testid="session-item-completed"]').first();
    await expect(completedSession).toContainText('Score:');
    await expect(completedSession).toContainText('10/10 rounds');

    // AND: Abandoned session shows partial progress
    const abandonedSession = page.locator('[data-testid="session-item-abandoned"]').first();
    await expect(abandonedSession).toContainText('1/10 rounds');
  });

  test('[P2] AC6: Verify session entity has correct status values', async ({ page }) => {
    // GIVEN: User starts a session
    await page.goto('/train/pattern-recognition');
    await page.locator('[data-testid="start-training-button"]').click();
    await page.waitForTimeout(3500);
    await page.waitForSelector('[data-testid="exercise-container"]', { timeout: 5000 });

    // WHEN: Session is in progress
    let sessions = await getSessionsByStatus(page, 'in_progress');

    // THEN: Status field is 'in_progress'
    expect(sessions.length).toBe(1);
    expect(sessions[0].status).toBe('in_progress');

    // WHEN: User abandons session
    await page.locator('[data-testid="exit-button"]').click();
    await page.locator('[data-testid="confirm-exit"]').click();

    // THEN: Status field is 'abandoned'
    sessions = await getSessionsByStatus(page, 'abandoned');
    expect(sessions.length).toBe(1);
    expect(sessions[0].status).toBe('abandoned');

    // WHEN: User completes full session
    await startSessionAndCompleteRounds(page, 10);
    await page.waitForSelector('[data-testid="session-complete"]', { timeout: 5000 });

    // THEN: Status field is 'completed'
    sessions = await getSessionsByStatus(page, 'completed');
    expect(sessions.length).toBe(1);
    expect(sessions[0].status).toBe('completed');
  });

  test('[P1] AC1: Multiple rounds → each saved incrementally', async ({ page }) => {
    // GIVEN: User starts a session
    await page.goto('/train/pattern-recognition');
    await page.locator('[data-testid="start-training-button"]').click();
    await page.waitForTimeout(3500);
    await page.waitForSelector('[data-testid="exercise-container"]', { timeout: 5000 });

    // WHEN: User completes 5 rounds incrementally
    for (let i = 0; i < 5; i++) {
      const firstOption = page.locator('[data-testid^="piece-option-"]:not([disabled])').first();
      await firstOption.click();
      await page.waitForTimeout(400);

      // THEN: Verify round is saved after each completion
      const sessions = await getSessionsByStatus(page, 'in_progress');
      expect(sessions[0].rounds).toHaveLength(i + 1);

      if (i < 4) {
        await page.waitForSelector('[data-testid="exercise-container"]', { timeout: 5000 });
      }
    }

    // AND: Session duration updates with each round
    const sessions = await getSessionsByStatus(page, 'in_progress');
    expect(sessions[0].durationMs).toBeGreaterThan(0);
  });
});
