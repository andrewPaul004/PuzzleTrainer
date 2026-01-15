/**
 * E2E Tests: Story 7.1 - XP & Level System Core
 *
 * Tests XP earning, level progression, and level-up celebrations from user perspective.
 * Validates complete flow: training → XP award → level increase → celebration → persistence.
 *
 * ATDD Phase: RED - These tests are expected to FAIL until implementation is complete.
 * All tests written using Given-When-Then format for clarity.
 */

import { test, expect, type Page, type BrowserContext } from '@playwright/test';

test.describe('Story 7.1: XP & Level System - XP Awarded After Training @P0', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();

    // Navigate to dashboard
    // Note: Guest mode auto-login should be configured
    await page.goto('/dashboard');
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P0] should display XP earned on session complete screen (AC-7.1.1, AC-7.1.2, AC-7.1.3, AC-7.1.4)', async () => {
    // GIVEN: User completes a training session with 80% score
    // Navigate to training module (simplified for ATDD - exact flow TBD)
    await page.goto('/train/color-discrimination');
    await page.click('[data-testid="start-session-button"]');

    // Simulate session completion (simplified)
    // In real implementation, user would complete actual exercises
    await page.click('[data-testid="complete-session-button"]');

    // THEN: Session complete screen shows XP earned
    await expect(page.locator('[data-testid="xp-earned-display"]')).toBeVisible();

    // AND: Total XP is displayed prominently
    await expect(page.locator('[data-testid="xp-earned-total"]')).toBeVisible();

    // AND: XP breakdown is shown
    await expect(page.locator('[data-testid="xp-breakdown"]')).toBeVisible();

    // AND: Breakdown includes Base XP
    await expect(page.locator('[data-testid="xp-base"]')).toContainText('Base: 10');

    // AND: Breakdown includes Performance Bonus
    await expect(page.locator('[data-testid="xp-performance"]')).toBeVisible();

    // AND: Breakdown includes Streak Bonus (if applicable)
    await expect(page.locator('[data-testid="xp-streak"]')).toBeVisible();
  });

  test('[P0] should increment total XP in gamificationStore after session (AC-7.1.6)', async () => {
    // GIVEN: User has initial XP (check dashboard)
    await page.goto('/dashboard');

    // Get initial XP from dashboard display
    const initialXPText = await page.locator('[data-testid="total-xp-display"]').textContent();
    const initialXP = parseInt(initialXPText?.match(/\d+/)?.[0] || '0');

    // WHEN: User completes a training session
    await page.goto('/train/color-discrimination');
    await page.click('[data-testid="start-session-button"]');
    await page.click('[data-testid="complete-session-button"]');

    // Get XP earned from session complete screen
    const earnedXPText = await page.locator('[data-testid="xp-earned-total"]').textContent();
    const earnedXP = parseInt(earnedXPText?.match(/\d+/)?.[0] || '0');

    // Navigate back to dashboard
    await page.click('[data-testid="back-to-dashboard-button"]');
    await expect(page).toHaveURL('/dashboard');

    // THEN: Total XP on dashboard increases by earned amount
    const finalXPText = await page.locator('[data-testid="total-xp-display"]').textContent();
    const finalXP = parseInt(finalXPText?.match(/\d+/)?.[0] || '0');

    expect(finalXP).toBe(initialXP + earnedXP);
  });

  test('[P1] should show XP breakdown with correct calculations (AC-7.1.4)', async () => {
    // GIVEN: User completes session with known score and streak
    await page.goto('/train/color-discrimination');
    await page.click('[data-testid="start-session-button"]');

    // Complete session with 50% score (for predictable XP)
    // Implementation: Mock session score or control session execution
    await page.click('[data-testid="complete-session-button"]');

    // THEN: XP breakdown shows:
    // Base: 10 XP
    await expect(page.locator('[data-testid="xp-base"]')).toContainText('10');

    // Performance: (50% * 40) = 20 XP
    const performanceText = await page.locator('[data-testid="xp-performance"]').textContent();
    expect(performanceText).toMatch(/20/);

    // Total XP is sum of all components
    const totalText = await page.locator('[data-testid="xp-earned-total"]').textContent();
    const total = parseInt(totalText?.match(/\d+/)?.[0] || '0');

    expect(total).toBeGreaterThanOrEqual(30); // At least base + performance
  });
});

