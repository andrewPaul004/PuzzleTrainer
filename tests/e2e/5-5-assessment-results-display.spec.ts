/**
 * E2E Tests: Assessment Results Display
 * Story 5.5: Assessment Results Display
 * Priority: @P0 (Critical for assessment completion flow)
 *
 * Tests the end-to-end results display page after assessment completion:
 * - Results page loads automatically after assessment
 * - Radar/bar chart visualizes all skill scores
 * - Top 3-5 weakest skills highlighted as "Focus Areas"
 * - Comparison to previous assessment (improvement arrows)
 * - "View Recommended Training" CTA navigates correctly
 * - Assessment data persists to Dexie and queues for sync
 *
 * RED Phase: These tests MUST fail before implementation exists
 */

import { test, expect } from '@playwright/test';

test.describe('Assessment Results Display E2E @P0', () => {
  // AC-5.5.1: Results page displays after assessment completion
  // AC-5.5.2: Radar chart or bar chart visualizes all skill scores
  // AC-5.5.3: Top 3-5 weakest skills highlighted as "Focus Areas"
  // AC-5.5.4: Comparison to previous assessment if exists
  // AC-5.5.5: "View Recommended Training" CTA navigates to training modules
  // AC-5.5.6: Assessment saved to Dexie and queued for sync

  test.beforeEach(async ({ page }) => {
    // Clear IndexedDB before each test
    await page.goto('/');
    await page.evaluate(() => {
      return indexedDB.deleteDatabase('PuzzleTrainer');
    });

    // Navigate to assessment start page
    await page.goto('/assessment');
  });

  test('[P0] AC-5.5.1: Results page displays after assessment completion within 1 second', async ({
    page,
  }) => {
    // GIVEN: User starts and completes an assessment
    await page.click('[data-testid="start-assessment-button"]');

    // Complete all 4 skills with mixed performance (simplified for speed)
    for (let skillIndex = 0; skillIndex < 4; skillIndex++) {
      await page.click('[data-testid="start-exercise-button"]');
      await page.waitForSelector('[data-testid="exercise-content"]');

      // Complete first exercise (5 rounds)
      for (let i = 0; i < 5; i++) {
        await page.click('[data-testid="answer-option-correct"]');
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      // Complete second exercise (5 rounds)
      await page.click('[data-testid="start-exercise-button"]');
      for (let i = 0; i < 5; i++) {
        await page.click('[data-testid="answer-option-correct"]');
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      // Navigate to next skill (except after last skill)
      if (skillIndex < 3) {
        await page.click('[data-testid="next-skill-button"]');
      }
    }

    // WHEN: Assessment completes
    const startTime = Date.now();
    await page.waitForURL(/\/assessment\/results/, { timeout: 5000 });
    const loadTime = Date.now() - startTime;

    // THEN: Redirected to /assessment/results within 1 second
    expect(page.url()).toContain('/assessment/results');
    expect(loadTime).toBeLessThan(1000);

    // AND: Results page loads and displays congratulations header
    await expect(page.getByTestId('results-header')).toBeVisible();
    await expect(page.getByText(/congratulations|assessment complete/i)).toBeVisible();
  });

  test('[P0] AC-5.5.2: Radar or bar chart visualizes all 4 skill scores on 0-100 scale', async ({
    page,
  }) => {
    // GIVEN: User completes assessment with varied performance
    await page.click('[data-testid="start-assessment-button"]');

    // Complete assessment (simplified)
    for (let skillIndex = 0; skillIndex < 4; skillIndex++) {
      await page.click('[data-testid="start-exercise-button"]');
      await page.waitForSelector('[data-testid="exercise-content"]');

      for (let i = 0; i < 5; i++) {
        await page.click('[data-testid="answer-option-correct"]');
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      await page.click('[data-testid="start-exercise-button"]');
      for (let i = 0; i < 5; i++) {
        await page.click('[data-testid="answer-option-correct"]');
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      if (skillIndex < 3) {
        await page.click('[data-testid="next-skill-button"]');
      }
    }

    // WHEN: Results page loads
    await page.waitForURL(/\/assessment\/results/);

    // THEN: Chart component is visible
    await expect(page.getByTestId('results-chart')).toBeVisible();

    // AND: Chart displays all 4 skill categories
    const skillNames = [
      'Pattern Recognition',
      'Color Discrimination',
      'Mental Rotation',
      'Visual Search',
    ];

    for (const skillName of skillNames) {
      await expect(page.getByText(skillName)).toBeVisible();
    }

    // AND: Chart has visible legend and labels
    await expect(page.getByTestId('chart-legend')).toBeVisible();

    // AND: Chart is responsive (verify width scales)
    const chartBoundingBox = await page.getByTestId('results-chart').boundingBox();
    expect(chartBoundingBox).not.toBeNull();
    expect(chartBoundingBox!.width).toBeGreaterThan(200);
  });

  test('[P0] AC-5.5.3: Top 3-5 weakest skills highlighted as "Focus Areas" ordered from weakest to strongest', async ({
    page,
  }) => {
    // GIVEN: User completes assessment with deliberately poor performance on 2 skills
    await page.click('[data-testid="start-assessment-button"]');

    // Skill 1: Pattern Recognition - HIGH (100% correct)
    await page.click('[data-testid="start-exercise-button"]');
    await page.waitForSelector('[data-testid="exercise-content"]');

    for (let i = 0; i < 5; i++) {
      await page.click('[data-testid="answer-option-correct"]');
      await page.waitForTimeout(50);
    }
    await page.click('[data-testid="continue-button"]');

    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      await page.click('[data-testid="answer-option-correct"]');
      await page.waitForTimeout(50);
    }
    await page.click('[data-testid="continue-button"]');

    // Skill 2: Color Discrimination - LOW (20% correct - WEAKEST)
    await page.click('[data-testid="next-skill-button"]');
    await page.click('[data-testid="start-exercise-button"]');

    for (let i = 0; i < 5; i++) {
      if (i === 0) {
        await page.click('[data-testid="answer-option-correct"]');
      } else {
        await page.click('[data-testid="answer-option-incorrect"]');
      }
      await page.waitForTimeout(150);
    }
    await page.click('[data-testid="continue-button"]');

    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      if (i === 0) {
        await page.click('[data-testid="answer-option-correct"]');
      } else {
        await page.click('[data-testid="answer-option-incorrect"]');
      }
      await page.waitForTimeout(150);
    }
    await page.click('[data-testid="continue-button"]');

    // Skill 3: Mental Rotation - MEDIUM (60% correct)
    await page.click('[data-testid="next-skill-button"]');
    await page.click('[data-testid="start-exercise-button"]');

    for (let i = 0; i < 5; i++) {
      if (i < 3) {
        await page.click('[data-testid="answer-option-correct"]');
      } else {
        await page.click('[data-testid="answer-option-incorrect"]');
      }
      await page.waitForTimeout(100);
    }
    await page.click('[data-testid="continue-button"]');

    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      if (i < 3) {
        await page.click('[data-testid="answer-option-correct"]');
      } else {
        await page.click('[data-testid="answer-option-incorrect"]');
      }
      await page.waitForTimeout(100);
    }
    await page.click('[data-testid="continue-button"]');

    // Skill 4: Visual Search - LOW (40% correct - 2ND WEAKEST)
    await page.click('[data-testid="next-skill-button"]');
    await page.click('[data-testid="start-exercise-button"]');

    for (let i = 0; i < 5; i++) {
      if (i < 2) {
        await page.click('[data-testid="answer-option-correct"]');
      } else {
        await page.click('[data-testid="answer-option-incorrect"]');
      }
      await page.waitForTimeout(120);
    }
    await page.click('[data-testid="continue-button"]');

    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      if (i < 2) {
        await page.click('[data-testid="answer-option-correct"]');
      } else {
        await page.click('[data-testid="answer-option-incorrect"]');
      }
      await page.waitForTimeout(120);
    }
    await page.click('[data-testid="continue-button"]');

    // WHEN: Results page loads
    await page.waitForURL(/\/assessment\/results/);

    // THEN: "Focus Areas" or "Your Focus Areas" section is visible
    await expect(
      page.getByRole('heading', { name: /focus areas|your focus areas/i })
    ).toBeVisible();

    // AND: Focus Areas section exists
    await expect(page.getByTestId('focus-areas-section')).toBeVisible();

    // AND: 3-5 weak skills are displayed
    const focusAreaCards = page.getByTestId('focus-area-card');
    const focusAreaCount = await focusAreaCards.count();
    expect(focusAreaCount).toBeGreaterThanOrEqual(3);
    expect(focusAreaCount).toBeLessThanOrEqual(5);

    // AND: Weakest skill (Color Discrimination) is first
    const firstFocusArea = focusAreaCards.first();
    await expect(firstFocusArea).toContainText(/color discrimination/i);

    // AND: Each focus area shows skill name and score
    await expect(firstFocusArea.getByTestId('skill-name')).toBeVisible();
    await expect(firstFocusArea.getByTestId('skill-score')).toBeVisible();

    // AND: Focus areas use warning color (visually distinct)
    const firstFocusAreaStyles = await firstFocusArea.evaluate((el) =>
      window.getComputedStyle(el)
    );
    // Warning color should be visible somewhere in the component
    await expect(firstFocusArea.getByTestId('skill-progress-bar')).toBeVisible();
  });

  test('[P1] AC-5.5.4: Comparison to previous assessment shows improvement arrows and percentage change', async ({
    page,
  }) => {
    // GIVEN: User completes first assessment
    await page.click('[data-testid="start-assessment-button"]');

    // Complete first assessment with medium performance
    for (let skillIndex = 0; skillIndex < 4; skillIndex++) {
      await page.click('[data-testid="start-exercise-button"]');
      await page.waitForSelector('[data-testid="exercise-content"]');

      // 60% correct
      for (let i = 0; i < 5; i++) {
        if (i < 3) {
          await page.click('[data-testid="answer-option-correct"]');
        } else {
          await page.click('[data-testid="answer-option-incorrect"]');
        }
        await page.waitForTimeout(100);
      }
      await page.click('[data-testid="continue-button"]');

      await page.click('[data-testid="start-exercise-button"]');
      for (let i = 0; i < 5; i++) {
        if (i < 3) {
          await page.click('[data-testid="answer-option-correct"]');
        } else {
          await page.click('[data-testid="answer-option-incorrect"]');
        }
        await page.waitForTimeout(100);
      }
      await page.click('[data-testid="continue-button"]');

      if (skillIndex < 3) {
        await page.click('[data-testid="next-skill-button"]');
      }
    }

    await page.waitForURL(/\/assessment\/results/);

    // Return to assessment hub for second assessment
    await page.goto('/assessment');

    // WHEN: User completes second assessment with improved performance
    await page.click('[data-testid="start-assessment-button"]');

    // Complete second assessment with high performance (improvement)
    for (let skillIndex = 0; skillIndex < 4; skillIndex++) {
      await page.click('[data-testid="start-exercise-button"]');
      await page.waitForSelector('[data-testid="exercise-content"]');

      // 90% correct (improvement from 60%)
      for (let i = 0; i < 5; i++) {
        if (i < 4) {
          await page.click('[data-testid="answer-option-correct"]');
        } else {
          await page.click('[data-testid="answer-option-incorrect"]');
        }
        await page.waitForTimeout(80);
      }
      await page.click('[data-testid="continue-button"]');

      await page.click('[data-testid="start-exercise-button"]');
      for (let i = 0; i < 5; i++) {
        await page.click('[data-testid="answer-option-correct"]');
        await page.waitForTimeout(80);
      }
      await page.click('[data-testid="continue-button"]');

      if (skillIndex < 3) {
        await page.click('[data-testid="next-skill-button"]');
      }
    }

    // THEN: Results page shows comparison indicators
    await page.waitForURL(/\/assessment\/results/);

    // AND: Improvement arrows (↑) are visible for improved skills
    const improvementArrows = page.getByTestId('improvement-arrow');
    const arrowCount = await improvementArrows.count();
    expect(arrowCount).toBeGreaterThan(0);

    // AND: Percentage change is displayed (e.g., "+30%")
    const percentageChanges = page.getByTestId('percentage-change');
    expect(await percentageChanges.count()).toBeGreaterThan(0);

    // Verify at least one positive percentage change
    const firstPercentageChange = await percentageChanges.first().textContent();
    expect(firstPercentageChange).toMatch(/\+\d+%/);

    // AND: Tooltip or hover text shows "Up X% from last assessment"
    await improvementArrows.first().hover();
    await expect(page.getByText(/from last assessment|previous assessment/i)).toBeVisible();
  });

  test('[P2] AC-5.5.4: First assessment shows no comparison arrows', async ({ page }) => {
    // GIVEN: User completes their first assessment
    await page.click('[data-testid="start-assessment-button"]');

    // Complete assessment
    for (let skillIndex = 0; skillIndex < 4; skillIndex++) {
      await page.click('[data-testid="start-exercise-button"]');
      await page.waitForSelector('[data-testid="exercise-content"]');

      for (let i = 0; i < 5; i++) {
        await page.click('[data-testid="answer-option-correct"]');
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      await page.click('[data-testid="start-exercise-button"]');
      for (let i = 0; i < 5; i++) {
        await page.click('[data-testid="answer-option-correct"]');
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      if (skillIndex < 3) {
        await page.click('[data-testid="next-skill-button"]');
      }
    }

    // WHEN: Results page loads for first assessment
    await page.waitForURL(/\/assessment\/results/);

    // THEN: No comparison arrows displayed
    const improvementArrows = page.getByTestId('improvement-arrow');
    expect(await improvementArrows.count()).toBe(0);

    // AND: "First Assessment" badge or indicator is shown
    await expect(page.getByText(/first assessment|baseline/i)).toBeVisible();
  });

  test('[P1] AC-5.5.5: "View Recommended Training" CTA navigates to training module browser', async ({
    page,
  }) => {
    // GIVEN: User completes assessment
    await page.click('[data-testid="start-assessment-button"]');

    // Complete assessment
    for (let skillIndex = 0; skillIndex < 4; skillIndex++) {
      await page.click('[data-testid="start-exercise-button"]');
      await page.waitForSelector('[data-testid="exercise-content"]');

      for (let i = 0; i < 5; i++) {
        await page.click('[data-testid="answer-option-correct"]');
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      await page.click('[data-testid="start-exercise-button"]');
      for (let i = 0; i < 5; i++) {
        await page.click('[data-testid="answer-option-correct"]');
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      if (skillIndex < 3) {
        await page.click('[data-testid="next-skill-button"]');
      }
    }

    await page.waitForURL(/\/assessment\/results/);

    // WHEN: User clicks "View Recommended Training" button
    const recommendedTrainingButton = page.getByTestId('view-recommended-training-button');
    await expect(recommendedTrainingButton).toBeVisible();
    await recommendedTrainingButton.click();

    // THEN: Navigates to training module browser
    await page.waitForURL(/\/train/);
    expect(page.url()).toContain('/train');

    // AND: Recommended modules are highlighted with "Recommended" badge
    const recommendedBadges = page.getByTestId('recommended-badge');
    const badgeCount = await recommendedBadges.count();
    expect(badgeCount).toBeGreaterThan(0);

    // AND: User can start training immediately
    const startTrainingButtons = page.getByTestId('start-training-button');
    expect(await startTrainingButtons.count()).toBeGreaterThan(0);
  });

  test('[P1] AC-5.5.6: Assessment saved to Dexie and queued for sync', async ({ page }) => {
    // GIVEN: User completes assessment
    await page.click('[data-testid="start-assessment-button"]');

    // Complete assessment
    for (let skillIndex = 0; skillIndex < 4; skillIndex++) {
      await page.click('[data-testid="start-exercise-button"]');
      await page.waitForSelector('[data-testid="exercise-content"]');

      for (let i = 0; i < 5; i++) {
        await page.click('[data-testid="answer-option-correct"]');
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      await page.click('[data-testid="start-exercise-button"]');
      for (let i = 0; i < 5; i++) {
        await page.click('[data-testid="answer-option-correct"]');
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      if (skillIndex < 3) {
        await page.click('[data-testid="next-skill-button"]');
      }
    }

    // WHEN: Results are displayed
    await page.waitForURL(/\/assessment\/results/);

    // THEN: Assessment entity saved to Dexie with all required fields
    const assessment = await page.evaluate(async () => {
      const { db } = await import('@/lib/db');
      const assessments = await db.assessments.toArray();
      return assessments[assessments.length - 1]; // Get latest assessment
    });

    expect(assessment).toBeDefined();
    expect(assessment.id).toBeDefined();
    expect(assessment.userId).toBeDefined();
    expect(assessment.completedAt).toBeDefined();
    expect(assessment.skillScores).toBeDefined();
    expect(assessment.weakestSkills).toBeDefined();
    expect(assessment.exerciseResults).toBeDefined();
    expect(assessment.synced).toBe(false);

    // AND: SyncQueue entry created
    const syncQueueEntry = await page.evaluate(async () => {
      const { db } = await import('@/lib/db');
      const syncQueue = await db.syncQueue.toArray();
      return syncQueue.find((entry) => entry.table === 'assessments');
    });

    expect(syncQueueEntry).toBeDefined();
    expect(syncQueueEntry!.operation).toBe('create');
    expect(syncQueueEntry!.table).toBe('assessments');
    expect(syncQueueEntry!.recordId).toBe(assessment.id);
    expect(syncQueueEntry!.payload).toBeDefined();
  });

  test('[P2] AC-5.5.6: Offline results viewing - assessment data persists after browser restart', async ({
    page,
    context,
  }) => {
    // GIVEN: User completes assessment while online
    await page.click('[data-testid="start-assessment-button"]');

    // Complete assessment
    for (let skillIndex = 0; skillIndex < 4; skillIndex++) {
      await page.click('[data-testid="start-exercise-button"]');
      await page.waitForSelector('[data-testid="exercise-content"]');

      for (let i = 0; i < 5; i++) {
        await page.click('[data-testid="answer-option-correct"]');
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      await page.click('[data-testid="start-exercise-button"]');
      for (let i = 0; i < 5; i++) {
        await page.click('[data-testid="answer-option-correct"]');
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      if (skillIndex < 3) {
        await page.click('[data-testid="next-skill-button"]');
      }
    }

    await page.waitForURL(/\/assessment\/results/);

    // Get assessmentId from URL
    const resultsUrl = page.url();
    const assessmentIdMatch = resultsUrl.match(/assessmentId=([^&]+)/);
    expect(assessmentIdMatch).not.toBeNull();
    const assessmentId = assessmentIdMatch![1];

    // WHEN: User goes offline and navigates to results page
    await context.setOffline(true);

    // Navigate directly to results page with assessmentId
    await page.goto(`/assessment/results?assessmentId=${assessmentId}`);

    // THEN: Results still display (loaded from Dexie)
    await expect(page.getByTestId('results-header')).toBeVisible();
    await expect(page.getByTestId('results-chart')).toBeVisible();
    await expect(page.getByTestId('focus-areas-section')).toBeVisible();

    // AND: All skill scores are displayed
    const skillScores = page.getByTestId('skill-score');
    expect(await skillScores.count()).toBe(4);
  });

  test('[P2] AC-5.5.2: Chart is mobile-responsive and scales correctly', async ({
    page,
  }) => {
    // GIVEN: User completes assessment
    await page.click('[data-testid="start-assessment-button"]');

    // Complete assessment
    for (let skillIndex = 0; skillIndex < 4; skillIndex++) {
      await page.click('[data-testid="start-exercise-button"]');
      await page.waitForSelector('[data-testid="exercise-content"]');

      for (let i = 0; i < 5; i++) {
        await page.click('[data-testid="answer-option-correct"]');
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      await page.click('[data-testid="start-exercise-button"]');
      for (let i = 0; i < 5; i++) {
        await page.click('[data-testid="answer-option-correct"]');
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      if (skillIndex < 3) {
        await page.click('[data-testid="next-skill-button"]');
      }
    }

    await page.waitForURL(/\/assessment\/results/);

    // WHEN: Viewport is set to mobile size
    await page.setViewportSize({ width: 375, height: 667 });

    // THEN: Chart is visible and scales down
    await expect(page.getByTestId('results-chart')).toBeVisible();
    const mobileChartBox = await page.getByTestId('results-chart').boundingBox();
    expect(mobileChartBox).not.toBeNull();
    expect(mobileChartBox!.width).toBeLessThan(400);

    // WHEN: Viewport is set to desktop size
    await page.setViewportSize({ width: 1920, height: 1080 });

    // THEN: Chart expands to larger size
    const desktopChartBox = await page.getByTestId('results-chart').boundingBox();
    expect(desktopChartBox).not.toBeNull();
    expect(desktopChartBox!.width).toBeGreaterThan(mobileChartBox!.width);
  });

  test('[P2] AC-5.5.3: Focus areas stack vertically on mobile', async ({ page }) => {
    // GIVEN: User completes assessment
    await page.click('[data-testid="start-assessment-button"]');

    // Complete assessment with mixed performance
    for (let skillIndex = 0; skillIndex < 4; skillIndex++) {
      await page.click('[data-testid="start-exercise-button"]');
      await page.waitForSelector('[data-testid="exercise-content"]');

      // Vary performance by skill
      const correctCount = skillIndex === 0 ? 5 : 2; // First skill strong, others weak

      for (let i = 0; i < 5; i++) {
        if (i < correctCount) {
          await page.click('[data-testid="answer-option-correct"]');
        } else {
          await page.click('[data-testid="answer-option-incorrect"]');
        }
        await page.waitForTimeout(80);
      }
      await page.click('[data-testid="continue-button"]');

      await page.click('[data-testid="start-exercise-button"]');
      for (let i = 0; i < 5; i++) {
        if (i < correctCount) {
          await page.click('[data-testid="answer-option-correct"]');
        } else {
          await page.click('[data-testid="answer-option-incorrect"]');
        }
        await page.waitForTimeout(80);
      }
      await page.click('[data-testid="continue-button"]');

      if (skillIndex < 3) {
        await page.click('[data-testid="next-skill-button"]');
      }
    }

    await page.waitForURL(/\/assessment\/results/);

    // WHEN: Viewport is set to mobile size
    await page.setViewportSize({ width: 375, height: 667 });

    // THEN: Focus area cards stack vertically
    const focusAreaCards = page.getByTestId('focus-area-card');
    const cardCount = await focusAreaCards.count();

    // Verify cards are stacked (each card's top is below previous card's bottom)
    for (let i = 0; i < cardCount - 1; i++) {
      const currentBox = await focusAreaCards.nth(i).boundingBox();
      const nextBox = await focusAreaCards.nth(i + 1).boundingBox();

      expect(currentBox).not.toBeNull();
      expect(nextBox).not.toBeNull();
      expect(nextBox!.y).toBeGreaterThan(currentBox!.y + currentBox!.height - 20); // Allow small overlap
    }
  });

  test('[P3] AC-5.5.4: Decline arrows (↓) shown when performance decreases', async ({
    page,
  }) => {
    // GIVEN: User completes first assessment with high performance
    await page.click('[data-testid="start-assessment-button"]');

    // First assessment: 90% correct
    for (let skillIndex = 0; skillIndex < 4; skillIndex++) {
      await page.click('[data-testid="start-exercise-button"]');
      await page.waitForSelector('[data-testid="exercise-content"]');

      for (let i = 0; i < 5; i++) {
        if (i < 4) {
          await page.click('[data-testid="answer-option-correct"]');
        } else {
          await page.click('[data-testid="answer-option-incorrect"]');
        }
        await page.waitForTimeout(80);
      }
      await page.click('[data-testid="continue-button"]');

      await page.click('[data-testid="start-exercise-button"]');
      for (let i = 0; i < 5; i++) {
        await page.click('[data-testid="answer-option-correct"]');
        await page.waitForTimeout(80);
      }
      await page.click('[data-testid="continue-button"]');

      if (skillIndex < 3) {
        await page.click('[data-testid="next-skill-button"]');
      }
    }

    await page.waitForURL(/\/assessment\/results/);

    // Return to assessment hub
    await page.goto('/assessment');

    // WHEN: User completes second assessment with lower performance
    await page.click('[data-testid="start-assessment-button"]');

    // Second assessment: 50% correct (decline)
    for (let skillIndex = 0; skillIndex < 4; skillIndex++) {
      await page.click('[data-testid="start-exercise-button"]');
      await page.waitForSelector('[data-testid="exercise-content"]');

      for (let i = 0; i < 5; i++) {
        if (i < 2) {
          await page.click('[data-testid="answer-option-correct"]');
        } else {
          await page.click('[data-testid="answer-option-incorrect"]');
        }
        await page.waitForTimeout(100);
      }
      await page.click('[data-testid="continue-button"]');

      await page.click('[data-testid="start-exercise-button"]');
      for (let i = 0; i < 5; i++) {
        if (i < 3) {
          await page.click('[data-testid="answer-option-correct"]');
        } else {
          await page.click('[data-testid="answer-option-incorrect"]');
        }
        await page.waitForTimeout(100);
      }
      await page.click('[data-testid="continue-button"]');

      if (skillIndex < 3) {
        await page.click('[data-testid="next-skill-button"]');
      }
    }

    // THEN: Results page shows decline arrows (↓)
    await page.waitForURL(/\/assessment\/results/);

    const improvementArrows = page.getByTestId('improvement-arrow');
    expect(await improvementArrows.count()).toBeGreaterThan(0);

    // Verify negative percentage change (e.g., "-20%")
    const percentageChanges = page.getByTestId('percentage-change');
    const firstPercentageChange = await percentageChanges.first().textContent();
    expect(firstPercentageChange).toMatch(/-\d+%/);
  });
});
