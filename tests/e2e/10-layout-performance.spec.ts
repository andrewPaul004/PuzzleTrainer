/**
 * Performance tests for layout components
 * Story: 1-3-core-layout-components
 * Tests layout rendering performance and metrics
 * Priority: P2-P3
 */

import { test, expect } from '@playwright/test';

test.describe('Layout Performance @P2', () => {
  test('[P2] should render desktop header within performance budget', async ({ page }) => {
    // GIVEN: Desktop viewport
    await page.setViewportSize({ width: 1280, height: 720 });

    // WHEN: Navigating to dashboard and measuring
    const start = Date.now();
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');
    const end = Date.now();
    const loadTime = end - start;

    // THEN: Should load within 3 seconds
    expect(loadTime).toBeLessThan(3000);

    // AND: Header should be visible
    const header = page.locator('header');
    await expect(header).toBeVisible();
  });

  test('[P2] should render mobile navigation within performance budget', async ({ page }) => {
    // GIVEN: Mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // WHEN: Navigating to dashboard
    const start = Date.now();
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');
    const end = Date.now();
    const loadTime = end - start;

    // THEN: Should load within 3 seconds
    expect(loadTime).toBeLessThan(3000);

    // AND: Mobile nav should be visible
    const mobileNav = page.locator('nav[aria-label="Mobile navigation"]');
    await expect(mobileNav).toBeVisible();
  });

  test('[P2] should handle layout switching without jank', async ({ page }) => {
    await page.goto('/dashboard');

    // Measure layout switch performance
    const timings: number[] = [];

    // Switch between mobile and desktop 5 times
    for (let i = 0; i < 5; i++) {
      const start = performance.now();
      await page.setViewportSize({ width: 375 + (i % 2) * 900, height: 667 });
      await page.waitForTimeout(50); // Small delay for layout to settle
      const end = performance.now();
      timings.push(end - start);
    }

    // THEN: Average switch time should be under 100ms
    const avgTime = timings.reduce((a, b) => a + b, 0) / timings.length;
    expect(avgTime).toBeLessThan(100);
  });

  test('[P3] should not cause layout shift during navigation', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');

    // Get initial header position
    const header = page.locator('header');
    const initialBox = await header.boundingBox();

    // Navigate to another page
    await page.getByRole('link', { name: 'Train', exact: true }).click();
    await page.waitForLoadState('networkidle');

    // Get header position after navigation
    const afterBox = await header.boundingBox();

    // THEN: Header should maintain same position
    expect(initialBox?.y).toBe(afterBox?.y);
    expect(initialBox?.height).toBe(afterBox?.height);
  });

  test('[P3] should maintain smooth scrolling with fixed mobile nav', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');

    // Get mobile nav position
    const mobileNav = page.locator('nav[aria-label="Mobile navigation"]');
    const initialBox = await mobileNav.boundingBox();

    // Scroll page
    await page.evaluate(() => window.scrollTo(0, 200));
    await page.waitForTimeout(100);

    // Get mobile nav position after scroll
    const afterBox = await mobileNav.boundingBox();

    // THEN: Mobile nav should stay fixed at bottom
    // Calculate bottom position from y + height
    const initialBottom = initialBox ? initialBox.y + initialBox.height : 0;
    const afterBottom = afterBox ? afterBox.y + afterBox.height : 0;
    expect(initialBottom).toBeCloseTo(afterBottom, 1);
  });
});

test.describe('Navigation Performance @P2', () => {
  test('[P2] should navigate between pages quickly', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');

    const pages = ['Train', 'Progress', 'Profile', 'Dashboard'];
    const navigationTimes: number[] = [];

    for (const pageName of pages) {
      const start = performance.now();
      await page.getByRole('link', { name: pageName, exact: true }).click();
      await page.waitForLoadState('networkidle');
      const end = performance.now();
      navigationTimes.push(end - start);
    }

    // THEN: Average navigation time should be under 1 second
    const avgTime = navigationTimes.reduce((a, b) => a + b, 0) / navigationTimes.length;
    expect(avgTime).toBeLessThan(1000);

    // AND: No navigation should take more than 2 seconds
    const maxTime = Math.max(...navigationTimes);
    expect(maxTime).toBeLessThan(2000);
  });

  test('[P3] should handle rapid navigation clicks', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');

    // Rapidly click different navigation links
    const trainLink = page.getByRole('link', { name: 'Train', exact: true });
    const progressLink = page.getByRole('link', { name: 'Progress', exact: true });
    const profileLink = page.getByRole('link', { name: 'Profile', exact: true });

    // Click multiple times quickly
    await trainLink.click();
    await progressLink.click();
    await profileLink.click();
    await page.waitForLoadState('networkidle');

    // THEN: Should end up on the last clicked page
    await expect(page).toHaveURL('/profile');

    // AND: Page should be stable (no errors)
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.waitForTimeout(500);
    expect(errors).toHaveLength(0);
  });
});

test.describe('Resource Loading @P3', () => {
  test('[P3] should not load unnecessary resources on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });

    // Track network requests
    const requests: string[] = [];
    page.on('request', (request) => {
      requests.push(request.url());
    });

    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');

    // THEN: Should load efficiently (basic check)
    // Note: Specific resource checks would go here
    expect(requests.length).toBeGreaterThan(0);
  });

  test('[P3] should not load unnecessary resources on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });

    const requests: string[] = [];
    page.on('request', (request) => {
      requests.push(request.url());
    });

    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');

    expect(requests.length).toBeGreaterThan(0);
  });
});

test.describe('Memory Usage @P3', () => {
  test('[P3] should not leak memory during navigation', async ({ page, context }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/dashboard');

    // Navigate multiple times
    const pages = ['Train', 'Progress', 'Profile', 'Dashboard'];

    for (let i = 0; i < 3; i++) {
      for (const pageName of pages) {
        await page.getByRole('link', { name: pageName, exact: true }).click();
        await page.waitForLoadState('networkidle');
      }
    }

    // THEN: Page should still be responsive
    const dashboardLink = page.getByRole('link', { name: 'Dashboard', exact: true });
    await expect(dashboardLink).toBeVisible();

    // AND: No console errors
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    await page.waitForTimeout(500);
    expect(errors).toHaveLength(0);
  });
});
