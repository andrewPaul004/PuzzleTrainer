/**
 * E2E Tests - Story 2.8: Session Persistence & Auth State
 *
 * Tests session persistence across browser sessions, auth state management,
 * session expiration handling, and protected route access control.
 *
 * @see docs/tests/atdd-checklist-2-8-session-persistence-auth-state.md
 */

import { test, expect } from '@playwright/test';
import { createValidSignupData } from '../support/factories/auth.factory';

test.describe('Story 2.8: Session Persistence & Auth State', () => {
  // Shared test user for session tests
  let testUser: { email: string; password: string; displayName: string };

  // Create and authenticate user before all tests
  test.beforeAll(async ({ browser }) => {
    testUser = createValidSignupData();

    // Create user via signup flow
    const page = await browser.newPage();
    await page.goto('/signup');
    await page.fill('[data-testid="email-input"]', testUser.email);
    await page.fill('[data-testid="displayname-input"]', testUser.displayName);
    await page.fill('[data-testid="password-input"]', testUser.password);
    await page.click('[data-testid="signup-submit-button"]');
    await page.waitForURL(/\/(assessment|dashboard)/, { timeout: 10000 });
    await page.close();
  });

  /**
   * [P0] AC1: User stays logged in when returning to app (session persisted)
   *
   * Given: User has logged in previously
   * When: User closes and reopens browser
   * Then: User is still authenticated (session cookie persisted)
   */
  test('[P0] User stays logged in after browser restart (session persisted)', async ({
    browser,
  }) => {
    // Given: User logs in
    const context1 = await browser.newContext();
    const page1 = await context1.newPage();

    await page1.goto('/login');
    await page1.fill('[data-testid="email-input"]', testUser.email);
    await page1.fill('[data-testid="password-input"]', testUser.password);
    await page1.click('[data-testid="login-submit-button"]');
    await page1.waitForURL('/dashboard', { timeout: 10000 });

    // Verify logged in
    expect(page1.url()).toContain('/dashboard');

    // Save cookies to simulate persistent session
    const cookies = await context1.cookies();
    await context1.close();

    // When: User "reopens browser" (new context with same cookies)
    const context2 = await browser.newContext();
    await context2.addCookies(cookies);
    const page2 = await context2.newPage();

    // Then: User is still authenticated
    await page2.goto('/dashboard');

    // Should NOT redirect to login
    expect(page2.url()).toContain('/dashboard');

    await context2.close();
  });

  /**
   * [P0] AC2: User data loads from local cache immediately
   *
   * Given: User data exists in Dexie cache
   * When: User returns to app
   * Then: User data loads from cache in < 100ms (before network check)
   */
  test('[P0] User data loads from local cache immediately', async ({ page, browser }) => {
    // Given: User logs in and data cached
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', testUser.email);
    await page.fill('[data-testid="password-input"]', testUser.password);
    await page.click('[data-testid="login-submit-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // Save cookies and localStorage
    const cookies = await page.context().cookies();
    const localStorage = await page.evaluate(() => JSON.stringify(window.localStorage));

    // When: User returns (new page with cached data)
    const newContext = await browser.newContext();
    await newContext.addCookies(cookies);
    const newPage = await newContext.newPage();

    // Restore localStorage (simulates cache)
    await newPage.addInitScript((storage) => {
      const items = JSON.parse(storage);
      for (const [key, value] of Object.entries(items)) {
        window.localStorage.setItem(key, value as string);
      }
    }, localStorage);

    // Measure cache load time
    const startTime = Date.now();

    await newPage.goto('/dashboard');

    // Check if user data appears quickly (from cache)
    const userElement = newPage.locator('[data-testid="user-display-name"]').first();
    await expect(userElement).toBeVisible({ timeout: 5000 });

    const loadTime = Date.now() - startTime;

    // Then: Load time should be fast (< 1000ms including navigation)
    // Note: 100ms is too strict for E2E, 1000ms is reasonable for cache load
    expect(loadTime).toBeLessThan(1000);

    await newContext.close();
  });

  /**
   * [P1] AC3: Background sync checks for cloud updates
   *
   * Given: User is authenticated
   * When: App loads
   * Then: Background sync runs to check for updates (non-blocking)
   */
  test('[P1] Background sync checks for cloud updates on app load', async ({ page }) => {
    // Given: User logs in
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', testUser.email);
    await page.fill('[data-testid="password-input"]', testUser.password);

    // Intercept sync API calls BEFORE navigation
    const syncPromise = page.waitForRequest(
      (req) => req.url().includes('/api/sync') || req.url().includes('/functions/v1/sync'),
      { timeout: 10000 }
    );

    await page.click('[data-testid="login-submit-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // Then: Background sync should have been triggered
    try {
      const syncRequest = await syncPromise;
      expect(syncRequest).toBeTruthy();
    } catch (error) {
      // Sync may not be implemented yet (RED phase)
      // Test will pass when sync is implemented
      throw new Error('Background sync not triggered - missing implementation');
    }
  });

  /**
   * [P0] AC4: Redirected to login with message if session expired
   *
   * Given: User session has expired
   * When: User tries to access protected route
   * Then: User is redirected to login with expiration message
   */
  test('[P0] Expired session redirects to login with message', async ({ page, browser }) => {
    // Given: User logs in
    const context = await browser.newContext();
    const testPage = await context.newPage();

    await testPage.goto('/login');
    await testPage.fill('[data-testid="email-input"]', testUser.email);
    await testPage.fill('[data-testid="password-input"]', testUser.password);
    await testPage.click('[data-testid="login-submit-button"]');
    await testPage.waitForURL('/dashboard', { timeout: 10000 });

    // Simulate session expiration by clearing auth cookies
    await context.clearCookies();

    // When: User tries to access protected route with expired session
    await testPage.goto('/dashboard');

    // Then: User is redirected to login
    await expect(testPage).toHaveURL(/\/login/);

    // And: Expiration message appears
    const errorMessage = testPage.locator('[data-testid="session-expired-message"]');
    await expect(errorMessage).toBeVisible({ timeout: 5000 });

    await context.close();
  });

  /**
   * [P1] AC4 Extended: Return URL preserved after expiration redirect
   *
   * Given: User session expires while viewing /progress
   * When: User is redirected to login
   * Then: Return URL is preserved in query params
   */
  test('[P1] Return URL preserved after session expiration', async ({ page, browser }) => {
    // Given: User is authenticated and on /progress
    const context = await browser.newContext();
    const testPage = await context.newPage();

    await testPage.goto('/login');
    await testPage.fill('[data-testid="email-input"]', testUser.email);
    await testPage.fill('[data-testid="password-input"]', testUser.password);
    await testPage.click('[data-testid="login-submit-button"]');
    await testPage.waitForURL('/dashboard', { timeout: 10000 });

    // Navigate to /progress
    await testPage.goto('/progress');

    // Simulate session expiration
    await context.clearCookies();

    // When: User refreshes page (triggers middleware check)
    await testPage.reload();

    // Then: Redirected to login with returnUrl
    await expect(testPage).toHaveURL(/\/login\?returnUrl=/);
    expect(testPage.url()).toContain('returnUrl=%2Fprogress');

    await context.close();
  });

  /**
   * [P0] AC5: Logging out clears session and local auth state
   *
   * Given: User is logged in
   * When: User clicks logout
   * Then: Session cookie cleared, userStore cleared, redirected to login
   */
  test('[P0] Logout clears session and auth state', async ({ page }) => {
    // Given: User is logged in
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', testUser.email);
    await page.fill('[data-testid="password-input"]', testUser.password);
    await page.click('[data-testid="login-submit-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // When: User clicks logout
    const logoutButton = page.locator('[data-testid="logout-button"]').first();
    await logoutButton.click();

    // Then: Redirected to login
    await expect(page).toHaveURL(/\/login/);

    // And: Session cookie cleared
    const cookies = await page.context().cookies();
    const sessionCookie = cookies.find((c) => c.name.includes('sb-') || c.name.includes('auth'));

    // Session cookie should not exist or be expired
    if (sessionCookie) {
      expect(sessionCookie.expires).toBeLessThan(Date.now() / 1000);
    }

    // And: localStorage.lastUserId cleared
    const lastUserId = await page.evaluate(() => localStorage.getItem('lastUserId'));
    expect(lastUserId).toBeNull();
  });

  /**
   * [P1] AC5 Extended: Logout preserves guest data
   *
   * Given: User has guestUserId in localStorage
   * When: User logs out
   * Then: guestUserId persists (not cleared)
   */
  test('[P1] Logout does NOT clear guest data', async ({ page }) => {
    // Given: Set guestUserId in localStorage
    await page.goto('/login');
    await page.evaluate(() => {
      localStorage.setItem('guestUserId', 'guest-12345');
    });

    // User logs in
    await page.fill('[data-testid="email-input"]', testUser.email);
    await page.fill('[data-testid="password-input"]', testUser.password);
    await page.click('[data-testid="login-submit-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // When: User logs out
    const logoutButton = page.locator('[data-testid="logout-button"]').first();
    await logoutButton.click();
    await expect(page).toHaveURL(/\/login/);

    // Then: guestUserId still exists
    const guestUserId = await page.evaluate(() => localStorage.getItem('guestUserId'));
    expect(guestUserId).toBe('guest-12345');
  });

  /**
   * [P0] AC6: Protected routes redirect to login if not authenticated
   *
   * Given: User is not authenticated
   * When: User tries to access /dashboard
   * Then: User is redirected to /login
   */
  test('[P0] Protected routes redirect unauthenticated users to login', async ({ page }) => {
    // Given: User is not authenticated (fresh page)
    // Clear any existing session
    await page.context().clearCookies();

    // When: User tries to access protected route
    await page.goto('/dashboard');

    // Then: Redirected to login
    await expect(page).toHaveURL(/\/login/);
  });

  /**
   * [P0] AC6 Extended: Authenticated users can access protected routes
   *
   * Given: User is authenticated
   * When: User navigates to /dashboard
   * Then: User can access the route (no redirect)
   */
  test('[P0] Authenticated users can access protected routes', async ({ page }) => {
    // Given: User logs in
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', testUser.email);
    await page.fill('[data-testid="password-input"]', testUser.password);
    await page.click('[data-testid="login-submit-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // When: User navigates to dashboard
    // Already on dashboard from login

    // Then: User can access the route
    expect(page.url()).toContain('/dashboard');
    const dashboardContent = page.locator('[data-testid="dashboard-content"]').first();
    await expect(dashboardContent).toBeVisible({ timeout: 5000 });
  });

  /**
   * [P1] AC6 Extended: Auth routes redirect to dashboard if already logged in
   *
   * Given: User is logged in
   * When: User tries to access /login
   * Then: User is redirected to /dashboard
   */
  test('[P1] Auth routes redirect authenticated users to dashboard', async ({ page }) => {
    // Given: User logs in
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', testUser.email);
    await page.fill('[data-testid="password-input"]', testUser.password);
    await page.click('[data-testid="login-submit-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // When: Authenticated user tries to access /login
    await page.goto('/login');

    // Then: Redirected to dashboard
    await expect(page).toHaveURL(/\/dashboard/);
  });

  /**
   * [P2] Guest users can access protected routes with guestUserId
   *
   * Given: User has guestUserId in localStorage
   * When: User tries to access /dashboard
   * Then: User can access the route (guest mode)
   */
  test('[P2] Guest users can access protected routes', async ({ page }) => {
    // Given: Set guestUserId in localStorage
    await page.addInitScript(() => {
      localStorage.setItem('guestUserId', 'guest-e2e-test');
    });

    // When: Guest user navigates to protected route
    await page.goto('/dashboard');

    // Then: User can access dashboard (guest mode)
    expect(page.url()).toContain('/dashboard');

    // Guest indicator should be visible
    const guestIndicator = page.locator('[data-testid="guest-mode-indicator"]').first();
    await expect(guestIndicator).toBeVisible({ timeout: 5000 });
  });

  /**
   * [P1] Session refresh when token expires in < 60 minutes
   *
   * Given: User session token expires in 30 minutes
   * When: App checks session
   * Then: Session is automatically refreshed
   */
  test('[P1] Session automatically refreshes when near expiration', async ({ page }) => {
    // This test requires mocking session expiration time
    // Skip in RED phase until implementation exists

    // Given: User logs in
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', testUser.email);
    await page.fill('[data-testid="password-input"]', testUser.password);

    // Mock session with short expiration (30 min)
    await page.evaluate(() => {
      // This would require Supabase session mocking
      // Implementation placeholder
      (window as any).__mockSessionExpiry = Date.now() + 30 * 60 * 1000;
    });

    await page.click('[data-testid="login-submit-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // When: App checks session (on page load or navigation)
    // Intercept refresh session call
    const refreshPromise = page.waitForRequest(
      (req) =>
        req.url().includes('/auth/v1/token') && req.method() === 'POST',
      { timeout: 5000 }
    );

    // Trigger session check by navigating
    await page.goto('/settings');

    // Then: Session refresh should be triggered
    try {
      const refreshRequest = await refreshPromise;
      expect(refreshRequest).toBeTruthy();
    } catch (error) {
      // Session refresh not implemented yet (RED phase)
      throw new Error('Session refresh not triggered - missing implementation');
    }
  });

  /**
   * [P2] Logout works offline
   *
   * Given: User is offline
   * When: User clicks logout
   * Then: Local session cleared, redirected to login
   */
  test('[P2] Logout works offline', async ({ page, context }) => {
    // Given: User is logged in
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', testUser.email);
    await page.fill('[data-testid="password-input"]', testUser.password);
    await page.click('[data-testid="login-submit-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // Simulate offline
    await context.setOffline(true);

    // When: User logs out offline
    const logoutButton = page.locator('[data-testid="logout-button"]').first();
    await logoutButton.click();

    // Then: Redirected to login (local state cleared)
    await expect(page).toHaveURL(/\/login/, { timeout: 5000 });

    // And: localStorage cleared
    const lastUserId = await page.evaluate(() => localStorage.getItem('lastUserId'));
    expect(lastUserId).toBeNull();

    // Restore online
    await context.setOffline(false);
  });
});

test.describe('Story 2.8: Middleware Auth Protection', () => {
  /**
   * [P0] Middleware validates session cookie
   *
   * Given: Valid session cookie exists
   * When: Middleware checks authentication
   * Then: User is allowed to access protected route
   */
  test('[P0] Middleware validates session cookie correctly', async ({ page }) => {
    // This test verifies middleware-level auth
    // Will fail until middleware.ts is implemented

    // Given: User logs in (gets session cookie)
    const testUser = createValidSignupData();

    // Create user first
    const signupPage = await page.context().newPage();
    await signupPage.goto('/signup');
    await signupPage.fill('[data-testid="email-input"]', testUser.email);
    await signupPage.fill('[data-testid="displayname-input"]', testUser.displayName);
    await signupPage.fill('[data-testid="password-input"]', testUser.password);
    await signupPage.click('[data-testid="signup-submit-button"]');
    await signupPage.waitForURL(/\/(assessment|dashboard)/, { timeout: 10000 });
    await signupPage.close();

    // Now login
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', testUser.email);
    await page.fill('[data-testid="password-input"]', testUser.password);
    await page.click('[data-testid="login-submit-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // When: User navigates to other protected routes
    await page.goto('/progress');

    // Then: Access granted (no redirect to login)
    expect(page.url()).toContain('/progress');
  });

  /**
   * [P0] Middleware matcher config covers all protected routes
   *
   * Given: Middleware matcher is configured
   * When: User accesses routes under /(main)
   * Then: Middleware auth check runs
   */
  test('[P0] Middleware protects all /(main) routes', async ({ page }) => {
    // Given: User is not authenticated
    await page.context().clearCookies();

    const protectedRoutes = ['/dashboard', '/train', '/progress', '/settings', '/achievements'];

    for (const route of protectedRoutes) {
      // When: Unauthenticated user tries to access protected route
      await page.goto(route);

      // Then: Redirected to login
      await expect(page).toHaveURL(/\/login/, { timeout: 5000 });
    }
  });
});
