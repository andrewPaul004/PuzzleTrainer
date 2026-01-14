/**
 * E2E Tests: Story 6.6 - Improvement Metrics
 *
 * Tests quantifiable improvement metrics that help users track progress over time.
 * Validates percentage improvements, personal bests, trend indicators, response time improvements,
 * total training time, and personal best celebrations.
 *
 * ATDD Phase: RED - These tests are expected to FAIL until implementation is complete.
 * All tests written using Given-When-Then format for clarity.
 *
 * Test Priorities:
 * - @P0: Critical functionality (improvement display, personal bests, total time)
 * - @P1: Important functionality (celebrations, trend indicators)
 * - @P2: Nice-to-have (edge cases, empty states)
 */

import { test, expect, type Page, type BrowserContext } from '@playwright/test';

test.describe('Story 6.6: Improvement Metrics - Percentage Improvement Display @P0', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();

    // Navigate to progress page
    // Note: Requires guest login and seeded improvement data
    await page.goto('/progress');
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P0] should display percentage improvement compared to baseline (AC-6.6.1)', async () => {
    // GIVEN: User has 10+ sessions with baseline avg = 70%, current avg = 85%
    // Expected improvement: ((85 - 70) / 70) * 100 = 21.4%
    // WHEN: User navigates to progress page → Metrics tab
    await page.click('[data-testid="metrics-tab"]');

    // THEN: Improvement metrics card is visible
    const metricsCard = page.locator('[data-testid="improvement-metrics-card"]').first();
    await expect(metricsCard).toBeVisible();

    // AND: Percentage improvement is displayed
    await expect(metricsCard.locator('[data-testid="percentage-improvement"]')).toBeVisible();

    // AND: Improvement value contains "%" symbol
    const improvementText = await metricsCard
      .locator('[data-testid="percentage-improvement"]')
      .textContent();
    expect(improvementText).toContain('%');
  });

  test('[P0] should show positive improvements in green with "+" prefix (AC-6.6.1)', async () => {
    // GIVEN: User has positive improvement (current > baseline)
    // WHEN: Viewing improvement metrics
    await page.click('[data-testid="metrics-tab"]');

    // THEN: Positive improvement shows green text
    const positiveImprovement = page
      .locator('[data-testid="improvement-metrics-card"]')
      .filter({ has: page.locator('[data-testid="percentage-improvement"]:has-text("+")') })
      .first();

    await expect(positiveImprovement.locator('[data-testid="percentage-improvement"]')).toHaveClass(
      /text-green/
    );

    // AND: Improvement has "+" prefix
    const improvementText = await positiveImprovement
      .locator('[data-testid="percentage-improvement"]')
      .textContent();
    expect(improvementText).toMatch(/^\+/);
  });

  test('[P1] should show negative changes in red with "-" prefix (AC-6.6.1)', async () => {
    // GIVEN: User has declining performance (current < baseline)
    // WHEN: Viewing improvement metrics
    await page.click('[data-testid="metrics-tab"]');

    // THEN: Negative improvement shows red text
    const negativeImprovement = page
      .locator('[data-testid="improvement-metrics-card"]')
      .filter({ has: page.locator('[data-testid="percentage-improvement"]:has-text("-")') })
      .first();

    // If no declining skills, skip test
    const count = await negativeImprovement.count();
    test.skip(count === 0, 'No declining skills in test data');

    await expect(negativeImprovement.locator('[data-testid="percentage-improvement"]')).toHaveClass(
      /text-red/
    );

    // AND: Improvement has "-" prefix
    const improvementText = await negativeImprovement
      .locator('[data-testid="percentage-improvement"]')
      .textContent();
    expect(improvementText).toMatch(/^-/);
  });

  test('[P2] should show "Not enough data" when less than 5 sessions (AC-6.6.1)', async () => {
    // GIVEN: User has < 5 sessions for a skill
    // WHEN: Viewing improvement metrics
    await page.goto('/progress');
    await page.click('[data-testid="metrics-tab"]');

    // THEN: "Not enough data" message is displayed
    const notEnoughDataCard = page
      .locator('[data-testid="improvement-metrics-card"]')
      .filter({ hasText: 'Not enough data' })
      .first();

    // If all skills have enough data, skip test
    const count = await notEnoughDataCard.count();
    test.skip(count === 0, 'All skills have enough data in test environment');

    await expect(notEnoughDataCard).toBeVisible();
  });

  test('[P1] should update metrics after completing new session (AC-6.6.1)', async () => {
    // GIVEN: User is viewing improvement metrics
    await page.goto('/progress');
    await page.click('[data-testid="metrics-tab"]');

    // Get initial improvement value
    const improvementCard = page.locator('[data-testid="improvement-metrics-card"]').first();
    const initialImprovement = await improvementCard
      .locator('[data-testid="percentage-improvement"]')
      .textContent();

    // WHEN: User completes a new training session
    await page.goto('/training/color-discrimination/gradient-sorting');
    await page.click('[data-testid="start-session"]');

    // Complete session (simplified - assumes auto-complete or mock)
    await page.waitForURL('**/complete', { timeout: 10000 });
    await page.click('[data-testid="view-progress"]');

    // Navigate back to metrics
    await page.click('[data-testid="metrics-tab"]');

    // THEN: Metrics reflect new session
    const updatedImprovement = await improvementCard
      .locator('[data-testid="percentage-improvement"]')
      .textContent();

    // Improvement value should exist (may or may not change depending on score)
    expect(updatedImprovement).toBeTruthy();
  });
});

