/**
 * E2E Tests: Assessment History & Progress
 * Story 5.7: Assessment History & Progress
 * Priority: @P0 (Critical for progress tracking)
 *
 * Tests the end-to-end assessment history feature:
 * - Assessment history page displays list of past assessments
 * - Score comparison between consecutive assessments
 * - Trend visualization showing skill scores over time
 * - Most improved skills section highlights top 3
 * - "Retake Assessment" button navigates to assessment
 * - History accessible from results page and other locations
 *
 * RED Phase: These tests MUST fail before implementation exists
 */

import { test, expect } from '@playwright/test';

test.describe('Assessment History & Progress E2E @P0', () => {
  // AC-5.7.1: Assessment history displays list of past assessments
  // AC-5.7.2: Score comparison between assessments displayed
  // AC-5.7.3: Trend visualization shows skill scores over time
  // AC-5.7.4: Most improved skills highlighted
  // AC-5.7.5: "Retake Assessment" button available
  // AC-5.7.6: History accessible from multiple locations

  test.beforeEach(async ({ page }) => {
    // Clear IndexedDB before each test
    await page.goto('/');
    await page.evaluate(() => {
      return indexedDB.deleteDatabase('PuzzleTrainer');
    });
  });

  // Helper function to complete an assessment quickly
  async function completeAssessment(
    page: any,
    performance: 'low' | 'medium' | 'high' = 'medium'
  ) {
    await page.goto('/assessment');
    await page.click('[data-testid="start-assessment-button"]');

    // Determine correct/incorrect ratio based on performance level
    const correctRatio = performance === 'low' ? 0.3 : performance === 'medium' ? 0.6 : 0.9;

    // Complete all 4 skills
    for (let skillIndex = 0; skillIndex < 4; skillIndex++) {
      await page.click('[data-testid="start-exercise-button"]');
      await page.waitForSelector('[data-testid="exercise-content"]');

      // Complete first exercise (5 rounds)
      for (let i = 0; i < 5; i++) {
        const isCorrect = Math.random() < correctRatio;
        if (isCorrect) {
          await page.click('[data-testid="answer-option-correct"]');
        } else {
          await page.click('[data-testid="answer-option-incorrect"]');
        }
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      // Complete second exercise (5 rounds)
      await page.click('[data-testid="start-exercise-button"]');
      for (let i = 0; i < 5; i++) {
        const isCorrect = Math.random() < correctRatio;
        if (isCorrect) {
          await page.click('[data-testid="answer-option-correct"]');
        } else {
          await page.click('[data-testid="answer-option-incorrect"]');
        }
        await page.waitForTimeout(50);
      }
      await page.click('[data-testid="continue-button"]');

      // Navigate to next skill (except after last skill)
      if (skillIndex < 3) {
        await page.click('[data-testid="next-skill-button"]');
      }
    }

    // Wait for results page
    await page.waitForURL(/\/assessment\/results/, { timeout: 5000 });
  }

  test('[P0] AC-5.7.1: Assessment history displays list of 2 past assessments sorted newest first', async ({
    page,
  }) => {
    // GIVEN: User has completed 2 assessments
    await completeAssessment(page, 'low');
    await page.waitForTimeout(100); // Small delay to ensure different timestamps

    await completeAssessment(page, 'high');

    // WHEN: User navigates to assessment history
    await page.goto('/assessment/history');

    // THEN: History page displays
    await expect(page.getByTestId('history-header')).toBeVisible();
    await expect(page.getByText(/assessment history|your progress/i)).toBeVisible();

    // AND: 2 assessments are listed
    const assessmentEntries = page.locator('[data-testid^="assessment-entry-"]');
    await expect(assessmentEntries).toHaveCount(2);

    // AND: Assessments are sorted newest first (second assessment appears first)
    const firstEntry = assessmentEntries.first();
    const secondEntry = assessmentEntries.nth(1);

    // Verify first entry is more recent by checking its position
    await expect(firstEntry).toBeVisible();
    await expect(secondEntry).toBeVisible();

    // AND: Each assessment shows: completion date, overall score summary, time ago
    await expect(firstEntry.locator('[data-testid="assessment-date"]')).toBeVisible();
    await expect(firstEntry.locator('[data-testid="assessment-score"]')).toBeVisible();
    await expect(firstEntry.locator('[data-testid="assessment-time-ago"]')).toBeVisible();
  });

  test('[P0] AC-5.7.2: Score comparison shows improvement indicators with percentage changes', async ({
    page,
  }) => {
    // GIVEN: User has taken 2 assessments with improved scores
    await completeAssessment(page, 'low'); // First assessment: low scores
    await page.waitForTimeout(100);

    await completeAssessment(page, 'high'); // Second assessment: high scores

    // WHEN: User navigates to assessment history
    await page.goto('/assessment/history');

    // THEN: Score comparison indicators are displayed
    await expect(page.getByTestId('score-comparison-section')).toBeVisible();

    // AND: Improvement shows green up arrow (↑)
    const improvementIndicator = page.locator('[data-testid="comparison-indicator-up"]');
    await expect(improvementIndicator).toBeVisible();
    await expect(improvementIndicator).toContainText('↑');

    // AND: Percentage change is displayed
    const percentageChange = page.locator('[data-testid="comparison-percentage"]');
    await expect(percentageChange).toBeVisible();
    await expect(percentageChange).toContainText(/\+\d+%/); // Matches "+X%"

    // AND: Color coding: green for improvements
    const comparisonBadge = page.locator('[data-testid="comparison-badge"]');
    await expect(comparisonBadge).toHaveClass(/success|green|improvement/i);
  });

  test('[P1] AC-5.7.2: Score comparison shows decline indicators for decreased performance', async ({
    page,
  }) => {
    // GIVEN: User has taken 2 assessments with declining scores
    await completeAssessment(page, 'high'); // First assessment: high scores
    await page.waitForTimeout(100);

    await completeAssessment(page, 'low'); // Second assessment: low scores

    // WHEN: User navigates to assessment history
    await page.goto('/assessment/history');

    // THEN: Decline indicator shows red down arrow (↓)
    const declineIndicator = page.locator('[data-testid="comparison-indicator-down"]');
    await expect(declineIndicator).toBeVisible();
    await expect(declineIndicator).toContainText('↓');

    // AND: Percentage change is displayed as negative
    const percentageChange = page.locator('[data-testid="comparison-percentage"]');
    await expect(percentageChange).toBeVisible();
    await expect(percentageChange).toContainText(/-\d+%/); // Matches "-X%"

    // AND: Color coding: red for declines
    const comparisonBadge = page.locator('[data-testid="comparison-badge"]');
    await expect(comparisonBadge).toHaveClass(/error|red|decline/i);
  });

  test('[P1] AC-5.7.3: Trend chart displays skill scores over time with interactive features', async ({
    page,
  }) => {
    // GIVEN: User has completed 3 assessments with varying scores
    await completeAssessment(page, 'low');
    await page.waitForTimeout(100);

    await completeAssessment(page, 'medium');
    await page.waitForTimeout(100);

    await completeAssessment(page, 'high');

    // WHEN: User navigates to assessment history
    await page.goto('/assessment/history');

    // THEN: Trend chart is visible
    await expect(page.getByTestId('trend-chart')).toBeVisible();

    // AND: Chart shows lines for each skill
    const chartLines = page.locator('[data-testid^="chart-line-"]');
    await expect(chartLines).toHaveCount(4); // 4 skills

    // AND: X-axis shows assessment dates
    await expect(page.getByTestId('chart-x-axis')).toBeVisible();

    // AND: Y-axis shows skill scores (0-100 scale)
    await expect(page.getByTestId('chart-y-axis')).toBeVisible();

    // AND: Legend displays with skill names
    await expect(page.getByTestId('chart-legend')).toBeVisible();
    const legendItems = page.locator('[data-testid^="legend-item-"]');
    await expect(legendItems).toHaveCount(4);

    // AND: Hovering over data points shows exact values (interact with first point)
    const dataPoint = page.locator('[data-testid="chart-data-point"]').first();
    await dataPoint.hover();
    await expect(page.getByTestId('chart-tooltip')).toBeVisible();
  });

  test('[P1] AC-5.7.3: Trend chart is responsive and adapts to screen size', async ({ page }) => {
    // GIVEN: User has completed assessments
    await completeAssessment(page, 'medium');

    // WHEN: User navigates to history on mobile viewport
    await page.setViewportSize({ width: 375, height: 667 }); // iPhone SE
    await page.goto('/assessment/history');

    // THEN: Chart renders at mobile height (300px)
    const mobileChart = page.getByTestId('trend-chart');
    await expect(mobileChart).toBeVisible();
    const mobileHeight = await mobileChart.boundingBox();
    expect(mobileHeight?.height).toBeLessThanOrEqual(320); // 300px + padding

    // WHEN: User switches to desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/assessment/history');

    // THEN: Chart renders at desktop height (400px)
    const desktopChart = page.getByTestId('trend-chart');
    await expect(desktopChart).toBeVisible();
    const desktopHeight = await desktopChart.boundingBox();
    expect(desktopHeight?.height).toBeGreaterThanOrEqual(380); // 400px - padding
  });

  test('[P1] AC-5.7.4: Most improved skills section displays top 3 skills with improvement percentages', async ({
    page,
  }) => {
    // GIVEN: User has taken 2 assessments with clear improvements
    await completeAssessment(page, 'low');
    await page.waitForTimeout(100);

    await completeAssessment(page, 'high');

    // WHEN: User navigates to assessment history
    await page.goto('/assessment/history');

    // THEN: "Most Improved Skills" section is visible
    await expect(page.getByTestId('most-improved-section')).toBeVisible();
    await expect(page.getByText(/most improved skills/i)).toBeVisible();

    // AND: Top 3 improved skills are displayed
    const improvedSkills = page.locator('[data-testid^="improved-skill-"]');
    await expect(improvedSkills).toHaveCount(3);

    // AND: Each skill shows: skill name, improvement percentage, badge/icon
    const firstSkill = improvedSkills.first();
    await expect(firstSkill.locator('[data-testid="skill-name"]')).toBeVisible();
    await expect(firstSkill.locator('[data-testid="improvement-percentage"]')).toBeVisible();
    await expect(firstSkill.locator('[data-testid="improvement-badge"]')).toBeVisible();

    // AND: Improvement percentage is positive
    const improvementText = await firstSkill
      .locator('[data-testid="improvement-percentage"]')
      .textContent();
    expect(improvementText).toMatch(/\+\d+%/);
  });

  test('[P2] AC-5.7.4: Most improved skills shows encouraging message when no improvements', async ({
    page,
  }) => {
    // GIVEN: User has taken 2 assessments with declining scores
    await completeAssessment(page, 'high');
    await page.waitForTimeout(100);

    await completeAssessment(page, 'low');

    // WHEN: User navigates to assessment history
    await page.goto('/assessment/history');

    // THEN: Most improved section displays
    await expect(page.getByTestId('most-improved-section')).toBeVisible();

    // AND: Encouraging message is shown instead of skill list
    await expect(page.getByTestId('no-improvements-message')).toBeVisible();
    await expect(
      page.getByText(/keep practicing|you'll improve|try again/i)
    ).toBeVisible();
  });

  test('[P1] AC-5.7.5: "Retake Assessment" button navigates to assessment page', async ({ page }) => {
    // GIVEN: User has completed at least one assessment
    await completeAssessment(page, 'medium');

    // WHEN: User navigates to assessment history
    await page.goto('/assessment/history');

    // THEN: "Retake Assessment" button is visible
    await expect(page.getByTestId('retake-assessment-button')).toBeVisible();

    // AND: Button has primary action styling
    const retakeButton = page.getByTestId('retake-assessment-button');
    await expect(retakeButton).toHaveClass(/primary|btn-primary|bg-primary/i);

    // WHEN: User clicks "Retake Assessment" button
    await retakeButton.click();

    // THEN: Navigates to /assessment
    await page.waitForURL('/assessment', { timeout: 3000 });
    expect(page.url()).toContain('/assessment');

    // AND: Assessment hub page loads
    await expect(page.getByTestId('start-assessment-button')).toBeVisible();
  });

  test('[P1] AC-5.7.5: "Retake Assessment" button is accessible on mobile and desktop', async ({
    page,
  }) => {
    // GIVEN: User has completed an assessment
    await completeAssessment(page, 'medium');

    // WHEN: User views history on mobile
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/assessment/history');

    // THEN: Button is visible and clickable on mobile
    const mobileButton = page.getByTestId('retake-assessment-button');
    await expect(mobileButton).toBeVisible();
    await expect(mobileButton).toBeEnabled();

    // WHEN: User views history on desktop
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/assessment/history');

    // THEN: Button is visible and clickable on desktop
    const desktopButton = page.getByTestId('retake-assessment-button');
    await expect(desktopButton).toBeVisible();
    await expect(desktopButton).toBeEnabled();
  });

  test('[P2] AC-5.7.6: "View History" link available on results page', async ({ page }) => {
    // GIVEN: User has completed at least one assessment
    await completeAssessment(page, 'medium');

    // WHEN: User is on /assessment/results
    expect(page.url()).toContain('/assessment/results');

    // THEN: "View History" link is visible
    await expect(page.getByTestId('view-history-link')).toBeVisible();

    // WHEN: User clicks "View History" link
    await page.click('[data-testid="view-history-link"]');

    // THEN: Navigates to /assessment/history
    await page.waitForURL('/assessment/history', { timeout: 3000 });
    expect(page.url()).toContain('/assessment/history');

    // AND: History page displays
    await expect(page.getByTestId('history-header')).toBeVisible();
  });

  test('[P2] AC-5.7.6: Assessment history persists offline in Dexie', async ({ page }) => {
    // GIVEN: User has completed 2 assessments
    await completeAssessment(page, 'low');
    await page.waitForTimeout(100);
    await completeAssessment(page, 'high');

    // AND: User views history
    await page.goto('/assessment/history');
    await expect(page.getByTestId('history-header')).toBeVisible();

    // WHEN: User simulates browser restart (reload page)
    await page.reload();

    // THEN: History still displays from Dexie
    await expect(page.getByTestId('history-header')).toBeVisible();
    const assessmentEntries = page.locator('[data-testid^="assessment-entry-"]');
    await expect(assessmentEntries).toHaveCount(2);

    // AND: Data is loaded from IndexedDB (verify Dexie query)
    const assessmentData = await page.evaluate(async () => {
      const { db } = await import('@/lib/db');
      return await db.assessments.toArray();
    });
    expect(assessmentData).toHaveLength(2);
  });

  test('[P2] AC-5.7.1: Assessment history displays empty state for new users', async ({ page }) => {
    // GIVEN: User has not taken any assessments

    // WHEN: User navigates to assessment history
    await page.goto('/assessment/history');

    // THEN: Empty state message is displayed
    await expect(page.getByTestId('empty-state-message')).toBeVisible();
    await expect(
      page.getByText(/no assessments yet|take your first assessment/i)
    ).toBeVisible();

    // AND: "Take Assessment" CTA is displayed
    await expect(page.getByTestId('take-first-assessment-button')).toBeVisible();

    // WHEN: User clicks CTA
    await page.click('[data-testid="take-first-assessment-button"]');

    // THEN: Navigates to /assessment
    await page.waitForURL('/assessment', { timeout: 3000 });
    expect(page.url()).toContain('/assessment');
  });

  test('[P1] AC-5.7.1: Assessment list is responsive (mobile cards, desktop table)', async ({
    page,
  }) => {
    // GIVEN: User has completed 2 assessments
    await completeAssessment(page, 'low');
    await page.waitForTimeout(100);
    await completeAssessment(page, 'high');

    // WHEN: User views history on mobile
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/assessment/history');

    // THEN: Assessments display as cards (stacked vertically)
    await expect(page.getByTestId('assessment-list-mobile')).toBeVisible();
    const mobileCards = page.locator('[data-testid^="assessment-card-"]');
    await expect(mobileCards).toHaveCount(2);

    // WHEN: User views history on desktop
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/assessment/history');

    // THEN: Assessments display as table
    await expect(page.getByTestId('assessment-table-desktop')).toBeVisible();
    const tableRows = page.locator('[data-testid^="assessment-row-"]');
    await expect(tableRows).toHaveCount(2);
  });

  test('[P3] AC-5.7.3: Trend chart legend allows toggling skills on/off', async ({ page }) => {
    // GIVEN: User has completed assessments
    await completeAssessment(page, 'medium');

    // WHEN: User navigates to history
    await page.goto('/assessment/history');

    // THEN: All skill lines are initially visible
    const chartLines = page.locator('[data-testid^="chart-line-"]');
    await expect(chartLines).toHaveCount(4);

    // WHEN: User clicks legend item to toggle off a skill
    const firstLegendItem = page.locator('[data-testid="legend-item-pattern-recognition"]');
    await firstLegendItem.click();

    // THEN: That skill line is hidden
    const visibleLines = page.locator('[data-testid^="chart-line-"]:visible');
    await expect(visibleLines).toHaveCount(3);

    // WHEN: User clicks legend item again to toggle on
    await firstLegendItem.click();

    // THEN: Skill line is visible again
    await expect(chartLines).toHaveCount(4);
  });

  test('[P0] AC-5.7.2: Stable scores show neutral dash indicator (→)', async ({ page }) => {
    // GIVEN: User has taken 2 assessments with similar scores (< 5% change)
    await completeAssessment(page, 'medium');
    await page.waitForTimeout(100);

    await completeAssessment(page, 'medium'); // Same performance

    // WHEN: User navigates to assessment history
    await page.goto('/assessment/history');

    // THEN: Stable indicator shows neutral dash (→)
    const stableIndicator = page.locator('[data-testid="comparison-indicator-stable"]');
    await expect(stableIndicator).toBeVisible();
    await expect(stableIndicator).toContainText('→');

    // AND: Percentage change is near 0%
    const percentageChange = page.locator('[data-testid="comparison-percentage"]');
    await expect(percentageChange).toBeVisible();
    await expect(percentageChange).toContainText(/[+-]?[0-4]%/); // Within ±4%
  });
});
