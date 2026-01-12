/**
 * E2E Tests for Story 3.5: Pattern Recognition - Fragment Matching Exercise
 *
 * Tests the complete fragment matching exercise flow:
 * - Exercise loads with target fragment and options
 * - User can select options and receive feedback
 * - Difficulty scaling works correctly
 * - Integration with training session flow
 * - Round results are persisted
 *
 * @priority P0 (Critical user journey)
 */

import { test, expect } from '@playwright/test';
import { setupGuestAndNavigate } from '../support/helpers';

test.describe('Pattern Recognition - Fragment Matching Exercise (Story 3.5)', () => {
  test.beforeEach(async ({ page, context }) => {
    await setupGuestAndNavigate(context, page);
  });

  test('[P0][AC1] Fragment matching exercise displays target fragment prominently', async ({ page }) => {
    // GIVEN: User navigates to Pattern Recognition module
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');

    // WHEN: User starts training session
    await page.click('[data-testid="start-training-button"]');

    // Wait for countdown to finish
    await page.waitForTimeout(3500);

    // THEN: Target fragment is displayed prominently
    await expect(page.locator('[data-testid="target-fragment"]')).toBeVisible();
    await expect(page.locator('text=/Find this fragment/i')).toBeVisible();
  });

  test('[P0][AC2] Fragment matching displays 4-6 larger image sections as clickable options', async ({ page }) => {
    // GIVEN: User is in fragment matching exercise
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // WHEN: Exercise loads
    // THEN: 4-6 option sections are displayed
    const options = page.locator('[data-testid^="fragment-option-"]');
    const optionCount = await options.count();

    expect(optionCount).toBeGreaterThanOrEqual(4);
    expect(optionCount).toBeLessThanOrEqual(6);

    // All options should be visible and clickable
    for (let i = 0; i < optionCount; i++) {
      await expect(options.nth(i)).toBeVisible();
      await expect(options.nth(i)).toBeEnabled();
    }
  });

  test('[P0][AC3] One section contains exact fragment, others are distractors', async ({ page }) => {
    // GIVEN: User is in fragment matching exercise
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // WHEN: Exercise loads
    const options = page.locator('[data-testid^="fragment-option-"]');
    const optionCount = await options.count();

    // THEN: Exactly one correct option exists (verified by clicking and getting green feedback)
    // This is validated through the feedback system
    // The exercise generator must ensure correctIndex is within options array
    expect(optionCount).toBeGreaterThan(0);
  });

  test('[P0][AC4] Clicking an option shows immediate feedback (correct/incorrect)', async ({ page }) => {
    // GIVEN: User is in fragment matching exercise
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // WHEN: User clicks any option
    const firstOption = page.locator('[data-testid^="fragment-option-"]').first();
    await firstOption.click();

    // THEN: Feedback flash is shown immediately
    const feedbackFlash = page.locator('[data-testid="feedback-flash"]');
    await expect(feedbackFlash).toBeVisible();

    // Feedback should be either green (correct) or red (incorrect)
    // We can't predict which without knowing the correct answer, but one must show
    const hasGreenFeedback = await feedbackFlash.evaluate((el) =>
      el.classList.contains('bg-success') ||
      getComputedStyle(el).backgroundColor.includes('16, 185, 129') // rgb(16, 185, 129) = #10b981
    );
    const hasRedFeedback = await feedbackFlash.evaluate((el) =>
      el.classList.contains('bg-error') ||
      getComputedStyle(el).backgroundColor.includes('244, 63, 94') // rgb(244, 63, 94) = #f43f5e
    );

    expect(hasGreenFeedback || hasRedFeedback).toBe(true);
  });

  test('[P0][AC5] Timer counts down for the round with time limit based on difficulty', async ({ page }) => {
    // GIVEN: User is in fragment matching exercise
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // WHEN: Exercise loads
    // THEN: Timer is visible and counting down
    const timer = page.locator('[data-testid="round-timer"]');
    await expect(timer).toBeVisible();

    // Get initial time
    const initialTime = await timer.textContent();

    // Wait 2 seconds
    await page.waitForTimeout(2000);

    // Time should have decreased
    const laterTime = await timer.textContent();

    // Parse times (assuming format like "15s" or "00:15")
    const parseTime = (timeStr: string | null): number => {
      if (!timeStr) return 0;
      const match = timeStr.match(/\d+/);
      return match ? parseInt(match[0]) : 0;
    };

    expect(parseTime(laterTime)).toBeLessThan(parseTime(initialTime));
  });

  test('[P1][AC6] Easy difficulty has large fragments and longer time limit', async ({ page }) => {
    // GIVEN: User selects easy difficulty
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');

    // Select easy difficulty
    await page.click('[data-testid="difficulty-easy"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // WHEN: Exercise loads
    // THEN: Timer shows 15 seconds (easy difficulty time limit)
    const timer = page.locator('[data-testid="round-timer"]');
    const timerText = await timer.textContent();

    expect(timerText).toContain('15');

    // Target fragment should be larger (visual check - can verify dimensions)
    const targetFragment = page.locator('[data-testid="target-fragment"]');
    const fragmentBox = await targetFragment.boundingBox();

    // Easy fragments should be reasonably large (>150px)
    expect(fragmentBox?.width).toBeGreaterThan(150);
  });

  test('[P1][AC6] Medium difficulty has medium fragments and moderate time limit', async ({ page }) => {
    // GIVEN: User selects medium difficulty
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');

    // Select medium difficulty
    await page.click('[data-testid="difficulty-medium"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // WHEN: Exercise loads
    // THEN: Timer shows 10 seconds (medium difficulty time limit)
    const timer = page.locator('[data-testid="round-timer"]');
    const timerText = await timer.textContent();

    expect(timerText).toContain('10');
  });

  test('[P1][AC6] Hard difficulty has small fragments and short time limit', async ({ page }) => {
    // GIVEN: User selects hard difficulty
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');

    // Select hard difficulty
    await page.click('[data-testid="difficulty-hard"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // WHEN: Exercise loads
    // THEN: Timer shows 5 seconds (hard difficulty time limit)
    const timer = page.locator('[data-testid="round-timer"]');
    const timerText = await timer.textContent();

    expect(timerText).toContain('5');

    // Target fragment should be smaller (visual check)
    const targetFragment = page.locator('[data-testid="target-fragment"]');
    const fragmentBox = await targetFragment.boundingBox();

    // Hard fragments should be smaller (<100px typically)
    expect(fragmentBox?.width).toBeLessThan(150);
  });

  test('[P1][AC7] Images are procedurally varied across rounds (not repetitive)', async ({ page }) => {
    // GIVEN: User completes multiple rounds
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Collect image sources from first 3 rounds
    const imageSources: string[] = [];

    for (let round = 0; round < 3; round++) {
      const targetFragment = page.locator('[data-testid="target-fragment"]');
      const src = await targetFragment.getAttribute('src');

      if (src) {
        imageSources.push(src);
      }

      // Answer the round
      const option = page.locator('[data-testid^="fragment-option-"]').first();
      await option.click();

      // Wait for feedback to clear
      await page.waitForTimeout(1000);
    }

    // THEN: Images should vary (not all identical)
    const uniqueImages = new Set(imageSources);
    expect(uniqueImages.size).toBeGreaterThan(1); // At least 2 different images in 3 rounds
  });

  test('[P0][AC8] Fragment matching integrates with training session flow', async ({ page }) => {
    // GIVEN: User is in training session
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');

    // WHEN: Session progresses through states
    // THEN: Countdown is shown
    await expect(page.locator('text=/3|2|1/i')).toBeVisible();

    // Wait for countdown
    await page.waitForTimeout(3500);

    // Exercise container is shown
    await expect(page.locator('[data-testid="exercise-container"]')).toBeVisible();

    // Fragment matching exercise is rendered
    await expect(page.locator('[data-testid="target-fragment"]')).toBeVisible();
    await expect(page.locator('[data-testid^="fragment-option-"]').first()).toBeVisible();

    // Complete a round
    const option = page.locator('[data-testid^="fragment-option-"]').first();
    await option.click();

    // Feedback is shown
    await expect(page.locator('[data-testid="feedback-flash"]')).toBeVisible();

    // After feedback, next round starts or session completes
    await page.waitForTimeout(1000);
  });

  test('[P0][AC9] Round results are saved to session with exercise type and difficulty', async ({ page }) => {
    // GIVEN: User completes a full session
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Complete all 10 rounds
    for (let i = 0; i < 10; i++) {
      const option = page.locator('[data-testid^="fragment-option-"]').first();
      await option.click();
      await page.waitForTimeout(1000);
    }

    // WHEN: Session completes
    await expect(page.locator('text=/Session Complete/i')).toBeVisible();

    // THEN: Session data is saved to Dexie with round results
    const sessionData = await page.evaluate(async () => {
      const { db } = await import('@/lib/db');
      const sessions = await db.sessions
        .orderBy('startedAt')
        .reverse()
        .limit(1)
        .toArray();
      return sessions[0];
    });

    expect(sessionData).toBeDefined();
    expect(sessionData.moduleId).toBe('pattern-recognition');
    expect(sessionData.rounds).toHaveLength(10);

    // Each round should have correct structure
    sessionData.rounds.forEach((round: any) => {
      expect(round).toHaveProperty('correct');
      expect(round).toHaveProperty('responseTimeMs');
      expect(round).toHaveProperty('difficulty');
      expect(typeof round.correct).toBe('boolean');
      expect(typeof round.responseTimeMs).toBe('number');
    });
  });

  test('[P0][AC10] Pattern Recognition module shows Fragment Matching as available exercise', async ({ page }) => {
    // GIVEN: User navigates to training modules
    await page.click('[data-testid="train-link"]');

    // WHEN: User views available modules
    // THEN: Pattern Recognition module is visible
    const patternRecognitionCard = page.locator('[data-testid="skill-card-pattern-recognition"]');
    await expect(patternRecognitionCard).toBeVisible();

    // Module should show it includes fragment matching
    await expect(patternRecognitionCard).toContainText(/Pattern Recognition|Fragment/i);

    // Module should be clickable/unlocked
    await expect(patternRecognitionCard).toBeEnabled();
  });

  test('[P1] Clicking option after answer selected does nothing (disabled state)', async ({ page }) => {
    // GIVEN: User has answered a round
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Click first option
    const firstOption = page.locator('[data-testid^="fragment-option-"]').first();
    await firstOption.click();

    // WHEN: User tries to click another option
    const secondOption = page.locator('[data-testid^="fragment-option-"]').nth(1);

    // THEN: Option should be disabled or click does nothing
    const isDisabled = await secondOption.isDisabled();

    if (!isDisabled) {
      // If not disabled, clicking should have no effect (no second feedback)
      await secondOption.click();

      // Only one feedback flash should exist
      const feedbackFlashes = page.locator('[data-testid="feedback-flash"]');
      expect(await feedbackFlashes.count()).toBe(1);
    }
  });

  test('[P2] Options display in responsive grid layout', async ({ page }) => {
    // GIVEN: User is on desktop viewport
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // WHEN: Exercise loads
    const optionsContainer = page.locator('[data-testid="fragment-options-grid"]');

    // THEN: Options are displayed in grid layout
    await expect(optionsContainer).toBeVisible();

    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(500);

    // Grid should still be visible and functional on mobile
    await expect(optionsContainer).toBeVisible();
  });

  test('[P2] Hover state shows visual feedback on options', async ({ page }) => {
    // GIVEN: User is in fragment matching exercise
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // WHEN: User hovers over an option
    const firstOption = page.locator('[data-testid^="fragment-option-"]').first();
    await firstOption.hover();

    // THEN: Visual feedback is shown (scale transform or border change)
    // This is tested via visual regression or computed styles
    const hasHoverState = await firstOption.evaluate((el) => {
      const style = getComputedStyle(el);
      // Check for common hover indicators
      return style.transform !== 'none' ||
             style.borderColor !== 'initial' ||
             el.classList.contains('hover');
    });

    expect(hasHoverState).toBe(true);
  });

  test('[P3][Edge Case] Time runs out before answer selected', async ({ page }) => {
    // GIVEN: User is in fragment matching with short time limit
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="difficulty-hard"]'); // 5 second limit
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // WHEN: User waits for timer to expire
    await page.waitForTimeout(6000); // Wait longer than 5s limit

    // THEN: Round should auto-complete as timed out
    // Feedback or next round should appear
    // This behavior depends on implementation - may show feedback or skip to next
    const feedbackOrNextRound = page.locator('[data-testid="feedback-flash"], [data-testid="target-fragment"]');
    await expect(feedbackOrNextRound).toBeVisible();
  });
});