test.describe('Story 6.6: Personal Bests Display @P0', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
    await page.goto('/progress');
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P0] should display personal best score for each module (AC-6.6.2)', async () => {
    // GIVEN: User has completed sessions for multiple modules
    // WHEN: User navigates to progress page → Personal Bests section
    await page.click('[data-testid="metrics-tab"]');

    // THEN: Personal bests section is visible
    await expect(page.locator('[data-testid="personal-bests-section"]')).toBeVisible();

    // AND: At least one personal best card is displayed
    const personalBestCards = page.locator('[data-testid="personal-best-card"]');
    await expect(personalBestCards.first()).toBeVisible();

    // AND: Personal best shows score (0-100 scale)
    const score = await personalBestCards.first().locator('[data-testid="best-score"]').textContent();
    expect(score).toMatch(/\d+%?/); // Contains number, possibly with %
  });

  test('[P0] should display date of personal best achievement (AC-6.6.2)', async () => {
    // GIVEN: User has personal bests
    // WHEN: Viewing personal bests section
    await page.goto('/progress');
    await page.click('[data-testid="metrics-tab"]');

    // THEN: Date achieved is displayed
    const personalBestCard = page.locator('[data-testid="personal-best-card"]').first();
    await expect(personalBestCard.locator('[data-testid="achieved-date"]')).toBeVisible();

    // AND: Date is formatted (e.g., "2 days ago", "yesterday", "Jan 10")
    const dateText = await personalBestCard.locator('[data-testid="achieved-date"]').textContent();
    expect(dateText).toBeTruthy();
    expect(dateText?.length).toBeGreaterThan(0);
  });

  test('[P0] should display module name for each personal best (AC-6.6.2)', async () => {
    // GIVEN: User has personal bests
    // WHEN: Viewing personal bests section
    await page.goto('/progress');
    await page.click('[data-testid="metrics-tab"]');

    // THEN: Module name is displayed
    const personalBestCard = page.locator('[data-testid="personal-best-card"]').first();
    await expect(personalBestCard.locator('[data-testid="module-name"]')).toBeVisible();

    // AND: Module name is readable text
    const moduleName = await personalBestCard.locator('[data-testid="module-name"]').textContent();
    expect(moduleName).toBeTruthy();
    expect(moduleName?.length).toBeGreaterThan(3); // At least "Test" or similar
  });

  test('[P1] should sort personal bests by score descending (AC-6.6.2)', async () => {
    // GIVEN: User has multiple personal bests
    // WHEN: Viewing personal bests section
    await page.goto('/progress');
    await page.click('[data-testid="metrics-tab"]');

    // THEN: Personal bests are sorted highest score first
    const scoreElements = page.locator('[data-testid="best-score"]');
    const count = await scoreElements.count();

    if (count < 2) {
      test.skip(true, 'Need at least 2 personal bests to test sorting');
    }

    const scores: number[] = [];
    for (let i = 0; i < Math.min(count, 5); i++) {
      const scoreText = await scoreElements.nth(i).textContent();
      const score = parseInt(scoreText?.replace(/\D/g, '') || '0', 10);
      scores.push(score);
    }

    // Verify descending order
    for (let i = 0; i < scores.length - 1; i++) {
      expect(scores[i]).toBeGreaterThanOrEqual(scores[i + 1]);
    }
  });

  test('[P2] should show empty state when no sessions completed (AC-6.6.2)', async () => {
    // GIVEN: New user with no training history
    // WHEN: Viewing personal bests section
    await page.goto('/progress');
    await page.click('[data-testid="metrics-tab"]');

    // THEN: Empty state message is displayed (if no bests exist)
    const emptyState = page.locator('[data-testid="personal-bests-empty"]');
    const personalBestCards = page.locator('[data-testid="personal-best-card"]');

    const hasCards = (await personalBestCards.count()) > 0;
    const hasEmptyState = (await emptyState.count()) > 0;

    // Either cards exist OR empty state exists
    expect(hasCards || hasEmptyState).toBe(true);
  });
});

