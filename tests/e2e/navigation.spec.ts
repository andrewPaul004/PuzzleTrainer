/**
 * E2E tests for navigation functionality
 * Story: 1-3-core-layout-components
 * AC1: Desktop (1024px+) displays top header
 * AC2: Mobile (<1024px) displays bottom tab navigation
 * AC3: Smooth transitions between pages
 * AC4: Active navigation state
 * AC5: Layout adapts responsively
 * AC8: Navigation items match specification
 *
 * @P1 - High priority: Core navigation functionality
 */

import { test, expect } from '@playwright/test';

test.describe('Desktop Navigation @P1', () => {
  test.use({ viewport: { width: 1280, height: 720 } });

  test('should display desktop header at ≥1024px', async ({ page }) => {
    await page.goto('/dashboard');

    // Header should be visible
    const header = page.locator('header');
    await expect(header).toBeVisible();

    // Logo should be present
    await expect(page.getByText('PuzzleTrainer')).toBeVisible();

    // All navigation links should be present
    await expect(page.getByRole('link', { name: 'Dashboard', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Train', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Progress', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Profile', exact: true })).toBeVisible();

    // XP placeholder should be visible
    await expect(page.getByText(/XP:/)).toBeVisible();

    // User avatar placeholder should be visible
    await expect(page.getByRole('img', { name: /User avatar/ })).toBeVisible();
  });

  test('should hide mobile navigation at ≥1024px', async ({ page }) => {
    await page.goto('/dashboard');

    // Mobile nav should not be visible
    const mobileNav = page.locator('nav[aria-label="Mobile navigation"]');
    await expect(mobileNav).not.toBeVisible();
  });

  test('should navigate between pages via desktop header', async ({ page }) => {
    await page.goto('/dashboard');

    // Navigate to Train page
    await page.getByRole('link', { name: 'Train', exact: true }).click();
    await expect(page).toHaveURL('/train');
    await expect(page.getByRole('heading', { name: 'Train' })).toBeVisible();

    // Navigate to Progress page
    await page.getByRole('link', { name: 'Progress', exact: true }).click();
    await expect(page).toHaveURL('/progress');
    await expect(page.getByRole('heading', { name: 'Progress' })).toBeVisible();

    // Navigate to Profile page
    await page.getByRole('link', { name: 'Profile', exact: true }).click();
    await expect(page).toHaveURL('/profile');
    await expect(page.getByRole('heading', { name: 'Profile' })).toBeVisible();
  });

  test('should highlight active navigation link', async ({ page }) => {
    await page.goto('/train');

    const trainLink = page.getByRole('link', { name: 'Train', exact: true });

    // Active link should have primary color class
    const className = await trainLink.getAttribute('class');
    expect(className).toContain('text-primary');
  });
});

test.describe('Mobile Navigation @P1', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('should display mobile bottom navigation at <1024px', async ({ page }) => {
    await page.goto('/dashboard');

    // Mobile nav should be visible
    const mobileNav = page.locator('nav[aria-label="Mobile navigation"]');
    await expect(mobileNav).toBeVisible();

    // All 4 navigation items should be present
    await expect(page.getByRole('link', { name: 'Dashboard', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Train', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Progress', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Profile', exact: true })).toBeVisible();

    // Each item should have an icon
    const navLinks = await page.locator('nav[aria-label="Mobile navigation"] a').all();
    expect(navLinks).toHaveLength(4);

    for (const link of navLinks) {
      const svg = link.locator('svg');
      await expect(svg).toBeVisible();
    }
  });

  test('should hide desktop header at <1024px', async ({ page }) => {
    await page.goto('/dashboard');

    // Desktop header should not be visible
    const header = page.locator('header');
    await expect(header).not.toBeVisible();
  });

  test('should navigate between pages via mobile tabs', async ({ page }) => {
    await page.goto('/dashboard');

    // Navigate to Train page
    await page.getByRole('link', { name: 'Train', exact: true }).click();
    await expect(page).toHaveURL('/train');
    await expect(page.getByRole('heading', { name: 'Train' })).toBeVisible();

    // Navigate to Progress page
    await page.getByRole('link', { name: 'Progress', exact: true }).click();
    await expect(page).toHaveURL('/progress');
    await expect(page.getByRole('heading', { name: 'Progress' })).toBeVisible();

    // Navigate to Profile page
    await page.getByRole('link', { name: 'Profile', exact: true }).click();
    await expect(page).toHaveURL('/profile');
    await expect(page.getByRole('heading', { name: 'Profile' })).toBeVisible();
  });

  test('should highlight active tab with primary color', async ({ page }) => {
    await page.goto('/progress');

    const progressLink = page.getByRole('link', { name: 'Progress', exact: true });

    // Active link should have primary color class
    const className = await progressLink.getAttribute('class');
    expect(className).toContain('text-primary');
  });
});

test.describe('Responsive Layout @P1', () => {
  test('should adapt layout at all breakpoints', async ({ page }) => {
    // Test mobile (320px)
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('/dashboard');
    await expect(page.locator('nav[aria-label="Mobile navigation"]')).toBeVisible();

    // Test tablet (768px)
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page.locator('nav[aria-label="Mobile navigation"]')).toBeVisible();

    // Test desktop (1024px)
    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('nav[aria-label="Mobile navigation"]')).not.toBeVisible();

    // Test large (1280px)
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(page.locator('header')).toBeVisible();

    // Content should have max-width container
    const main = page.locator('main > div');
    const maxWidth = await main.evaluate(el => window.getComputedStyle(el).maxWidth);
    expect(maxWidth).toBe('1200px');
  });
});

test.describe('Keyboard Navigation @P1', () => {
  test.use({ viewport: { width: 1280, height: 720 } });

  test('should support keyboard navigation through nav items', async ({ page }) => {
    await page.goto('/dashboard');

    // Tab through navigation items
    await page.keyboard.press('Tab'); // Logo
    await page.keyboard.press('Tab'); // Dashboard
    await page.keyboard.press('Tab'); // Train
    await page.keyboard.press('Tab'); // Progress
    await page.keyboard.press('Tab'); // Profile

    // Profile link should be focused
    const profileLink = page.getByRole('link', { name: 'Profile', exact: true });
    await expect(profileLink).toBeFocused();

    // Press Enter to navigate
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/profile');
  });
});

test.describe('Content Container @P2', () => {
  test('should center content with max-width on large screens', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/dashboard');

    const container = page.locator('main > div');

    // Check for max-width class
    const className = await container.getAttribute('class');
    expect(className).toContain('max-w-[1200px]');
    expect(className).toContain('mx-auto');
  });
});
