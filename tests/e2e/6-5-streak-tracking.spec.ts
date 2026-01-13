/**
 * E2E Tests: Story 6.5 - Streak Tracking System
 *
 * Tests timezone-aware streak tracking that motivates users to train consistently.
 * Validates streak calculation, milestone achievements, dashboard display, and persistence.
 *
 * ATDD Phase: RED - These tests are expected to FAIL until implementation is complete.
 * All tests written using Given-When-Then format for clarity.
 */

import { test, expect, type Page, type BrowserContext } from '@playwright/test';

test.describe('Story 6.5: Streak Tracking - Display on Dashboard @P0', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();

    // Navigate to dashboard
    // Note: E2E tests require guest login and seeded streak data to be set up separately
    await page.goto('/dashboard');
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P0] should display current streak on dashboard with flame icon (AC-6.5.4)', async () => {
    // GIVEN: User is logged in with currentStreak = 10
    // WHEN: User navigates to dashboard
    // (Already at /dashboard from beforeEach)

    // THEN: Streak display is visible
    await expect(page.locator('[data-testid="streak-display"]')).toBeVisible();

    // AND: Flame icon is present
    await expect(page.locator('[data-testid="streak-display"]').locator('text=🔥')).toBeVisible();

    // AND: Streak number is displayed
    await expect(page.locator('[data-testid="streak-days"]')).toBeVisible();
  });

  test('[P0] should display "Start your streak today!" when streak is 0 (AC-6.5.4)', async () => {
    // GIVEN: User is logged in with currentStreak = 0 (new user)
    // WHEN: User navigates to dashboard
    await page.goto('/dashboard');

    // THEN: Empty state message is displayed
    await expect(page.locator('[data-testid="streak-display"]').locator('text=/Start your streak today!/')).toBeVisible();

    // AND: Flame icon is muted/gray
    const streakIcon = page.locator('[data-testid="streak-display"]').locator('text=🔥').first();
    await expect(streakIcon).toBeVisible();
  });

  test('[P1] should show tooltip with longest streak on hover (AC-6.5.4)', async () => {
    // GIVEN: User has currentStreak = 10, longestStreak = 15
    // WHEN: User hovers over streak display
    const streakDisplay = page.locator('[data-testid="streak-display"]');
    await streakDisplay.hover();

    // THEN: Tooltip shows longest streak
    await expect(page.locator('[role="tooltip"]').locator('text=/Longest:.*15/')).toBeVisible({
      timeout: 2000,
    });
  });

  test('[P0] should have ARIA label for accessibility (AC-6.5.4)', async () => {
    // GIVEN: User is on dashboard with streak visible
    // WHEN: Screen reader reads streak display
    const streakDisplay = page.locator('[data-testid="streak-display"]');

    // THEN: ARIA label is present
    await expect(streakDisplay).toHaveAttribute('aria-label', /Training streak:/);
  });
});

