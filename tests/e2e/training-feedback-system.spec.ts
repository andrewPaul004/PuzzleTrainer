import { test, expect } from '@playwright/test';

/**
 * E2E Tests: Exercise Feedback System
 * Story 3.3 - Acceptance Tests (RED Phase)
 *
 * These tests WILL FAIL until implementation is complete.
 * This is intentional - we're following TDD red-green-refactor cycle.
 *
 * @priority P1 - Core training functionality
 */

test.describe('Exercise Feedback System - Story 3.3', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to training session and start a session
    await page.goto('/train/pattern-recognition');
    await page.click('[data-testid="start-training-button"]');

    // Wait for countdown to complete (3 seconds + buffer)
    await page.waitForTimeout(4000);

    // Exercise should now be visible
    await expect(page.getByTestId('exercise-container')).toBeVisible();
  });

  test('[AC1] Correct answer shows green flash for 300ms @P1', async ({ page }) => {
    // GIVEN: User is viewing an exercise
    // (handled by beforeEach)

    // WHEN: User selects correct answer
    await page.click('[data-testid="answer-correct"]');

    // THEN: Green feedback flash appears
    const feedbackFlash = page.getByTestId('feedback-flash');
    await expect(feedbackFlash).toBeVisible();

    // AND: Flash has green background color (#10b981 - Emerald 500)
    const backgroundColor = await feedbackFlash.evaluate(
      (el) => window.getComputedStyle(el).backgroundColor
    );
    // RGB for #10b981 is rgb(16, 185, 129)
    expect(backgroundColor).toContain('16, 185, 129');

    // AND: Flash disappears after 300ms (+/- 100ms tolerance)
    await expect(feedbackFlash).not.toBeVisible({ timeout: 500 });
  });

  test('[AC1] Incorrect answer shows red flash for 300ms @P1', async ({ page }) => {
    // GIVEN: User is viewing an exercise
    // (handled by beforeEach)

    // WHEN: User selects incorrect answer
    await page.click('[data-testid="answer-incorrect"]');

    // THEN: Red feedback flash appears
    const feedbackFlash = page.getByTestId('feedback-flash');
    await expect(feedbackFlash).toBeVisible();

    // AND: Flash has red background color (#f43f5e - Rose 500)
    const backgroundColor = await feedbackFlash.evaluate(
      (el) => window.getComputedStyle(el).backgroundColor
    );
    // RGB for #f43f5e is rgb(244, 63, 94)
    expect(backgroundColor).toContain('244, 63, 94');

    // AND: Flash disappears after 300ms (+/- 100ms tolerance)
    await expect(feedbackFlash).not.toBeVisible({ timeout: 500 });
  });

  test('[AC2] Audio plays on correct answer when sound enabled @P1', async ({ page }) => {
    // GIVEN: Sound is enabled in settings
    await page.evaluate(() => {
      window.localStorage.setItem(
        'settings-store',
        JSON.stringify({ soundEnabled: true })
      );
    });

    // AND: Mock audio playback tracking
    await page.evaluate(() => {
      (window as any).__audioPlayed = { correct: false, incorrect: false };

      // Mock HTMLAudioElement.play() to track calls
      const originalPlay = HTMLAudioElement.prototype.play;
      HTMLAudioElement.prototype.play = function() {
        const src = this.src;
        if (src.includes('correct.mp3')) {
          (window as any).__audioPlayed.correct = true;
        } else if (src.includes('incorrect.mp3')) {
          (window as any).__audioPlayed.incorrect = true;
        }
        return Promise.resolve();
      };
    });

    // WHEN: User selects correct answer
    await page.click('[data-testid="answer-correct"]');

    // THEN: Correct audio was played
    const audioPlayed = await page.evaluate(() => (window as any).__audioPlayed);
    expect(audioPlayed.correct).toBe(true);
  });

  test('[AC2] Audio plays on incorrect answer when sound enabled @P1', async ({ page }) => {
    // GIVEN: Sound is enabled in settings
    await page.evaluate(() => {
      window.localStorage.setItem(
        'settings-store',
        JSON.stringify({ soundEnabled: true })
      );
    });

    // AND: Mock audio playback tracking
    await page.evaluate(() => {
      (window as any).__audioPlayed = { correct: false, incorrect: false };

      const originalPlay = HTMLAudioElement.prototype.play;
      HTMLAudioElement.prototype.play = function() {
        const src = this.src;
        if (src.includes('correct.mp3')) {
          (window as any).__audioPlayed.correct = true;
        } else if (src.includes('incorrect.mp3')) {
          (window as any).__audioPlayed.incorrect = true;
        }
        return Promise.resolve();
      };
    });

    // WHEN: User selects incorrect answer
    await page.click('[data-testid="answer-incorrect"]');

    // THEN: Incorrect audio was played
    const audioPlayed = await page.evaluate(() => (window as any).__audioPlayed);
    expect(audioPlayed.incorrect).toBe(true);
  });

  test('[AC2] No audio plays when sound disabled @P1', async ({ page }) => {
    // GIVEN: Sound is disabled in settings
    await page.evaluate(() => {
      window.localStorage.setItem(
        'settings-store',
        JSON.stringify({ soundEnabled: false })
      );
    });

    // AND: Mock audio playback tracking
    await page.evaluate(() => {
      (window as any).__audioPlayed = { correct: false, incorrect: false };

      HTMLAudioElement.prototype.play = function() {
        const src = this.src;
        if (src.includes('correct.mp3')) {
          (window as any).__audioPlayed.correct = true;
        } else if (src.includes('incorrect.mp3')) {
          (window as any).__audioPlayed.incorrect = true;
        }
        return Promise.resolve();
      };
    });

    // WHEN: User selects correct answer
    await page.click('[data-testid="answer-correct"]');

    // THEN: No audio was played
    const audioPlayed = await page.evaluate(() => (window as any).__audioPlayed);
    expect(audioPlayed.correct).toBe(false);
    expect(audioPlayed.incorrect).toBe(false);
  });

  test('[AC3] 500ms pause occurs before next round @P1', async ({ page }) => {
    // GIVEN: User answers first exercise
    const initialRoundText = await page.getByTestId('round-counter').textContent();
    expect(initialRoundText).toContain('Round 1 of 10');

    // WHEN: User submits answer
    const startTime = Date.now();
    await page.click('[data-testid="answer-correct"]');

    // THEN: Wait for feedback flash to complete (300ms)
    await page.waitForTimeout(400);

    // AND: Wait for pause to complete (500ms)
    // Total expected: ~800ms before round increments
    await expect(page.getByTestId('round-counter')).toContainText('Round 2 of 10', {
      timeout: 1000,
    });

    const elapsedTime = Date.now() - startTime;
    // Verify total time is approximately 800ms (+/- 300ms tolerance for timing variations)
    expect(elapsedTime).toBeGreaterThan(500); // At least 500ms
    expect(elapsedTime).toBeLessThan(1200); // Less than 1.2s
  });

  test('[AC4] Score updates in real-time after correct answer @P1', async ({ page }) => {
    // GIVEN: Initial score is 0
    await expect(page.getByTestId('session-score')).toContainText('0');

    // WHEN: User answers correctly
    await page.click('[data-testid="answer-correct"]');

    // THEN: Score increments immediately (during or right after feedback flash)
    await expect(page.getByTestId('session-score')).not.toContainText('0', {
      timeout: 500,
    });
  });

  test('[AC4] Score does not update after incorrect answer @P1', async ({ page }) => {
    // GIVEN: Initial score is 0
    await expect(page.getByTestId('session-score')).toContainText('0');

    // WHEN: User answers incorrectly
    await page.click('[data-testid="answer-incorrect"]');

    // Wait for feedback cycle to complete
    await page.waitForTimeout(1000);

    // THEN: Score remains 0
    await expect(page.getByTestId('session-score')).toContainText('0');
  });

  test('[AC5] Response time is recorded for each round @P1', async ({ page }) => {
    // GIVEN: User is viewing an exercise
    // Record start time
    const startTime = Date.now();

    // Wait a specific amount of time before answering (e.g., 500ms)
    await page.waitForTimeout(500);

    // WHEN: User answers
    await page.click('[data-testid="answer-correct"]');

    // THEN: Response time should be stored in IndexedDB
    const responseTime = await page.evaluate(async () => {
      const { db } = await import('@/lib/db');
      const sessions = await db.sessions.toArray();
      if (sessions.length === 0) return null;

      const session = sessions[sessions.length - 1]; // Get most recent session
      const rounds = session.rounds || [];
      if (rounds.length === 0) return null;

      return rounds[rounds.length - 1].responseTimeMs;
    });

    // Verify response time is approximately 500ms (+/- 200ms tolerance)
    expect(responseTime).toBeGreaterThan(300);
    expect(responseTime).toBeLessThan(800);
  });

  test('[AC6] Timer continues running during feedback @P1', async ({ page }) => {
    // GIVEN: Session timer is running
    const timerBeforeAnswer = await page.getByTestId('timer-container').textContent();
    const [minBefore, secBefore] = timerBeforeAnswer!.split(':').map(Number);
    const secondsBefore = minBefore * 60 + secBefore;

    // WHEN: User answers and feedback shows
    await page.click('[data-testid="answer-correct"]');

    // Wait during feedback flash (300ms)
    await page.waitForTimeout(300);

    // THEN: Timer has continued counting (time has decreased)
    const timerDuringFeedback = await page.getByTestId('timer-container').textContent();
    const [minDuring, secDuring] = timerDuringFeedback!.split(':').map(Number);
    const secondsDuring = minDuring * 60 + secDuring;

    // Time should have decreased (or at least changed)
    expect(secondsDuring).toBeLessThanOrEqual(secondsBefore);
  });

  test('[AC7] Feedback flash uses Framer Motion animation @P2', async ({ page }) => {
    // GIVEN: User is viewing an exercise

    // WHEN: User answers
    await page.click('[data-testid="answer-correct"]');

    // THEN: Feedback flash has Framer Motion attributes
    const feedbackFlash = page.getByTestId('feedback-flash');
    await expect(feedbackFlash).toBeVisible();

    // Check for Framer Motion styling (transform, opacity animation)
    const hasTransform = await feedbackFlash.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return style.transform !== 'none' || style.opacity !== '1';
    });

    expect(hasTransform).toBe(true);
  });

  test('[AC8] Reduced motion disables animation, shows static color @P1', async ({ page }) => {
    // GIVEN: User has reduced motion preference enabled
    await page.emulateMedia({ reducedMotion: 'reduce' });

    // AND: User navigates to exercise
    await page.goto('/train/pattern-recognition');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(4000);

    // WHEN: User answers
    await page.click('[data-testid="answer-correct"]');

    // THEN: Feedback flash is visible but has no transform animation
    const feedbackFlash = page.getByTestId('feedback-flash');
    await expect(feedbackFlash).toBeVisible();

    // Check that transform/scale is NOT applied (static display)
    const transform = await feedbackFlash.evaluate(
      (el) => window.getComputedStyle(el).transform
    );

    // For reduced motion, transform should be 'none' or identity matrix
    expect(transform === 'none' || transform === 'matrix(1, 0, 0, 1, 0, 0)').toBe(true);
  });

  test('[AC8] Reduced motion still shows color feedback @P1', async ({ page }) => {
    // GIVEN: User has reduced motion preference enabled
    await page.emulateMedia({ reducedMotion: 'reduce' });

    // AND: User navigates to exercise
    await page.goto('/train/pattern-recognition');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(4000);

    // WHEN: User answers correctly
    await page.click('[data-testid="answer-correct"]');

    // THEN: Green color is still displayed (just no animation)
    const feedbackFlash = page.getByTestId('feedback-flash');
    await expect(feedbackFlash).toBeVisible();

    const backgroundColor = await feedbackFlash.evaluate(
      (el) => window.getComputedStyle(el).backgroundColor
    );
    expect(backgroundColor).toContain('16, 185, 129'); // Green color still present
  });
});