test.describe('Story 7.1: XP & Level System - Level-Up Celebration @P1', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();

    // Set up user with 495 total XP (level 4, about to level up)
    // Implementation: Use test helper to seed gamificationStore
    await page.goto('/dashboard');
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P1] should show level-up toast notification when crossing threshold (AC-7.1.7)', async () => {
    // GIVEN: User has 495 total XP (level 4)
    // Mock/seed user state with 495 XP via localStorage or test helper

    // WHEN: User completes session earning 10+ XP (crosses 500 threshold)
    await page.goto('/train/color-discrimination');
    await page.click('[data-testid="start-session-button"]');
    await page.click('[data-testid="complete-session-button"]');

    // THEN: Level-up toast appears
    await expect(
      page.locator('[role="status"]').locator('text=/Level Up!/')
    ).toBeVisible({ timeout: 5000 });

    // AND: Toast shows new level
    await expect(
      page.locator('[role="status"]').locator('text=/You\'re now level 5/')
    ).toBeVisible({ timeout: 5000 });
  });

  test('[P1] should display confetti animation on level-up (AC-7.1.7)', async () => {
    // GIVEN: User is about to level up
    // Mock user with 495 XP

    // WHEN: User levels up
    await page.goto('/train/color-discrimination');
    await page.click('[data-testid="start-session-button"]');
    await page.click('[data-testid="complete-session-button"]');

    // THEN: Confetti animation plays
    // Implementation: Check for confetti canvas or animation element
    await expect(page.locator('[data-testid="confetti-canvas"]')).toBeVisible({
      timeout: 5000,
    });
  });

  test('[P1] should update level badge in header immediately (AC-7.1.7)', async () => {
    // GIVEN: User has 495 XP (level 4)
    const initialLevel = await page.locator('[data-testid="level-badge"]').textContent();
    expect(initialLevel).toContain('4');

    // WHEN: User levels up to 5
    await page.goto('/train/color-discrimination');
    await page.click('[data-testid="start-session-button"]');
    await page.click('[data-testid="complete-session-button"]');

    // Wait for level-up celebration
    await page.waitForTimeout(1000);

    // THEN: Level badge updates to 5
    await expect(page.locator('[data-testid="level-badge"]')).toContainText('5');
  });

  test('[P2] should respect prefers-reduced-motion setting (AC-7.1.7)', async () => {
    // GIVEN: User has prefers-reduced-motion enabled
    await page.emulateMedia({ reducedMotion: 'reduce' });

    // AND: User is about to level up
    // Mock user with 495 XP

    // WHEN: User levels up
    await page.goto('/train/color-discrimination');
    await page.click('[data-testid="start-session-button"]');
    await page.click('[data-testid="complete-session-button"]');

    // THEN: Toast notification still shows (accessible)
    await expect(
      page.locator('[role="status"]').locator('text=/Level Up!/')
    ).toBeVisible({ timeout: 5000 });

    // AND: Confetti animation does NOT play
    await expect(page.locator('[data-testid="confetti-canvas"]')).not.toBeVisible({
      timeout: 2000,
    });
  });
});

