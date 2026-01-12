/**
 * E2E Auth Helper
 *
 * Provides utilities for setting up authentication state in E2E tests.
 * Solves the auth middleware blocking issue identified in Epic 5 retrospective.
 *
 * @see docs/sprint-artifacts/epic-5-retro-2026-01-10.md (lines 496-512)
 */

import { Page, BrowserContext } from '@playwright/test';

/**
 * Sets up a guest user session for E2E tests
 *
 * This bypasses the auth middleware (src/middleware.ts) which requires
 * either a valid Supabase session OR a guestUserId cookie to access
 * protected routes (/dashboard, /train, /assessment, etc.).
 *
 * @param context - Playwright browser context
 * @returns The guest user ID that was set
 *
 * @example
 * ```typescript
 * test.beforeEach(async ({ page, context }) => {
 *   await setupGuestUser(context);
 *   await page.goto('/dashboard');
 * });
 * ```
 */
export async function setupGuestUser(context: BrowserContext): Promise<string> {
  const guestUserId = `guest-e2e-${Date.now()}`;

  await context.addCookies([{
    name: 'guestUserId',
    value: guestUserId,
    domain: 'localhost',
    path: '/',
  }]);

  return guestUserId;
}

/**
 * Sets up a guest user and navigates to a protected route
 *
 * Convenience function that combines guest setup with navigation.
 * Use this in beforeEach hooks for tests that need to start on a protected route.
 *
 * @param context - Playwright browser context
 * @param page - Playwright page
 * @param route - Protected route to navigate to (default: '/dashboard')
 * @returns The guest user ID that was set
 *
 * @example
 * ```typescript
 * test.beforeEach(async ({ page, context }) => {
 *   await setupGuestAndNavigate(context, page, '/train');
 * });
 * ```
 */
export async function setupGuestAndNavigate(
  context: BrowserContext,
  page: Page,
  route: string = '/dashboard'
): Promise<string> {
  const guestUserId = await setupGuestUser(context);
  await page.goto(route);
  return guestUserId;
}

/**
 * Clears all auth cookies (for testing logout scenarios)
 *
 * @param context - Playwright browser context
 *
 * @example
 * ```typescript
 * test('logout clears session', async ({ page, context }) => {
 *   await setupGuestUser(context);
 *   await page.goto('/dashboard');
 *
 *   await page.click('[data-testid="logout-button"]');
 *   await clearAuthCookies(context);
 *
 *   // Should redirect to login
 *   await expect(page).toHaveURL('/login');
 * });
 * ```
 */
export async function clearAuthCookies(context: BrowserContext): Promise<void> {
  await context.clearCookies();
}

/**
 * Waits for navigation to be available on the page
 *
 * Use this after navigating to a route inside the (main) layout to ensure
 * the Header (desktop) or MobileNav (mobile) has loaded before interacting
 * with navigation links.
 *
 * @param page - Playwright page
 * @param timeout - Max wait time in milliseconds (default: 10000)
 *
 * @example
 * ```typescript
 * test('navigate to training', async ({ page, context }) => {
 *   await setupGuestAndNavigate(context, page);
 *   await waitForNavigation(page);
 *
 *   await page.click('[data-testid="train-link"]');
 *   await expect(page).toHaveURL('/train');
 * });
 * ```
 */
export async function waitForNavigation(page: Page, timeout: number = 10000): Promise<void> {
  // Wait for either desktop header or mobile nav to be present
  // Desktop: train-link in Header (visible at ≥1024px)
  // Mobile: train-link in MobileNav (visible at <1024px)
  await page.waitForSelector('[data-testid="train-link"]', {
    timeout,
    state: 'visible'
  });
}
