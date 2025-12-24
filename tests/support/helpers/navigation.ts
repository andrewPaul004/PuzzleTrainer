/**
 * Navigation test helpers
 * Provides reusable helper functions for navigation testing
 */

import { Page, expect } from '@playwright/test';

/**
 * Navigation item paths
 */
export const NAV_PATHS = {
  dashboard: '/dashboard',
  train: '/train',
  progress: '/progress',
  profile: '/profile',
  login: '/login',
} as const;

/**
 * Navigation item names
 */
export const NAV_NAMES = {
  dashboard: 'Dashboard',
  train: 'Train',
  progress: 'Progress',
  profile: 'Profile',
} as const;

/**
 * Assert that desktop header is visible
 */
export async function assertDesktopHeaderVisible(page: Page) {
  const header = page.locator('header');
  await expect(header).toBeVisible();

  // Verify all navigation links are present
  await expect(page.getByRole('link', { name: NAV_NAMES.dashboard, exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: NAV_NAMES.train, exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: NAV_NAMES.progress, exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: NAV_NAMES.profile, exact: true })).toBeVisible();
}

/**
 * Assert that desktop header is hidden
 */
export async function assertDesktopHeaderHidden(page: Page) {
  const header = page.locator('header');
  await expect(header).not.toBeVisible();
}

/**
 * Assert that mobile navigation is visible
 */
export async function assertMobileNavVisible(page: Page) {
  const mobileNav = page.locator('nav[aria-label="Mobile navigation"]');
  await expect(mobileNav).toBeVisible();

  // Verify all 4 tabs are present
  const navLinks = await page.locator('nav[aria-label="Mobile navigation"] a').all();
  expect(navLinks).toHaveLength(4);
}

/**
 * Assert that mobile navigation is hidden
 */
export async function assertMobileNavHidden(page: Page) {
  const mobileNav = page.locator('nav[aria-label="Mobile navigation"]');
  await expect(mobileNav).not.toBeVisible();
}

/**
 * Navigate to page and wait for load
 */
export async function navigateAndWait(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
}

/**
 * Click navigation link and wait for navigation
 */
export async function clickNavLinkAndWait(page: Page, linkName: string) {
  await page.getByRole('link', { name: linkName, exact: true }).click();
  await page.waitForLoadState('networkidle');
}

/**
 * Assert that link has active state (primary color)
 */
export async function assertLinkIsActive(page: Page, linkName: string) {
  const link = page.getByRole('link', { name: linkName, exact: true });
  const className = await link.getAttribute('class');
  expect(className).toContain('text-primary');
}

/**
 * Assert that link does NOT have active state
 */
export async function assertLinkIsInactive(page: Page, linkName: string) {
  const link = page.getByRole('link', { name: linkName, exact: true });
  const className = await link.getAttribute('class');
  expect(className).not.toContain('text-primary');
  expect(className).toContain('text-muted-foreground');
}

/**
 * Get computed style property from element
 */
export async function getComputedStyle(page: Page, selector: string, property: string): Promise<string> {
  return page.locator(selector).evaluate((el, prop) => {
    return window.getComputedStyle(el).getPropertyValue(prop);
  }, property);
}

/**
 * Check if element has minimum touch target size (44x44px)
 */
export async function assertMinimumTouchTarget(page: Page, selector: string) {
  const dimensions = await page.locator(selector).evaluate((el) => {
    const rect = el.getBoundingClientRect();
    return {
      width: rect.width,
      height: rect.height,
    };
  });

  expect(dimensions.width).toBeGreaterThanOrEqual(44);
  expect(dimensions.height).toBeGreaterThanOrEqual(44);
}

/**
 * Navigate through all main pages and verify navigation works
 */
export async function verifyFullNavigationFlow(page: Page, isMobile: boolean = false) {
  // Start at dashboard
  await navigateAndWait(page, NAV_PATHS.dashboard);
  await expect(page).toHaveURL(NAV_PATHS.dashboard);

  // Navigate to Train
  await clickNavLinkAndWait(page, NAV_NAMES.train);
  await expect(page).toHaveURL(NAV_PATHS.train);
  await expect(page.getByRole('heading', { name: 'Train' })).toBeVisible();

  // Navigate to Progress
  await clickNavLinkAndWait(page, NAV_NAMES.progress);
  await expect(page).toHaveURL(NAV_PATHS.progress);
  await expect(page.getByRole('heading', { name: 'Progress' })).toBeVisible();

  // Navigate to Profile
  await clickNavLinkAndWait(page, NAV_NAMES.profile);
  await expect(page).toHaveURL(NAV_PATHS.profile);
  await expect(page.getByRole('heading', { name: 'Profile' })).toBeVisible();

  // Return to Dashboard
  await clickNavLinkAndWait(page, NAV_NAMES.dashboard);
  await expect(page).toHaveURL(NAV_PATHS.dashboard);
}