test.describe('Story 7.1: XP & Level System - Persistence Across Sessions @P1', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P1] should persist totalXP and level across page reloads (AC-7.1.6)', async () => {
    // GIVEN: User earns 50 XP from a session
    await page.goto('/dashboard');

    const initialXPText = await page.locator('[data-testid="total-xp-display"]').textContent();
    const initialXP = parseInt(initialXPText?.match(/\d+/)?.[0] || '0');

    await page.goto('/train/color-discrimination');
    await page.click('[data-testid="start-session-button"]');
    await page.click('[data-testid="complete-session-button"]');

    const earnedXPText = await page.locator('[data-testid="xp-earned-total"]').textContent();
    const earnedXP = parseInt(earnedXPText?.match(/\d+/)?.[0] || '0');

    await page.click('[data-testid="back-to-dashboard-button"]');

    const beforeReloadXPText = await page.locator('[data-testid="total-xp-display"]').textContent();
    const beforeReloadXP = parseInt(beforeReloadXPText?.match(/\d+/)?.[0] || '0');

    // WHEN: Page is refreshed
    await page.reload();

    // THEN: Total XP persists
    const afterReloadXPText = await page.locator('[data-testid="total-xp-display"]').textContent();
    const afterReloadXP = parseInt(afterReloadXPText?.match(/\d+/)?.[0] || '0');

    expect(afterReloadXP).toBe(beforeReloadXP);
    expect(afterReloadXP).toBe(initialXP + earnedXP);

    // AND: Level persists
    const beforeReloadLevel = await page.locator('[data-testid="level-badge"]').textContent();
    await page.reload();
    const afterReloadLevel = await page.locator('[data-testid="level-badge"]').textContent();

    expect(afterReloadLevel).toBe(beforeReloadLevel);
  });

  test('[P2] should load XP and level from localStorage on app init', async () => {
    // GIVEN: User has XP stored in localStorage
    await page.evaluate(() => {
      const gamificationState = {
        state: {
          totalXP: 250,
          currentLevel: 2,
          lastCelebratedLevel: 2,
        },
        version: 0,
      };
      localStorage.setItem('puzzletrainer-gamification', JSON.stringify(gamificationState));
    });

    // WHEN: User navigates to dashboard
    await page.goto('/dashboard');

    // THEN: Dashboard shows persisted XP and level
    await expect(page.locator('[data-testid="total-xp-display"]')).toContainText('250');
    await expect(page.locator('[data-testid="level-badge"]')).toContainText('2');
  });
});

test.describe('Story 7.1: XP & Level System - Streak Bonus Application @P2', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();

    // Set up user with 7-day streak
    await page.evaluate(() => {
      const gamificationState = {
        state: {
          currentStreak: 7,
          longestStreak: 7,
          lastTrainingDate: new Date().toISOString(),
        },
        version: 0,
      };
      localStorage.setItem('puzzletrainer-gamification', JSON.stringify(gamificationState));
    });

    await page.goto('/dashboard');
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P2] should apply streak bonus when user has 7+ day streak (AC-7.1.3)', async () => {
    // GIVEN: User has 7-day streak
    // Verify streak on dashboard
    await expect(page.locator('[data-testid="streak-days"]')).toContainText('7');

    // WHEN: User completes session with 50% score
    await page.goto('/train/color-discrimination');
    await page.click('[data-testid="start-session-button"]');
    await page.click('[data-testid="complete-session-button"]');

    // THEN: XP breakdown shows streak bonus
    await expect(page.locator('[data-testid="xp-streak"]')).toBeVisible();

    // AND: Streak bonus is approximately 10% of (base + performance)
    // For 50% score: base 10 + performance 20 = 30, streak bonus = 3
    const streakBonusText = await page.locator('[data-testid="xp-streak"]').textContent();
    expect(streakBonusText).toMatch(/Streak.*3/);

    // AND: Total XP includes streak bonus
    const totalXPText = await page.locator('[data-testid="xp-earned-total"]').textContent();
    const totalXP = parseInt(totalXPText?.match(/\d+/)?.[0] || '0');

    expect(totalXP).toBeGreaterThanOrEqual(33); // 10 + 20 + 3 = 33
  });

  test('[P2] should apply higher streak bonus for 30+ day streak (AC-7.1.3)', async () => {
    // GIVEN: User has 30-day streak
    await page.evaluate(() => {
      const gamificationState = {
        state: {
          currentStreak: 30,
          longestStreak: 30,
          lastTrainingDate: new Date().toISOString(),
        },
        version: 0,
      };
      localStorage.setItem('puzzletrainer-gamification', JSON.stringify(gamificationState));
    });

    await page.goto('/dashboard');
    await expect(page.locator('[data-testid="streak-days"]')).toContainText('30');

    // WHEN: User completes session with 50% score
    await page.goto('/train/color-discrimination');
    await page.click('[data-testid="start-session-button"]');
    await page.click('[data-testid="complete-session-button"]');

    // THEN: Streak bonus is approximately 25% of (base + performance)
    // For 50% score: base 10 + performance 20 = 30, streak bonus = 8 (rounded from 7.5)
    const streakBonusText = await page.locator('[data-testid="xp-streak"]').textContent();
    expect(streakBonusText).toMatch(/Streak.*[78]/); // Allow 7 or 8 due to rounding

    // AND: Total XP includes higher streak bonus
    const totalXPText = await page.locator('[data-testid="xp-earned-total"]').textContent();
    const totalXP = parseInt(totalXPText?.match(/\d+/)?.[0] || '0');

    expect(totalXP).toBeGreaterThanOrEqual(38); // 10 + 20 + 8 = 38
  });
});

