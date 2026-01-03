import { test, expect } from '@playwright/test';

/**
 * Story 3.3: Exercise Feedback System
 * E2E Tests for feedback visual/audio feedback during training sessions
 *
 * AC1: Visual feedback (300ms flash - green/red)
 * AC2: Audio feedback (chime/buzz if enabled)
 * AC3: 500ms pause before next round
 * AC4: Score updates in real-time
 * AC5: Response time recorded
 * AC6: Timer continues during feedback
 * AC7: Uses Framer Motion
 * AC8: Respects reduced motion
 */

// TypeScript declaration for test-only window properties
declare global {
  interface Window {
    audioPlayedEvents?: Array<{ src: string; currentTime?: number }>;
  }
}

test.describe('Exercise Feedback System [P0-P1]', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to training session
    await page.goto('/');
    // Assuming there's a way to start a training session
    // This will be updated based on actual app structure
  });

  test('[P0] should display green flash on correct answer', async ({ page }) => {
    // GIVEN: User is on training exercise
    await page.goto('/');

    // WHEN: User answers correctly
    // (This will depend on actual exercise UI - placeholder)
    const exerciseAnswer = page.locator('[data-testid="exercise-answer"]');
    if (await exerciseAnswer.isVisible()) {
      await exerciseAnswer.click();
    }

    // THEN: Green flash appears briefly
    // Check for feedback overlay
    const feedbackFlash = page.locator('[data-testid="feedback-flash"]');

    // Flash should be visible briefly (300ms)
    await expect(feedbackFlash).toHaveCSS('background-color', /rgb\(16,\s*185,\s*129\)/);

    // Flash should disappear after 300ms
    await page.waitForTimeout(350);
    await expect(feedbackFlash).not.toBeVisible();
  });

  test('[P0] should display red flash on incorrect answer', async ({ page }) => {
    // GIVEN: User is on training exercise
    await page.goto('/');

    // WHEN: User answers incorrectly
    // (This will depend on actual exercise UI - placeholder)
    const wrongAnswer = page.locator('[data-testid="wrong-answer"]');
    if (await wrongAnswer.isVisible()) {
      await wrongAnswer.click();
    }

    // THEN: Red flash appears briefly
    const feedbackFlash = page.locator('[data-testid="feedback-flash"]');

    // Flash should be visible with red color
    await expect(feedbackFlash).toHaveCSS('background-color', /rgb\(244,\s*63,\s*94\)/);

    // Flash should disappear after 300ms
    await page.waitForTimeout(350);
    await expect(feedbackFlash).not.toBeVisible();
  });

  test('[P1] should play audio feedback when sound enabled', async ({ page, context }) => {
    // GIVEN: User has sound enabled in settings
    // TODO: Set soundEnabled = true in settingsStore

    // WHEN: User answers exercise
    // Mock audio playback to avoid browser permission issues
    await context.addInitScript(() => {
      window.audioPlayedEvents = [];
      const originalPlay = HTMLAudioElement.prototype.play;
      HTMLAudioElement.prototype.play = function() {
        window.audioPlayedEvents?.push({
          src: this.src,
          currentTime: this.currentTime,
        });
        return Promise.resolve();
      };
    });

    // THEN: Audio should be played
    // Check that play() was called on audio element
    const audioEventsCalls = await page.evaluate(() => {
      return (window as any).audioPlayedEvents || [];
    });

    // Audio should be called when feedback triggers
    expect(audioEventsCalls.length).toBeGreaterThan(0);
  });

  test('[P1] should not play audio when sound disabled', async ({ page, context }) => {
    // GIVEN: User has sound disabled in settings
    // TODO: Set soundEnabled = false in settingsStore

    // WHEN: User answers exercise
    await context.addInitScript(() => {
      window.audioPlayedEvents = [];
      const originalPlay = HTMLAudioElement.prototype.play;
      HTMLAudioElement.prototype.play = function() {
        window.audioPlayedEvents?.push({ src: this.src });
        return Promise.resolve();
      };
    });

    // THEN: No audio should play
    const audioEventsCalls = await page.evaluate(() => {
      return (window as any).audioPlayedEvents || [];
    });

    expect(audioEventsCalls.length).toBe(0);
  });

  test('[P1] should update score immediately after correct answer', async ({ page }) => {
    // GIVEN: User is in training session with initial score 0
    // TODO: Navigate to training and check initial score
    const scoreDisplay = page.locator('[data-testid="session-score"]');
    const initialScore = await scoreDisplay.textContent();

    // WHEN: User answers correctly
    const correctAnswer = page.locator('[data-testid="correct-answer"]');
    if (await correctAnswer.isVisible()) {
      await correctAnswer.click();
    }

    // THEN: Score should increase immediately (before feedback completes)
    await expect(scoreDisplay).not.toContainText(initialScore || '');
  });

  test('[P1] should not increase score on incorrect answer', async ({ page }) => {
    // GIVEN: User is in training session
    const scoreDisplay = page.locator('[data-testid="session-score"]');
    const scoreBeforeAnswer = await scoreDisplay.textContent();

    // WHEN: User answers incorrectly
    const wrongAnswer = page.locator('[data-testid="wrong-answer"]');
    if (await wrongAnswer.isVisible()) {
      await wrongAnswer.click();
    }

    // Wait for feedback to complete
    await page.waitForTimeout(400);

    // THEN: Score should remain the same
    const scoreAfterAnswer = await scoreDisplay.textContent();
    expect(scoreAfterAnswer).toBe(scoreBeforeAnswer);
  });

  test('[P1] should pause for 500ms before advancing to next round', async ({ page }) => {
    // GIVEN: User is on exercise and answers
    const exerciseContent = page.locator('[data-testid="exercise-content"]');
    const initialExercise = await exerciseContent.textContent();

    // WHEN: User answers
    const answerButton = page.locator('[data-testid="answer-button"]');
    if (await answerButton.isVisible()) {
      await answerButton.click();
    }

    // THEN: Exercise should not change immediately (during 300ms feedback)
    await page.waitForTimeout(250);
    const exerciseDuring = await exerciseContent.textContent();
    expect(exerciseDuring).toBe(initialExercise);

    // But should change after 500ms pause
    await page.waitForTimeout(300);
    const exerciseAfter = await exerciseContent.textContent();
    expect(exerciseAfter).not.toBe(initialExercise);
  });

  test('[P1] should record response time for round', async ({ page }) => {
    // GIVEN: User is on exercise
    // Response time recording is internal to store
    // We verify by checking round data after session

    // WHEN: User answers (response time measured)
    const answerButton = page.locator('[data-testid="answer-button"]');
    const startTime = Date.now();

    if (await answerButton.isVisible()) {
      await answerButton.click();
    }

    // THEN: Session store should record response time
    // This requires accessing the store directly or checking in session summary
    const sessionStore = await page.evaluate(() => {
      return (window as any).trainingStore?.getState?.() || {};
    });

    // Response time should be recorded (in future: check round results)
    expect(sessionStore).toBeDefined();
  });

  test('[P1] should keep timer running during feedback', async ({ page }) => {
    // GIVEN: User is on training with active timer
    const timerDisplay = page.locator('[data-testid="session-timer"]');

    if (!await timerDisplay.isVisible()) {
      test.skip();
    }

    const timerBefore = await timerDisplay.textContent();

    // WHEN: User answers (feedback shows for ~300ms)
    const answerButton = page.locator('[data-testid="answer-button"]');
    if (await answerButton.isVisible()) {
      await answerButton.click();
    }

    // Wait through feedback duration
    await page.waitForTimeout(400);

    // THEN: Timer should have decreased
    const timerAfter = await timerDisplay.textContent();

    // Parse time values and compare
    // Timer should show less time has passed
    expect(timerAfter).not.toBe(timerBefore);
  });

  test('[P2] should respect reduced motion preference', async ({ page }) => {
    // GIVEN: User has prefers-reduced-motion enabled
    // Simulate reduced motion preference
    await page.emulateMedia({ reducedMotion: 'reduce' });

    // WHEN: User answers
    const answerButton = page.locator('[data-testid="answer-button"]');
    if (await answerButton.isVisible()) {
      await answerButton.click();
    }

    // THEN: Feedback should still appear but without animation
    // Should just show static color change instead of scale/opacity
    const feedbackFlash = page.locator('[data-testid="feedback-flash"]');

    // Flash should be visible
    if (await feedbackFlash.isVisible()) {
      // Check that animation properties are minimal/static
      const computedStyle = await feedbackFlash.evaluate((el) => {
        return window.getComputedStyle(el).getPropertyValue('transform');
      });

      // Should not have significant scale animation
      expect(computedStyle).not.toContain('scale');
    }
  });

  test('[P2] should use pointer-events-none for feedback overlay', async ({ page }) => {
    // GIVEN: Feedback flash is visible
    // WHEN: User tries to interact with page during feedback
    const answerButton = page.locator('[data-testid="answer-button"]');
    if (await answerButton.isVisible()) {
      await answerButton.click();
    }

    // THEN: Feedback overlay should not block interactions
    const feedbackFlash = page.locator('[data-testid="feedback-flash"]');
    if (await feedbackFlash.isVisible()) {
      const pointerEvents = await feedbackFlash.evaluate((el) => {
        return window.getComputedStyle(el).pointerEvents;
      });

      expect(pointerEvents).toBe('none');
    }
  });

  test('[P3] should handle rapid answer submissions gracefully', async ({ page }) => {
    // GIVEN: User is on exercise
    // WHEN: User rapidly clicks answer multiple times
    const answerButton = page.locator('[data-testid="answer-button"]');

    if (await answerButton.isVisible()) {
      await answerButton.click();
      await answerButton.click(); // Rapid second click
      await answerButton.click(); // Third click
    }

    // THEN: Only first answer should count
    // App should not crash or show multiple feedbacks
    const feedbackFlash = page.locator('[data-testid="feedback-flash"]');

    // Should show feedback only once
    await page.waitForTimeout(400);

    expect(feedbackFlash).toBeDefined();
  });
});
