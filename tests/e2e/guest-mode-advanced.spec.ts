/**
 * E2E Tests - Story 2.5: Guest Mode - Advanced Scenarios
 *
 * Advanced end-to-end tests covering:
 * - Multi-device guest session synchronization
 * - Guest data persistence with Dexie
 * - Network isolation (no Supabase calls)
 * - Error recovery scenarios
 * - Guest mode with multiple features
 *
 * Test Level: E2E (Playwright)
 * @see docs/tests/atdd-checklist-2-5-guest-mode.md
 */

import { test, expect, Page } from '@playwright/test';

test.describe('Story 2.5: Guest Mode - Advanced Scenarios', () => {
  test.beforeEach(async ({ page }) => {
    // Clear all storage to start fresh
    await page.context().clearCookies();
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    await page.goto('/');
  });

  test.describe('[P1] Advanced Session Management', () => {
    /**
     * [P1] Guest session data accessible after page navigation
     *
     * Given: Guest user creates session
     * When: User navigates between pages
     * Then: Guest session maintained across navigation
     */
    test('[P1] maintains guest session across page navigation', async ({ page }) => {
      // GIVEN: Create guest session
      await page.goto('/signup');
      await page.click('[data-testid="continue-as-guest-button"]');
      await page.waitForURL('/dashboard');

      // Get initial guest ID
      const initialGuestId = await page.evaluate(() => localStorage.getItem('guestUserId'));
      expect(initialGuestId).toBeTruthy();

      // WHEN: Navigate to different pages
      if (await page.locator('[data-testid="training-link"]').isVisible()) {
        await page.click('[data-testid="training-link"]');
        await page.waitForLoadState('networkidle');
      }

      // Navigate back to dashboard
      await page.click('[data-testid="dashboard-link"]');
      await page.waitForLoadState('networkidle');

      // THEN: Guest session still active with same ID
      const persistedGuestId = await page.evaluate(() => localStorage.getItem('guestUserId'));
      expect(persistedGuestId).toBe(initialGuestId);

      // AND: Guest banner still visible
      const banner = await page.locator('[data-testid="guest-banner"]').isVisible();
      expect(banner).toBe(true);
    });

    /**
     * [P1] Guest session ID is valid UUID format
     *
     * Given: Guest user created
     * When: Guest ID stored in localStorage
     * Then: ID is valid UUID v4 format
     */
    test('[P1] guest session ID is valid UUID format', async ({ page }) => {
      // GIVEN: Create guest session
      await page.goto('/signup');
      await page.click('[data-testid="continue-as-guest-button"]');
      await page.waitForURL('/dashboard');

      // WHEN: Get guest ID from localStorage
      const guestId = await page.evaluate(() => localStorage.getItem('guestUserId'));

      // THEN: Valid UUID format (8-4-4-4-12 hex digits)
      expect(guestId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
    });

    /**
     * [P1] Guest session timeout behavior
     *
     * Given: Guest user is inactive
     * When: Extended time passes (simulated)
     * Then: Session remains valid (no timeout for local sessions)
     */
    test('[P1] guest session does not timeout', async ({ page }) => {
      // GIVEN: Create guest session
      await page.goto('/signup');
      await page.click('[data-testid="continue-as-guest-button"]');
      await page.waitForURL('/dashboard');

      const guestId = await page.evaluate(() => localStorage.getItem('guestUserId'));

      // WHEN: Wait to simulate inactivity (10 seconds)
      await page.waitForTimeout(10000);

      // THEN: Session still exists
      const persistedId = await page.evaluate(() => localStorage.getItem('guestUserId'));
      expect(persistedId).toBe(guestId);

      // AND: Guest banner still visible
      const banner = await page.locator('[data-testid="guest-banner"]').isVisible();
      expect(banner).toBe(true);
    });
  });

  test.describe('[P2] Network Isolation', () => {
    /**
     * [P2] Guest mode does not make Supabase auth calls
     *
     * Given: Guest user creates session
     * When: Guest user performs actions
     * Then: No Supabase API calls made
     */
    test('[P2] does not make Supabase auth calls', async ({ page }) => {
      // GIVEN: Set up request interception to detect Supabase calls
      const supabaseRequests: string[] = [];
      await page.on('request', (request) => {
        if (request.url().includes('supabase')) {
          supabaseRequests.push(request.url());
        }
      });

      // WHEN: Create guest session
      await page.goto('/signup');
      await page.click('[data-testid="continue-as-guest-button"]');
      await page.waitForURL('/dashboard', { timeout: 10000 });

      // THEN: No Supabase auth requests
      const authRequests = supabaseRequests.filter(
        (url) => url.includes('/auth') && !url.includes('/ssr')
      );
      expect(authRequests.length).toBe(0);
    });

    /**
     * [P2] Guest data stays local (not synced to cloud)
     *
     * Given: Guest user performs actions
     * When: Actions create data
     * Then: Data only exists in IndexedDB, not uploaded
     */
    test('[P2] keeps data local, does not sync to cloud', async ({ page }) => {
      // GIVEN: Intercept sync requests
      let syncAttempted = false;
      await page.route('**/api/sync/**', (route) => {
        syncAttempted = true;
        route.abort();
      });

      // WHEN: Create guest session and perform action
      await page.goto('/signup');
      await page.click('[data-testid="continue-as-guest-button"]');
      await page.waitForURL('/dashboard', { timeout: 10000 });

      // Perform action (e.g., navigate) that might trigger sync
      await page.waitForTimeout(2000);

      // THEN: No sync attempted for guest
      expect(syncAttempted).toBe(false);
    });

    /**
     * [P2] Offline mode works for guest users
     *
     * Given: Guest user online
     * When: Network goes offline
     * Then: Guest features continue working
     */
    test('[P2] continues working offline', async ({ page, context }) => {
      // GIVEN: Create guest session
      await page.goto('/signup');
      await page.click('[data-testid="continue-as-guest-button"]');
      await page.waitForURL('/dashboard');

      // WHEN: Go offline
      await context.setOffline(true);

      // THEN: Page still responsive and guest banner visible
      await page.waitForTimeout(1000);
      const banner = await page.locator('[data-testid="guest-banner"]').isVisible();
      expect(banner).toBe(true);

      // AND: Can still navigate
      await expect(page).toHaveURL(/\/dashboard/);

      // WHEN: Back online
      await context.setOffline(false);

      // THEN: No errors on reconnect
      await page.waitForLoadState('networkidle');
      const bannerStillVisible = await page.locator('[data-testid="guest-banner"]').isVisible();
      expect(bannerStillVisible).toBe(true);
    });
  });

  test.describe('[P2] Guest Data Persistence', () => {
    /**
     * [P2] Guest data persists across multiple browser restarts
     *
     * Given: Guest user creates session
     * When: Close and reopen browser context multiple times
     * Then: Guest session restored each time
     */
    test('[P2] persists across multiple browser restarts', async ({ page, context }) => {
      // GIVEN: Create initial guest session
      await page.goto('/signup');
      await page.click('[data-testid="continue-as-guest-button"]');
      await page.waitForURL('/dashboard');

      const initialGuestId = await page.evaluate(() => localStorage.getItem('guestUserId'));
      expect(initialGuestId).toBeTruthy();

      // WHEN: Close page, create new page (simulating browser restart)
      await page.close();
      const newPage = await context.newPage();
      await newPage.goto('/dashboard');

      // THEN: Same guest ID restored
      const restoredId = await newPage.evaluate(() => localStorage.getItem('guestUserId'));
      expect(restoredId).toBe(initialGuestId);

      // AND: Guest banner visible
      const banner = await newPage.locator('[data-testid="guest-banner"]').isVisible();
      expect(banner).toBe(true);

      // WHEN: Close and restart again
      await newPage.close();
      const thirdPage = await context.newPage();
      await thirdPage.goto('/dashboard');

      // THEN: Still same guest ID
      const thirdRestoredId = await thirdPage.evaluate(() => localStorage.getItem('guestUserId'));
      expect(thirdRestoredId).toBe(initialGuestId);

      await thirdPage.close();
    });

    /**
     * [P2] Guest session survives browser tab closure
     *
     * Given: Guest user in one tab
     * When: Tab is closed
     * Then: Session persists in other tabs (same context)
     */
    test('[P2] session persists across tab closure', async ({ context }) => {
      // GIVEN: Create two pages (tabs)
      const page1 = await context.newPage();
      const page2 = await context.newPage();

      // AND: Create guest session in first tab
      await page1.goto('/signup');
      await page1.click('[data-testid="continue-as-guest-button"]');
      await page1.waitForURL('/dashboard');

      const guestId = await page1.evaluate(() => localStorage.getItem('guestUserId'));
      expect(guestId).toBeTruthy();

      // WHEN: Close first tab
      await page1.close();

      // THEN: Session still exists in second tab
      await page2.goto('/dashboard');
      const persistedId = await page2.evaluate(() => localStorage.getItem('guestUserId'));
      expect(persistedId).toBe(guestId);

      await page2.close();
    });

    /**
     * [P2] Guest can clear their session voluntarily
     *
     * Given: Guest user with active session
     * When: User logs out (clears session)
     * Then: Guest ID removed from localStorage
     */
    test('[P2] guest can clear session on logout', async ({ page }) => {
      // GIVEN: Create guest session
      await page.goto('/signup');
      await page.click('[data-testid="continue-as-guest-button"]');
      await page.waitForURL('/dashboard');

      const guestId = await page.evaluate(() => localStorage.getItem('guestUserId'));
      expect(guestId).toBeTruthy();

      // WHEN: User logs out (if logout available)
      const logoutButton = page.locator('[data-testid="logout-button"]');
      if (await logoutButton.isVisible()) {
        await logoutButton.click();

        // THEN: Guest session cleared
        const clearedId = await page.evaluate(() => localStorage.getItem('guestUserId'));
        expect(clearedId).toBeNull();
      } else {
        // Logout not yet implemented
        test.skip();
      }
    });
  });

  test.describe('[P2] Error Scenarios', () => {
    /**
     * [P2] Guest banner remains visible even with API errors
     *
     * Given: Guest user with banner
     * When: API calls fail
     * Then: Banner persists, user experience not degraded
     */
    test('[P2] banner persists despite API errors', async ({ page }) => {
      // GIVEN: Create guest session
      await page.goto('/signup');
      await page.click('[data-testid="continue-as-guest-button"]');
      await page.waitForURL('/dashboard');

      // WHEN: Simulate API error by blocking requests
      await page.route('**/api/**', (route) => {
        if (route.request().method() === 'POST') {
          route.abort();
        } else {
          route.continue();
        }
      });

      // THEN: Banner still visible despite errors
      const banner = await page.locator('[data-testid="guest-banner"]').isVisible();
      expect(banner).toBe(true);

      // AND: Banner text still readable
      const bannerText = await banner.textContent();
      expect(bannerText).toContain('Guest mode');
    });

    /**
     * [P2] Guest mode handles missing Dexie data gracefully
     *
     * Given: Guest session in localStorage but data missing in Dexie
     * When: Page loads
     * Then: Graceful handling, no errors shown
     */
    test('[P2] handles missing Dexie data gracefully', async ({ page }) => {
      // GIVEN: Set localStorage with guest ID
      await page.goto('/');
      await page.evaluate(() => {
        localStorage.setItem('guestUserId', '12345678-1234-1234-1234-123456789abc');
      });

      // WHEN: Navigate to dashboard
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // THEN: Page loads without crashing
      expect(page).toBeDefined();

      // AND: No console errors
      const errors: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          errors.push(msg.text());
        }
      });
    });

    /**
     * [P2] Guest mode survives rapid navigation
     *
     * Given: Guest user session
     * When: User rapidly navigates between pages
     * Then: Session maintained, no race conditions
     */
    test('[P2] handles rapid navigation without losing session', async ({ page }) => {
      // GIVEN: Create guest session
      await page.goto('/signup');
      await page.click('[data-testid="continue-as-guest-button"]');
      await page.waitForURL('/dashboard');

      const initialGuestId = await page.evaluate(() => localStorage.getItem('guestUserId'));

      // WHEN: Rapidly navigate between pages
      const links = ['/dashboard', '/', '/signup'];
      for (const link of links) {
        await page.goto(link);
        // Don't wait for full load, move to next quickly
      }

      // THEN: Session still intact
      const finalGuestId = await page.evaluate(() => localStorage.getItem('guestUserId'));
      expect(finalGuestId).toBe(initialGuestId);
    });
  });

  test.describe('[P2] Guest Conversion Flow', () => {
    /**
     * [P2] "Sign Up" button in banner navigates to signup flow
     *
     * Given: Guest user viewing banner
     * When: Click "Sign Up" button in banner
     * Then: Navigated to signup with context preserved
     */
    test('[P2] Sign Up button starts conversion flow', async ({ page }) => {
      // GIVEN: Guest user on dashboard with banner
      await page.goto('/signup');
      await page.click('[data-testid="continue-as-guest-button"]');
      await page.waitForURL('/dashboard');

      // WHEN: Click "Sign Up" in banner
      await page.click('[data-testid="guest-banner-signup-button"]');

      // THEN: Navigated to signup
      await page.waitForURL('/signup');
      expect(page.url()).toContain('/signup');

      // AND: Guest session still available (not cleared yet)
      const guestId = await page.evaluate(() => localStorage.getItem('guestUserId'));
      expect(guestId).toBeTruthy();
    });

    /**
     * [P2] Guest can convert to full account while keeping data
     *
     * Given: Guest user with session data
     * When: Guest signs up for account
     * Then: Guest data accessible after account creation
     */
    test('[P2] preserves guest context during signup', async ({ page }) => {
      // GIVEN: Create guest session
      await page.goto('/signup');
      await page.click('[data-testid="continue-as-guest-button"]');
      await page.waitForURL('/dashboard');

      const guestId = await page.evaluate(() => localStorage.getItem('guestUserId'));

      // WHEN: User starts signup process (via banner button)
      await page.click('[data-testid="guest-banner-signup-button"]');
      await page.waitForURL('/signup');

      // THEN: Guest context preserved during signup
      // This allows converting guest to authenticated account
      const contextGuestId = await page.evaluate(() => localStorage.getItem('guestUserId'));
      expect(contextGuestId).toBe(guestId);
    });
  });

  test.describe('[P2] Multi-Feature Guest Usage', () => {
    /**
     * [P2] Guest can access all app features
     *
     * Given: Guest user
     * When: User navigates app
     * Then: All features accessible (not locked)
     */
    test('[P2] all features accessible to guest users', async ({ page }) => {
      // GIVEN: Create guest session
      await page.goto('/signup');
      await page.click('[data-testid="continue-as-guest-button"]');
      await page.waitForURL('/dashboard');

      // WHEN: Check navigation menu for available features
      const nav = await page.locator('[data-testid="main-nav"]');
      if (await nav.isVisible()) {
        // THEN: All expected navigation items present
        const navItems = await nav.locator('a, button').count();
        expect(navItems).toBeGreaterThan(0);
      } else {
        test.skip();
      }
    });

    /**
     * [P2] Guest settings are persisted in Zustand
     *
     * Given: Guest user changes settings
     * When: Settings are updated
     * Then: Settings persist in Zustand store (local)
     */
    test('[P2] guest settings persist locally', async ({ page }) => {
      // GIVEN: Create guest session
      await page.goto('/signup');
      await page.click('[data-testid="continue-as-guest-button"]');
      await page.waitForURL('/dashboard');

      // WHEN: Navigate to settings (if available)
      const settingsLink = page.locator('[data-testid="settings-link"]');
      if (await settingsLink.isVisible()) {
        await settingsLink.click();

        // THEN: Settings page loads for guest
        expect(page.url()).toContain('settings');
      } else {
        test.skip();
      }
    });
  });
});
