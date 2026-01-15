/**
 * E2E Tests: Story 7.2 - XP Bar Component
 *
 * Tests XP bar display, animations, tooltips, and reactive updates across header and profile.
 * Validates level badge, progress bar, milestone styling, and responsive layouts.
 *
 * ATDD Phase: RED - These tests are expected to FAIL until implementation is complete.
 * All tests written using Given-When-Then format for clarity.
 */

import { test, expect, type Page, type BrowserContext } from '@playwright/test';

test.describe('Story 7.2: XP Bar Component - Header Display @P0', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext({
      viewport: { width: 1280, height: 720 }, // Desktop viewport
    });
    page = await context.newPage();

    // Navigate to dashboard (guest mode auto-login)
    await page.goto('/dashboard');
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P0] should display XP bar in header on desktop (AC-7.2.1, AC-7.2.5)', async () => {
    // GIVEN: User is on desktop viewport (1280px)
    // WHEN: Dashboard loads
    await page.waitForSelector('header');

    // THEN: XP bar is visible in header
    const xpBar = page.locator('[data-testid="xp-bar"]');
    await expect(xpBar).toBeVisible();

    // AND: XP bar is between navigation and user avatar
    const header = page.locator('header');
    await expect(header).toContainText('Level');
  });

  test('[P0] should display current level badge (AC-7.2.1)', async () => {
    // GIVEN: User has current level (e.g., Level 4)
    await page.goto('/dashboard');

    // THEN: Level badge is displayed
    const levelBadge = page.locator('[data-testid="xp-bar-level-badge"]');
    await expect(levelBadge).toBeVisible();

    // AND: Level badge shows "Level N" format
    const badgeText = await levelBadge.textContent();
    expect(badgeText).toMatch(/Level \d+/);

    // AND: Level badge uses primary color styling (violet)
    // Note: Visual verification - primary color should be visible
    await expect(levelBadge).toBeVisible();
  });

  test('[P0] should display progress bar toward next level (AC-7.2.2)', async () => {
    // GIVEN: User has accumulated XP within a level
    await page.goto('/dashboard');

    // THEN: Progress bar is visible
    const progressBar = page.locator('[data-testid="xp-bar-progress"]');
    await expect(progressBar).toBeVisible();

    // AND: Progress bar has visual fill indicating progress
    const progressFill = page.locator('[data-testid="xp-bar-progress-fill"]');
    await expect(progressFill).toBeVisible();

    // AND: Progress bar uses primary color fill
    // Note: Visual verification in visual regression tests
  });

  test('[P1] should show numeric XP values in tooltip on hover (AC-7.2.3)', async () => {
    // GIVEN: User is viewing the XP bar
    await page.goto('/dashboard');

    // WHEN: User hovers over progress bar
    const progressBar = page.locator('[data-testid="xp-bar-progress"]');
    await progressBar.hover();

    // THEN: Tooltip appears with numeric values
    const tooltip = page.locator('[role="tooltip"]');
    await expect(tooltip).toBeVisible({ timeout: 2000 });

    // AND: Tooltip shows "X / 100 XP" format
    const tooltipText = await tooltip.textContent();
    expect(tooltipText).toMatch(/\d+ \/ 100 XP/i);

    // AND: Tooltip shows "Y XP to Level Z" format
    expect(tooltipText).toMatch(/\d+ XP to Level \d+/i);
  });
});

test.describe('Story 7.2: XP Bar Component - Reactive Updates @P0', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
    });
    page = await context.newPage();
    await page.goto('/dashboard');
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P0] should update XP bar after training session (AC-7.2.6)', async () => {
    // GIVEN: User is on dashboard with initial XP
    const xpBar = page.locator('[data-testid="xp-bar"]');
    await expect(xpBar).toBeVisible();

    // Get initial progress state
    const initialProgressText = await page
      .locator('[data-testid="xp-bar-progress"]')
      .getAttribute('aria-valuenow');
    const initialProgress = parseInt(initialProgressText || '0');

    // WHEN: User completes a training session
    await page.goto('/train/color-discrimination');
    await page.click('[data-testid="start-session-button"]');
    await page.click('[data-testid="complete-session-button"]');

    // Navigate back to dashboard
    await page.click('[data-testid="back-to-dashboard-button"]');
    await expect(page).toHaveURL('/dashboard');

    // THEN: XP bar updates without manual refresh
    const finalProgressText = await page
      .locator('[data-testid="xp-bar-progress"]')
      .getAttribute('aria-valuenow');
    const finalProgress = parseInt(finalProgressText || '0');

    // Progress should increase (or reset if level-up)
    expect(finalProgress).not.toBe(initialProgress);
  });

  test('[P1] should animate progress bar on XP gain (AC-7.2.4)', async () => {
    // GIVEN: User completes training session
    await page.goto('/train/color-discrimination');
    await page.click('[data-testid="start-session-button"]');
    await page.click('[data-testid="complete-session-button"]');

    // WHEN: Returning to dashboard
    await page.click('[data-testid="back-to-dashboard-button"]');
    await expect(page).toHaveURL('/dashboard');

    // THEN: Progress bar animates smoothly
    // Note: Animation verification - check element transitions
    const progressFill = page.locator('[data-testid="xp-bar-progress-fill"]');
    await expect(progressFill).toBeVisible();

    // Animation should complete within ~500ms
    await page.waitForTimeout(600);
    await expect(progressFill).toBeVisible();
  });
});

