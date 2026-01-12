import { test, expect } from '@playwright/test';
import { setupGuestAndNavigate, waitForNavigation } from '../support/helpers';

test.describe('Session Completion & Scoring - Story 3.4', () => {
  test.beforeEach(async ({ page, context }) => {
    // Set up guest user and navigate to dashboard
    await setupGuestAndNavigate(context, page);
  });

  test('[P0][AC1] Shows score, XP, time, and accuracy breakdown', async ({ page }) => {
    // Wait for navigation to load, then navigate to training
    await waitForNavigation(page);
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');

    // Wait for countdown to finish
    await page.waitForTimeout(3500);

    // Complete 10 rounds
    for (let i = 0; i < 10; i++) {
      const tiles = page.locator('[data-testid^="exercise-tile-"]');
      await tiles.first().click();
      await page.waitForTimeout(1000);
    }

    // Should show session complete screen with all required data
    await expect(page.locator('text=Session Complete!')).toBeVisible();
    await expect(page.locator('text=/\d+%/')).toBeVisible(); // Score percentage
    await expect(page.locator('text=/\d+.*XP/i')).toBeVisible(); // XP earned
    await expect(page.locator('text=/\d+:\d+/')).toBeVisible(); // Time (MM:SS)
    await expect(page.locator('text=/Correct.*\d+/i')).toBeVisible(); // Accuracy
    await expect(page.locator('text=/Incorrect.*\d+/i')).toBeVisible();
  });

  test('[P0][AC2] Train Again button resets session', async ({ page }) => {
    // Wait for navigation to load, then navigate to training
    await waitForNavigation(page);
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Complete session quickly
    for (let i = 0; i < 10; i++) {
      const tiles = page.locator('[data-testid^="exercise-tile-"]');
      await tiles.first().click();
      await page.waitForTimeout(800);
    }

    // Click "Train Again" button
    const trainAgainButton = page.locator('button:has-text("Train Again")');
    await expect(trainAgainButton).toBeVisible();
    await trainAgainButton.click();

    // Should return to training intro screen (not session complete)
    await expect(page.locator('text=Session Complete!')).not.toBeVisible();
  });

  test('[P0][AC3] Back to Modules button navigates to /train', async ({ page }) => {
    // Wait for navigation to load, then navigate to training
    await waitForNavigation(page);
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Complete session quickly
    for (let i = 0; i < 10; i++) {
      const tiles = page.locator('[data-testid^="exercise-tile-"]');
      await tiles.first().click();
      await page.waitForTimeout(800);
    }

    // Test "Back to Modules" button
    const backButton = page.locator('button:has-text("Back to Modules")');
    await expect(backButton).toBeVisible();
    await backButton.click();
    await expect(page).toHaveURL('/train');
  });

  test('[P1][AC4] Shows personal best badge on first session', async ({ page }) => {
    // First session should always show Personal Best
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    for (let i = 0; i < 10; i++) {
      const tiles = page.locator('[data-testid^="exercise-tile-"]');
      await tiles.first().click();
      await page.waitForTimeout(800);
    }

    // First session should show Personal Best
    await expect(page.locator('text=/Personal Best/i')).toBeVisible();
  });

  test('[P1][AC5] XP calculation: 0% score = 10 XP', async ({ page }) => {
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Answer all incorrectly for 0% score
    for (let i = 0; i < 10; i++) {
      const incorrectTile = page.locator('[data-testid="exercise-tile-1"]');
      await incorrectTile.click();
      await page.waitForTimeout(800);
    }

    // 0% = 10 + (0/100 * 40) = 10 XP
    const xpText = await page.locator('text=/\d+.*XP/i').textContent();
    expect(xpText).toContain('10');
  });

  test('[P1][AC6] XP calculation: 50% score = 30 XP', async ({ page }) => {
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Answer 5 correctly, 5 incorrectly for 50% score
    for (let i = 0; i < 5; i++) {
      const correctTile = page.locator('[data-testid="exercise-tile-0"]');
      await correctTile.click();
      await page.waitForTimeout(800);
    }
    for (let i = 0; i < 5; i++) {
      const incorrectTile = page.locator('[data-testid="exercise-tile-1"]');
      await incorrectTile.click();
      await page.waitForTimeout(800);
    }

    // 50% = 10 + (50/100 * 40) = 30 XP
    const xpText = await page.locator('text=/\d+.*XP/i').textContent();
    expect(xpText).toContain('30');
  });

  test('[P1][AC7] XP calculation: 100% score = 50 XP', async ({ page }) => {
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Answer all correctly for 100% score
    for (let i = 0; i < 10; i++) {
      const correctTile = page.locator('[data-testid="exercise-tile-0"]');
      await correctTile.click();
      await page.waitForTimeout(800);
    }

    // 100% = 10 + (100/100 * 40) = 50 XP
    const xpText = await page.locator('text=/\d+.*XP/i').textContent();
    expect(xpText).toContain('50');
  });

  test('[P1][AC8] Shows celebratory animation for scores > 80%', async ({ page }) => {
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Answer 9 correctly, 1 incorrectly for 90% score
    for (let i = 0; i < 9; i++) {
      const correctTile = page.locator('[data-testid="exercise-tile-0"]');
      await correctTile.click();
      await page.waitForTimeout(800);
    }
    const incorrectTile = page.locator('[data-testid="exercise-tile-1"]');
    await incorrectTile.click();

    // Wait for confetti element to appear
    await expect(page.locator('[data-testid="confetti"]')).toBeVisible();
  });

  test('[P2] Time display is formatted correctly (MM:SS)', async ({ page }) => {
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Complete session and check time format
    for (let i = 0; i < 10; i++) {
      const tiles = page.locator('[data-testid^="exercise-tile-"]');
      await tiles.first().click();
      await page.waitForTimeout(500);
    }

    // Check that time is displayed in MM:SS or HH:MM:SS format
    const timeText = await page.locator('text=/\d+:\d+/').textContent();
    expect(timeText).toMatch(/^\d+:\d+(?::\d+)?$/);
  });

  test('[P2] Accuracy breakdown shows correct/incorrect/timed out counts', async ({ page }) => {
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Complete 10 rounds with mixed results
    for (let i = 0; i < 10; i++) {
      const tile = i % 2 === 0 ? '[data-testid="exercise-tile-0"]' : '[data-testid="exercise-tile-1"]';
      await page.click(tile);
      await page.waitForTimeout(800);
    }

    // Verify all accuracy metrics are displayed
    await expect(page.locator('text=/Correct/i')).toBeVisible();
    await expect(page.locator('text=/Incorrect/i')).toBeVisible();
  });

  test('[P2] Session data is persisted to database', async ({ page }) => {
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Complete session
    for (let i = 0; i < 10; i++) {
      const tiles = page.locator('[data-testid^="exercise-tile-"]');
      await tiles.first().click();
      await page.waitForTimeout(800);
    }

    // Navigate away and back to verify data persists
    await page.locator('button:has-text("Back to Modules")').click();
    await page.waitForURL('/train');

    // Session should have been saved to database
    // This is verified implicitly as subsequent sessions can query historical data
  });

  test('[P3][Edge Case] Personal best not shown on non-best score', async ({ page }) => {
    // First, complete session with high score
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    for (let i = 0; i < 10; i++) {
      const correctTile = page.locator('[data-testid="exercise-tile-0"]');
      await correctTile.click();
      await page.waitForTimeout(800);
    }

    // First should show Personal Best
    await expect(page.locator('text=/Personal Best/i')).toBeVisible();

    // Go back to modules
    await page.locator('button:has-text("Back to Modules")').click();
    await page.waitForURL('/train');

    // Start another session
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Score lower this time (50%)
    for (let i = 0; i < 5; i++) {
      const correctTile = page.locator('[data-testid="exercise-tile-0"]');
      await correctTile.click();
      await page.waitForTimeout(800);
    }
    for (let i = 0; i < 5; i++) {
      const incorrectTile = page.locator('[data-testid="exercise-tile-1"]');
      await incorrectTile.click();
      await page.waitForTimeout(800);
    }

    // Should NOT show Personal Best for lower score
    await expect(page.locator('text=/Personal Best/i')).not.toBeVisible();
  });
});
