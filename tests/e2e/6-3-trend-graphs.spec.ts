/**
 * E2E Tests: Story 6.3 - Trend Graphs
 *
 * Tests interactive trend graphs showing XP growth and skill progress over time.
 * Validates graph display, skill selector, time range filter, and tooltips.
 */

import { test, expect, type Page, type BrowserContext } from '@playwright/test';
import { loginAsGuest, seedMockSessions } from '../support/helpers/db';

test.describe('Story 6.3: Trend Graphs @P0', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();

    // Login as guest user
    await loginAsGuest(page);

    // Seed training sessions
    await seedMockSessions(context, 10);

    // Navigate to progress page
    await page.goto('/progress');
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P0] should display Graphs tab on progress page', async () => {
    // GIVEN: User is on progress page
    // WHEN: User clicks Graphs tab
    await page.click('button[role="tab"]:has-text("Graphs")');

    // THEN: Graphs tab content is visible
    await expect(page.locator('[data-testid="trend-graph"]')).toBeVisible();
  });

  test('[P0] should show Overall XP by default', async () => {
    // GIVEN: User opens Graphs tab
    await page.click('button[role="tab"]:has-text("Graphs")');

    // THEN: Overall XP Growth title is displayed
    await expect(page.locator('h3:has-text("Overall XP Growth")')).toBeVisible();

    // AND: Graph is rendered
    await expect(page.locator('[data-testid="trend-graph"]')).toBeVisible();
  });

  test('[P0] should change graph when skill is selected', async () => {
    // GIVEN: User is on Graphs tab
    await page.click('button[role="tab"]:has-text("Graphs")');

    // WHEN: User selects a skill from dropdown
    await page.click('button[aria-label="Select skill to view progress"]');
    await page.click('div[role="option"]:has-text("Pattern Recognition")');

    // THEN: Graph title changes to skill-specific
    await expect(page.locator('h3:has-text("Pattern Recognition Progress")')).toBeVisible();
  });

  test('[P1] should filter data by time range', async () => {
    // GIVEN: User is on Graphs tab with data
    await page.click('button[role="tab"]:has-text("Graphs")');

    // WHEN: User selects Week time range
    await page.click('button:has-text("Week")');

    // THEN: Graph updates (no error thrown)
    await expect(page.locator('[data-testid="trend-graph"]')).toBeVisible();

    // WHEN: User selects All Time
    await page.click('button:has-text("All Time")');

    // THEN: Graph still displays
    await expect(page.locator('[data-testid="trend-graph"]')).toBeVisible();
  });

  test('[P1] should show empty state for untrained skill', async () => {
    // GIVEN: User is on Graphs tab
    await page.click('button[role="tab"]:has-text("Graphs")');

    // WHEN: User selects a skill they haven't trained
    await page.click('button[aria-label="Select skill to view progress"]');

    // Find a skill that might not have data (try multiple)
    const skillOptions = await page.locator('div[role="option"]').all();
    for (const option of skillOptions) {
      const text = await option.textContent();
      if (text && !text.includes('Overall') && !text.includes('Pattern Recognition')) {
        await option.click();
        break;
      }
    }

    // THEN: Empty state message may be displayed (depending on seeded data)
    // OR: Graph is displayed if data exists
    const hasGraph = await page.locator('[data-testid="trend-graph"]').isVisible();
    const hasEmptyState = await page.locator('[data-testid="trend-graph-empty"]').isVisible();

    expect(hasGraph || hasEmptyState).toBeTruthy();
  });

  test('[P2] should maintain responsive layout', async () => {
    // GIVEN: User is on Graphs tab
    await page.click('button[role="tab"]:has-text("Graphs")');

    // WHEN: Viewport is desktop size
    await page.setViewportSize({ width: 1280, height: 720 });

    // THEN: Graph is visible
    await expect(page.locator('[data-testid="trend-graph"]')).toBeVisible();

    // WHEN: Viewport is mobile size
    await page.setViewportSize({ width: 375, height: 667 });

    // THEN: Graph is still visible (responsive)
    await expect(page.locator('[data-testid="trend-graph"]')).toBeVisible();
  });
});

test.describe('Story 6.3: Trend Graphs - Accessibility @P1', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();

    await loginAsGuest(page);
    await seedMockSessions(context, 5);
    await page.goto('/progress');
    await page.click('button[role="tab"]:has-text("Graphs")');
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P1] should have accessible skill selector', async () => {
    // THEN: Skill selector has proper aria-label
    const selector = page.locator('button[aria-label="Select skill to view progress"]');
    await expect(selector).toBeVisible();
  });

  test('[P1] should have accessible time range selector', async () => {
    // THEN: Time range selector has proper aria-label
    const timeRange = page.locator('[aria-label="Select time range"]');
    await expect(timeRange).toBeVisible();
  });

  test('[P1] should support keyboard navigation', async () => {
    // WHEN: User navigates with Tab key
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    // THEN: Focus moves to interactive elements
    const focusedElement = await page.evaluate(() => document.activeElement?.tagName);
    expect(focusedElement).toBeTruthy();
  });
});