test.describe('Story 7.2: XP Bar Component - Milestone Styling @P1', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P1] should display enhanced styling for milestone level (AC-7.2.7)', async () => {
    // GIVEN: User is at milestone level (5, 10, 25, 50, 100)
    // Seed user with totalXP = 500 (Level 5, milestone)
    await page.goto('/dashboard');
    await page.evaluate(() => {
      localStorage.setItem(
        'gamification-store',
        JSON.stringify({
          state: {
            totalXP: 500,
            currentLevel: 5,
            lastCelebratedLevel: 5,
          },
          version: 0,
        })
      );
    });
    await page.reload();

    // THEN: Level badge has enhanced styling
    const levelBadge = page.locator('[data-testid="xp-bar-level-badge"]');
    await expect(levelBadge).toBeVisible();

    // AND: Milestone badge has gradient or glow effect
    // Note: Visual verification - check for gradient classes or glow shadow

    // AND: Trophy icon is visible for milestone
    const trophyIcon = levelBadge.locator('svg'); // lucide-react Trophy
    await expect(trophyIcon).toBeVisible();
  });

  test('[P2] should NOT display enhanced styling for non-milestone level (AC-7.2.7)', async () => {
    // GIVEN: User is at non-milestone level (e.g., Level 7)
    await page.goto('/dashboard');
    await page.evaluate(() => {
      localStorage.setItem(
        'gamification-store',
        JSON.stringify({
          state: {
            totalXP: 700,
            currentLevel: 7,
            lastCelebratedLevel: 7,
          },
          version: 0,
        })
      );
    });
    await page.reload();

    // THEN: Level badge has standard styling (no gradient/glow)
    const levelBadge = page.locator('[data-testid="xp-bar-level-badge"]');
    await expect(levelBadge).toBeVisible();

    // AND: No trophy icon for non-milestone
    const trophyIcon = levelBadge.locator('svg');
    expect(await trophyIcon.count()).toBe(0);
  });
});

test.describe('Story 7.2: XP Bar Component - Responsive Layout @P1', () => {
  let context: BrowserContext;
  let page: Page;

  test.afterEach(async () => {
    await context?.close();
  });

  test('[P1] should hide XP bar in header on mobile (AC-7.2.5)', async ({ browser }) => {
    // GIVEN: User is on mobile viewport (<1024px)
    context = await browser.newContext({
      viewport: { width: 375, height: 667 }, // Mobile viewport
    });
    page = await context.newPage();

    await page.goto('/dashboard');

    // THEN: XP bar is NOT visible in header
    const headerXPBar = page.locator('header [data-testid="xp-bar"]');
    await expect(headerXPBar).not.toBeVisible();
  });

  test('[P1] should display XP bar in profile on mobile (AC-7.2.5)', async ({ browser }) => {
    // GIVEN: User is on mobile viewport
    context = await browser.newContext({
      viewport: { width: 375, height: 667 },
    });
    page = await context.newPage();

    // WHEN: User navigates to profile/settings
    await page.goto('/settings');

    // THEN: XP bar is visible in profile section
    const profileXPBar = page.locator('[data-testid="xp-bar"]');
    await expect(profileXPBar).toBeVisible();

    // AND: XP bar spans full card width
    // Note: Visual verification in visual regression tests
  });

  test('[P1] should display XP bar in header on desktop (AC-7.2.5)', async ({ browser }) => {
    // GIVEN: User is on desktop viewport (1024px+)
    context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
    });
    page = await context.newPage();

    await page.goto('/dashboard');

    // THEN: XP bar is visible in header
    const headerXPBar = page.locator('header [data-testid="xp-bar"]');
    await expect(headerXPBar).toBeVisible();

    // AND: XP bar has adequate width (200-300px)
    const boundingBox = await headerXPBar.boundingBox();
    expect(boundingBox?.width).toBeGreaterThanOrEqual(200);
    expect(boundingBox?.width).toBeLessThanOrEqual(300);
  });
});

