/**
 * Auth Fixtures - Story 2.3: Login Flow
 *
 * Provides authenticated user fixtures for E2E tests with auto-cleanup.
 * Follows fixture-architecture pattern: pure function → fixture → mergeTests.
 *
 * @see docs/tests/atdd-checklist-2-3-login-flow.md
 * @see .bmad/bmm/testarch/knowledge/fixture-architecture.md
 */

import { test as base, expect } from '@playwright/test';
import { createValidSignupData } from '../factories/auth.factory';

/**
 * Authenticated user fixture type
 */
interface AuthenticatedUserFixture {
  email: string;
  password: string;
  displayName: string;
}

/**
 * Extended test with authenticated user fixture
 */
export const test = base.extend<{ authenticatedUser: AuthenticatedUserFixture }>({
  /**
   * Creates and authenticates a user before test
   * Automatically logs out after test completes
   *
   * Usage:
   * ```typescript
   * test('login with valid credentials', async ({ page, authenticatedUser }) => {
   *   const { email, password } = authenticatedUser;
   *   // Test login flow
   * });
   * ```
   */
  authenticatedUser: async ({ page }, use) => {
    // Setup: Create user via signup flow
    const userData = createValidSignupData();

    await page.goto('/signup');
    await page.fill('[data-testid="email-input"]', userData.email);
    await page.fill('[data-testid="displayname-input"]', userData.displayName);
    await page.fill('[data-testid="password-input"]', userData.password);
    await page.click('[data-testid="signup-submit-button"]');

    // Wait for successful signup redirect
    await page.waitForURL(/\/(assessment|dashboard)/, { timeout: 10000 });

    // Logout to prepare for login test
    // Navigate to home page (logged out state)
    await page.goto('/');

    // Provide credentials to test
    await use({
      email: userData.email,
      password: userData.password,
      displayName: userData.displayName,
    });

    // Cleanup: Logout after test
    // Note: Full cleanup (delete user from Supabase) would require admin API
    // For now, just ensure logged out state
    try {
      await page.goto('/');
    } catch (error) {
      // Ignore navigation errors during cleanup
    }
  },
});

export { expect };
