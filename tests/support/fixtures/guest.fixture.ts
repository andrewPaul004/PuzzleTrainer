/**
 * Guest Mode Fixtures - Story 2.5: Guest Mode
 *
 * Provides guest user fixtures for E2E tests with auto-cleanup.
 * Follows fixture-architecture pattern: pure function → fixture → mergeTests.
 *
 * @see docs/tests/atdd-checklist-2-5-guest-mode.md
 * @see .bmad/bmm/testarch/knowledge/fixture-architecture.md
 */

import { test as base, expect } from '@playwright/test';

/**
 * Guest user fixture type
 */
interface GuestUserFixture {
  guestId: string;
  isGuest: true;
}

/**
 * Extended test with guest user fixture
 */
export const test = base.extend<{ guestUser: GuestUserFixture }>({
  /**
   * Creates a guest user session before test
   * Automatically clears storage after test completes
   *
   * Usage:
   * ```typescript
   * test('guest can access dashboard', async ({ page, guestUser }) => {
   *   const { guestId } = guestUser;
   *   // Test guest functionality
   * });
   * ```
   */
  guestUser: async ({ page }, use) => {
    // Setup: Create guest session
    await page.goto('/signup');
    await page.click('[data-testid="continue-as-guest-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // Get guest ID from localStorage
    const guestId = await page.evaluate(() => localStorage.getItem('guestUserId'));

    if (!guestId) {
      throw new Error('Guest user ID not found in localStorage after guest session creation');
    }

    // Provide guest data to test
    await use({
      guestId,
      isGuest: true,
    });

    // Cleanup: Clear storage to remove guest session
    await page.context().clearCookies();
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });

    // Note: Dexie data cleanup would require IndexedDB deletion
    // For now, clearing localStorage is sufficient for most tests
  },
});

export { expect };
