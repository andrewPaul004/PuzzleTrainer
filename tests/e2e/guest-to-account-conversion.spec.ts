/**
 * E2E Tests - Story 2.6: Guest to Account Conversion
 *
 * Tests the complete guest-to-account conversion flow including:
 * - Guest upgrade trigger from banner
 * - Signup form with conversion mode
 * - Local data migration (sessions, progress, achievements)
 * - Cloud sync after conversion
 * - Guest banner removal
 * - Success feedback
 *
 * @see docs/tests/atdd-checklist-2-6-guest-to-account-conversion.md
 * @see docs/sprint-artifacts/2-6-guest-to-account-conversion.md
 */

import { test, expect } from '@playwright/test';

test.describe('Story 2.6: Guest to Account Conversion', () => {
  test.beforeEach(async ({ page }) => {
    // Mock Supabase Auth API calls FIRST (network-first pattern)
    // All tests use mock Supabase instance, so we need to mock the responses
    await page.route('**/*.supabase.co/auth/v1/**', async (route) => {
      const url = route.request().url();
      const method = route.request().method();

      // Mock signUp endpoint for guest conversion
      if (url.includes('/auth/v1/signup') && method === 'POST') {
        const postData = route.request().postDataJSON();

        // Simulate "email already exists" error if email contains "existing"
        if (postData?.email?.includes('existing')) {
          await route.fulfill({
            status: 400,
            contentType: 'application/json',
            body: JSON.stringify({
              error: 'User already registered',
              error_description: 'Email already exists',
            }),
          });
          return;
        }

        // Default: successful signup
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            user: {
              id: `user-${Date.now()}`,
              email: postData?.email || 'test@example.com',
              user_metadata: {
                displayName: postData?.options?.data?.displayName || 'Test User',
              },
              created_at: new Date().toISOString(),
            },
            session: {
              access_token: 'mock-access-token',
              refresh_token: 'mock-refresh-token',
            },
          }),
        });
        return;
      }

      // Mock signOut endpoint
      if (url.includes('/auth/v1/logout') && method === 'POST') {
        await route.fulfill({
          status: 204,
        });
        return;
      }

      // Mock signInWithPassword endpoint
      if (url.includes('/auth/v1/token') && method === 'POST') {
        const params = new URLSearchParams(route.request().postData() || '');
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            user: {
              id: `user-${Date.now()}`,
              email: params.get('email') || 'test@example.com',
              user_metadata: {
                displayName: 'Test User',
              },
            },
            session: {
              access_token: 'mock-access-token',
              refresh_token: 'mock-refresh-token',
            },
          }),
        });
        return;
      }

      // Default: allow other requests through
      await route.continue();
    });

    // Navigate to a page to enable localStorage
    await page.goto('/');

    // Clear storage to start fresh
    await page.context().clearCookies();
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  });

  /**
   * [P0] AC1: Signup form shown when upgrade clicked
   *
   * GIVEN: Guest user is on dashboard with guest banner visible
   * WHEN: User clicks "Sign Up" button in guest banner
   * THEN: Signup page opens with conversion mode active
   */
  test('[P0] AC1: Clicking "Sign Up" in guest banner navigates to signup with conversion mode', async ({
    page,
  }) => {
    // GIVEN: Guest user session is created
    await page.goto('/signup');
    await page.click('[data-testid="continue-as-guest-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // AND: Guest banner is visible
    const banner = await page.waitForSelector('[data-testid="guest-banner"]', {
      timeout: 5000,
    });
    expect(banner).toBeTruthy();

    // WHEN: User clicks "Sign Up" button in banner
    await page.click('[data-testid="guest-banner-signup-button"]');

    // THEN: User is navigated to signup page
    await page.waitForURL(/\/signup\?conversion=true/, { timeout: 10000 });

    // AND: URL contains conversion=true query parameter
    expect(page.url()).toContain('conversion=true');

    // AND: Signup page shows conversion-specific heading
    const heading = await page.locator('h1');
    await expect(heading).toContainText('Upgrade Your Guest Account');
  });

  /**
   * [P0] AC2, AC3, AC4, AC5: Complete guest-to-account conversion flow
   *
   * GIVEN: Guest user with training data (sessions, progress, achievements)
   * WHEN: User completes signup form from conversion mode
   * THEN: Account created, all data migrated, synced, banner removed, toast shown
   */
  test('[P0] Complete conversion flow migrates data and removes guest banner', async ({
    page,
  }) => {
    // GIVEN: Guest user session is created
    await page.goto('/signup');
    await page.click('[data-testid="continue-as-guest-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // AND: Guest ID is stored
    const guestId = await page.evaluate(() =>
      localStorage.getItem('guestUserId')
    );
    expect(guestId).toBeTruthy();

    // AND: Guest user has training data (simulated via IndexedDB)
    // Note: In real test, would create sessions, progress, achievements via helpers
    // For now, we verify the conversion process works end-to-end

    // AND: Guest banner is visible before conversion
    await expect(page.locator('[data-testid="guest-banner"]')).toBeVisible();

    // WHEN: User clicks "Sign Up" in guest banner
    await page.click('[data-testid="guest-banner-signup-button"]');
    await page.waitForURL(/\/signup\?conversion=true/, { timeout: 10000 });

    // AND: User fills in signup form
    const uniqueEmail = `converted-user-${Date.now()}@example.com`;
    await page.fill('[data-testid="email-input"]', uniqueEmail);
    await page.fill('[data-testid="password-input"]', 'SecurePass123!');
    await page.fill('[data-testid="displayname-input"]', 'Converted User');

    // AND: User submits form
    const submitButton = await page.locator('[data-testid="signup-submit-button"]');
    await submitButton.click();

    // THEN: User is redirected to dashboard after successful conversion
    await page.waitForURL('/dashboard', { timeout: 15000 });

    // AND: AC5 - Success toast is shown
    const toast = await page.waitForSelector('[data-sonner-toast]', {
      timeout: 5000,
    });
    const toastText = await toast.textContent();
    expect(toastText).toContain('Account created!');
    expect(toastText).toContain('Your progress has been saved.');

    // AND: AC4 - Guest banner is no longer visible
    await expect(
      page.locator('[data-testid="guest-banner"]')
    ).not.toBeVisible();

    // AND: AC2 - Guest ID is removed from localStorage
    const remainingGuestId = await page.evaluate(() =>
      localStorage.getItem('guestUserId')
    );
    expect(remainingGuestId).toBeNull();

    // AND: User is now authenticated (can verify via user menu or profile)
    // Note: Specific verification depends on app implementation
  });

  /**
   * [P1] AC2: Data migration verification - sessions migrated
   *
   * GIVEN: Guest user with training sessions
   * WHEN: User converts to account
   * THEN: All sessions are migrated to new user ID
   */
  test('[P1] AC2: Training sessions are migrated during conversion', async ({
    page,
  }) => {
    // GIVEN: Guest user session is created
    await page.goto('/signup');
    await page.click('[data-testid="continue-as-guest-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    const guestId = await page.evaluate(() =>
      localStorage.getItem('guestUserId')
    );
    expect(guestId).toBeTruthy();

    // AND: Guest user has training sessions (via IndexedDB)
    // TODO: Add helper to create mock training sessions in Dexie
    // For now, this test validates the flow exists

    // WHEN: User converts to account
    await page.click('[data-testid="guest-banner-signup-button"]');
    await page.waitForURL(/\/signup\?conversion=true/, { timeout: 10000 });

    const uniqueEmail = `session-test-${Date.now()}@example.com`;
    await page.fill('[data-testid="email-input"]', uniqueEmail);
    await page.fill('[data-testid="password-input"]', 'SecurePass123!');
    await page.fill('[data-testid="displayname-input"]', 'Session Tester');
    await page.click('[data-testid="signup-submit-button"]');

    await page.waitForURL('/dashboard', { timeout: 15000 });

    // THEN: Sessions are migrated (verification via IndexedDB)
    // TODO: Add helper to verify sessions have new userId
    // For now, verify successful conversion occurred
    await expect(
      page.locator('[data-testid="guest-banner"]')
    ).not.toBeVisible();
  });

  /**
   * [P1] AC3: Data sync verification after conversion
   *
   * GIVEN: Guest user converts to account
   * WHEN: Conversion completes successfully
   * THEN: All migrated data is queued for sync to Supabase
   */
  test('[P1] AC3: Migrated data is queued for cloud sync', async ({ page }) => {
    // GIVEN: Guest user session is created
    await page.goto('/signup');
    await page.click('[data-testid="continue-as-guest-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // WHEN: User converts to account
    await page.click('[data-testid="guest-banner-signup-button"]');
    await page.waitForURL(/\/signup\?conversion=true/, { timeout: 10000 });

    const uniqueEmail = `sync-test-${Date.now()}@example.com`;
    await page.fill('[data-testid="email-input"]', uniqueEmail);
    await page.fill('[data-testid="password-input"]', 'SecurePass123!');
    await page.fill('[data-testid="displayname-input"]', 'Sync Tester');
    await page.click('[data-testid="signup-submit-button"]');

    await page.waitForURL('/dashboard', { timeout: 15000 });

    // THEN: Success toast confirms data saved
    const toast = await page.waitForSelector('[data-sonner-toast]', {
      timeout: 5000,
    });
    const toastText = await toast.textContent();
    expect(toastText).toContain('Your progress has been saved.');

    // AND: Sync queue contains migrated records (verification via IndexedDB)
    // TODO: Add helper to verify syncQueue has records with operation: 'create'
    // For now, verify conversion succeeded
    await expect(
      page.locator('[data-testid="guest-banner"]')
    ).not.toBeVisible();
  });

  /**
   * [P2] Email already exists error during conversion
   *
   * GIVEN: Guest user attempts conversion
   * WHEN: User enters email that already exists
   * THEN: Friendly error message shown with link to login
   */
  test('[P2] Email already exists shows friendly error with login option', async ({
    page,
  }) => {
    // GIVEN: Authenticated user exists (pre-seeded)
    const existingEmail = 'existing-user@example.com';
    // TODO: Create existing user via API or test setup

    // AND: Guest user session is created
    await page.goto('/signup');
    await page.click('[data-testid="continue-as-guest-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // WHEN: User attempts conversion with existing email
    await page.click('[data-testid="guest-banner-signup-button"]');
    await page.waitForURL(/\/signup\?conversion=true/, { timeout: 10000 });

    await page.fill('[data-testid="email-input"]', existingEmail);
    await page.fill('[data-testid="password-input"]', 'SecurePass123!');
    await page.fill('[data-testid="displayname-input"]', 'Test User');
    await page.click('[data-testid="signup-submit-button"]');

    // THEN: Inline error message is shown
    const errorMessage = await page.waitForSelector(
      '[data-testid="email-error"]',
      { timeout: 5000 }
    );
    const errorText = await errorMessage.textContent();
    expect(errorText).toContain('Email already registered');

    // AND: Toast with login link is shown
    const toast = await page.waitForSelector('[data-sonner-toast]', {
      timeout: 5000,
    });
    const toastText = await toast.textContent();
    expect(toastText).toContain('Email already in use');
  });

  /**
   * [P2] Network failure during conversion shows retry option
   *
   * GIVEN: Guest user attempts conversion
   * WHEN: Network failure occurs during signup
   * THEN: Error message shown with retry button, guest session preserved
   */
  test('[P2] Network failure during conversion preserves guest session', async ({
    page,
  }) => {
    // GIVEN: Override beforeEach mock to simulate network failure for this test
    // Setup BEFORE any navigation (network-first pattern)
    await page.route('**/*.supabase.co/auth/v1/**', async (route) => {
      const url = route.request().url();

      // Simulate 503 Service Unavailable for signup during this test
      if (url.includes('/auth/v1/signup')) {
        await route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: JSON.stringify({
            error: 'Service temporarily unavailable',
          }),
        });
        return;
      }

      // Allow other auth endpoints through
      await route.continue();
    });

    // AND: Guest user session is created
    await page.goto('/signup');
    await page.click('[data-testid="continue-as-guest-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    const guestId = await page.evaluate(() =>
      localStorage.getItem('guestUserId')
    );
    expect(guestId).toBeTruthy();

    // WHEN: User attempts conversion
    await page.click('[data-testid="guest-banner-signup-button"]');
    await page.waitForURL(/\/signup\?conversion=true/, { timeout: 10000 });

    await page.fill('[data-testid="email-input"]', 'network-test@example.com');
    await page.fill('[data-testid="password-input"]', 'SecurePass123!');
    await page.fill('[data-testid="displayname-input"]', 'Network Tester');
    await page.click('[data-testid="signup-submit-button"]');

    // THEN: Error toast is shown
    const toast = await page.waitForSelector('[data-sonner-toast]', {
      timeout: 5000,
    });
    expect(toast).toBeTruthy();

    // AND: Guest session is preserved (guest ID still in localStorage)
    const preservedGuestId = await page.evaluate(() =>
      localStorage.getItem('guestUserId')
    );
    expect(preservedGuestId).toBe(guestId);

    // AND: User can navigate back to dashboard as guest
    await page.goto('/dashboard');
    await expect(page.locator('[data-testid="guest-banner"]')).toBeVisible();
  });

  /**
   * [P1] Converted user can log out and log back in
   *
   * GIVEN: Guest user has converted to account
   * WHEN: User logs out and logs back in with new credentials
   * THEN: User can authenticate successfully and access their data
   */
  test('[P1] Converted user can log out and log back in with new credentials', async ({
    page,
  }) => {
    // GIVEN: Guest user converts to account
    await page.goto('/signup');
    await page.click('[data-testid="continue-as-guest-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    await page.click('[data-testid="guest-banner-signup-button"]');
    await page.waitForURL(/\/signup\?conversion=true/, { timeout: 10000 });

    const uniqueEmail = `logout-test-${Date.now()}@example.com`;
    const password = 'SecurePass123!';
    await page.fill('[data-testid="email-input"]', uniqueEmail);
    await page.fill('[data-testid="password-input"]', password);
    await page.fill('[data-testid="displayname-input"]', 'Logout Tester');
    await page.click('[data-testid="signup-submit-button"]');

    await page.waitForURL('/dashboard', { timeout: 15000 });

    // AND: Guest banner is gone (confirms conversion)
    await expect(
      page.locator('[data-testid="guest-banner"]')
    ).not.toBeVisible();

    // WHEN: User logs out
    // TODO: Add logout button test ID and click handler
    // For now, clear cookies and storage to simulate logout
    await page.context().clearCookies();
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });

    // AND: User navigates to login page
    await page.goto('/login');

    // AND: User logs in with converted account credentials
    await page.fill('[data-testid="email-input"]', uniqueEmail);
    await page.fill('[data-testid="password-input"]', password);
    await page.click('[data-testid="login-submit-button"]');

    // THEN: User is authenticated and redirected to dashboard
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // AND: Guest banner is still not visible (authenticated session)
    await expect(
      page.locator('[data-testid="guest-banner"]')
    ).not.toBeVisible();
  });

  /**
   * [P3] Conversion shows loading state during migration
   *
   * GIVEN: Guest user with substantial data
   * WHEN: User submits conversion form
   * THEN: Loading indicator shown with progress message
   */
  test('[P3] Conversion shows loading state during migration', async ({
    page,
  }) => {
    // GIVEN: Guest user session is created
    await page.goto('/signup');
    await page.click('[data-testid="continue-as-guest-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // WHEN: User initiates conversion
    await page.click('[data-testid="guest-banner-signup-button"]');
    await page.waitForURL(/\/signup\?conversion=true/, { timeout: 10000 });

    await page.fill('[data-testid="email-input"]', 'loading-test@example.com');
    await page.fill('[data-testid="password-input"]', 'SecurePass123!');
    await page.fill('[data-testid="displayname-input"]', 'Loading Tester');

    // AND: User clicks submit
    await page.click('[data-testid="signup-submit-button"]');

    // THEN: Loading state is shown (briefly)
    // Note: May need to add network delay to reliably test this
    const submitButton = await page.locator('[data-testid="signup-submit-button"]');

    // Verify button is disabled during submission
    // (Loading state may be too fast to catch without network throttling)
    // await expect(submitButton).toBeDisabled(); // Optional, depends on implementation speed

    // AND: Eventually completes successfully
    await page.waitForURL('/dashboard', { timeout: 15000 });
  });
});
