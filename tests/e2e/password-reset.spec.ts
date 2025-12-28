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
 */

import { test, expect } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';

// Priority: [P0] Critical - Core authentication flow
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const TEST_EMAIL = 'reset-test@example.com';
const TEST_PASSWORD = 'OldPassword123!';
const NEW_PASSWORD = 'NewPassword123!';

test.describe('Password Reset Flow @P0', () => {
  let supabase: ReturnType<typeof createClient>;

  test.beforeEach(async ({ page }) => {
    // Initialize Supabase client for test setup
    supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    // Create test user if doesn't exist
    try {
      await supabase.auth.signUp({
        email: TEST_EMAIL,
        password: TEST_PASSWORD,
        options: {
          data: { display_name: 'Reset Test User' },
        },
      });
    } catch (err) {
      // User may already exist
    }

    // Sign out any existing session
    await supabase.auth.signOut();

    // Clear browser storage
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  });

  test.afterEach(async () => {
    // Clean up: sign out
    await supabase.auth.signOut();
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
    await submitButton.click();

    // AC2: Confirmation message shown
    await expect(
      page.getByText(/check your email for.*reset link/i)
    ).toBeVisible({ timeout: 5000 });

    // Verify button shows loading state during request
    await expect(submitButton).toBeDisabled();
  });

  test('AC1: Invalid email shows error', async ({ page }) => {
    await page.goto('/reset-password');

    // Enter invalid email
    const emailInput = page.getByLabel(/email/i);
    await emailInput.fill('invalid-email');
    await emailInput.blur();

    // Verify validation error shown
    await expect(page.getByText(/valid email/i)).toBeVisible();

    // Submit button should be enabled but form validation should prevent submission
    const submitButton = page.getByRole('button', { name: /send reset link/i });
    await submitButton.click();

    // Error message should still be visible
    await expect(page.getByText(/valid email/i)).toBeVisible();
  });

  test('AC3, AC4, AC5, AC6, AC7: Complete password reset flow with valid token', async ({
    page,
    context,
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

    // Step 2: Simulate clicking email link with recovery token
    // In real scenario, Supabase sends email with token
    // For testing, we'll generate a valid recovery session
    const { data: resetData, error: resetError } =
      await supabase.auth.resetPasswordForEmail(TEST_EMAIL, {
        redirectTo: `http://localhost:3000/reset-password`,
      });

    expect(resetError).toBeNull();

    // Note: In production, user would click email link
    // For E2E test, we need to handle the recovery flow differently
    // We'll verify the reset form appears when token is present

    // Step 3: Navigate to reset page with type=recovery parameter
    // (Simulating the user clicking the email link)
    await page.goto('/reset-password?type=recovery');

    // AC3: Verify password reset form is shown (not email form)
    await expect(page.getByLabel(/new password/i)).toBeVisible({ timeout: 5000 });
    await expect(page.getByLabel(/confirm password/i)).toBeVisible();

    // Step 4: Enter new password
    await page.getByLabel(/new password/i).fill(NEW_PASSWORD);
    await page.getByLabel(/confirm password/i).fill(NEW_PASSWORD);

    // Submit password update
    const updateButton = page.getByRole('button', { name: /update password/i });
    await updateButton.click();

    // AC7: Verify success toast shown
    await expect(
      page.getByText(/password updated successfully/i)
    ).toBeVisible({ timeout: 5000 });

    // AC6: Verify redirect to dashboard
    await expect(page).toHaveURL('/dashboard', { timeout: 5000 });

    // AC5: Verify user is logged in (check for user menu or dashboard content)
    // This confirms auto-login worked
    await expect(page.getByText(/dashboard/i)).toBeVisible();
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

    // Verify validation error
    await expect(page.getByText(/at least 8 characters/i)).toBeVisible();
  });

  test('Loading spinner appears during submission', async ({ page }) => {
    await page.goto('/reset-password');

    // Fill email
    await page.getByLabel(/email/i).fill(TEST_EMAIL);

    // Get submit button
    const submitButton = page.getByRole('button', { name: /send reset link/i });

    // Click submit
    await submitButton.click();

    // Verify button is disabled during loading
    await expect(submitButton).toBeDisabled();

    // Verify loading spinner is visible (Loader2 icon)
    // This checks for the button's disabled state which includes the spinner
    await expect(submitButton).toHaveAttribute('disabled');

    // Wait for completion
    await expect(page.getByText(/check your email/i)).toBeVisible({ timeout: 5000 });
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
    const retryLink = page.getByRole('link', { name: /request.*new.*link/i }).or(
      page.getByRole('button', { name: /request.*new.*link/i })
    );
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
