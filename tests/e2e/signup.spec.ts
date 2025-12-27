/**
 * E2E Tests - Story 2.2: Sign Up Flow
 *
 * Tests the complete signup flow including:
 * - Account creation in Supabase Auth
 * - Profile auto-creation via database trigger
 * - Dexie user record creation
 * - Form validation and error handling
 * - Loading states and UX feedback
 *
 * @see docs/tests/atdd-checklist-2-2-sign-up-flow.md
 */

import { test, expect } from '@playwright/test';
import { createTestUser, createValidSignupData } from '../support/factories/auth.factory';

test.describe('Story 2.2: Sign Up Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to signup page before each test
    await page.goto('/signup');
  });

  /**
   * [P0] AC1, AC2, AC3, AC4: Complete signup flow with valid credentials
   *
   * Given: User navigates to /signup
   * When: User fills email, display name, password and submits
   * Then: Account created, profile created, Dexie record created, redirected
   */
  test('[P0] Complete signup flow with valid credentials', async ({ page }) => {
    // Given: Valid signup data
    const testUser = createValidSignupData();

    // When: User fills out the form
    await page.fill('[data-testid="email-input"]', testUser.email);
    await page.fill('[data-testid="displayname-input"]', testUser.displayName);
    await page.fill('[data-testid="password-input"]', testUser.password);

    // And: User submits the form
    await page.click('[data-testid="signup-submit-button"]');

    // Then: User is redirected to assessment or dashboard
    await page.waitForURL(/\/(assessment|dashboard)/);

    // And: URL changed successfully
    const url = page.url();
    expect(url).toMatch(/\/(assessment|dashboard)/);

    // Note: Supabase user creation, profile creation, and Dexie record
    // are verified in integration tests (tests/integration/auth/signup.test.ts)
  });

  /**
   * [P1] AC5: Welcome toast notification shown after signup
   *
   * Given: User completes signup
   * When: Redirect occurs
   * Then: Toast with "Welcome to PuzzleTrainer!" message appears
   */
  test('[P1] Welcome toast notification shown after signup', async ({ page }) => {
    // Given: Valid signup data
    const testUser = createValidSignupData();

    // When: User completes signup
    await page.fill('[data-testid="email-input"]', testUser.email);
    await page.fill('[data-testid="displayname-input"]', testUser.displayName);
    await page.fill('[data-testid="password-input"]', testUser.password);
    await page.click('[data-testid="signup-submit-button"]');

    // Then: Welcome toast appears
    const toast = await page.waitForSelector('[data-sonner-toast]', { timeout: 5000 });
    const toastText = await toast.textContent();
    expect(toastText).toContain('Welcome to PuzzleTrainer!');
  });

  /**
   * [P1] AC6: Email already exists shows inline error
   *
   * Given: Email already registered in Supabase
   * When: User tries to sign up with same email
   * Then: Inline error "Email already registered" shown below email field
   */
  test('[P1] Email already exists shows inline error', async ({ page }) => {
    // Given: An existing user email (we'll use a known test email)
    // Note: In real test, would first create a user, then try to register again
    const existingEmail = 'existing-user@example.com';

    // Setup: First, create the user (this would be done in beforeEach or test setup)
    // For now, we test the error handling mechanism

    // When: User tries to sign up with existing email
    await page.fill('[data-testid="email-input"]', existingEmail);
    await page.fill('[data-testid="displayname-input"]', 'Test User');
    await page.fill('[data-testid="password-input"]', 'SecurePass123!');
    await page.click('[data-testid="signup-submit-button"]');

    // Then: Inline error shown below email field
    const emailError = await page.waitForSelector('[data-testid="email-error"]', { timeout: 5000 });
    const errorText = await emailError.textContent();
    expect(errorText).toContain('Email already registered');

    // And: Form remains on signup page (no redirect)
    expect(page.url()).toContain('/signup');
  });

  /**
   * [P1] AC7: Weak password shows validation error
   *
   * Given: User enters password with less than 8 characters
   * When: User blurs password field or submits
   * Then: Error message shown, form does not submit
   */
  test('[P1] Weak password shows validation error', async ({ page }) => {
    // Given: User enters weak password
    const testUser = createTestUser();
    const weakPassword = 'weak'; // Less than 8 characters

    await page.fill('[data-testid="email-input"]', testUser.email);
    await page.fill('[data-testid="displayname-input"]', testUser.displayName);
    await page.fill('[data-testid="password-input"]', weakPassword);

    // When: User blurs password field (focus on another element to trigger blur)
    await page.locator('[data-testid="password-input"]').blur();

    // Then: Password error shown
    const passwordError = await page.waitForSelector('[data-testid="password-error"]');
    const errorText = await passwordError.textContent();
    expect(errorText).toMatch(/at least 8 characters/i);

    // And: Password strength indicator shows "weak"
    const strengthIndicator = page.locator('[data-testid="password-strength"]');
    const strengthLevel = await strengthIndicator.getAttribute('data-strength');
    expect(strengthLevel).toBe('weak');

    // When: User tries to submit
    await page.click('[data-testid="signup-submit-button"]');

    // Then: Form does not submit (remains on signup page)
    expect(page.url()).toContain('/signup');
  });

  /**
   * [P1] AC7: Password strength indicator shows correct level
   *
   * Given: User types different password strengths
   * When: Password changes from weak → medium → strong
   * Then: Visual indicator updates accordingly
   */
  test('[P1] Password strength indicator shows correct level', async ({ page }) => {
    const passwordInput = page.locator('[data-testid="password-input"]');
    const strengthIndicator = page.locator('[data-testid="password-strength"]');

    // Given: Weak password (< 8 chars)
    await passwordInput.fill('weak');

    // Then: Strength is "weak"
    let strength = await strengthIndicator.getAttribute('data-strength');
    expect(strength).toBe('weak');

    // Given: Medium password (8-11 chars)
    await passwordInput.fill('Medium12');

    // Then: Strength is "medium"
    strength = await strengthIndicator.getAttribute('data-strength');
    expect(strength).toBe('medium');

    // Given: Strong password (12+ with complexity)
    await passwordInput.fill('Strong123!@#');

    // Then: Strength is "strong"
    strength = await strengthIndicator.getAttribute('data-strength');
    expect(strength).toBe('strong');
  });

  /**
   * [P1] AC8: Email validation on blur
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
   * [P1] AC8: Form validates on submit
   *
   * Given: User submits form with invalid data
   * When: Submit button clicked
   * Then: All field errors shown, form does not submit
   */
  test('[P1] Form validates on submit', async ({ page }) => {
    // Given: Invalid form data
    const invalidEmail = 'not-an-email';
    const weakPassword = 'weak';

    // When: User fills invalid data and submits
    await page.fill('[data-testid="email-input"]', invalidEmail);
    await page.fill('[data-testid="password-input"]', weakPassword);
    await page.click('[data-testid="signup-submit-button"]');

    // Then: Email error shown
    const emailError = page.locator('[data-testid="email-error"]');
    await expect(emailError).toBeVisible();

    // And: Password error shown
    const passwordError = page.locator('[data-testid="password-error"]');
    await expect(passwordError).toBeVisible();

    // And: Form does not submit
    expect(page.url()).toContain('/signup');
  });

  /**
   * [P2] AC9: Loading spinner appears during submission
   *
   * Given: User submits valid form
   * When: Request in progress
   * Then: Submit button shows spinner, button disabled
   */
  test('[P2] Loading spinner appears during submission', async ({ page }) => {
    // Given: Valid signup data
    const testUser = createValidSignupData();

    await page.fill('[data-testid="email-input"]', testUser.email);
    await page.fill('[data-testid="displayname-input"]', testUser.displayName);
    await page.fill('[data-testid="password-input"]', testUser.password);

    // When: User submits form
    const submitButton = page.locator('[data-testid="signup-submit-button"]');
    await submitButton.click();

    // Then: Loading spinner visible (check immediately, before redirect)
    const loadingSpinner = page.locator('[data-testid="signup-loading"]');
    await expect(loadingSpinner).toBeVisible({ timeout: 1000 });

    // And: Submit button disabled during loading
    await expect(submitButton).toBeDisabled();
  });

  /**
   * [P2] Password visibility toggle works
   *
   * Given: User is on signup page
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
   * [P2] Display name field is optional
   *
   * Given: User submits form without display name
   * When: Form submitted with email and password only
   * Then: Account created successfully, display name defaults to "User"
   */
  test('[P2] Display name field is optional', async ({ page }) => {
    // Given: Valid email and password, but no display name
    const testUser = createTestUser();

    await page.fill('[data-testid="email-input"]', testUser.email);
    // Intentionally skip display name
    await page.fill('[data-testid="password-input"]', testUser.password);

    // When: User submits form
    await page.click('[data-testid="signup-submit-button"]');

    // Then: User is redirected (signup successful)
    await page.waitForURL(/\/(assessment|dashboard)/, { timeout: 10000 });

    // Note: Verification that display_name defaults to "User" is done
    // in integration tests (checking Supabase profile data)
  });

  /**
   * [P3] "Continue as Guest" button visible
   *
   * Given: User is on signup page
   * When: Page loads
   * Then: "Continue as Guest" button displayed below form
   */
  test('[P3] "Continue as Guest" button visible', async ({ page }) => {
    // Then: Guest mode button is visible
    const guestButton = page.locator('[data-testid="guest-mode-button"]');
    await expect(guestButton).toBeVisible();

    // And: Button text is correct
    const buttonText = await guestButton.textContent();
    expect(buttonText).toMatch(/continue as guest/i);
  });

  /**
   * [P3] "Already have an account? Log in" link visible
   *
   * Given: User is on signup page
   * When: Page loads
   * Then: Link to /login displayed below form
   */
  test('[P3] "Already have an account?" link visible', async ({ page }) => {
    // Then: Login link is visible
    const loginLink = page.locator('[data-testid="login-link"]');
    await expect(loginLink).toBeVisible();

    // And: Link text is correct
    const linkText = await loginLink.textContent();
    expect(linkText).toMatch(/already have an account/i);
    expect(linkText).toMatch(/log in/i);

    // And: Link points to /login
    const href = await loginLink.getAttribute('href');
    expect(href).toBe('/login');
  });
});