test.describe('Story 7.1: XP & Level System - Performance Targets @P2', () => {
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

  test('[P2] should calculate XP without UI blocking or lag (AC-7.1.8)', async () => {
    // GIVEN: User completes a session
    await page.goto('/train/color-discrimination');
    await page.click('[data-testid="start-session-button"]');

    // WHEN: Session completes and XP is calculated
    const startTime = Date.now();
    await page.click('[data-testid="complete-session-button"]');

    // Wait for XP display (should be immediate)
    await page.waitForSelector('[data-testid="xp-earned-display"]', { timeout: 1000 });
    const endTime = Date.now();

    const calculationTime = endTime - startTime;

    // THEN: XP appears quickly (< 100ms for UI responsiveness)
    expect(calculationTime).toBeLessThan(100);

    // AND: No visible UI lag or blocking
    // (This is implicit - test would timeout if UI blocked)
  });

  test('[P2] should display XP immediately after session complete', async () => {
    // GIVEN: User completes session
    await page.goto('/train/color-discrimination');
    await page.click('[data-testid="start-session-button"]');
    await page.click('[data-testid="complete-session-button"]');

    // THEN: XP display appears immediately (within 500ms)
    await expect(page.locator('[data-testid="xp-earned-display"]')).toBeVisible({
      timeout: 500,
    });

    // AND: All XP components are visible
    await expect(page.locator('[data-testid="xp-earned-total"]')).toBeVisible();
    await expect(page.locator('[data-testid="xp-breakdown"]')).toBeVisible();
  });
});

test.describe('Story 7.1: XP & Level System - Edge Cases @P3', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P3] should award minimum XP for 0% score (base only)', async () => {
    // GIVEN: User completes session with 0% score
    await page.goto('/train/color-discrimination');
    await page.click('[data-testid="start-session-button"]');

    // Simulate 0% score (all incorrect answers)
    // Implementation-specific

    await page.click('[data-testid="complete-session-button"]');

    // THEN: Base XP is awarded (10 XP)
    await expect(page.locator('[data-testid="xp-base"]')).toContainText('10');

    // AND: Performance bonus is 0
    await expect(page.locator('[data-testid="xp-performance"]')).toContainText('0');

    // AND: Total XP is 10 (or 10 + streak bonus if applicable)
    const totalXPText = await page.locator('[data-testid="xp-earned-total"]').textContent();
    const totalXP = parseInt(totalXPText?.match(/\d+/)?.[0] || '0');

    expect(totalXP).toBeGreaterThanOrEqual(10);
  });

  test('[P3] should award maximum XP for 100% score with high streak', async () => {
    // GIVEN: User has 30+ day streak
    await page.evaluate(() => {
      const gamificationState = {
        state: {
          currentStreak: 30,
          longestStreak: 30,
          lastTrainingDate: new Date().toISOString(),
        },
        version: 0,
      };
      localStorage.setItem('puzzletrainer-gamification', JSON.stringify(gamificationState));
    });

    await page.goto('/train/color-discrimination');
    await page.click('[data-testid="start-session-button"]');

    // Complete session with 100% score
    // Implementation-specific

    await page.click('[data-testid="complete-session-button"]');

    // THEN: Maximum XP is awarded (63 XP)
    // 10 base + 40 performance + 13 streak (25% of 50) = 63

    const totalXPText = await page.locator('[data-testid="xp-earned-total"]').textContent();
    const totalXP = parseInt(totalXPText?.match(/\d+/)?.[0] || '0');

    expect(totalXP).toBeGreaterThanOrEqual(60); // Allow some tolerance
    expect(totalXP).toBeLessThanOrEqual(63); // Should not exceed maximum
  });
});
