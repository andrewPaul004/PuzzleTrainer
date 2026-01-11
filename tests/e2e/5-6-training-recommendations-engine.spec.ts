/**
 * E2E Tests: Training Recommendations Engine
 * Story 5.6: Training Recommendations Engine
 * Priority: @P0 (Critical for post-assessment guidance)
 *
 * Tests the end-to-end recommendation system:
 * - Recommendations generated after assessment completion
 * - Recommendations prioritized by skill weakness
 * - Each recommendation includes explanatory context
 * - "Start Training" button navigates to module
 * - Recommendations update when assessment is retaken
 * - Recommendations displayed on multiple pages
 *
 * RED Phase: These tests MUST fail before implementation exists
 */

import { test, expect } from '@playwright/test';

test.describe('Training Recommendations Engine E2E @P0', () => {
  // AC-5.6.1: Recommendations generated after assessment completion
  // AC-5.6.2: Recommendations prioritized by skill weakness
  // AC-5.6.3: Each recommendation includes explanatory context
  // AC-5.6.4: "Start Training" button per recommendation navigates to module
  // AC-5.6.5: Recommendations update when assessment is retaken
  // AC-5.6.6: Recommendations displayed on multiple pages

  test.beforeEach(async ({ page }) => {
    // Clear IndexedDB before each test
    await page.goto('/');
    await page.evaluate(() => {
      return indexedDB.deleteDatabase('PuzzleTrainer');
    });

    // Navigate to assessment start page
    await page.goto('/assessment');
  });

  test('[P0] AC-5.6.1: Recommendations generated after assessment with weakest skills first', async ({
    page,
  }) => {
    // GIVEN: User completes assessment with varied skill performance
    await page.click('[data-testid="start-assessment-button"]');

    // Complete all 4 skills with intentionally varied performance
    // Skill 1: Pattern Recognition - 80% (good)
    await page.click('[data-testid="start-exercise-button"]');
    await page.waitForSelector('[data-testid="exercise-content"]');
    for (let i = 0; i < 5; i++) {
      await page.click('[data-testid="answer-option-correct"]');
      await page.waitForTimeout(50);
    }
    await page.click('[data-testid="continue-button"]');

    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      if (i === 0) {
        await page.click('[data-testid="answer-option-incorrect"]');
      } else {
        await page.click('[data-testid="answer-option-correct"]');
      }
      await page.waitForTimeout(50);
    }
    await page.click('[data-testid="continue-button"]');
    await page.click('[data-testid="next-skill-button"]');

    // Skill 2: Color Discrimination - 40% (weakest)
    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      if (i < 3) {
        await page.click('[data-testid="answer-option-incorrect"]');
      } else {
        await page.click('[data-testid="answer-option-correct"]');
      }
      await page.waitForTimeout(50);
    }
    await page.click('[data-testid="continue-button"]');

    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      if (i < 3) {
        await page.click('[data-testid="answer-option-incorrect"]');
      } else {
        await page.click('[data-testid="answer-option-correct"]');
      }
      await page.waitForTimeout(50);
    }
    await page.click('[data-testid="continue-button"]');
    await page.click('[data-testid="next-skill-button"]');

    // Skill 3: Mental Rotation - 90% (best)
    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      await page.click('[data-testid="answer-option-correct"]');
      await page.waitForTimeout(50);
    }
    await page.click('[data-testid="continue-button"]');

    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      if (i === 0) {
        await page.click('[data-testid="answer-option-incorrect"]');
      } else {
        await page.click('[data-testid="answer-option-correct"]');
      }
      await page.waitForTimeout(50);
    }
    await page.click('[data-testid="continue-button"]');
    await page.click('[data-testid="next-skill-button"]');

    // Skill 4: Visual Search - 55% (second weakest)
    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      if (i < 2) {
        await page.click('[data-testid="answer-option-incorrect"]');
      } else {
        await page.click('[data-testid="answer-option-correct"]');
      }
      await page.waitForTimeout(50);
    }
    await page.click('[data-testid="continue-button"]');

    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      if (i < 2) {
        await page.click('[data-testid="answer-option-incorrect"]');
      } else {
        await page.click('[data-testid="answer-option-correct"]');
      }
      await page.waitForTimeout(50);
    }
    await page.click('[data-testid="continue-button"]');

    // WHEN: Assessment completes and redirects to results
    await page.waitForURL(/\/assessment\/results/, { timeout: 10000 });

    // THEN: "Recommended Training" section is visible
    await expect(page.getByTestId('recommended-training-section')).toBeVisible();

    // AND: Section header displays "Recommended Training" or similar
    await expect(
      page.getByTestId('recommended-training-header')
    ).toContainText(/recommended training|training recommendations/i);

    // AND: At least 3 recommendation cards are displayed
    const recommendationCards = page.getByTestId('recommendation-card');
    await expect(recommendationCards).toHaveCount(3, { timeout: 5000 });

    // AND: Recommendations match weakest skills (Color Discrimination first)
    const firstRecommendation = recommendationCards.nth(0);
    await expect(firstRecommendation.getByTestId('module-name')).toContainText(
      /color discrimination/i
    );

    // AND: Second recommendation matches second weakest skill (Visual Search)
    const secondRecommendation = recommendationCards.nth(1);
    await expect(secondRecommendation.getByTestId('module-name')).toContainText(
      /visual search/i
    );
  });

  test('[P0] AC-5.6.3: Each recommendation includes module name, skill targeted, and personalized reason', async ({
    page,
  }) => {
    // GIVEN: User completes assessment
    await page.click('[data-testid="start-assessment-button"]');

    // Complete assessment with varied performance (simplified)
    for (let skillIndex = 0; skillIndex < 4; skillIndex++) {
      await page.click('[data-testid="start-exercise-button"]');
      await page.waitForSelector('[data-testid="exercise-content"]');

      // Skill 0: Good performance (80%)
      // Skill 1: Poor performance (40%)
      // Skill 2: Excellent performance (90%)
      // Skill 3: Moderate performance (60%)
      const correctCount = [4, 2, 5, 3][skillIndex];

      for (let i = 0; i < 5; i++) {
        if (i < correctCount) {
          await page.click('[data-testid="answer-option-correct"]');
        } else {
          await page.click('[data-testid="answer-option-incorrect"]');
        }
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      await page.click('[data-testid="start-exercise-button"]');
      for (let i = 0; i < 5; i++) {
        if (i < correctCount) {
          await page.click('[data-testid="answer-option-correct"]');
        } else {
          await page.click('[data-testid="answer-option-incorrect"]');
        }
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      if (skillIndex < 3) {
        await page.click('[data-testid="next-skill-button"]');
      }
    }

    // WHEN: Results page loads
    await page.waitForURL(/\/assessment\/results/, { timeout: 10000 });

    // THEN: First recommendation card includes all required elements
    const firstRecommendation = page.getByTestId('recommendation-card').nth(0);

    // AND: Module name is displayed
    await expect(firstRecommendation.getByTestId('module-name')).toBeVisible();

    // AND: Skill targeted is displayed
    await expect(firstRecommendation.getByTestId('skill-targeted')).toBeVisible();

    // AND: Personalized reason includes score percentage
    const reason = firstRecommendation.getByTestId('recommendation-reason');
    await expect(reason).toBeVisible();
    await expect(reason).toContainText(/%/); // Contains percentage symbol

    // AND: Reason mentions "your" or "you" (personalized)
    await expect(reason).toContainText(/your|you/i);

    // AND: Reason is encouraging (not discouraging)
    // Should not contain negative words like "poor", "bad", "failed"
    const reasonText = await reason.textContent();
    expect(reasonText?.toLowerCase()).not.toContain('poor');
    expect(reasonText?.toLowerCase()).not.toContain('bad');
    expect(reasonText?.toLowerCase()).not.toContain('failed');
  });

  test('[P0] AC-5.6.4: "Start Training" button navigates to correct training module', async ({
    page,
  }) => {
    // GIVEN: User completes assessment and sees recommendations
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

    await page.waitForURL(/\/assessment\/results/, { timeout: 10000 });

    // WHEN: User clicks "Start Training" button on first recommendation
    const firstRecommendation = page.getByTestId('recommendation-card').nth(0);
    await firstRecommendation.getByTestId('start-training-button').click();

    // THEN: Navigated to /train/[moduleId] route
    await page.waitForURL(/\/train\/[a-z-]+/, { timeout: 5000 });
    expect(page.url()).toMatch(/\/train\/[a-z-]+/);

    // AND: Training module page loads successfully
    await expect(page.getByTestId('training-module-content')).toBeVisible({
      timeout: 5000,
    });
  });

  test('[P1] AC-5.6.6: Recommendations displayed on dashboard (top 3)', async ({
    page,
  }) => {
    // GIVEN: User completes assessment with recommendations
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

    await page.waitForURL(/\/assessment\/results/, { timeout: 10000 });

    // WHEN: User navigates to dashboard
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');

    // THEN: "Recommended for You" section is visible
    await expect(
      page.getByTestId('dashboard-recommendations-section')
    ).toBeVisible();

    // AND: Top 3 recommendations are displayed
    const dashboardRecommendations = page.getByTestId(
      'dashboard-recommendation-card'
    );
    const count = await dashboardRecommendations.count();
    expect(count).toBeGreaterThanOrEqual(1);
    expect(count).toBeLessThanOrEqual(3);

    // AND: Each recommendation has "Start Training" button
    for (let i = 0; i < count; i++) {
      await expect(
        dashboardRecommendations.nth(i).getByTestId('start-training-button')
      ).toBeVisible();
    }
  });

  test('[P1] AC-5.6.6: "Recommended" badges displayed on training browser', async ({
    page,
  }) => {
    // GIVEN: User completes assessment with recommendations
    await page.click('[data-testid="start-assessment-button"]');

    // Complete assessment with varied performance
    // Intentionally make skill 1 (Color Discrimination) weakest
    for (let skillIndex = 0; skillIndex < 4; skillIndex++) {
      await page.click('[data-testid="start-exercise-button"]');
      await page.waitForSelector('[data-testid="exercise-content"]');

      const correctCount = skillIndex === 1 ? 2 : 4; // Skill 1 worst (40%)

      for (let i = 0; i < 5; i++) {
        if (i < correctCount) {
          await page.click('[data-testid="answer-option-correct"]');
        } else {
          await page.click('[data-testid="answer-option-incorrect"]');
        }
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      await page.click('[data-testid="start-exercise-button"]');
      for (let i = 0; i < 5; i++) {
        if (i < correctCount) {
          await page.click('[data-testid="answer-option-correct"]');
        } else {
          await page.click('[data-testid="answer-option-incorrect"]');
        }
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      if (skillIndex < 3) {
        await page.click('[data-testid="next-skill-button"]');
      }
    }

    await page.waitForURL(/\/assessment\/results/, { timeout: 10000 });

    // WHEN: User navigates to training browser
    await page.goto('/train');
    await page.waitForLoadState('networkidle');

    // THEN: At least one skill card has "Recommended" badge
    const recommendedBadges = page.getByTestId('recommended-badge');
    await expect(recommendedBadges.first()).toBeVisible({ timeout: 5000 });

    // AND: Badge text says "Recommended" or "Recommended for You"
    await expect(recommendedBadges.first()).toContainText(/recommended/i);
  });

  test('[P2] AC-5.6.5: Recommendations update when assessment is retaken', async ({
    page,
  }) => {
    // GIVEN: User completes first assessment with skill 1 weakest
    await page.click('[data-testid="start-assessment-button"]');

    // First assessment: Make Color Discrimination (skill 1) weakest
    for (let skillIndex = 0; skillIndex < 4; skillIndex++) {
      await page.click('[data-testid="start-exercise-button"]');
      await page.waitForSelector('[data-testid="exercise-content"]');

      const correctCount = skillIndex === 1 ? 2 : 4; // Skill 1 worst (40%)

      for (let i = 0; i < 5; i++) {
        if (i < correctCount) {
          await page.click('[data-testid="answer-option-correct"]');
        } else {
          await page.click('[data-testid="answer-option-incorrect"]');
        }
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      await page.click('[data-testid="start-exercise-button"]');
      for (let i = 0; i < 5; i++) {
        if (i < correctCount) {
          await page.click('[data-testid="answer-option-correct"]');
        } else {
          await page.click('[data-testid="answer-option-incorrect"]');
        }
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      if (skillIndex < 3) {
        await page.click('[data-testid="next-skill-button"]');
      }
    }

    await page.waitForURL(/\/assessment\/results/, { timeout: 10000 });

    // Capture first recommendation (Color Discrimination should be first)
    const firstRecommendationBefore = await page
      .getByTestId('recommendation-card')
      .nth(0)
      .getByTestId('module-name')
      .textContent();

    // WHEN: User retakes assessment with different performance (skill 3 weakest)
    await page.goto('/assessment');
    await page.click('[data-testid="start-assessment-button"]');

    // Second assessment: Make Visual Search (skill 3) weakest
    for (let skillIndex = 0; skillIndex < 4; skillIndex++) {
      await page.click('[data-testid="start-exercise-button"]');
      await page.waitForSelector('[data-testid="exercise-content"]');

      const correctCount = skillIndex === 3 ? 2 : 4; // Skill 3 worst (40%)

      for (let i = 0; i < 5; i++) {
        if (i < correctCount) {
          await page.click('[data-testid="answer-option-correct"]');
        } else {
          await page.click('[data-testid="answer-option-incorrect"]');
        }
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      await page.click('[data-testid="start-exercise-button"]');
      for (let i = 0; i < 5; i++) {
        if (i < correctCount) {
          await page.click('[data-testid="answer-option-correct"]');
        } else {
          await page.click('[data-testid="answer-option-incorrect"]');
        }
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      if (skillIndex < 3) {
        await page.click('[data-testid="next-skill-button"]');
      }
    }

    await page.waitForURL(/\/assessment\/results/, { timeout: 10000 });

    // THEN: Recommendations have changed
    const firstRecommendationAfter = await page
      .getByTestId('recommendation-card')
      .nth(0)
      .getByTestId('module-name')
      .textContent();

    // AND: New recommendations reflect current weakest skills (Visual Search first)
    expect(firstRecommendationAfter).toContain('Visual Search');
    expect(firstRecommendationAfter).not.toEqual(firstRecommendationBefore);

    // AND: Training browser badges update
    await page.goto('/train');
    await page.waitForLoadState('networkidle');

    // Visual Search module should now have "Recommended" badge
    const visualSearchCard = page.getByTestId('skill-card-visual-search');
    await expect(visualSearchCard.getByTestId('recommended-badge')).toBeVisible();
  });

  test('[P2] AC-5.6.2: Recommendations prioritized by skill weakness (deterministic)', async ({
    page,
  }) => {
    // GIVEN: User completes assessment with known skill scores
    await page.click('[data-testid="start-assessment-button"]');

    // Create specific skill distribution:
    // Skill 0: Pattern Recognition = 78% (2nd weakest)
    // Skill 1: Color Discrimination = 42% (weakest)
    // Skill 2: Mental Rotation = 90% (best)
    // Skill 3: Visual Search = 60% (3rd weakest)

    const skillCorrectCounts = [
      [4, 4], // Pattern Recognition: 80%
      [2, 2], // Color Discrimination: 40%
      [5, 5], // Mental Rotation: 100%
      [3, 3], // Visual Search: 60%
    ];

    for (let skillIndex = 0; skillIndex < 4; skillIndex++) {
      // First exercise
      await page.click('[data-testid="start-exercise-button"]');
      await page.waitForSelector('[data-testid="exercise-content"]');

      for (let i = 0; i < 5; i++) {
        if (i < skillCorrectCounts[skillIndex][0]) {
          await page.click('[data-testid="answer-option-correct"]');
        } else {
          await page.click('[data-testid="answer-option-incorrect"]');
        }
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      // Second exercise
      await page.click('[data-testid="start-exercise-button"]');
      for (let i = 0; i < 5; i++) {
        if (i < skillCorrectCounts[skillIndex][1]) {
          await page.click('[data-testid="answer-option-correct"]');
        } else {
          await page.click('[data-testid="answer-option-incorrect"]');
        }
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      if (skillIndex < 3) {
        await page.click('[data-testid="next-skill-button"]');
      }
    }

    // WHEN: Results page loads
    await page.waitForURL(/\/assessment\/results/, { timeout: 10000 });

    // THEN: First recommendation is weakest skill (Color Discrimination)
    const firstCard = page.getByTestId('recommendation-card').nth(0);
    await expect(firstCard.getByTestId('module-name')).toContainText(
      /color discrimination/i
    );

    // AND: Second recommendation is second weakest (Visual Search)
    const secondCard = page.getByTestId('recommendation-card').nth(1);
    await expect(secondCard.getByTestId('module-name')).toContainText(
      /visual search/i
    );

    // AND: Third recommendation is third weakest (Pattern Recognition)
    const thirdCard = page.getByTestId('recommendation-card').nth(2);
    await expect(thirdCard.getByTestId('module-name')).toContainText(
      /pattern recognition/i
    );

    // AND: Priority order is deterministic (reload and verify same order)
    await page.reload();
    await page.waitForLoadState('networkidle');

    const firstCardAfterReload = page.getByTestId('recommendation-card').nth(0);
    await expect(firstCardAfterReload.getByTestId('module-name')).toContainText(
      /color discrimination/i
    );
  });

  test('[P2] AC-5.6.6: Recommendations persist across sessions', async ({
    page,
    context,
  }) => {
    // GIVEN: User completes assessment with recommendations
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

    await page.waitForURL(/\/assessment\/results/, { timeout: 10000 });

    // Verify recommendations visible
    await expect(page.getByTestId('recommended-training-section')).toBeVisible();

    // WHEN: User simulates browser restart (close and reopen page)
    await page.close();
    const newPage = await context.newPage();
    await newPage.goto('/assessment/results');
    await newPage.waitForLoadState('networkidle');

    // THEN: Recommendations are still visible (loaded from Dexie)
    await expect(
      newPage.getByTestId('recommended-training-section')
    ).toBeVisible({ timeout: 5000 });

    // AND: Recommendation cards display correctly
    const recommendationCards = newPage.getByTestId('recommendation-card');
    await expect(recommendationCards).toHaveCount(3, { timeout: 5000 });
  });
});
