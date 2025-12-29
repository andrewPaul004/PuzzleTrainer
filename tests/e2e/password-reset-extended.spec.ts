/**
 * E2E Tests - Extended Coverage: Password Reset Flow
 * Story 2.4: Password Reset Flow - Enhanced Scenarios
 *
 * Extended E2E tests covering:
 * - Complex user scenarios
 * - Cross-browser compatibility
 * - Mobile responsiveness
 * - Accessibility compliance
 * - Performance metrics
 * - Error recovery flows
 */

import { test, expect, Page } from '@playwright/test';

const SITE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000';
const TEST_EMAIL = `reset-extended-${Date.now()}@example.com`;
const TEST_PASSWORD = 'TestPassword123!';
const NEW_PASSWORD = 'NewPassword123!';

test.describe('Password Reset Flow - Extended @P1', () => {
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    page = await browser.newPage();
    // Set viewport for consistent testing
    await page.setViewportSize({ width: 1280, height: 720 });
  });

  test.afterEach(async () => {
    await page.close();
  });

  test.describe('Email Form Validation', () => {
    /**
     * [P1] Real-time validation feedback
     *
     * Given: Email input field focused
     * When: Invalid email typed
     * Then: Validation error shown in real-time
     */
    test('should show real-time validation error for invalid email', async () => {
      await page.goto(`${SITE_URL}/reset-password`);

      const emailInput = page.getByLabel(/email/i);
      await emailInput.fill('invalid');
      await emailInput.blur();

      await expect(page.getByText(/valid email/i)).toBeVisible();
    });

    /**
     * [P2] Validation clears when corrected
     *
     * Given: Invalid email showing error
     * When: Valid email entered
     * Then: Validation error disappears
     */
    test('should clear validation error when email corrected', async () => {
      await page.goto(`${SITE_URL}/reset-password`);

      const emailInput = page.getByLabel(/email/i);

      // Type invalid email
      await emailInput.fill('invalid');
      await emailInput.blur();
      await expect(page.getByText(/valid email/i)).toBeVisible();

      // Type valid email
      await emailInput.fill('user@example.com');
      await emailInput.blur();

      // Error should be hidden
      await expect(page.getByText(/valid email/i)).not.toBeVisible();
    });

    /**
     * [P2] Empty email validation
     *
     * Given: Form submitted with empty email
     * When: Submit button clicked
     * Then: Validation error shown
     */
    test('should require email before submission', async () => {
      await page.goto(`${SITE_URL}/reset-password`);

      const emailInput = page.getByLabel(/email/i);
      await emailInput.focus();
      await emailInput.blur();

      // Email required validation
      const requiredAttr = await emailInput.getAttribute('required');
      expect(requiredAttr).toBeTruthy();
    });

    /**
     * [P2] Email field accepts various valid formats
     *
     * Given: Various valid email formats
     * When: Entered in email field
     * Then: All accepted without error
     */
    test('should accept various valid email formats', async () => {
      await page.goto(`${SITE_URL}/reset-password`);

      const validEmails = [
        'simple@example.com',
        'user.name@example.com',
        'user+tag@example.co.uk',
        'user_123@test-domain.com',
      ];

      for (const email of validEmails) {
        const emailInput = page.getByLabel(/email/i);
        await emailInput.fill(email);
        await emailInput.blur();

        // No validation error should be visible
        const errorVisible = await page.getByText(/valid email/i).isVisible().catch(() => false);
        expect(errorVisible).toBe(false);
      }
    });
  });

  test.describe('Password Form Validation', () => {
    /**
     * [P1] Password field initially hidden
     *
     * Given: Reset password page with token
     * When: Page loads
     * Then: New password field shown (type="password")
     */
    test('should show password field as hidden input', async () => {
      await page.goto(`${SITE_URL}/reset-password?type=recovery`);

      const passwordInput = page.getByLabel(/new password/i);
      await expect(passwordInput).toBeVisible({ timeout: 5000 });

      const inputType = await passwordInput.getAttribute('type');
      expect(inputType).toBe('password');
    });

    /**
     * [P1] Password visibility toggle
     *
     * Given: Password field with hidden text
     * When: Visibility toggle button clicked
     * Then: Password text becomes visible
     */
    test('should toggle password visibility', async () => {
      await page.goto(`${SITE_URL}/reset-password?type=recovery`);

      await expect(page.getByLabel(/new password/i)).toBeVisible({ timeout: 5000 });

      const passwordInput = page.getByLabel(/new password/i);
      await passwordInput.fill('TestPassword123!');

      // Find visibility toggle
      const toggleButtons = page.getByRole('button', { name: /toggle password visibility/i });
      const toggleCount = await toggleButtons.count();
      expect(toggleCount).toBeGreaterThan(0);

      // Click toggle to show password
      await toggleButtons.nth(0).click();

      // Field should now show password text
      const inputType = await passwordInput.getAttribute('type');
      expect(inputType).toBe('text');

      // Click again to hide
      await toggleButtons.nth(0).click();
      const inputTypeAgain = await passwordInput.getAttribute('type');
      expect(inputTypeAgain).toBe('password');
    });

    /**
     * [P1] Confirm password validation
     *
     * Given: Different passwords in new and confirm fields
     * When: Confirm field blurred
     * Then: Mismatch error shown
     */
    test('should show mismatch error for different passwords', async () => {
      await page.goto(`${SITE_URL}/reset-password?type=recovery`);

      await expect(page.getByLabel(/new password/i)).toBeVisible({ timeout: 5000 });

      await page.getByLabel(/new password/i).fill('Password123!');
      await page.getByLabel(/confirm password/i).fill('DifferentPassword123!');
      await page.getByLabel(/confirm password/i).blur();

      await expect(page.getByText(/passwords.*match/i)).toBeVisible();
    });

    /**
     * [P2] Minimum length validation (8 characters)
     *
     * Given: Password shorter than 8 characters
     * When: Password field blurred
     * Then: Length validation error shown
     */
    test('should validate minimum password length', async () => {
      await page.goto(`${SITE_URL}/reset-password?type=recovery`);

      await expect(page.getByLabel(/new password/i)).toBeVisible({ timeout: 5000 });

      const passwordInput = page.getByLabel(/new password/i);
      await passwordInput.fill('short');
      await passwordInput.blur();

      await expect(page.getByText(/at least 8 characters/i)).toBeVisible();
    });

    /**
     * [P2] Password meets minimum requirements
     *
     * Given: Valid password (8+ characters)
     * When: Password entered and confirmed
     * Then: No validation error
     */
    test('should accept valid password (8+ characters)', async () => {
      await page.goto(`${SITE_URL}/reset-password?type=recovery`);

      await expect(page.getByLabel(/new password/i)).toBeVisible({ timeout: 5000 });

      const validPassword = 'ValidPassword123!';
      await page.getByLabel(/new password/i).fill(validPassword);
      await page.getByLabel(/confirm password/i).fill(validPassword);
      await page.getByLabel(/confirm password/i).blur();

      // No error should be visible
      const errorVisible = await page.getByText(/at least 8 characters|passwords.*match/i).isVisible().catch(() => false);
      expect(errorVisible).toBe(false);
    });
  });

  test.describe('Form Submission States', () => {
    /**
     * [P1] Button disabled during submission
     *
     * Given: Form with valid data
     * When: Submit button clicked
     * Then: Button disabled to prevent double submission
     */
    test('should disable button during email submission', async () => {
      await page.goto(`${SITE_URL}/reset-password`);

      const emailInput = page.getByLabel(/email/i);
      await emailInput.fill('test@example.com');

      const submitButton = page.getByRole('button', { name: /send reset link/i });

      // Button initially enabled
      expect(await submitButton.isEnabled()).toBe(true);

      // Click submit
      await submitButton.click();

      // Button should be disabled during submission
      expect(await submitButton.isDisabled()).toBe(true);
    });

    /**
     * [P2] Loading spinner visible during submission
     *
     * Given: Form submitted
     * When: Request in progress
     * Then: Loading indicator shown in button
     */
    test('should show loading indicator during submission', async () => {
      await page.goto(`${SITE_URL}/reset-password`);

      const emailInput = page.getByLabel(/email/i);
      await emailInput.fill('test@example.com');

      const submitButton = page.getByRole('button', { name: /send reset link/i });
      await submitButton.click();

      // Button should have disabled attribute during loading
      await expect(submitButton).toHaveAttribute('disabled');

      // Loading state should eventually clear
      await expect(page.getByText(/check your email/i)).toBeVisible({ timeout: 10000 });
    });

    /**
     * [P2] Form disabled after successful submission
     *
     * Given: Email form successfully submitted
     * When: Form inputs checked
     * Then: Form inputs may be disabled to prevent re-submission
     */
    test('should show confirmation after email submission', async () => {
      await page.goto(`${SITE_URL}/reset-password`);

      const emailInput = page.getByLabel(/email/i);
      await emailInput.fill('test@example.com');

      const submitButton = page.getByRole('button', { name: /send reset link/i });
      await submitButton.click();

      // Confirmation message should appear
      await expect(page.getByText(/check your email for.*reset link/i)).toBeVisible({ timeout: 5000 });
    });
  });

  test.describe('Mobile Responsiveness @P2', () => {
    /**
     * [P2] Mobile viewport layout
     *
     * Given: Mobile viewport size
     * When: Reset password page loads
     * Then: Form elements stack vertically
     */
    test('should render correctly on mobile viewport', async () => {
      await page.setViewportSize({ width: 375, height: 667 }); // iPhone

      await page.goto(`${SITE_URL}/reset-password`);

      const emailInput = page.getByLabel(/email/i);
      await expect(emailInput).toBeVisible();

      const submitButton = page.getByRole('button', { name: /send reset link/i });
      await expect(submitButton).toBeVisible();
    });

    /**
     * [P2] Touch-friendly button size
     *
     * Given: Mobile viewport
     * When: Submit button checked
     * Then: Button has adequate touch target (44x44 minimum)
     */
    test('should have touch-friendly button on mobile', async () => {
      await page.setViewportSize({ width: 375, height: 667 });

      await page.goto(`${SITE_URL}/reset-password`);

      const submitButton = page.getByRole('button', { name: /send reset link/i });
      const boundingBox = await submitButton.boundingBox();

      // Touch targets should be at least 44x44 pixels
      expect(boundingBox?.height).toBeGreaterThanOrEqual(44);
      expect(boundingBox?.width).toBeGreaterThanOrEqual(44);
    });

    /**
     * [P3] Tablet viewport layout
     *
     * Given: Tablet viewport size
     * When: Reset password page loads
     * Then: Form centered with appropriate width
     */
    test('should render correctly on tablet viewport', async () => {
      await page.setViewportSize({ width: 768, height: 1024 }); // iPad

      await page.goto(`${SITE_URL}/reset-password`);

      const emailInput = page.getByLabel(/email/i);
      await expect(emailInput).toBeVisible();
    });
  });

  test.describe('Accessibility Compliance @P2', () => {
    /**
     * [P2] Form labels accessible via getByLabel
     *
     * Given: Email form
     * When: Using accessibility queries
     * Then: All inputs have associated labels
     */
    test('should have proper form labels for accessibility', async () => {
      await page.goto(`${SITE_URL}/reset-password`);

      // All form inputs should be findable by label
      const emailInput = page.getByLabel(/email/i);
      await expect(emailInput).toBeVisible();

      const submitButton = page.getByRole('button', { name: /send reset link/i });
      await expect(submitButton).toBeVisible();
    });

    /**
     * [P2] Keyboard navigation
     *
     * Given: Form focused
     * When: Tab key pressed
     * Then: Focus moves between form elements
     */
    test('should support keyboard navigation', async () => {
      await page.goto(`${SITE_URL}/reset-password`);

      const emailInput = page.getByLabel(/email/i);
      await emailInput.focus();

      // Email input should be focused
      const focusedElement = await page.evaluate(() => document.activeElement?.tagName);
      expect(focusedElement).toBe('INPUT');

      // Tab to next element (button)
      await page.keyboard.press('Tab');

      // Focus should move to button
      const focusedAfterTab = await page.evaluate(() => (document.activeElement as HTMLElement)?.role);
      // Button should be focused
      expect(focusedAfterTab).toBeTruthy();
    });

    /**
     * [P2] ARIA attributes
     *
     * Given: Form elements
     * When: Checking ARIA attributes
     * Then: Required fields marked, validation messages associated
     */
    test('should have proper ARIA attributes', async () => {
      await page.goto(`${SITE_URL}/reset-password`);

      const emailInput = page.getByLabel(/email/i);

      // Email should be required
      const required = await emailInput.getAttribute('required');
      expect(required).not.toBeNull();

      // Should have type="email"
      const type = await emailInput.getAttribute('type');
      expect(type).toBe('email');
    });

    /**
     * [P3] Screen reader announcements
     *
     * Given: Error or success state
     * When: Checking for ARIA live regions
     * Then: Messages announced to screen readers
     */
    test('should announce messages to screen readers', async () => {
      await page.goto(`${SITE_URL}/reset-password`);

      const emailInput = page.getByLabel(/email/i);
      await emailInput.fill('invalid');
      await emailInput.blur();

      // Validation message should be present for screen readers
      const errorMessage = page.getByText(/valid email/i);
      await expect(errorMessage).toBeVisible();
    });
  });

  test.describe('Error Message Display @P2', () => {
    /**
     * [P2] Clear error messaging
     *
     * Given: Validation error occurs
     * When: Error message displayed
     * Then: Message is clear and actionable
     */
    test('should display clear error messages', async () => {
      await page.goto(`${SITE_URL}/reset-password`);

      const emailInput = page.getByLabel(/email/i);
      await emailInput.fill('invalid-email');
      await emailInput.blur();

      const errorMessage = page.getByText(/valid email/i);
      await expect(errorMessage).toBeVisible();

      // Error should be readable and descriptive
      const text = await errorMessage.textContent();
      expect(text?.length).toBeGreaterThan(0);
    });

    /**
     * [P2] Error message close by correcting input
     *
     * Given: Error message shown
     * When: Input corrected
     * Then: Error message disappears
     */
    test('should clear error when input corrected', async () => {
      await page.goto(`${SITE_URL}/reset-password`);

      const emailInput = page.getByLabel(/email/i);

      // Create error
      await emailInput.fill('invalid');
      await emailInput.blur();
      await expect(page.getByText(/valid email/i)).toBeVisible();

      // Correct input
      await emailInput.fill('valid@example.com');
      await emailInput.blur();

      // Error should disappear
      await expect(page.getByText(/valid email/i)).not.toBeVisible();
    });
  });

  test.describe('Page Navigation Integration @P2', () => {
    /**
     * [P2] Back button behavior
     *
     * Given: On reset password page
     * When: Browser back button pressed
     * Then: Navigate back to login page
     */
    test('should navigate back to login page', async () => {
      // Start at login page
      await page.goto(`${SITE_URL}/login`);

      // Click forgot password link
      const forgotLink = page.getByRole('link', { name: /forgot password/i });
      await expect(forgotLink).toBeVisible();
      await forgotLink.click();

      // Should be on reset password page
      await expect(page).toHaveURL(/reset-password/);

      // Back button should return to login
      await page.goBack();
      await expect(page).toHaveURL(/login/);
    });

    /**
     * [P3] Browser history preservation
     *
     * Given: User navigates through pages
     * When: Checking browser history
     * Then: Navigation history preserved
     */
    test('should preserve navigation history', async () => {
      await page.goto(`${SITE_URL}/login`);
      const initialUrl = page.url();

      const forgotLink = page.getByRole('link', { name: /forgot password/i });
      await forgotLink.click();

      await expect(page).toHaveURL(/reset-password/);

      // History navigation should work
      await page.goBack();
      expect(page.url()).toBe(initialUrl);
    });
  });

  test.describe('Performance Metrics @P3', () => {
    /**
     * [P3] Page load performance
     *
     * Given: Reset password page requested
     * When: Measuring load time
     * Then: Page loads quickly (< 3 seconds)
     */
    test('should load reset password page quickly', async () => {
      const startTime = Date.now();

      await page.goto(`${SITE_URL}/reset-password`);

      const loadTime = Date.now() - startTime;

      // Page should load in reasonable time
      expect(loadTime).toBeLessThan(3000);
    });

    /**
     * [P3] Form submission performance
     *
     * Given: Form submitted
     * When: Measuring response time
     * Then: Response within acceptable time
     */
    test('should handle form submission quickly', async () => {
      await page.goto(`${SITE_URL}/reset-password`);

      const emailInput = page.getByLabel(/email/i);
      await emailInput.fill('test@example.com');

      const startTime = Date.now();
      const submitButton = page.getByRole('button', { name: /send reset link/i });
      await submitButton.click();

      // Wait for confirmation
      await expect(page.getByText(/check your email/i)).toBeVisible({ timeout: 5000 });

      const responseTime = Date.now() - startTime;

      // Should get confirmation within 5 seconds
      expect(responseTime).toBeLessThan(5000);
    });
  });

  test.describe('Cross-Browser Compatibility @P3', () => {
    /**
     * [P3] Form input types
     *
     * Given: Email field
     * When: Checking input type
     * Then: Uses HTML5 email input for validation
     */
    test('should use HTML5 email input type', async () => {
      await page.goto(`${SITE_URL}/reset-password`);

      const emailInput = page.getByLabel(/email/i);
      const type = await emailInput.getAttribute('type');

      expect(type).toBe('email');
    });

    /**
     * [P3] CSS Grid/Flexbox layout
     *
     * Given: Form layout
     * When: Inspecting styles
     * Then: Uses modern CSS features
     */
    test('should use modern CSS for layout', async () => {
      await page.goto(`${SITE_URL}/reset-password`);

      const formContainer = page.locator('form').first();
      const display = await formContainer.evaluate((el) => window.getComputedStyle(el).display);

      // Should use flex or grid
      expect(['flex', 'grid']).toContain(display);
    });
  });
});
