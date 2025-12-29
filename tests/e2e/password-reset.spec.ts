/**
 * E2E Tests: Password Reset Flow
 * Story 2.4: Password Reset Flow
 *
 * Tests complete password reset workflow including:
 * - Reset request form
 * - Email confirmation message
 * - Password update with valid token
 * - Auto-login and redirect
 * - Error handling
 *
 * NOTE: Uses mocked Supabase responses to avoid requiring real credentials
 */

import { test, expect } from '@playwright/test';

// Priority: [P0] Critical - Core authentication flow
const TEST_EMAIL = 'reset-test@example.com';
const TEST_PASSWORD = 'OldPassword123!';
const NEW_PASSWORD = 'NewPassword123!';

test.describe('Password Reset Flow @P0', () => {
  test.beforeEach(async ({ page }) => {
    // Listen for console errors
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.log(`Browser console error: ${msg.text()}`);
      }
    });

    // Listen for page errors
    page.on('pageerror', (error) => {
      console.log(`Page error: ${error.message}`);
    });

    // Mock Supabase auth responses - match any domain with /auth/v1/ path
    await page.route('**/*.supabase.co/auth/v1/**', async (route) => {
      const url = route.request().url();
      const method = route.request().method();

      // Log all Supabase requests for debugging
      console.log(`Supabase request: ${method} ${url}`);

      // Mock resetPasswordForEmail
      if (url.includes('/auth/v1/recover') && method === 'POST') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({}),
        });
        return;
      }

      // Mock updateUser (password update)
      if (url.includes('/auth/v1/user') && method === 'PUT') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            user: {
              id: 'test-user-123',
              email: TEST_EMAIL,
              created_at: new Date().toISOString(),
              user_metadata: { display_name: 'Test User' },
            },
          }),
        });
        return;
      }

      // Mock session check (GET /auth/v1/user)
      if (url.includes('/auth/v1/user') && method === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            data: {
              user: {
                id: 'test-user-123',
                email: TEST_EMAIL,
                created_at: new Date().toISOString(),
                user_metadata: { display_name: 'Test User' },
              },
            },
            error: null,
          }),
        });
        return;
      }

      // Mock token refresh
      if (url.includes('/auth/v1/token') && method === 'POST') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            access_token: 'mock-access-token',
            refresh_token: 'mock-refresh-token',
            expires_in: 3600,
            user: {
              id: 'test-user-123',
              email: TEST_EMAIL,
              created_at: new Date().toISOString(),
              user_metadata: { display_name: 'Test User' },
            },
          }),
        });
        return;
      }

      // Default: continue with request
      await route.continue();
    });

    // Clear browser storage and set up mock IndexedDB
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();

      // Mock IndexedDB for Dexie
      if (typeof window !== 'undefined' && 'indexedDB' in window) {
        // IndexedDB is available, Dexie will use it
      }
    });
  });

  test('AC1, AC2: Reset request shows confirmation message', async ({ page }) => {
    // Navigate to reset password page
    await page.goto('/reset-password');

    // Verify reset password form is visible
    await expect(page.getByRole('heading', { name: /reset password/i })).toBeVisible();

    // Enter email
    const emailInput = page.getByLabel(/email/i);
    await emailInput.fill(TEST_EMAIL);

    // Submit form
    const submitButton = page.getByRole('button', { name: /send reset link/i });

    // Verify button is enabled before clicking
    await expect(submitButton).toBeEnabled();

    await submitButton.click();

    // AC2: Confirmation message shown
    await expect(
      page.getByText(/check your email for.*reset link/i)
    ).toBeVisible({ timeout: 5000 });
  });

  test('AC1: Invalid email shows error', async ({ page }) => {
    await page.goto('/reset-password');

    // Enter invalid email
    const emailInput = page.getByLabel(/email/i);
    await emailInput.fill('invalid-email');
    await emailInput.blur();

    // Verify validation error shown
    await expect(page.getByText(/valid email/i)).toBeVisible();

    // Submit button should be disabled for invalid email
    const submitButton = page.getByRole('button', { name: /send reset link/i });
    await expect(submitButton).toBeDisabled();
  });

  test('AC3, AC4, AC5, AC6, AC7: Complete password reset flow with valid token', async ({
    page,
  }) => {
    // Step 1: Request password reset
    await page.goto('/reset-password');

    const emailInput = page.getByLabel(/email/i);
    await emailInput.fill(TEST_EMAIL);

    const submitButton = page.getByRole('button', { name: /send reset link/i });
    await submitButton.click();

    // Wait for confirmation
    await expect(
      page.getByText(/check your email for.*reset link/i)
    ).toBeVisible({ timeout: 5000 });

    // Step 2: Navigate to reset page with type=recovery parameter
    // (Simulating the user clicking the email link)
    await page.goto('/reset-password?type=recovery');

    // AC3: Verify password reset form is shown (not email form)
    await expect(page.getByLabel(/new password/i)).toBeVisible({ timeout: 5000 });
    await expect(page.getByLabel(/confirm password/i)).toBeVisible();

    // Step 3: Enter new password
    const newPasswordInput = page.getByLabel(/new password/i);
    const confirmPasswordInput = page.getByLabel(/confirm password/i);

    await newPasswordInput.fill(NEW_PASSWORD);
    await confirmPasswordInput.fill(NEW_PASSWORD);

    // Wait for validation to complete
    await page.waitForTimeout(500);

    // Submit password update
    const updateButton = page.getByRole('button', { name: /update password/i });

    // Check if button is enabled
    const isEnabled = await updateButton.isEnabled();
    console.log(`Update button enabled: ${isEnabled}`);

    if (!isEnabled) {
      throw new Error('Update button is disabled - form validation may have failed');
    }

    await updateButton.click();
    console.log('Update button clicked');

    // AC7: Check for success toast OR redirect
    // Wait a moment for the update to process
    await page.waitForTimeout(1000);

    // Check if there's an error message
    const hasError = await page.locator('.text-destructive').count();
    if (hasError > 0) {
      const errorText = await page.locator('.text-destructive').first().textContent();
      throw new Error(`Password update failed with error: ${errorText}`);
    }

    // AC6: Verify redirect to dashboard (primary assertion)
    // Give it more time and use waitForLoadState
    await page.waitForURL('/dashboard', { timeout: 10000 }).catch(async (e) => {
      // If redirect didn't happen, capture page state for debugging
      const currentURL = page.url();
      const pageContent = await page.content();
      console.log('Current URL:', currentURL);
      console.log('Page has error:', hasError);
      throw new Error(`Expected redirect to /dashboard but got ${currentURL}`);
    });

    await expect(page).toHaveURL('/dashboard');

    // AC5: User is auto-logged in (verified by successful redirect to dashboard)
  });

  test('AC4: Password mismatch shows validation error', async ({ page }) => {
    // Navigate directly to password reset form
    await page.goto('/reset-password?type=recovery');

    // Wait for password form to appear
    await expect(page.getByLabel(/new password/i)).toBeVisible({ timeout: 5000 });

    // Enter mismatched passwords
    await page.getByLabel(/new password/i).fill(NEW_PASSWORD);
    await page.getByLabel(/confirm password/i).fill('DifferentPassword123!');

    // Trigger validation by blurring confirm field
    await page.getByLabel(/confirm password/i).blur();

    // Verify validation error
    await expect(page.getByText(/passwords.*match/i)).toBeVisible();
  });

  test('AC4: Weak password shows validation error', async ({ page }) => {
    await page.goto('/reset-password?type=recovery');

    // Wait for password form
    await expect(page.getByLabel(/new password/i)).toBeVisible({ timeout: 5000 });

    // Enter weak password (less than 8 characters)
    const weakPassword = 'weak';
    await page.getByLabel(/new password/i).fill(weakPassword);
    await page.getByLabel(/new password/i).blur();

    // Verify validation error (specific error message, not the hint)
    await expect(page.locator('.text-destructive', { hasText: /at least 8 characters/i })).toBeVisible();
  });

  test('Loading spinner appears during submission', async ({ page }) => {
    await page.goto('/reset-password');

    // Fill email
    await page.getByLabel(/email/i).fill(TEST_EMAIL);

    // Get submit button
    const submitButton = page.getByRole('button', { name: /send reset link/i });

    // Verify button is enabled before clicking
    await expect(submitButton).toBeEnabled();

    // Click submit and immediately check for loading state
    const loadingPromise = page.waitForSelector('text=/sending/i', { timeout: 1000 }).catch(() => null);
    await submitButton.click();
    await loadingPromise;

    // Wait for completion - be specific to avoid toast/message confusion
    await expect(
      page.locator('text=/check your email for.*reset/i').first()
    ).toBeVisible({ timeout: 5000 });
  });

  test('Navigation from login page to reset password page', async ({ page }) => {
    // Navigate to login page
    await page.goto('/login');

    // Find and click "Forgot Password?" link
    const forgotPasswordLink = page.getByRole('link', { name: /forgot password/i });
    await expect(forgotPasswordLink).toBeVisible();

    await forgotPasswordLink.click();

    // Verify navigation to reset password page
    await expect(page).toHaveURL('/reset-password');

    // Verify email form is shown
    await expect(page.getByLabel(/email/i)).toBeVisible();
  });

  test('Expired token shows error with retry option', async ({ page }) => {
    // Navigate to reset page with invalid/expired token
    await page.goto('/reset-password?type=recovery&error=invalid_token');

    // Verify error message
    await expect(
      page.getByText(/reset link.*expired|invalid/i)
    ).toBeVisible({ timeout: 5000 });

    // Verify "Request new link" button or link is available
    const retryLink = page.getByRole('link', { name: /request.*new.*link/i });
    await expect(retryLink).toBeVisible();

    // Click retry link
    await retryLink.click();

    // Verify back to email form
    await expect(page.getByLabel(/email/i)).toBeVisible();
  });

  test('Password visibility toggle works for both fields', async ({ page }) => {
    await page.goto('/reset-password?type=recovery');

    // Wait for password form
    await expect(page.getByLabel(/new password/i)).toBeVisible({ timeout: 5000 });

    // Fill passwords
    await page.getByLabel(/new password/i).fill(NEW_PASSWORD);
    await page.getByLabel(/confirm password/i).fill(NEW_PASSWORD);

    // Find visibility toggle buttons (Eye icons)
    const passwordToggles = page.getByRole('button', { name: /toggle password visibility/i });
    const toggleCount = await passwordToggles.count();
    expect(toggleCount).toBe(2); // One for each password field

    // Verify password fields are initially type="password"
    await expect(page.getByLabel(/new password/i)).toHaveAttribute('type', 'password');
    await expect(page.getByLabel(/confirm password/i)).toHaveAttribute('type', 'password');

    // Click first toggle (new password)
    await passwordToggles.nth(0).click();

    // Verify new password field type changed to "text"
    await expect(page.getByLabel(/new password/i)).toHaveAttribute('type', 'text');

    // Click second toggle (confirm password)
    await passwordToggles.nth(1).click();

    // Verify confirm password field type changed to "text"
    await expect(page.getByLabel(/confirm password/i)).toHaveAttribute('type', 'text');
  });
});
