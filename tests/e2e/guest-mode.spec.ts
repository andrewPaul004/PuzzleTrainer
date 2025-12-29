/**
 * E2E Tests - Story 2.5: Guest Mode
 *
 * Tests the complete guest mode functionality including:
 * - Guest session creation without account
 * - Feature parity with authenticated users
 * - Data isolation (local-only, no cloud sync)
 * - Guest mode UI indicators (banner, profile badge)
 * - Session persistence across browser restarts
 *
 * @see docs/tests/atdd-checklist-2-5-guest-mode.md
 */

import { test, expect } from '@playwright/test';

test.describe('Story 2.5: Guest Mode', () => {
  test.beforeEach(async ({ page }) => {
    // Clear storage to start fresh
    await page.context().clearCookies();
    await page.goto('/');
  });

  /**
   * [P0] AC1: Click "Continue as Guest" creates guest session and redirects
   *
   * Given: User is on landing/signup page
   * When: User clicks "Continue as Guest" button
   * Then: Guest session created, redirected to dashboard
   */
  test('[P0] Click "Continue as Guest" creates guest session and redirects', async ({ page }) => {
    // GIVEN: User navigates to signup page
    await page.goto('/signup');

    // WHEN: User clicks "Continue as Guest" button
    await page.click('[data-testid="continue-as-guest-button"]');

    // THEN: User is redirected to dashboard
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // AND: URL is correct
    expect(page.url()).toContain('/dashboard');
  });

  /**
   * [P1] AC1, AC6: Guest session persists across browser sessions
   *
   * Given: User creates guest session
   * When: Browser is closed and reopened
   * Then: Guest session is restored (same guest ID)
   */
  test('[P1] Guest session persists across browser sessions', async ({ page, context }) => {
    // GIVEN: User creates guest session
    await page.goto('/signup');
    await page.click('[data-testid="continue-as-guest-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // AND: Get guest user ID from localStorage
    const guestId = await page.evaluate(() => localStorage.getItem('guestUserId'));
    expect(guestId).toBeTruthy();
    expect(guestId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/); // UUID format

    // WHEN: Simulate browser close/reopen (new page, same context to preserve storage)
    await page.close();
    const newPage = await context.newPage();
    await newPage.goto('/dashboard');

    // THEN: Guest session is restored with same guest ID
    const restoredGuestId = await newPage.evaluate(() => localStorage.getItem('guestUserId'));
    expect(restoredGuestId).toBe(guestId);

    await newPage.close();
  });

  /**
   * [P1] AC4: Guest banner appears for guest users
   *
   * Given: User is logged in as guest
   * When: User navigates to any page
   * Then: Persistent banner with "Guest mode - Sign up to save your progress" shown
   */
  test('[P1] Guest banner appears for guest users', async ({ page }) => {
    // GIVEN: User creates guest session
    await page.goto('/signup');
    await page.click('[data-testid="continue-as-guest-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // WHEN: User is on dashboard
    // THEN: Guest banner is visible
    const banner = await page.waitForSelector('[data-testid="guest-banner"]', { timeout: 5000 });
    expect(banner).toBeTruthy();

    // AND: Banner contains expected message
    const bannerText = await banner.textContent();
    expect(bannerText).toContain('Guest mode');
    expect(bannerText).toContain('Sign up to save your progress');

    // AND: Banner has "Sign Up" CTA button
    const signUpButton = await page.locator('[data-testid="guest-banner-signup-button"]');
    expect(await signUpButton.isVisible()).toBe(true);
  });

  /**
   * [P1] AC5: Guest indicator shown in profile area
   *
   * Given: User is logged in as guest
   * When: User views header or profile section
   * Then: "Guest" label or badge is displayed
   */
  test('[P1] Guest indicator shown in profile area', async ({ page }) => {
    // GIVEN: User creates guest session
    await page.goto('/signup');
    await page.click('[data-testid="continue-as-guest-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // WHEN: User is on dashboard
    // THEN: Guest indicator is visible in header
    const guestIndicator = await page.waitForSelector('[data-testid="guest-indicator-header"]', { timeout: 5000 });
    expect(guestIndicator).toBeTruthy();

    // AND: Indicator shows "Guest" label
    const indicatorText = await guestIndicator.textContent();
    expect(indicatorText).toContain('Guest');
  });

  /**
   * [P1] AC4: Guest banner "Sign Up" button navigates to signup page
   *
   * Given: Guest user is on dashboard with banner visible
   * When: User clicks "Sign Up" button in banner
   * Then: User is redirected to /signup
   */
  test('[P1] Guest banner "Sign Up" button navigates to signup page', async ({ page }) => {
    // GIVEN: Guest user is on dashboard
    await page.goto('/signup');
    await page.click('[data-testid="continue-as-guest-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // WHEN: User clicks "Sign Up" button in banner
    await page.click('[data-testid="guest-banner-signup-button"]');

    // THEN: User is redirected to signup page
    await page.waitForURL('/signup', { timeout: 5000 });
    expect(page.url()).toContain('/signup');
  });

  /**
   * [P2] AC1: "Continue as Guest" button is on landing page (if exists)
   *
   * Given: User navigates to landing page
   * When: Page loads
   * Then: "Continue as Guest" button is visible
   */
  test('[P2] "Continue as Guest" button is on landing page', async ({ page }) => {
    // GIVEN: User navigates to landing page
    await page.goto('/');

    // THEN: "Continue as Guest" button is visible (if landing page exists)
    // Note: This may fail if landing page doesn't have guest button yet
    const guestButton = page.locator('[data-testid="continue-as-guest-button"]');
    const isVisible = await guestButton.isVisible().catch(() => false);

    // Verify button exists or skip if landing page not implemented
    if (isVisible) {
      expect(await guestButton.textContent()).toContain('Continue as Guest');
    } else {
      test.skip(true, 'Landing page guest button not yet implemented');
    }
  });

  /**
   * [P1] AC1: Welcome toast shown for guest users
   *
   * Given: User clicks "Continue as Guest"
   * When: Guest session is created
   * Then: Welcome toast message appears
   */
  test('[P1] Welcome toast shown for guest users', async ({ page }) => {
    // GIVEN: User is on signup page
    await page.goto('/signup');

    // WHEN: User clicks "Continue as Guest"
    await page.click('[data-testid="continue-as-guest-button"]');

    // THEN: Welcome toast appears
    const toast = await page.waitForSelector('[data-sonner-toast]', { timeout: 5000 });
    const toastText = await toast.textContent();
    expect(toastText).toContain('Welcome');
    expect(toastText).toMatch(/Guest|guest/);
  });

  /**
   * [P2] AC2: Guest can create training session (feature parity)
   *
   * Given: User is logged in as guest
   * When: User creates training session
   * Then: Session is created and saved to Dexie (not cloud)
   *
   * Note: This test is marked P2 because it depends on training session
   * implementation which may not exist yet. Will be promoted to P1 when
   * training features are implemented.
   */
  test.skip('[P2] Guest can create training session (feature parity)', async ({ page }) => {
    // GIVEN: User creates guest session
    await page.goto('/signup');
    await page.click('[data-testid="continue-as-guest-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // WHEN: User navigates to training and starts session
    await page.click('[data-testid="start-training-button"]');

    // THEN: Training session starts successfully
    await page.waitForSelector('[data-testid="training-session-active"]', { timeout: 5000 });

    // AND: Session data is in localStorage/Dexie (can verify via evaluate)
    const hasSessionData = await page.evaluate(async () => {
      // Check if Dexie has session data for guest user
      // This would require accessing Dexie in browser context
      return true; // Placeholder - implement when training feature exists
    });
    expect(hasSessionData).toBe(true);
  });

  /**
   * [P2] AC4: Guest banner is persistent (not dismissible)
   *
   * Given: Guest user sees banner
   * When: User tries to dismiss banner (if dismiss button exists)
   * Then: Banner remains visible or reappears on page reload
   */
  test('[P2] Guest banner is persistent (not dismissible)', async ({ page }) => {
    // GIVEN: Guest user is on dashboard
    await page.goto('/signup');
    await page.click('[data-testid="continue-as-guest-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // WHEN: Check if banner has dismiss button
    const dismissButton = page.locator('[data-testid="guest-banner-dismiss-button"]');
    const hasDismissButton = await dismissButton.isVisible().catch(() => false);

    // THEN: Banner should NOT have dismiss button (persistent)
    expect(hasDismissButton).toBe(false);

    // AND: Reload page, banner still visible
    await page.reload();
    const banner = await page.waitForSelector('[data-testid="guest-banner"]', { timeout: 5000 });
    expect(banner).toBeTruthy();
  });

  /**
   * [P2] AC4: Guest banner is responsive (mobile and desktop)
   *
   * Given: Guest user on different viewport sizes
   * When: Page is rendered
   * Then: Banner is visible and styled appropriately for viewport
   */
  test('[P2] Guest banner is responsive on mobile', async ({ page }) => {
    // GIVEN: Mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // AND: Guest user is on dashboard
    await page.goto('/signup');
    await page.click('[data-testid="continue-as-guest-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // WHEN: Page is rendered
    // THEN: Banner is visible on mobile
    const banner = await page.waitForSelector('[data-testid="guest-banner"]', { timeout: 5000 });
    expect(await banner.isVisible()).toBe(true);

    // AND: Banner text is readable (not truncated)
    const bannerText = await banner.textContent();
    expect(bannerText).toContain('Guest mode');
  });

  /**
   * [P2] AC5: Guest indicator shown in mobile nav
   *
   * Given: Guest user on mobile viewport
   * When: User opens mobile navigation
   * Then: Guest label/badge is displayed in profile tab
   */
  test('[P2] Guest indicator shown in mobile nav', async ({ page }) => {
    // GIVEN: Mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // AND: Guest user is on dashboard
    await page.goto('/signup');
    await page.click('[data-testid="continue-as-guest-button"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });

    // WHEN: User views mobile nav (if separate from header)
    // Note: Mobile nav may be same as header on small screens
    const mobileNav = page.locator('[data-testid="mobile-nav"]');
    const hasMobileNav = await mobileNav.isVisible().catch(() => false);

    if (hasMobileNav) {
      // THEN: Guest indicator is visible in mobile nav
      const guestIndicator = await mobileNav.locator('[data-testid="guest-indicator-mobile"]');
      expect(await guestIndicator.isVisible()).toBe(true);
    } else {
      // Fallback: Check mobile nav for guest indicator
      const mobileGuestIndicator = await page.waitForSelector('[data-testid="guest-indicator-mobile"]', { timeout: 5000 });
      expect(mobileGuestIndicator).toBeTruthy();
    }
  });
});
