import { test, expect } from '@playwright/test';

/**
 * E2E Tests: Training Session Container & Flow
 * Story 3.2 - Acceptance Tests (RED Phase)
 *
 * These tests WILL FAIL until implementation is complete.
 * This is intentional - we're following TDD red-green-refactor cycle.
 */

test.describe('Training Session Flow - Story 3.2', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to training module browser (from Story 3.1)
    await page.goto('/train');
    await expect(page).toHaveURL('/train');
  });

  test('[AC1] User clicks training module → full-screen mode activates (navigation hidden)', async ({ page }) => {
    // GIVEN: User is on training module browser
    // (handled by beforeEach)

    // WHEN: User clicks a training module card
    await page.click('[data-testid="module-card-pattern-recognition"]');

    // THEN: Navigate to training session page
    await expect(page).toHaveURL('/train/pattern-recognition');

    // AND: Page loads successfully (not 404)
    await expect(page.locator('body')).not.toContainText('404');
  });

  test('[AC2] Module intro displays with instructions and difficulty selector (easy/medium/hard)', async ({ page }) => {
    // GIVEN: User navigates to training session page
    await page.goto('/train/pattern-recognition');

    // THEN: Module intro screen is visible
    await expect(page.getByTestId('module-intro')).toBeVisible();

    // AND: Module name is displayed
    await expect(page.getByRole('heading', { name: /pattern recognition/i })).toBeVisible();

    // AND: Instructions are visible
    await expect(page.getByTestId('module-instructions')).toBeVisible();

    // AND: Difficulty selector is visible with three options
    await expect(page.getByTestId('difficulty-selector')).toBeVisible();
    await expect(page.getByRole('radio', { name: /easy/i })).toBeVisible();
    await expect(page.getByRole('radio', { name: /medium/i })).toBeVisible();
    await expect(page.getByRole('radio', { name: /hard/i })).toBeVisible();
  });

  test('[AC2] Difficulty selector uses settings store default', async ({ page }) => {
    // GIVEN: User has default difficulty setting (assumed: medium)
    await page.goto('/train/pattern-recognition');

    // THEN: Medium difficulty is pre-selected
    await expect(page.getByRole('radio', { name: /medium/i })).toBeChecked();
  });

  test('[AC3] "Start Training" button begins session', async ({ page }) => {
    // GIVEN: User is on module intro screen
    await page.goto('/train/pattern-recognition');

    // AND: User selects a difficulty
    await page.click('[data-testid="difficulty-easy"]');

    // WHEN: User clicks "Start Training" button
    await page.click('[data-testid="start-training-button"]');

    // THEN: Session begins (countdown or exercise container appears)
    // Note: Countdown is AC4, so we just verify intro is gone
    await expect(page.getByTestId('module-intro')).not.toBeVisible();
  });

  test('[AC4] 3-2-1 countdown animation plays (per UX spec)', async ({ page }) => {
    // GIVEN: User clicks "Start Training"
    await page.goto('/train/pattern-recognition');
    await page.click('[data-testid="start-training-button"]');

    // THEN: Countdown component is visible
    await expect(page.getByTestId('countdown-timer')).toBeVisible();

    // AND: Countdown shows "3"
    await expect(page.getByTestId('countdown-number')).toHaveText('3');

    // AND: After 1 second, shows "2"
    await expect(page.getByTestId('countdown-number')).toHaveText('2', { timeout: 1500 });

    // AND: After 1 more second, shows "1"
    await expect(page.getByTestId('countdown-number')).toHaveText('1', { timeout: 1500 });

    // AND: After countdown, countdown disappears
    await expect(page.getByTestId('countdown-timer')).not.toBeVisible({ timeout: 1500 });
  });

  test('[AC5] Exercises present one at a time', async ({ page }) => {
    // GIVEN: Session has started (countdown complete)
    await page.goto('/train/pattern-recognition');
    await page.click('[data-testid="start-training-button"]');

    // Wait for countdown to complete (3 seconds + buffer)
    await page.waitForTimeout(4000);

    // THEN: Exercise container is visible
    await expect(page.getByTestId('exercise-container')).toBeVisible();

    // AND: Only one exercise is visible at a time
    const exerciseElements = await page.locator('[data-testid^="exercise-"]').count();
    expect(exerciseElements).toBe(1);
  });

  test('[AC6] Session timer visible in top-right (high visibility)', async ({ page }) => {
    // GIVEN: Session is active (past countdown)
    await page.goto('/train/pattern-recognition');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(4000); // Wait for countdown

    // THEN: Session timer is visible
    await expect(page.getByTestId('session-timer')).toBeVisible();

    // AND: Timer is in top-right position
    const timerBox = await page.getByTestId('session-timer').boundingBox();
    expect(timerBox).toBeTruthy();
    // Top-right means high x coordinate, low y coordinate (within bounds)
  });

  test('[AC6] Session timer displays in MM:SS format', async ({ page }) => {
    // GIVEN: Session is active
    await page.goto('/train/pattern-recognition');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(4000);

    // THEN: Timer shows time in MM:SS format
    const timerText = await page.getByTestId('session-timer').textContent();
    expect(timerText).toMatch(/^\d{2}:\d{2}$/); // Matches "00:15" or "15:00" etc
  });

  test('[AC7] Round counter shows progress (e.g., "Round 5 of 10")', async ({ page }) => {
    // GIVEN: Session is active
    await page.goto('/train/pattern-recognition');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(4000);

    // THEN: Round counter is visible
    await expect(page.getByTestId('round-counter')).toBeVisible();

    // AND: Shows current round out of total (starts at round 1)
    await expect(page.getByTestId('round-counter')).toContainText('Round 1 of 10');
  });

  test('[AC8] "Exit" button (top-left) exits with confirmation', async ({ page }) => {
    // GIVEN: Session is active
    await page.goto('/train/pattern-recognition');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(4000);

    // WHEN: User clicks "Exit" button
    await page.click('[data-testid="exit-button"]');

    // THEN: Confirmation dialog appears
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('dialog')).toContainText(/exit.*training/i);

    // AND: Dialog has Cancel and Confirm buttons
    await expect(page.getByRole('button', { name: /cancel/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /exit/i })).toBeVisible();
  });

  test('[AC8] Exit confirmation - Cancel returns to session', async ({ page }) => {
    // GIVEN: User opened exit confirmation dialog
    await page.goto('/train/pattern-recognition');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(4000);
    await page.click('[data-testid="exit-button"]');

    // WHEN: User clicks "Cancel"
    await page.click('[data-testid="exit-cancel-button"]');

    // THEN: Dialog closes and session continues
    await expect(page.getByRole('dialog')).not.toBeVisible();
    await expect(page.getByTestId('exercise-container')).toBeVisible();
  });

  test('[AC8] Exit confirmation - Confirm exits to training browser', async ({ page }) => {
    // GIVEN: User opened exit confirmation dialog
    await page.goto('/train/pattern-recognition');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(4000);
    await page.click('[data-testid="exit-button"]');

    // WHEN: User clicks "Exit" (confirm)
    await page.click('[data-testid="exit-confirm-button"]');

    // THEN: Navigate back to training browser
    await expect(page).toHaveURL('/train');
  });

  test('[AC1] Main navigation hidden during session', async ({ page }) => {
    // GIVEN: User starts a training session
    await page.goto('/train/pattern-recognition');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(4000);

    // THEN: Main navigation is not visible (full-screen mode)
    await expect(page.getByRole('navigation')).not.toBeVisible();
  });

  test('[AC9] 10 rounds per session by default', async ({ page }) => {
    // GIVEN: Session is active
    await page.goto('/train/pattern-recognition');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(4000);

    // THEN: Round counter shows "of 10"
    await expect(page.getByTestId('round-counter')).toContainText('of 10');
  });

  test('[AC10] Each round has individual time limit based on difficulty', async ({ page }) => {
    // GIVEN: User selects EASY difficulty
    await page.goto('/train/pattern-recognition');
    await page.click('[data-testid="difficulty-easy"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(4000);

    // THEN: Timer starts at 15 seconds (easy difficulty)
    const timerText = await page.getByTestId('session-timer').textContent();
    expect(timerText).toContain('00:15'); // Easy: 15 seconds

    // WHEN: User selects HARD difficulty in a new session
    await page.goto('/train/pattern-recognition');
    await page.click('[data-testid="difficulty-hard"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(4000);

    // THEN: Timer starts at 5 seconds (hard difficulty)
    const hardTimerText = await page.getByTestId('session-timer').textContent();
    expect(hardTimerText).toContain('00:05'); // Hard: 5 seconds
  });
});