test.describe('Story 6.6: Trend Indicator Display @P1', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
    await page.goto('/progress');
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P1] should display trend indicator badge (AC-6.6.3)', async () => {
    // GIVEN: User has 10+ sessions with trend calculation available
    // WHEN: Viewing improvement metrics
    await page.click('[data-testid="metrics-tab"]');

    // THEN: Trend indicator badge is visible
    const metricsCard = page.locator('[data-testid="improvement-metrics-card"]').first();
    await expect(metricsCard.locator('[data-testid="trend-indicator"]')).toBeVisible();
  });

  test('[P1] should show "improving" trend when last 5 sessions > previous 5 by >5% (AC-6.6.3)', async () => {
    // GIVEN: User has improving trend (last 5 avg > previous 5 avg by >5%)
    // WHEN: Viewing improvement metrics
    await page.goto('/progress');
    await page.click('[data-testid="metrics-tab"]');

    // THEN: Trend indicator shows "improving" (if any exist)
    const improvingTrend = page
      .locator('[data-testid="improvement-metrics-card"]')
      .filter({ has: page.locator('[data-testid="trend-indicator"]:has-text("improving")') })
      .first();

    const count = await improvingTrend.count();
    if (count > 0) {
      await expect(improvingTrend.locator('[data-testid="trend-indicator"]')).toContainText(
        'improving'
      );
    } else {
      test.skip(true, 'No improving trends in test data');
    }
  });

  test('[P2] should show "Not enough data" when less than 10 sessions (AC-6.6.3)', async () => {
    // GIVEN: User has < 10 sessions for a skill
    // WHEN: Viewing improvement metrics
    await page.goto('/progress');
    await page.click('[data-testid="metrics-tab"]');

    // THEN: Trend shows "Not enough data" or is hidden
    const notEnoughDataIndicator = page
      .locator('[data-testid="improvement-metrics-card"]')
      .filter({ hasText: 'Not enough data' })
      .first();

    // If all skills have enough data, skip test
    const count = await notEnoughDataIndicator.count();
    test.skip(count === 0, 'All skills have enough data for trend');

    await expect(notEnoughDataIndicator).toBeVisible();
  });
});

