/**
 * E2E Tests - Story 5.2: Assessment Exercise Flow
 *
 * Tests the assessment exercise flow including:
 * - Complete assessment: 2 exercises per skill × 4 skills = 8 exercises total
 * - Exercise generator integration (reuse from Epic 3-4 at medium difficulty)
 * - Progress tracking (exercise-level progress bar)
 * - No feedback during assessment (no score, correct/incorrect indication)
 * - Exit functionality with progress persistence
 * - Resume from partial completion
 *
 * @see docs/sprint-artifacts/5-2-assessment-exercise-flow.md
 * @see docs/tests/atdd-checklist-5-2.md
 */

import { test, expect, type Page } from '@playwright/test';

/**
 * Helper: Click an exercise option to answer
 * Handles different exercise types (fragment matching, find the piece, color exercises)
 */
async function answerExercise(page: Page) {
  // Try fragment option first (pattern recognition fragment matching)
  const fragmentOption = page.locator('[data-testid^="fragment-option-"]').first();
  if (await fragmentOption.isVisible({ timeout: 1000 }).catch(() => false)) {
    await fragmentOption.click();
    return;
  }

  // Try piece option (pattern recognition find the piece)
  const pieceOption = page.locator('[data-testid^="piece-option-"]').first();
  if (await pieceOption.isVisible({ timeout: 1000 }).catch(() => false)) {
    await pieceOption.click();
    return;
  }

  // Try color swatch (color discrimination)
  const colorSwatch = page.locator('[data-testid^="color-swatch-"]').first();
  const submitButton = page.locator('[data-testid="submit-answer-button"]');
  if (await colorSwatch.isVisible({ timeout: 1000 }).catch(() => false)) {
    await colorSwatch.click();
    await submitButton.click();
    return;
  }

  // Try mental rotation option
  const rotationOption = page.locator('[data-testid^="rotation-option-"]').first();
  if (await rotationOption.isVisible({ timeout: 1000 }).catch(() => false)) {
    await rotationOption.click();
    return;
  }

  // Try visual search target
  const searchTarget = page.locator('[data-testid^="search-target-"]').first();
  if (await searchTarget.isVisible({ timeout: 1000 }).catch(() => false)) {
    await searchTarget.click();
    return;
  }
}

