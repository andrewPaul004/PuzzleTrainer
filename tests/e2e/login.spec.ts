/**
 * E2E Tests - Story 2.3: Login Flow
 *
 * Tests the complete login flow including:
 * - Authentication with Supabase
 * - Session establishment
 * - Redirect to dashboard
 * - Form validation and error handling
 * - Loading states and UX feedback
 * - Remember me functionality
 *
 * @see docs/tests/atdd-checklist-2-3-login-flow.md
 */

import { test, expect } from '@playwright/test';
import { createValidSignupData } from '../support/factories/auth.factory';

test.describe('Story 2.3: Login Flow', () => {
  // Shared test user - created once, used across tests
  let testUser: { email: string; password: string; displayName: string };

  // Create a test user before all tests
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

  test.beforeEach(async ({ page }) => {
    // Navigate to login page before each test
    await page.goto('/login');
  });

  /**
   * [P0] AC1, AC2, AC4: Complete login flow with valid credentials
   *
   * Given: User has valid email and password
   * When: User submits login form
   * Then: User is authenticated, session established, redirected to dashboard
   */
  test('[P0] Complete login flow with valid credentials', async ({ page }) => {
    // Given: User has valid credentials from beforeAll
    // User is on login page from beforeEach

    // When: User fills login form
    await page.fill('[data-testid="email-input"]', testUser.email);
    await page.fill('[data-testid="password-input"]', testUser.password);

    // And: User submits the form
    await page.click('[data-testid="login-submit-button"]');

    // Then: User is redirected to dashboard
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // And: URL is correct
    expect(page.url()).toContain('/dashboard');
  });

  /**
   * [P1] AC5: Welcome back toast shown after successful login
   *
   * Given: User completes login
   * When: Redirect occurs
   * Then: Toast with "Welcome back" message appears
   */
  test('[P1] Welcome back toast shown after successful login', async ({ page }) => {
    // Given: Valid credentials
    await page.fill('[data-testid="email-input"]', testUser.email);
    await page.fill('[data-testid="password-input"]', testUser.password);

    // When: User submits login form
    await page.click('[data-testid="login-submit-button"]');

    // Then: Welcome back toast appears
    const toast = await page.waitForSelector('[data-sonner-toast]', { timeout: 5000 });
    const toastText = await toast.textContent();
    expect(toastText).toContain('Welcome back');
  });

  /**
   * [P1] AC6: Invalid credentials shows inline error
   *
   * Given: User enters wrong password
   * When: User submits form
   * Then: Error message "Invalid email or password" shown
   */
  test('[P1] Invalid credentials shows inline error', async ({ page }) => {
    // Given: Valid email but wrong password
    await page.fill('[data-testid="email-input"]', testUser.email);
    await page.fill('[data-testid="password-input"]', 'WrongPassword123!');

    // When: User submits form
    await page.click('[data-testid="login-submit-button"]');

    // Then: Error message shown
    const errorMessage = await page.waitForSelector('[data-testid="form-error"]', {
      timeout: 5000,
    });
    const errorText = await errorMessage.textContent();
    expect(errorText).toContain('Invalid email or password');

    // And: User remains on login page
    expect(page.url()).toContain('/login');
  });

  /**
   * [P1] AC6: Non-existent email shows error
   *
   * Given: User enters email that doesn't exist
   * When: User submits form
   * Then: Error message shown
   */
  test('[P1] Non-existent email shows error', async ({ page }) => {
    // Given: Non-existent email
    const fakeEmail = `nonexistent-${Date.now()}@example.com`;
    await page.fill('[data-testid="email-input"]', fakeEmail);
    await page.fill('[data-testid="password-input"]', 'SomePassword123!');

    // When: User submits form
    await page.click('[data-testid="login-submit-button"]');

    // Then: Error message shown
    const errorMessage = await page.waitForSelector('[data-testid="form-error"]', {
      timeout: 5000,
    });
    const errorText = await errorMessage.textContent();
    expect(errorText).toContain('Invalid email or password');
  });

  /**
   * [P1] AC8: Remember me checkbox extends session
   *
   * Given: User checks "Remember me" checkbox
   * When: User logs in
   * Then: Session persists for 30 days
   */
  test('[P1] Remember me checkbox extends session', async ({ page }) => {
    // Given: Valid credentials
    await page.fill('[data-testid="email-input"]', testUser.email);
    await page.fill('[data-testid="password-input"]', testUser.password);

    // And: Remember me checkbox is checked
    await page.check('[data-testid="remember-me-checkbox"]');

    // When: User submits form
    await page.click('[data-testid="login-submit-button"]');

    // Then: User is redirected to dashboard
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // And: Remember me preference stored in localStorage
    const rememberMeValue = await page.evaluate(() => localStorage.getItem('rememberMe'));
    expect(rememberMeValue).toBe('true');

    // Note: Session duration verification happens in integration tests
    // (checking Supabase session expiration)
  });

  /**
   * [P1] Email validation on blur
   *
   * Given: User enters invalid email format
   * When: User blurs email field
   * Then: Inline error "Please enter a valid email address" shown
   */
  test('[P1] Email validation on blur', async ({ page }) => {
    // Given: Invalid email format
    const invalidEmail = 'not-an-email';

    // When: User enters invalid email and blurs
    await page.fill('[data-testid="email-input"]', invalidEmail);
    await page.locator('[data-testid="email-input"]').blur();

    // Then: Email error shown
    const emailError = await page.waitForSelector('[data-testid="email-error"]');
    const errorText = await emailError.textContent();
    expect(errorText).toMatch(/valid email address/i);
  });

  /**
   * [P2] AC7: Loading spinner appears during submission
   *
   * Given: User submits valid form
   * When: Request in progress
   * Then: Submit button shows spinner, button disabled
   */
  test('[P2] Loading spinner appears during submission', async ({ page }) => {
    // Given: Valid credentials
    await page.fill('[data-testid="email-input"]', testUser.email);
    await page.fill('[data-testid="password-input"]', testUser.password);

    // When: User submits form
    const submitButton = page.locator('[data-testid="login-submit-button"]');
    await submitButton.click();

    // Then: Loading spinner visible (check immediately, before redirect)
    const loadingSpinner = page.locator('[data-testid="login-loading"]');
    await expect(loadingSpinner).toBeVisible({ timeout: 1000 });

    // And: Submit button disabled during loading
    await expect(submitButton).toBeDisabled();
  });

  /**
   * [P2] Password visibility toggle works
   *
   * Given: User is on login page
   * When: User clicks eye icon
   * Then: Password field toggles between type="password" and type="text"
   */
  test('[P2] Password visibility toggle works', async ({ page }) => {
    // Given: Password input and toggle button
    const passwordInput = page.locator('[data-testid="password-input"]');
    const toggleButton = page.locator('[data-testid="password-toggle"]');

    // When: User enters password
    await passwordInput.fill('SecurePassword123!');

    // Then: Password field has type="password" by default
    let inputType = await passwordInput.getAttribute('type');
    expect(inputType).toBe('password');

    // When: User clicks toggle button
    await toggleButton.click();

    // Then: Password field type changes to "text"
    inputType = await passwordInput.getAttribute('type');
    expect(inputType).toBe('text');

    // When: User clicks toggle button again
    await toggleButton.click();

    // Then: Password field type changes back to "password"
    inputType = await passwordInput.getAttribute('type');
    expect(inputType).toBe('password');
  });

  /**
   * [P2] Form fields are visible and labeled correctly
   *
   * Given: User navigates to /login
   * When: Page loads
   * Then: Email and password fields visible with labels
   */
  test('[P2] Form fields are visible and labeled correctly', async ({ page }) => {
    // Then: Email input is visible
    const emailInput = page.locator('[data-testid="email-input"]');
    await expect(emailInput).toBeVisible();

    // And: Password input is visible
    const passwordInput = page.locator('[data-testid="password-input"]');
    await expect(passwordInput).toBeVisible();

    // And: Submit button is visible
    const submitButton = page.locator('[data-testid="login-submit-button"]');
    await expect(submitButton).toBeVisible();

    // And: Remember me checkbox is visible
    const rememberMeCheckbox = page.locator('[data-testid="remember-me-checkbox"]');
    await expect(rememberMeCheckbox).toBeVisible();
  });

  /**
   * [P3] AC9: Forgot password link is available
   *
   * Given: User is on login page
   * When: Page loads
   * Then: "Forgot Password?" link is visible and navigates to reset page
   */
  test('[P3] Forgot password link is available', async ({ page }) => {
    // Then: Forgot password link is visible
    const forgotPasswordLink = page.locator('[data-testid="forgot-password-link"]');
    await expect(forgotPasswordLink).toBeVisible();

    // And: Link text is correct
    const linkText = await forgotPasswordLink.textContent();
    expect(linkText).toMatch(/forgot password/i);

    // And: Link points to password reset page
    const href = await forgotPasswordLink.getAttribute('href');
    expect(href).toMatch(/reset-password|forgot-password/i);
  });

  /**
   * [P3] Signup link is available
   *
   * Given: User is on login page
   * When: Page loads
   * Then: "Don't have an account? Sign up" link visible
   */
  test('[P3] Signup link is available', async ({ page }) => {
    // Then: Signup link is visible
    const signupLink = page.locator('[data-testid="signup-link"]');
    await expect(signupLink).toBeVisible();

    // And: Link text is correct
    const linkText = await signupLink.textContent();
    expect(linkText).toMatch(/sign up/i);

    // And: Link points to /signup
    const href = await signupLink.getAttribute('href');
    expect(href).toBe('/signup');
  });

  /**
   * [P3] Empty form shows validation errors
   *
   * Given: User submits empty form
   * When: Submit button clicked
   * Then: Email and password errors shown
   */
  test('[P3] Empty form shows validation errors', async ({ page }) => {
    // Given: Empty form (no input)

    // When: User submits form
    await page.click('[data-testid="login-submit-button"]');

    // Then: Email error shown
    const emailError = page.locator('[data-testid="email-error"]');
    await expect(emailError).toBeVisible();

    // And: Password error shown
    const passwordError = page.locator('[data-testid="password-error"]');
    await expect(passwordError).toBeVisible();

    // And: Form does not submit (remains on login page)
    expect(page.url()).toContain('/login');
  });
});