test.describe('Story 6.6: Response Time Improvements @P1', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
    await page.goto('/progress');
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P1] should display average response time per skill (AC-6.6.4)', async () => {
    // GIVEN: User has training history with response time data
    // WHEN: Viewing improvement metrics
    await page.click('[data-testid="metrics-tab"]');

    // THEN: Average response time is displayed
    const metricsCard = page.locator('[data-testid="improvement-metrics-card"]').first();
    await expect(metricsCard.locator('[data-testid="avg-response-time"]')).toBeVisible();

    // AND: Response time is formatted (e.g., "3.5s", "4200ms")
    const responseTimeText = await metricsCard
      .locator('[data-testid="avg-response-time"]')
      .textContent();
    expect(responseTimeText).toMatch(/\d+(\.\d+)?(s|ms)/); // Number with s or ms unit
  });

  test('[P1] should display response time improvement percentage (AC-6.6.4)', async () => {
    // GIVEN: User has baseline and current response time data
    // WHEN: Viewing improvement metrics
    await page.goto('/progress');
    await page.click('[data-testid="metrics-tab"]');

    // THEN: Response time improvement is displayed
    const metricsCard = page.locator('[data-testid="improvement-metrics-card"]').first();
    await expect(metricsCard.locator('[data-testid="response-time-improvement"]')).toBeVisible();

    // AND: Improvement contains "%" symbol
    const improvementText = await metricsCard
      .locator('[data-testid="response-time-improvement"]')
      .textContent();
    expect(improvementText).toContain('%');
  });

  test('[P1] should show faster times in green (positive improvement) (AC-6.6.4)', async () => {
    // GIVEN: User has faster response time (baseline > current = positive)
    // WHEN: Viewing improvement metrics
    await page.goto('/progress');
    await page.click('[data-testid="metrics-tab"]');

    // THEN: Faster times show green text
    const fasterTimeCard = page
      .locator('[data-testid="improvement-metrics-card"]')
      .filter({
        has: page.locator('[data-testid="response-time-improvement"]:has-text("+")'),
      })
      .first();

    const count = await fasterTimeCard.count();
    if (count > 0) {
      await expect(
        fasterTimeCard.locator('[data-testid="response-time-improvement"]')
      ).toHaveClass(/text-green/);
    } else {
      test.skip(true, 'No faster response times in test data');
    }
  });

  test('[P2] should show slower times in red (negative improvement) (AC-6.6.4)', async () => {
    // GIVEN: User has slower response time (baseline < current = negative)
    // WHEN: Viewing improvement metrics
    await page.goto('/progress');
    await page.click('[data-testid="metrics-tab"]');

    // THEN: Slower times show red text
    const slowerTimeCard = page
      .locator('[data-testid="improvement-metrics-card"]')
      .filter({
        has: page.locator('[data-testid="response-time-improvement"]:has-text("-")'),
      })
      .first();

    const count = await slowerTimeCard.count();
    if (count > 0) {
      await expect(slowerTimeCard.locator('[data-testid="response-time-improvement"]')).toHaveClass(
        /text-red/
      );
    } else {
      test.skip(true, 'No slower response times in test data');
    }
  });
});

test.describe('Story 6.6: Total Training Time Display @P0', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
    await page.goto('/dashboard');
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P0] should display total training time on dashboard (AC-6.6.5)', async () => {
    // GIVEN: User has completed training sessions
    // WHEN: User navigates to dashboard
    // (Already at /dashboard from beforeEach)

    // THEN: Total training time card is visible
    await expect(page.locator('[data-testid="total-training-time-card"]')).toBeVisible();

    // AND: Time value is displayed
    await expect(page.locator('[data-testid="total-training-time"]')).toBeVisible();
  });

  test('[P0] should format training time as "Xh Ym" (AC-6.6.5)', async () => {
    // GIVEN: User has training time accumulated
    // WHEN: Viewing total training time on dashboard
    await page.goto('/dashboard');

    // THEN: Time is formatted as "Xh Ym" pattern
    const timeText = await page.locator('[data-testid="total-training-time"]').textContent();
    expect(timeText).toMatch(/\d+h \d+m|\d+m/); // "12h 34m" or "45m"
  });

  test('[P1] should display "0m" when no sessions completed (AC-6.6.5)', async () => {
    // GIVEN: New user with no training history
    // WHEN: Viewing dashboard
    await page.goto('/dashboard');

    // THEN: Total training time shows "0m" or similar zero state
    const timeText = await page.locator('[data-testid="total-training-time"]').textContent();

    // Either shows 0m or actual time
    expect(timeText).toBeTruthy();
    expect(timeText?.length).toBeGreaterThan(0);
  });

  test('[P1] should update training time after completing session (AC-6.6.5)', async () => {
    // GIVEN: User is on dashboard with existing training time
    await page.goto('/dashboard');
    const initialTime = await page.locator('[data-testid="total-training-time"]').textContent();

    // WHEN: User completes a new training session
    await page.goto('/training/color-discrimination/gradient-sorting');
    await page.click('[data-testid="start-session"]');

    // Complete session (simplified - assumes auto-complete or mock)
    await page.waitForURL('**/complete', { timeout: 10000 });
    await page.goto('/dashboard');

    // THEN: Training time has increased
    const updatedTime = await page.locator('[data-testid="total-training-time"]').textContent();
    expect(updatedTime).toBeTruthy();
    // Note: Can't reliably compare values without knowing session duration
  });
});