test.describe('Story 6.5: Streak Tracking - Increment on Consecutive Days @P0', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P0] should increment streak when training on consecutive days (AC-6.5.1)', async () => {
    // GIVEN: User has currentStreak = 5, lastTrainingDate = yesterday
    // Setup: Mock Dexie with streak state
    await page.goto('/dashboard');
    const initialStreak = await page.locator('[data-testid="streak-days"]').textContent();
    expect(initialStreak).toBe('5');

    // WHEN: User completes a training session today
    await page.goto('/train');
    await page.click('[data-testid="start-session-button"]');
    // ... complete session flow (simplified for test)
    await page.click('[data-testid="complete-session-button"]');
    await page.waitForURL('/dashboard');

    // THEN: Streak increments to 6
    await expect(page.locator('[data-testid="streak-days"]')).toHaveText('6');

    // AND: Toast notification shows streak update
    await expect(page.locator('[role="status"]').locator('text=/🔥 6 day streak!/')).toBeVisible({
      timeout: 3000,
    });
  });

  test('[P0] should reset streak to 1 after gap > 1 day (AC-6.5.1)', async () => {
    // GIVEN: User has lastTrainingDate = 3 days ago, currentStreak = 10
    // Setup: Mock Dexie with outdated lastTrainingDate
    await page.goto('/dashboard');

    // WHEN: User completes a session today
    await page.goto('/train');
    await page.click('[data-testid="start-session-button"]');
    await page.click('[data-testid="complete-session-button"]');
    await page.waitForURL('/dashboard');

    // THEN: Streak resets to 1
    await expect(page.locator('[data-testid="streak-days"]')).toHaveText('1');

    // AND: Toast shows "New streak started!" message
    await expect(page.locator('[role="status"]').locator('text=/New streak started!/')).toBeVisible({
      timeout: 3000,
    });
  });

  test('[P2] should count multiple sessions same day as 1 day (AC-6.5.1)', async () => {
    // GIVEN: User has currentStreak = 5
    await page.goto('/dashboard');
    const initialStreak = await page.locator('[data-testid="streak-days"]').textContent();
    expect(initialStreak).toBe('5');

    // WHEN: User completes first session today
    await page.goto('/train');
    await page.click('[data-testid="start-session-button"]');
    await page.click('[data-testid="complete-session-button"]');
    await page.waitForURL('/dashboard');
    const afterFirstSession = await page.locator('[data-testid="streak-days"]').textContent();
    expect(afterFirstSession).toBe('6');

    // AND: User completes second session same day
    await page.goto('/train');
    await page.click('[data-testid="start-session-button"]');
    await page.click('[data-testid="complete-session-button"]');
    await page.waitForURL('/dashboard');

    // THEN: Streak remains 6 (not 7)
    await expect(page.locator('[data-testid="streak-days"]')).toHaveText('6');
  });
});

test.describe('Story 6.5: Streak Tracking - Milestone Achievements @P1', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P1] should unlock "Week Warrior" achievement at 7 days (AC-6.5.3)', async () => {
    // GIVEN: User has currentStreak = 6
    await page.goto('/dashboard');

    // WHEN: User completes a session to reach 7 days
    await page.goto('/train');
    await page.click('[data-testid="start-session-button"]');
    await page.click('[data-testid="complete-session-button"]');

    // THEN: Achievement unlock toast is displayed
    await expect(page.locator('[role="status"]').locator('text=/Achievement Unlocked: Week Warrior/')).toBeVisible({
      timeout: 3000,
    });

    // AND: Navigate to achievements page
    await page.goto('/achievements');

    // AND: "Week Warrior" badge is earned
    await expect(page.locator('[data-testid="achievement-week-warrior"]').locator('[data-testid="earned-badge"]')).toBeVisible();
  });

  test('[P1] should unlock "Monthly Dedication" achievement at 30 days (AC-6.5.3)', async () => {
    // GIVEN: User has currentStreak = 29
    await page.goto('/dashboard');

    // WHEN: User completes a session to reach 30 days
    await page.goto('/train');
    await page.click('[data-testid="start-session-button"]');
    await page.click('[data-testid="complete-session-button"]');

    // THEN: Achievement unlock toast is displayed
    await expect(page.locator('[role="status"]').locator('text=/Achievement Unlocked: Monthly Dedication/')).toBeVisible({
      timeout: 3000,
    });
  });

  test('[P2] should not unlock achievement twice (idempotent) (AC-6.5.3)', async () => {
    // GIVEN: User has already unlocked "Week Warrior" (currentStreak = 10)
    await page.goto('/dashboard');

    // WHEN: User breaks streak and reaches 7 again
    // (Simulate: Set streak to 6, complete session)
    await page.goto('/train');
    await page.click('[data-testid="start-session-button"]');
    await page.click('[data-testid="complete-session-button"]');

    // THEN: No achievement toast displayed (already earned)
    await expect(page.locator('[role="status"]').locator('text=/Achievement Unlocked: Week Warrior/')).not.toBeVisible({
      timeout: 2000,
    });
  });
});

