/**
 * Session Test Helper - Story 2.8: Session Persistence & Auth State
 *
 * Provides utilities for managing session state in tests.
 *
 * @see docs/tests/atdd-checklist-2-8-session-persistence-auth-state.md
 */

import type { Page, BrowserContext } from '@playwright/test';

/**
 * Session cookie interface
 */
export interface SessionCookie {
  name: string;
  value: string;
  domain?: string;
  path?: string;
  expires?: number;
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: 'Strict' | 'Lax' | 'None';
}

/**
 * Save current session cookies for later restoration
 *
 * @param context - Browser context
 * @returns Array of session cookies
 */
export async function saveSessionCookies(context: BrowserContext): Promise<SessionCookie[]> {
  const cookies = await context.cookies();
  return cookies.filter(
    (cookie) =>
      cookie.name.includes('sb-') ||
      cookie.name.includes('auth') ||
      cookie.name.includes('session')
  );
}

/**
 * Restore session cookies to a context
 *
 * @param context - Browser context
 * @param cookies - Session cookies to restore
 */
export async function restoreSessionCookies(
  context: BrowserContext,
  cookies: SessionCookie[]
): Promise<void> {
  await context.addCookies(cookies);
}

/**
 * Clear all session-related cookies
 *
 * @param context - Browser context
 */
export async function clearSessionCookies(context: BrowserContext): Promise<void> {
  await context.clearCookies();
}

/**
 * Save localStorage state
 *
 * @param page - Page instance
 * @returns Serialized localStorage
 */
export async function saveLocalStorage(page: Page): Promise<string> {
  return await page.evaluate(() => JSON.stringify(window.localStorage));
}

/**
 * Restore localStorage state
 *
 * @param page - Page instance
 * @param storage - Serialized localStorage
 */
export async function restoreLocalStorage(page: Page, storage: string): Promise<void> {
  await page.addInitScript((storageData) => {
    const items = JSON.parse(storageData);
    for (const [key, value] of Object.entries(items)) {
      localStorage.setItem(key, value as string);
    }
  }, storage);
}

/**
 * Clear localStorage keys related to auth
 *
 * @param page - Page instance
 */
export async function clearAuthLocalStorage(page: Page): Promise<void> {
  await page.evaluate(() => {
    localStorage.removeItem('lastUserId');
    // Keep guestUserId - not cleared on logout
  });
}

/**
 * Simulate browser restart by creating new context with persisted session
 *
 * @param context - Current browser context
 * @returns New context with restored session
 */
export async function simulateBrowserRestart(
  context: BrowserContext
): Promise<BrowserContext> {
  // Save session state
  const cookies = await saveSessionCookies(context);

  // Close current context
  await context.close();

  // Create new context
  const browser = context.browser();
  if (!browser) {
    throw new Error('Browser not available');
  }

  const newContext = await browser.newContext();

  // Restore session
  await restoreSessionCookies(newContext, cookies);

  return newContext;
}

/**
 * Create an expired session cookie (for testing expiration)
 *
 * @returns Expired session cookie
 */
export function createExpiredSessionCookie(): SessionCookie {
  return {
    name: 'sb-auth-token',
    value: 'expired-token',
    domain: 'localhost',
    path: '/',
    expires: Date.now() - 3600 * 1000, // Expired 1 hour ago
    httpOnly: true,
    secure: false,
    sameSite: 'Lax',
  };
}

/**
 * Create a valid session cookie with custom expiration
 *
 * @param expiresInDays - Number of days until expiration (default: 7)
 * @returns Valid session cookie
 */
export function createValidSessionCookie(expiresInDays: number = 7): SessionCookie {
  return {
    name: 'sb-auth-token',
    value: 'valid-session-token',
    domain: 'localhost',
    path: '/',
    expires: Date.now() + expiresInDays * 24 * 60 * 60 * 1000,
    httpOnly: true,
    secure: false,
    sameSite: 'Lax',
  };
}

/**
 * Wait for session cookie to be set
 *
 * @param page - Page instance
 * @param timeout - Timeout in milliseconds (default: 5000)
 * @returns Session cookie when found
 */
export async function waitForSessionCookie(
  page: Page,
  timeout: number = 5000
): Promise<SessionCookie | null> {
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    const cookies = await page.context().cookies();
    const sessionCookie = cookies.find(
      (c) => c.name.includes('sb-') || c.name.includes('auth')
    );

    if (sessionCookie) {
      return sessionCookie as SessionCookie;
    }

    await page.waitForTimeout(100);
  }

  return null;
}

/**
 * Verify session cookie exists and is valid
 *
 * @param context - Browser context
 * @returns True if valid session cookie exists
 */
export async function hasValidSessionCookie(context: BrowserContext): Promise<boolean> {
  const cookies = await context.cookies();
  const sessionCookie = cookies.find(
    (c) => c.name.includes('sb-') || c.name.includes('auth')
  );

  if (!sessionCookie) {
    return false;
  }

  // Check if not expired
  if (sessionCookie.expires && sessionCookie.expires * 1000 < Date.now()) {
    return false;
  }

  return true;
}

/**
 * Set up guest user localStorage for testing
 *
 * @param page - Page instance
 * @param guestUserId - Guest user ID (default: generated)
 */
export async function setupGuestUser(
  page: Page,
  guestUserId: string = `guest-test-${Date.now()}`
): Promise<void> {
  await page.addInitScript((id) => {
    localStorage.setItem('guestUserId', id);
  }, guestUserId);
}

/**
 * Verify lastUserId exists in localStorage
 *
 * @param page - Page instance
 * @returns True if lastUserId exists
 */
export async function hasLastUserId(page: Page): Promise<boolean> {
  const lastUserId = await page.evaluate(() => localStorage.getItem('lastUserId'));
  return lastUserId !== null;
}

/**
 * Verify guestUserId exists in localStorage
 *
 * @param page - Page instance
 * @returns True if guestUserId exists
 */
export async function hasGuestUserId(page: Page): Promise<boolean> {
  const guestUserId = await page.evaluate(() => localStorage.getItem('guestUserId'));
  return guestUserId !== null;
}

/**
 * Simulate session expiration by clearing cookies
 *
 * @param context - Browser context
 */
export async function expireSession(context: BrowserContext): Promise<void> {
  await clearSessionCookies(context);
}

/**
 * Measure cache load time for user data
 *
 * @param page - Page instance
 * @param userDataSelector - Selector for user data element
 * @returns Load time in milliseconds
 */
export async function measureCacheLoadTime(
  page: Page,
  userDataSelector: string
): Promise<number> {
  const startTime = Date.now();

  await page.locator(userDataSelector).first().waitFor({ state: 'visible', timeout: 5000 });

  return Date.now() - startTime;
}