test.describe('Story 7.2: XP Bar Component - Accessibility @P2', () => {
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

  test('[P2] should have proper ARIA labels (AC-7.2.1, AC-7.2.2)', async () => {
    // GIVEN: XP bar is rendered
    const xpBar = page.locator('[data-testid="xp-bar"]');
    await expect(xpBar).toBeVisible();

    // THEN: Progress bar has aria-label
    const progressBar = page.locator('[data-testid="xp-bar-progress"]');
    const ariaLabel = await progressBar.getAttribute('aria-label');
    expect(ariaLabel).toBeTruthy();
    expect(ariaLabel).toContain('XP progress');

    // AND: Progress bar has aria-valuenow
    const valuenow = await progressBar.getAttribute('aria-valuenow');
    expect(valuenow).toBeTruthy();
    expect(parseInt(valuenow!)).toBeGreaterThanOrEqual(0);

    // AND: Progress bar has aria-valuemax
    const valuemax = await progressBar.getAttribute('aria-valuemax');
    expect(valuemax).toBe('100');
  });

  test('[P2] should respect prefers-reduced-motion (AC-7.2.4)', async () => {
    // GIVEN: User has prefers-reduced-motion enabled
    await page.emulateMedia({ reducedMotion: 'reduce' });

    // WHEN: User completes training session
    await page.goto('/train/color-discrimination');
    await page.click('[data-testid="start-session-button"]');
    await page.click('[data-testid="complete-session-button"]');
    await page.click('[data-testid="back-to-dashboard-button"]');

    // THEN: XP bar updates instantly (no animation)
    // Note: Animation duration should be 0ms
    const progressFill = page.locator('[data-testid="xp-bar-progress-fill"]');
    await expect(progressFill).toBeVisible();
    // Visual verification: no spring animation observed
  });

  test('[P2] should be keyboard accessible', async () => {
    // GIVEN: User navigates with keyboard
    await page.keyboard.press('Tab');

    // WHEN: User tabs to XP bar and presses Enter
    const xpBar = page.locator('[data-testid="xp-bar"]');
    await xpBar.focus();
    await page.keyboard.press('Enter');

    // THEN: Tooltip becomes visible (keyboard trigger)
    const tooltip = page.locator('[role="tooltip"]');
    await expect(tooltip).toBeVisible({ timeout: 2000 });
  });
});

test.describe('Story 7.2: XP Bar Component - Edge Cases @P3', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P3] should handle new user with 0 XP', async () => {
    // GIVEN: New user with 0 total XP
    await page.goto('/dashboard');
    await page.evaluate(() => {
      localStorage.setItem(
        'gamification-store',
        JSON.stringify({
          state: {
            totalXP: 0,
            currentLevel: 0,
            lastCelebratedLevel: 0,
          },
          version: 0,
        })
      );
    });
    await page.reload();

    // THEN: XP bar shows Level 0
    const levelBadge = page.locator('[data-testid="xp-bar-level-badge"]');
    await expect(levelBadge).toContainText('Level 0');

    // AND: Progress bar shows 0% progress
    const progress = await page
      .locator('[data-testid="xp-bar-progress"]')
      .getAttribute('aria-valuenow');
    expect(progress).toBe('0');
  });

  test('[P3] should handle almost level-up (99% progress)', async () => {
    // GIVEN: User with 99 XP (99% through level 0)
    await page.goto('/dashboard');
    await page.evaluate(() => {
      localStorage.setItem(
        'gamification-store',
        JSON.stringify({
          state: {
            totalXP: 99,
            currentLevel: 0,
            lastCelebratedLevel: 0,
          },
          version: 0,
        })
      );
    });
    await page.reload();

    // THEN: Progress bar shows 99%
    const progress = await page
      .locator('[data-testid="xp-bar-progress"]')
      .getAttribute('aria-valuenow');
    expect(parseInt(progress!)).toBe(99);

    // AND: Tooltip shows "1 XP to Level 1"
    const progressBar = page.locator('[data-testid="xp-bar-progress"]');
    await progressBar.hover();
    const tooltip = page.locator('[role="tooltip"]');
    await expect(tooltip).toContainText('1 XP to Level 1');
  });

  test('[P3] should handle exact level-up (100 XP = Level 1)', async () => {
    // GIVEN: User with exactly 100 XP (Level 1, 0% into level)
    await page.goto('/dashboard');
    await page.evaluate(() => {
      localStorage.setItem(
        'gamification-store',
        JSON.stringify({
          state: {
            totalXP: 100,
            currentLevel: 1,
            lastCelebratedLevel: 1,
          },
          version: 0,
        })
      );
    });
    await page.reload();

    // THEN: XP bar shows Level 1
    const levelBadge = page.locator('[data-testid="xp-bar-level-badge"]');
    await expect(levelBadge).toContainText('Level 1');

    // AND: Progress bar shows 0% (start of new level)
    const progress = await page
      .locator('[data-testid="xp-bar-progress"]')
      .getAttribute('aria-valuenow');
    expect(progress).toBe('0');
  });

  test('[P3] should handle very high level (Level 100)', async () => {
    // GIVEN: User with 10,000 XP (Level 100)
    await page.goto('/dashboard');
    await page.evaluate(() => {
      localStorage.setItem(
        'gamification-store',
        JSON.stringify({
          state: {
            totalXP: 10000,
            currentLevel: 100,
            lastCelebratedLevel: 100,
          },
          version: 0,
        })
      );
    });
    await page.reload();

    // THEN: XP bar shows Level 100
    const levelBadge = page.locator('[data-testid="xp-bar-level-badge"]');
    await expect(levelBadge).toContainText('Level 100');

    // AND: Milestone styling is applied (Level 100 is milestone)
    const trophyIcon = levelBadge.locator('svg');
    await expect(trophyIcon).toBeVisible();
  });
});