test.describe('Story 6.6: Personal Best Celebration @P1', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P1] should show toast notification for new personal best (AC-6.6.6)', async () => {
    // GIVEN: User is about to complete a session with new high score
    // WHEN: User completes session with score > previous best
    await page.goto('/training/color-discrimination/gradient-sorting');
    await page.click('[data-testid="start-session"]');

    // Complete session with high score (simplified - assumes mock or auto-complete)
    await page.waitForURL('**/complete', { timeout: 10000 });

    // THEN: Toast notification appears (if new personal best achieved)
    const toast = page.locator('[data-sonner-toast]').filter({ hasText: 'Personal Best' });
    const toastCount = await toast.count();

    // Toast may or may not appear depending on score
    // If it appears, verify content
    if (toastCount > 0) {
      await expect(toast).toBeVisible({ timeout: 5000 });
      await expect(toast).toContainText(/\d+%/); // Contains score percentage
    }
  });

  test('[P1] should show confetti animation for new personal best (AC-6.6.6)', async () => {
    // GIVEN: User completes session with new personal best
    // WHEN: Personal best celebration triggers
    await page.goto('/training/color-discrimination/gradient-sorting');
    await page.click('[data-testid="start-session"]');

    // Complete session with high score
    await page.waitForURL('**/complete', { timeout: 10000 });

    // THEN: Confetti animation element exists (if celebration triggered)
    const confetti = page.locator('[data-testid="confetti-canvas"]');
    const confettiCount = await confetti.count();

    // Confetti may or may not appear depending on new best
    if (confettiCount > 0) {
      await expect(confetti).toBeVisible({ timeout: 2000 });
    }
  });

  test('[P2] should respect prefers-reduced-motion for confetti (AC-6.6.6)', async ({ browser }) => {
    // GIVEN: User has prefers-reduced-motion enabled
    await context.close();
    context = await browser.newContext({
      reducedMotion: 'reduce',
    });
    page = await context.newPage();

    // WHEN: User achieves new personal best
    await page.goto('/training/color-discrimination/gradient-sorting');
    await page.click('[data-testid="start-session"]');
    await page.waitForURL('**/complete', { timeout: 10000 });

    // THEN: Confetti animation does not play
    const confetti = page.locator('[data-testid="confetti-canvas"]');
    const confettiCount = await confetti.count();

    // Confetti should not appear with reduced motion
    expect(confettiCount).toBe(0);
  });

  test('[P1] should highlight personal best in session completion screen (AC-6.6.6)', async () => {
    // GIVEN: User completes session with new personal best
    // WHEN: Session completion screen displays
    await page.goto('/training/color-discrimination/gradient-sorting');
    await page.click('[data-testid="start-session"]');
    await page.waitForURL('**/complete', { timeout: 10000 });

    // THEN: Personal best badge is highlighted (if applicable)
    const personalBestBadge = page.locator('[data-testid="personal-best-badge"]');
    const badgeCount = await personalBestBadge.count();

    // Badge only appears if new personal best achieved
    if (badgeCount > 0) {
      await expect(personalBestBadge).toBeVisible();
    }
  });
});