test.describe('Story 6.5: Streak Tracking - Persistence Across Sessions @P1', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P1] should persist streak across browser sessions (AC-6.5.5)', async ({ browser }) => {
    // GIVEN: User completes a session with streak = 5
    await page.goto('/dashboard');
    const streakBeforeClose = await page.locator('[data-testid="streak-days"]').textContent();
    expect(streakBeforeClose).toBe('5');

    // WHEN: User closes and reopens the app
    await context.close();
    context = await browser.newContext();
    page = await context.newPage();
    await page.goto('/dashboard');

    // THEN: Streak is still 5 (loaded from Dexie)
    await expect(page.locator('[data-testid="streak-days"]')).toHaveText('5');
  });

  test('[P1] should update longest streak when current exceeds previous (AC-6.5.2)', async () => {
    // GIVEN: User has currentStreak = 15, longestStreak = 12
    await page.goto('/dashboard');

    // WHEN: User hovers over streak display
    const streakDisplay = page.locator('[data-testid="streak-display"]');
    await streakDisplay.hover();

    // THEN: Tooltip shows longest = 15 (updated)
    await expect(page.locator('[role="tooltip"]').locator('text=/Longest:.*15/')).toBeVisible({
      timeout: 2000,
    });
  });

  test('[P2] should load streak state on app initialization (AC-6.5.5)', async () => {
    // GIVEN: User has streak data in Dexie
    // WHEN: User opens app
    await page.goto('/dashboard');

    // THEN: Streak display loads without delay
    await expect(page.locator('[data-testid="streak-display"]')).toBeVisible({ timeout: 1000 });

    // AND: Streak value is displayed (not loading state)
    const streakDays = page.locator('[data-testid="streak-days"]');
    await expect(streakDays).toBeVisible();
    const streakText = await streakDays.textContent();
    expect(streakText).toMatch(/^\d+$/); // Numeric value
  });
});

test.describe('Story 6.5: Streak Tracking - Visual Intensity States @P2', () => {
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

  test('[P2] should display single flame for streak 1-6 days (AC-6.5.4)', async () => {
    // GIVEN: User has currentStreak = 5
    // WHEN: User views dashboard
    const streakDisplay = page.locator('[data-testid="streak-display"]');

    // THEN: Single flame icon is displayed
    await expect(streakDisplay.locator('text=🔥')).toBeVisible();

    // AND: No double or triple flame
    await expect(streakDisplay.locator('text=🔥🔥')).not.toBeVisible();
  });

  test('[P2] should display enhanced flame for streak 7-29 days (AC-6.5.4)', async () => {
    // GIVEN: User has currentStreak = 10
    // WHEN: User views dashboard
    const streakDisplay = page.locator('[data-testid="streak-display"]');

    // THEN: Flame icon is displayed with primary color (visually enhanced)
    // Note: Visual verification may require visual regression testing
    await expect(streakDisplay.locator('text=🔥')).toBeVisible();
  });

  test('[P2] should display double flame for streak 30-99 days (AC-6.5.4)', async () => {
    // GIVEN: User has currentStreak = 30
    // WHEN: User views dashboard
    const streakDisplay = page.locator('[data-testid="streak-display"]');

    // THEN: Double flame icon is displayed
    await expect(streakDisplay.locator('text=🔥🔥')).toBeVisible();
  });

  test('[P2] should display triple flame for streak 100+ days (AC-6.5.4)', async () => {
    // GIVEN: User has currentStreak = 100
    // WHEN: User views dashboard
    const streakDisplay = page.locator('[data-testid="streak-display"]');

    // THEN: Triple flame icon is displayed
    await expect(streakDisplay.locator('text=🔥🔥🔥')).toBeVisible();
  });
});

test.describe('Story 6.5: Streak Tracking - Responsive Layout @P2', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P2] should display streak in header on desktop (AC-6.5.4)', async () => {
    // GIVEN: User is on desktop viewport (1920x1080)
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/dashboard');

    // WHEN: User views dashboard
    // THEN: Streak display is in header area
    const streakDisplay = page.locator('[data-testid="streak-display"]');
    await expect(streakDisplay).toBeVisible();

    // Verify it's in header region (above main content)
    const headerArea = page.locator('header, [data-testid="dashboard-header"]');
    await expect(headerArea.locator('[data-testid="streak-display"]')).toBeVisible();
  });

  test('[P2] should display streak in quick stats section on mobile (AC-6.5.4)', async () => {
    // GIVEN: User is on mobile viewport (375x667)
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/dashboard');

    // WHEN: User views dashboard
    // THEN: Streak display is visible in stats section
    const streakDisplay = page.locator('[data-testid="streak-display"]');
    await expect(streakDisplay).toBeVisible();
  });
});