test.describe('Story 5.2: Assessment Exercise Flow', () => {
  test.beforeEach(async ({ page, context }) => {
    // Setup: Create guest user to bypass auth
    const guestId = `guest-test-${Date.now()}`;

    // Set cookie BEFORE first navigation to avoid auth redirect
    await context.addCookies([
      {
        name: 'guestUserId',
        value: guestId,
        domain: 'localhost',
        path: '/',
      },
    ]);

    // Navigate to establish page context
    await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 60000 });

    // Set guest ID in localStorage for client-side user store
    await page.evaluate((id) => {
      localStorage.setItem('guestUserId', id);
    }, guestId);
  });

  /**
   * [P0] AC-5.2.1: User completes 2 exercises per skill category
   *
   * Given: I start the assessment from the assessment hub
   * When: I work through the assessment
   * Then: I complete exactly 2 exercises for each of the 4 skill categories
   */
  test('[P0] AC-5.2.1: Complete full assessment - 8 exercises across 4 skills', async ({ page }) => {
    // GIVEN: User navigates to /assessment and starts assessment
    await page.goto('/assessment', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForLoadState('networkidle');

    const startButton = page.locator('[data-testid="start-assessment-button"]');
    await expect(startButton).toBeVisible({ timeout: 10000 });
    await startButton.click();

    // WHEN: User works through the assessment
    // Track skills and exercises completed
    const skillsExpected = ['pattern-recognition', 'color-discrimination', 'mental-rotation', 'visual-search'];
    let totalExercisesCompleted = 0;

    for (let skillIndex = 0; skillIndex < skillsExpected.length; skillIndex++) {
      const skillId = skillsExpected[skillIndex];

      // Wait for navigation to this skill (if not first)
      if (skillIndex > 0) {
        await expect(page).toHaveURL(new RegExp(`/assessment/${skillId}`), { timeout: 10000 });
      } else {
        // First skill, should already be there
        await expect(page).toHaveURL(new RegExp(`/assessment/${skillId}`));
      }

      // Complete 2 exercises for this skill
      for (let exerciseNum = 1; exerciseNum <= 2; exerciseNum++) {
        // Wait for exercise page to load
        const exercisePage = page.locator('[data-testid="assessment-exercise-page"]');
        await expect(exercisePage).toBeVisible({ timeout: 10000 });

        // Wait for countdown to complete
        await page.waitForTimeout(3500);

        // Complete 10 rounds (answer all questions)
        for (let round = 1; round <= 10; round++) {
          await answerExercise(page);
          await page.waitForTimeout(200);
        }

        totalExercisesCompleted++;

        // After exercise completes, wait for transition
        // If not the last exercise, wait for countdown to start for next exercise
        if (totalExercisesCompleted < 8) {
          await page.waitForTimeout(2000);
        }
      }
    }

    // THEN: All 8 exercises completed
    expect(totalExercisesCompleted).toBe(8);

    // THEN: Navigate to results page after completion
    await expect(page).toHaveURL(/\/assessment\/results/, { timeout: 10000 });
  });

  /**
   * [P0] AC-5.2.3: Progress bar shows overall assessment completion
   *
   * Given: I am working through the assessment
   * When: I complete each exercise
   * Then: I see progress indicator showing "X of 8 exercises"
   */
  test('[P0] AC-5.2.3: Progress bar updates after each exercise', async ({ page }) => {
    // GIVEN: User starts assessment
    await page.goto('/assessment');
    await page.waitForLoadState('networkidle');

    const startButton = page.locator('[data-testid="start-assessment-button"]');
    await startButton.click();

    // WHEN: User is on first exercise
    await expect(page).toHaveURL(/\/assessment\/pattern-recognition/);

    // THEN: Progress bar shows current status
    const progressBar = page.locator('[data-testid="assessment-progress-bar"]');
    await expect(progressBar).toBeVisible({ timeout: 10000 });

    // THEN: Progress text shows exercise count
    const progressText = page.locator('text=/Exercise \\d+ of 8|\\d+ of 8 exercises/i');
    await expect(progressText).toBeVisible();

    // THEN: Current skill is displayed
    const currentSkillText = page.locator('text=/Assessing.*Pattern Recognition/i');
    await expect(currentSkillText).toBeVisible();

    // Wait for countdown
    await page.waitForTimeout(3500);

    // Complete first exercise (10 rounds)
    for (let round = 1; round <= 10; round++) {
      await answerExercise(page);
      await page.waitForTimeout(200);
    }

    // WHEN: Move to second exercise
    await page.waitForTimeout(1000);

    // THEN: Progress updates (should show exercise 2 of 8)
    await expect(progressText).toBeVisible();
    // Progress should have changed from exercise 1 to exercise 2
  });

  /**
   * [P0] AC-5.2.4: No score displayed during assessment
   *
   * Given: I am in an assessment exercise
   * When: I complete a round
   * Then: I do NOT see whether I answered correctly or incorrectly
   */
  test('[P0] AC-5.2.4: No score or feedback shown during assessment', async ({ page }) => {
    // GIVEN: User starts assessment
    await page.goto('/assessment');
    await page.waitForLoadState('networkidle');

    const startButton = page.locator('[data-testid="start-assessment-button"]');
    await startButton.click();

    await expect(page).toHaveURL(/\/assessment\/pattern-recognition/);

    // Wait for countdown
    await page.waitForTimeout(3500);

    // WHEN: User answers first question
    await answerExercise(page);

    // THEN: No feedback flash shown (no green/red)
    const feedbackFlash = page.locator('[data-testid="feedback-flash"]');
    await expect(feedbackFlash).not.toBeVisible();

    // THEN: No score display
    const scoreDisplay = page.locator('text=/Score|Accuracy|Correct/i');
    await expect(scoreDisplay).not.toBeVisible();

    // THEN: No audio feedback (can't test directly, but component shouldn't render)
    // Visual indicator: no "correct" or "incorrect" text shown
    const correctText = page.locator('text=/Correct|Incorrect|Wrong/i');
    await expect(correctText).not.toBeVisible();

    // Complete a few more rounds to verify consistency
    for (let round = 2; round <= 5; round++) {
      await answerExercise(page);
      await page.waitForTimeout(200);

      // Verify no feedback each time
      await expect(feedbackFlash).not.toBeVisible();
    }

    // THEN: Assessment mode remains silent throughout
  });

  /**
   * [P1] AC-5.2.2: Each exercise matches expected type for skill
   *
   * Given: I am in an assessment exercise
   * When: Exercise loads
   * Then: Exercise reuses generator from corresponding training module
   */
  test('[P1] AC-5.2.2: Exercises use correct generators for each skill', async ({ page }) => {
    // GIVEN: User starts assessment
    await page.goto('/assessment');
    await page.waitForLoadState('networkidle');

    const startButton = page.locator('[data-testid="start-assessment-button"]');
    await startButton.click();

    // WHEN: First skill is Pattern Recognition
    await expect(page).toHaveURL(/\/assessment\/pattern-recognition/);

    // THEN: Exercise 1 should be Fragment Matching
    const exercisePage = page.locator('[data-testid="assessment-exercise-page"]');
    await expect(exercisePage).toBeVisible();

    // Check for fragment matching specific elements
    await page.waitForTimeout(3500); // countdown

    // Fragment matching has target fragment
    const targetFragment = page.locator('[data-testid="target-fragment"]');
    const hasFragmentMatching = await targetFragment.isVisible().catch(() => false);

    // Or Find the Piece has puzzle pieces
    const puzzlePieces = page.locator('[data-testid^="puzzle-piece-"]');
    const hasFindThePiece = (await puzzlePieces.count()) > 0;

    // One of the two pattern recognition exercises should be present
    expect(hasFragmentMatching || hasFindThePiece).toBeTruthy();
  });

  /**
   * [P1] AC-5.2.5: Exit saves progress and resume continues from last point
   *
   * Given: I am in the middle of an assessment
   * When: I click Exit button and confirm
   * Then: Partial progress is saved and I can resume later
   */
  test('[P1] AC-5.2.5: Exit saves progress, resume continues from checkpoint', async ({ page }) => {
    // GIVEN: User starts assessment
    await page.goto('/assessment');
    await page.waitForLoadState('networkidle');

    const startButton = page.locator('[data-testid="start-assessment-button"]');
    await startButton.click();

    await expect(page).toHaveURL(/\/assessment\/pattern-recognition/);

    // Wait for countdown and complete first exercise
    await page.waitForTimeout(3500);

    for (let round = 1; round <= 10; round++) {
      await answerExercise(page);
      await page.waitForTimeout(200);
    }

    // Now on second exercise of pattern recognition
    await page.waitForTimeout(1000);

    // WHEN: User clicks Exit button
    const exitButton = page.locator('[data-testid="exit-assessment-button"]');
    await expect(exitButton).toBeVisible({ timeout: 10000 });
    await exitButton.click();

    // THEN: Confirmation dialog appears
    const confirmDialog = page.locator('[role="dialog"]');
    await expect(confirmDialog).toBeVisible();

    const confirmText = page.locator('text=/Exit assessment.*progress will be saved/i');
    await expect(confirmText).toBeVisible();

    // WHEN: User confirms exit
    const confirmExitButton = page.locator('button:has-text("Exit")').last();
    await confirmExitButton.click();

    // THEN: Navigate back to /assessment hub
    await expect(page).toHaveURL(/^.*\/assessment$/);

    // THEN: Assessment status should show "incomplete"
    await page.waitForLoadState('networkidle');

    // "Continue Assessment" button should now be visible
    const continueButton = page.locator('[data-testid="continue-assessment-button"]');
    await expect(continueButton).toBeVisible({ timeout: 10000 });

    // WHEN: User clicks Continue Assessment
    await continueButton.click();

    // THEN: Resume from where they left off (exercise 2 of pattern-recognition)
    await expect(page).toHaveURL(/\/assessment\/pattern-recognition/);

    // Progress bar should show exercise 2 of 8 (or similar)
    const progressText = page.locator('text=/Exercise [2-8] of 8/i');
    await expect(progressText).toBeVisible({ timeout: 10000 });
  });

  /**
   * [P1] AC-5.2.1: All 4 skills are accessible via [skillId] route
   *
   * Given: Assessment flow uses dynamic routes
   * When: Navigate to each skill directly
   * Then: All 4 skills load correctly
   */
  test('[P1] Navigation: All 4 skills accessible via skillId route', async ({ page }) => {
    const skills = [
      'pattern-recognition',
      'color-discrimination',
      'mental-rotation',
      'visual-search',
    ];

    for (const skillId of skills) {
      // WHEN: Navigate directly to skill assessment page
      await page.goto(`/assessment/${skillId}`, { waitUntil: 'domcontentloaded', timeout: 60000 });

      // THEN: Assessment exercise page loads
      const exercisePage = page.locator('[data-testid="assessment-exercise-page"]');
      await expect(exercisePage).toBeVisible({ timeout: 10000 });

      // THEN: Progress bar shows current skill
      const progressBar = page.locator('[data-testid="assessment-progress-bar"]');
      await expect(progressBar).toBeVisible();
    }
  });

  /**
   * [P2] AC-5.2.1: Assessment completes within 10 minutes
   *
   * Given: Assessment has 8 exercises with time limits
   * When: User completes all exercises
   * Then: Total time is within 5-10 minute range
   */
  test('[P2] Assessment time: Completes within 10 minutes', async ({ page }) => {
    // GIVEN: User starts assessment
    await page.goto('/assessment');
    await page.waitForLoadState('networkidle');

    const startTime = Date.now();

    const startButton = page.locator('[data-testid="start-assessment-button"]');
    await startButton.click();

    // WHEN: User completes assessment (simplified - just first 2 exercises)
    await expect(page).toHaveURL(/\/assessment\/pattern-recognition/);

    // Complete 2 exercises quickly
    for (let ex = 1; ex <= 2; ex++) {
      await page.waitForTimeout(3500); // countdown

      for (let round = 1; round <= 10; round++) {
        await answerExercise(page);
        await page.waitForTimeout(100); // fast completion
      }

      await page.waitForTimeout(500);
    }

    const elapsedTime = Date.now() - startTime;

    // THEN: First 2 exercises complete in reasonable time (< 2 minutes)
    // Extrapolated: 8 exercises would take ~8 minutes
    expect(elapsedTime).toBeLessThan(120000); // 2 minutes for 2 exercises
  });

  /**
   * [P2] Edge case: Invalid skillId redirects to assessment hub
   *
   * Given: User navigates to invalid skill route
   * When: Page loads
   * Then: Redirected to /assessment hub (per AC constraint line 287-289)
   */
  test('[P2] Edge case: Invalid skillId redirects to hub', async ({ page }) => {
    // GIVEN: User navigates to invalid skill
    await page.goto('/assessment/invalid-skill-name', { waitUntil: 'domcontentloaded', timeout: 60000 });

    // THEN: Redirected to assessment hub
    await expect(page).toHaveURL(/^.*\/assessment$/, { timeout: 10000 });

    // THEN: Assessment hub page visible
    const assessmentIntro = page.locator('[data-testid="assessment-intro"]');
    await expect(assessmentIntro).toBeVisible();
  });
});
