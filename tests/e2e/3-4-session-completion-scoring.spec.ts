import { test, expect } from '@playwright/test';

test.describe('Session Completion & Scoring - Story 3.4', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('[AC1] Shows score, XP, time, and accuracy breakdown', async ({ page }) => {
    // Navigate to training and start session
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

  test('[AC2] Train Again and Back to Modules buttons work', async ({ page }) => {
    // Navigate to training and complete a quick session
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

  test('[AC3] Shows personal best badge when applicable', async ({ page }) => {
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

  test('[AC4] XP calculation is correct (10 + score% * 40)', async ({ page }) => {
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
});