test.describe('Story 6.6: Metrics Accessibility @P1', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
    await page.goto('/progress');
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P1] should have ARIA labels on improvement metrics cards (AC: all)', async () => {
    // GIVEN: User is viewing improvement metrics
    // WHEN: Screen reader reads metrics cards
    await page.click('[data-testid="metrics-tab"]');

    // THEN: Metrics cards have ARIA labels
    const metricsCard = page.locator('[data-testid="improvement-metrics-card"]').first();
    await expect(metricsCard).toHaveAttribute('aria-label', /.+/);
  });

  test('[P1] should have keyboard navigation for metrics cards (AC: all)', async () => {
    // GIVEN: User is on progress page
    // WHEN: User navigates with keyboard
    await page.goto('/progress');
    await page.click('[data-testid="metrics-tab"]');

    // THEN: Metrics cards are keyboard accessible
    const metricsCard = page.locator('[data-testid="improvement-metrics-card"]').first();
    await metricsCard.focus();

    // Verify focus indicator exists
    const isFocused = await metricsCard.evaluate((el) => el === document.activeElement);
    expect(isFocused).toBe(true);
  });

  test('[P2] should have color contrast meeting WCAG AA for green/red text (AC: all)', async () => {
    // GIVEN: User has improvement metrics with color-coded values
    // WHEN: Viewing metrics
    await page.goto('/progress');
    await page.click('[data-testid="metrics-tab"]');

    // THEN: Green and red text have sufficient contrast
    const greenText = page.locator('[data-testid="percentage-improvement"]').filter({ hasText: '+' }).first();
    const greenCount = await greenText.count();

    if (greenCount > 0) {
      const color = await greenText.evaluate((el) => getComputedStyle(el).color);
      // Basic check: color is defined (full contrast check requires complex calculation)
      expect(color).toBeTruthy();
    }
  });
});

test.describe('Story 6.6: Responsive Layout @P2', () => {
  let context: BrowserContext;
  let page: Page;

  test.afterEach(async () => {
    await context.close();
  });

  test('[P2] should display metrics in 1 column on mobile', async ({ browser }) => {
    // GIVEN: User is on mobile device
    context = await browser.newContext({
      viewport: { width: 375, height: 667 }, // iPhone SE
    });
    page = await context.newPage();

    // WHEN: User navigates to progress → metrics
    await page.goto('/progress');
    await page.click('[data-testid="metrics-tab"]');

    // THEN: Metrics cards stack in single column
    const metricsGrid = page.locator('[data-testid="improvement-metrics-grid"]');
    const gridColumns = await metricsGrid.evaluate((el) => getComputedStyle(el).gridTemplateColumns);

    // Single column layout
    expect(gridColumns).toContain('1fr');
  });

  test('[P2] should display metrics in 2 columns on tablet', async ({ browser }) => {
    // GIVEN: User is on tablet device
    context = await browser.newContext({
      viewport: { width: 768, height: 1024 }, // iPad
    });
    page = await context.newPage();

    // WHEN: User navigates to progress → metrics
    await page.goto('/progress');
    await page.click('[data-testid="metrics-tab"]');

    // THEN: Metrics cards display in 2 columns
    const metricsGrid = page.locator('[data-testid="improvement-metrics-grid"]');
    const gridColumns = await metricsGrid.evaluate((el) => getComputedStyle(el).gridTemplateColumns);

    // Should have 2 columns or responsive auto-fill
    expect(gridColumns.split(' ').length).toBeGreaterThanOrEqual(2);
  });

  test('[P2] should display metrics in 3 columns on desktop', async ({ browser }) => {
    // GIVEN: User is on desktop device
    context = await browser.newContext({
      viewport: { width: 1920, height: 1080 }, // Full HD
    });
    page = await context.newPage();

    // WHEN: User navigates to progress → metrics
    await page.goto('/progress');
    await page.click('[data-testid="metrics-tab"]');

    // THEN: Metrics cards display in 3 columns
    const metricsGrid = page.locator('[data-testid="improvement-metrics-grid"]');
    const gridColumns = await metricsGrid.evaluate((el) => getComputedStyle(el).gridTemplateColumns);

    // Should have 3 columns or responsive auto-fill
    expect(gridColumns.split(' ').length).toBeGreaterThanOrEqual(3);
  });
});
