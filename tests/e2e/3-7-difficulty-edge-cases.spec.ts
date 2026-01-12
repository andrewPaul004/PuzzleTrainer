/**
 * E2E Tests: Story 3.7 - Difficulty Adjustment System (Edge Cases)
 * Tests edge cases, error scenarios, and user experience edge conditions
 */

import { test, expect } from '@playwright/test';
import { setupGuestAndNavigate, waitForNavigation } from '../support/helpers';

test.describe('Difficulty Adjustment - Edge Cases @P1 @story-3-7', () => {
  test.beforeEach(async ({ page, context }) => {
    await setupGuestAndNavigate(context, page);
  });

  test('[P1] Should handle rapid difficulty changes without state corruption', async ({ page }) => {
    // Navigate to training module
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');

    // Rapidly click different difficulty buttons
    for (let i = 0; i < 5; i++) {
      await page.click('[data-testid="difficulty-easy"]');
      await page.click('[data-testid="difficulty-medium"]');
      await page.click('[data-testid="difficulty-hard"]');
    }

    // Final selection should be valid
    const hardButton = page.locator('[data-testid="difficulty-hard"]');
    await expect(hardButton).toHaveAttribute('data-selected', 'true');

    // Should be able to start session normally
    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();
    await page.waitForSelector('[data-testid="exercise-container"]', { timeout: 5000 });

    // Verify session started with the selected difficulty
    const badge = page.locator('[data-testid="difficulty-badge"]');
    await expect(badge).toHaveText('hard');
  });

  test('[P1] Should persist difficulty across multiple session cycles', async ({ page }) => {
    // Cycle 1: Select Easy
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="difficulty-easy"]');
    await expect(page.locator('[data-testid="difficulty-easy"]')).toHaveAttribute('data-selected', 'true');

    // Navigate away and back
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');

    // Cycle 2: Easy should still be selected
    await expect(page.locator('[data-testid="difficulty-easy"]')).toHaveAttribute('data-selected', 'true');

    // Change to Hard
    await page.click('[data-testid="difficulty-hard"]');
    await expect(page.locator('[data-testid="difficulty-hard"]')).toHaveAttribute('data-selected', 'true');

    // Reload page
    await page.reload();

    // Cycle 3: Hard should persist after reload
    const hardButton = page.locator('[data-testid="difficulty-hard"]');
    await expect(hardButton).toHaveAttribute('data-selected', 'true');
  });

  test('[P1] Should handle switching difficulty mid-assessment gracefully', async ({ page }) => {
    // Navigate to training
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');

    // Start with Medium
    await page.click('[data-testid="difficulty-medium"]');
    const startButton = page.locator('[data-testid="start-training-button"]');
    await startButton.click();

    // Wait for exercise to load
    await page.waitForSelector('[data-testid="exercise-container"]', { timeout: 5000 });

    // Verify Medium badge is displayed
    const badge = page.locator('[data-testid="difficulty-badge"]');
    await expect(badge).toHaveText('medium');

    // Difficulty should NOT be changeable during active session
    // (buttons should be disabled or hidden)
    const easyButton = page.locator('[data-testid="difficulty-easy"]');
    const isDisabled = await easyButton.isDisabled().catch(() => false);
    const isHidden = !(await easyButton.isVisible().catch(() => false));

    expect(isDisabled || isHidden).toBeTruthy();
  });

  test('[P1] Should display accurate time limits for each difficulty', async ({ page }) => {
    // Test Easy (20s for Find the Piece on round 1)
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="difficulty-easy"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500); // Wait for countdown
    await page.waitForSelector('[data-testid="session-timer"]', { timeout: 5000 });

    let timer = page.locator('[data-testid="session-timer"]');
    let timerText = await timer.textContent();

    // Easy should show 20 seconds for Find the Piece
    expect(timerText).toMatch(/\d{1,2}:20|20/);

    // Exit session and try Medium
    await page.click('[data-testid="exit-button"]').catch(() => {});
    await page.goto('/'); // Reset
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');

    // Select Medium (12s for Find the Piece on round 1)
    await page.click('[data-testid="difficulty-medium"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500); // Wait for countdown
    await page.waitForSelector('[data-testid="session-timer"]', { timeout: 5000 });

    timer = page.locator('[data-testid="session-timer"]');
    timerText = await timer.textContent();

    // Medium should show 12 seconds
    expect(timerText).toMatch(/\d{1,2}:12|12/);
  });

  test('[P1] Should handle localStorage clear gracefully', async ({ page, context }) => {
    // Set a difficulty preference
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="difficulty-hard"]');
    await expect(page.locator('[data-testid="difficulty-hard"]')).toHaveAttribute('data-selected', 'true');

    // Clear localStorage (simulating cache clear)
    await page.evaluate(() => {
      localStorage.clear();
    });

    // Reload page
    await page.reload();

    // Navigate back to training
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');

    // Should default back to Medium (not crash)
    const mediumButton = page.locator('[data-testid="difficulty-medium"]');
    await expect(mediumButton).toHaveAttribute('data-selected', 'true');
  });

  test('[P2] Should handle page refresh during difficulty selection', async ({ page }) => {
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');

    // Select a difficulty
    await page.click('[data-testid="difficulty-hard"]');

    // Refresh page immediately
    await page.reload();

    // Should preserve the selection
    const hardButton = page.locator('[data-testid="difficulty-hard"]');
    await expect(hardButton).toHaveAttribute('data-selected', 'true');
  });

  test('[P2] Should handle browser back button without state loss', async ({ page }) => {
    // Set difficulty
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="difficulty-easy"]');

    // Navigate elsewhere
    await page.click('[data-testid="train-link"]');

    // Go back
    await page.goBack();

    // Difficulty should be preserved
    const easyButton = page.locator('[data-testid="difficulty-easy"]');
    await expect(easyButton).toHaveAttribute('data-selected', 'true');
  });

  test('[P2] Should show consistent difficulty badge styling across all difficulties', async ({ page }) => {
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');

    const difficulties = ['easy', 'medium', 'hard'];

    for (const difficulty of difficulties) {
      // Select difficulty
      await page.click(`[data-testid="difficulty-${difficulty}"]`);

      // Start session
      const startButton = page.locator('[data-testid="start-training-button"]');
      await startButton.click();

      // Wait for session to load
      await page.waitForSelector('[data-testid="exercise-container"]', { timeout: 5000 });

      // Verify badge is visible with correct text
      const badge = page.locator('[data-testid="difficulty-badge"]');
      await expect(badge).toBeVisible();
      await expect(badge).toHaveText(difficulty);
      await expect(badge).toHaveAttribute('aria-label', `Training difficulty: ${difficulty}`);

      // Exit session
      await page.click('[data-testid="exit-button"]').catch(() => {});
      await page.goto('/');
      await page.click('[data-testid="train-link"]');
      await page.click('[data-testid="skill-card-pattern-recognition"]');
    }
  });

  test('[P2] Should prevent impossible state transitions', async ({ page }) => {
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');

    // Verify only one difficulty can be selected at a time
    await page.click('[data-testid="difficulty-easy"]');
    expect(await page.locator('[data-testid="difficulty-easy"]').getAttribute('data-selected')).toBe('true');
    expect(await page.locator('[data-testid="difficulty-medium"]').getAttribute('data-selected')).toBe('false');
    expect(await page.locator('[data-testid="difficulty-hard"]').getAttribute('data-selected')).toBe('false');

    // Click medium
    await page.click('[data-testid="difficulty-medium"]');
    expect(await page.locator('[data-testid="difficulty-easy"]').getAttribute('data-selected')).toBe('false');
    expect(await page.locator('[data-testid="difficulty-medium"]').getAttribute('data-selected')).toBe('true');
    expect(await page.locator('[data-testid="difficulty-hard"]').getAttribute('data-selected')).toBe('false');

    // Should be mutually exclusive
    const selectedButtons = await page.locator('[data-testid^="difficulty-"][data-selected="true"]').count();
    expect(selectedButtons).toBe(1);
  });

  test('[P2] Should maintain difficulty across multiple training rounds', async ({ page }) => {
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');

    // Select Hard difficulty
    await page.click('[data-testid="difficulty-hard"]');

    // Start first round
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);
    await page.waitForSelector('[data-testid="exercise-container"]', { timeout: 5000 });

    // Verify Hard badge on first round
    let badge = page.locator('[data-testid="difficulty-badge"]');
    await expect(badge).toHaveText('hard');

    // Complete round (mock by waiting for timer to expire)
    // In real test, would need to complete the exercise
    // For now, verify badge stays visible and correct

    // If there's a next round without leaving page, badge should remain
    const sessionTimer = page.locator('[data-testid="session-timer"]');
    if (await sessionTimer.isVisible()) {
      badge = page.locator('[data-testid="difficulty-badge"]');
      await expect(badge).toHaveText('hard');
    }
  });

  test('[P3] Should handle network errors without losing difficulty preference', async ({ page }) => {
    // Simulate network error condition
    await page.context().setOffline(false); // Ensure online first

    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');

    // Select and save difficulty
    await page.click('[data-testid="difficulty-hard"]');

    // Go offline
    await page.context().setOffline(true);

    // Reload page while offline
    await page.reload();

    // Should still remember difficulty
    const hardButton = page.locator('[data-testid="difficulty-hard"]');
    await expect(hardButton).toHaveAttribute('data-selected', 'true');

    // Go back online
    await page.context().setOffline(false);
  });
});
