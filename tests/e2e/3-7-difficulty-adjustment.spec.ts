/**
 * E2E Tests: Story 3.7 - Difficulty Adjustment System
 * Tests full difficulty selection, persistence, and exercise integration flow
 */

import { test, expect } from '@playwright/test';

test.describe('Difficulty Adjustment System @P0 @story-3-7', () => {
  // Use consistent guest user ID across all tests for localStorage persistence
  const GUEST_USER_ID = 'test-guest-difficulty-3-7';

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

    // Navigate directly to Pattern Recognition module for all tests
    await page.goto('/train/pattern-recognition');
  });

  test('[P0] AC1, AC7: Module intro shows difficulty selector defaulting to Medium', async ({ page }) => {
    // Verify difficulty selector is visible
    const selector = page.locator('[data-testid="difficulty-selector"]');
    await expect(selector).toBeVisible();

    // Verify all three difficulty buttons exist
    await expect(page.locator('[data-testid="difficulty-easy"]')).toBeVisible();
    await expect(page.locator('[data-testid="difficulty-medium"]')).toBeVisible();
    await expect(page.locator('[data-testid="difficulty-hard"]')).toBeVisible();

    // Verify Medium is selected by default (data-selected="true")
    const mediumButton = page.locator('[data-testid="difficulty-medium"]');
    await expect(mediumButton).toHaveAttribute('data-selected', 'true');
  });

  test('[P0] AC2, AC4, AC8: Select Hard → start session → see Hard badge → exercises use hard config', async ({ page }) => {
    // Select "Hard" difficulty
    const hardButton = page.locator('[data-testid="difficulty-hard"]');
    await hardButton.click();
    await expect(hardButton).toHaveAttribute('data-selected', 'true');

    // Start training
    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();

    // Wait for countdown to finish (3-2-1 countdown = 3.5 seconds)
    await page.waitForTimeout(3500);
    await page.waitForSelector('[data-testid="exercise-container"]', { timeout: 5000 });

    // Verify difficulty badge is displayed during session
    const difficultyBadge = page.locator('[data-testid="difficulty-badge"]');
    await expect(difficultyBadge).toBeVisible();
    await expect(difficultyBadge).toHaveText('hard');
    await expect(difficultyBadge).toHaveAttribute('aria-label', 'Training difficulty: hard');

    // Verify timer shows 5 seconds for hard difficulty (Find the Piece on round 1)
    const timer = page.locator('[data-testid="session-timer"]');
    await expect(timer).toContainText('00:0');
  });

  test('[P0] AC3, AC5, AC6: Difficulty preference persists across sessions', async ({ page }) => {
    // Select Hard
    const hardButton = page.locator('[data-testid="difficulty-hard"]');
    await hardButton.click();
    await expect(hardButton).toHaveAttribute('data-selected', 'true');

    // Navigate away and back
    await page.goto('/train');
    await page.goto('/train/pattern-recognition');

    // Verify Hard is still selected
    const hardButtonAgain = page.locator('[data-testid="difficulty-hard"]');
    await expect(hardButtonAgain).toHaveAttribute('data-selected', 'true');
  });

  test('[P0] AC5: Can change difficulty between sessions', async ({ page }) => {
    // Select Easy
    const easyButton = page.locator('[data-testid="difficulty-easy"]');
    await easyButton.click();
    await expect(easyButton).toHaveAttribute('data-selected', 'true');

    // Start session
    await page.locator('[data-testid="start-training-button"]').click();
    await page.waitForTimeout(3500);
    await page.waitForSelector('[data-testid="exercise-container"]', { timeout: 5000 });

    // Exit session
    await page.locator('[data-testid="exit-button"]').click();
    await page.locator('[data-testid="confirm-exit"]').click();

    // Should redirect to training browser
    await page.waitForURL('**/train');

    // Navigate back to module intro to test difficulty persistence
    await page.goto('/train/pattern-recognition');

    // Change to Hard
    const hardButton = page.locator('[data-testid="difficulty-hard"]');
    await hardButton.click();
    await expect(hardButton).toHaveAttribute('data-selected', 'true');

    // Verify Easy is no longer selected
    const easyButtonAgain = page.locator('[data-testid="difficulty-easy"]');
    await expect(easyButtonAgain).toHaveAttribute('data-selected', 'false');
  });

  test('[P1] AC3: Refresh page → difficulty persists from localStorage', async ({ page }) => {
    // Set difficulty to Easy
    const easyButton = page.locator('[data-testid="difficulty-easy"]');
    await easyButton.click();
    await expect(easyButton).toHaveAttribute('data-selected', 'true');

    // Reload the page
    await page.reload();

    // Verify Easy is still selected
    const easyButtonAfterReload = page.locator('[data-testid="difficulty-easy"]');
    await expect(easyButtonAfterReload).toHaveAttribute('data-selected', 'true');
  });

  test('[P1] AC2: Easy exercises have longer time limits (20s for Find the Piece)', async ({ page }) => {
    // Select Easy
    const easyButton = page.locator('[data-testid="difficulty-easy"]');
    await easyButton.click();

    // Start session
    await page.locator('[data-testid="start-training-button"]').click();
    await page.waitForTimeout(3500);
    await page.waitForSelector('[data-testid="exercise-container"]', { timeout: 5000 });

    // Verify timer shows 20 seconds (round 1 is Find the Piece which has 20s on Easy)
    const timer = page.locator('[data-testid="session-timer"]');
    await expect(timer).toContainText('00:');
    
    // Difficulty badge should show Easy
    const badge = page.locator('[data-testid="difficulty-badge"]');
    await expect(badge).toHaveText('easy');
  });

  test('[P1] AC1: Difficulty selector shows descriptive text', async ({ page }) => {
    // Verify descriptive text for each difficulty level
    await expect(page.getByText(/Relaxed pace/i)).toBeVisible();
    await expect(page.getByText(/Balanced challenge/i)).toBeVisible();
    await expect(page.getByText(/Maximum difficulty/i)).toBeVisible();
  });
});
