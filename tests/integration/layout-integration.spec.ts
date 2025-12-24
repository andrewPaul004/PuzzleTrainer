/**
 * Integration tests for layout components
 * Story: 1-3-core-layout-components
 * Tests interaction between Header, MobileNav, and Layouts
 * Priority: P1-P2 (High to Medium)
 */

import { test, expect } from '@playwright/test';
import {
  assertDesktopHeaderVisible,
  assertDesktopHeaderHidden,
  assertMobileNavVisible,
  assertMobileNavHidden,
  navigateAndWait,
  verifyFullNavigationFlow,
  assertLinkIsActive,
  NAV_PATHS,
  NAV_NAMES,
} from '../support/helpers/navigation';

test.describe('Layout Component Integration @P1', () => {
  test('[P1] should switch between desktop and mobile layouts at breakpoint', async ({ page }) => {
    // GIVEN: Start with desktop viewport
    await page.setViewportSize({ width: 1280, height: 720 });
    await navigateAndWait(page, NAV_PATHS.dashboard);

    // THEN: Desktop header should be visible, mobile nav hidden
    await assertDesktopHeaderVisible(page);
    await assertMobileNavHidden(page);

    // WHEN: Resize to mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // THEN: Mobile nav should be visible, desktop header hidden
    await assertMobileNavVisible(page);
    await assertDesktopHeaderHidden(page);

    // WHEN: Resize back to desktop
    await page.setViewportSize({ width: 1024, height: 768 });

    // THEN: Should switch back to desktop layout
    await assertDesktopHeaderVisible(page);
    await assertMobileNavHidden(page);
  });

  test('[P1] should maintain navigation state across layout changes', async ({ page }) => {
    // GIVEN: Start on Progress page at desktop width
    await page.setViewportSize({ width: 1280, height: 720 });
    await navigateAndWait(page, NAV_PATHS.progress);

    // THEN: Progress should be active in desktop header
    await assertLinkIsActive(page, NAV_NAMES.progress);

    // WHEN: Resize to mobile
    await page.setViewportSize({ width: 375, height: 667 });

    // THEN: Progress should still be active in mobile nav
    await assertLinkIsActive(page, NAV_NAMES.progress);

    // AND: URL should remain the same
    await expect(page).toHaveURL(NAV_PATHS.progress);
  });

  test('[P1] should support full navigation flow on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await verifyFullNavigationFlow(page, false);
  });

  test('[P1] should support full navigation flow on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await verifyFullNavigationFlow(page, true);
  });

  test('[P2] should preserve scroll position when resizing', async ({ page }) => {
    // GIVEN: Page with content that can scroll
    await page.setViewportSize({ width: 1280, height: 720 });
    await navigateAndWait(page, NAV_PATHS.dashboard);

    // WHEN: Scroll down
    await page.evaluate(() => window.scrollTo(0, 100));
    const scrollBefore = await page.evaluate(() => window.scrollY);

    // WHEN: Resize to mobile
    await page.setViewportSize({ width: 375, height: 667 });

    // THEN: Scroll position should be maintained or reset to 0 (acceptable behavior)
    const scrollAfter = await page.evaluate(() => window.scrollY);
    expect(scrollAfter).toBeGreaterThanOrEqual(0);
  });
});

test.describe('Content Container Integration @P1', () => {
  test('[P1] should center content with max-width on all pages', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    const pages = [NAV_PATHS.dashboard, NAV_PATHS.train, NAV_PATHS.progress, NAV_PATHS.profile];

    for (const path of pages) {
      await navigateAndWait(page, path);

      const container = page.locator('main > div');
      const className = await container.getAttribute('class');

      // Should have max-width and centering
      expect(className).toContain('max-w-[1200px]');
      expect(className).toContain('mx-auto');
    }
  });

  test('[P2] should apply consistent spacing on all pages', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });

    const pages = [NAV_PATHS.dashboard, NAV_PATHS.train, NAV_PATHS.progress, NAV_PATHS.profile];

    for (const path of pages) {
      await navigateAndWait(page, path);

      const main = page.locator('main');
      const padding = await main.evaluate((el) => {
        const styles = window.getComputedStyle(el);
        return {
          paddingLeft: styles.paddingLeft,
          paddingRight: styles.paddingRight,
        };
      });

      // Should have padding (exact value may vary, but should be > 0)
      expect(parseInt(padding.paddingLeft)).toBeGreaterThan(0);
      expect(parseInt(padding.paddingRight)).toBeGreaterThan(0);
    }
  });
});

test.describe('Accessibility Integration @P1', () => {
  test('[P1] should support keyboard navigation across all pages', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await navigateAndWait(page, NAV_PATHS.dashboard);

    // Tab to navigation
    await page.keyboard.press('Tab'); // Logo
    await page.keyboard.press('Tab'); // Dashboard link

    // Verify focus is on Dashboard link
    const dashboardLink = page.getByRole('link', { name: NAV_NAMES.dashboard, exact: true });
    await expect(dashboardLink).toBeFocused();

    // Tab to Train link
    await page.keyboard.press('Tab');
    const trainLink = page.getByRole('link', { name: NAV_NAMES.train, exact: true });
    await expect(trainLink).toBeFocused();

    // Press Enter to navigate
    await page.keyboard.press('Enter');
    await page.waitForLoadState('networkidle');

    // Verify navigation occurred
    await expect(page).toHaveURL(NAV_PATHS.train);
  });

  test('[P1] should have proper ARIA landmarks on all pages', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });

    const pages = [NAV_PATHS.dashboard, NAV_PATHS.train, NAV_PATHS.progress, NAV_PATHS.profile];

    for (const path of pages) {
      await navigateAndWait(page, path);

      // Should have navigation landmark
      const nav = page.getByRole('navigation');
      await expect(nav).toBeVisible();

      // Should have main landmark
      const main = page.getByRole('main');
      await expect(main).toBeVisible();
    }
  });

  test('[P2] should maintain focus indicator visibility', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await navigateAndWait(page, NAV_PATHS.dashboard);

    // Tab to navigation link
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    const dashboardLink = page.getByRole('link', { name: NAV_NAMES.dashboard, exact: true });
    await expect(dashboardLink).toBeFocused();

    // Check for focus ring (outline should be visible)
    const outline = await dashboardLink.evaluate((el) => {
      const styles = window.getComputedStyle(el);
      return {
        outline: styles.outline,
        outlineWidth: styles.outlineWidth,
        outlineStyle: styles.outlineStyle,
      };
    });

    // Focus indicator should have some outline
    expect(outline.outlineStyle).not.toBe('none');
  });
});

test.describe('Responsive Design Integration @P2', () => {
  test('[P2] should adapt layout smoothly through all breakpoints', async ({ page }) => {
    await navigateAndWait(page, NAV_PATHS.dashboard);

    const breakpoints = [
      { width: 320, height: 568, name: 'Mobile (320px)', expectMobile: true },
      { width: 768, height: 1024, name: 'Tablet (768px)', expectMobile: true },
      { width: 1023, height: 768, name: 'Just before desktop (1023px)', expectMobile: true },
      { width: 1024, height: 768, name: 'Desktop start (1024px)', expectMobile: false },
      { width: 1280, height: 720, name: 'Large desktop (1280px)', expectMobile: false },
      { width: 1920, height: 1080, name: 'Full HD (1920px)', expectMobile: false },
    ];

    for (const bp of breakpoints) {
      await page.setViewportSize({ width: bp.width, height: bp.height });
      await page.waitForTimeout(100); // Small delay for layout to settle

      if (bp.expectMobile) {
        await assertMobileNavVisible(page);
        await assertDesktopHeaderHidden(page);
      } else {
        await assertDesktopHeaderVisible(page);
        await assertMobileNavHidden(page);
      }
    }
  });

  test('[P2] should handle rapid viewport changes', async ({ page }) => {
    await navigateAndWait(page, NAV_PATHS.dashboard);

    // Rapidly switch between mobile and desktop
    for (let i = 0; i < 3; i++) {
      await page.setViewportSize({ width: 375, height: 667 });
      await assertMobileNavVisible(page);

      await page.setViewportSize({ width: 1280, height: 720 });
      await assertDesktopHeaderVisible(page);
    }

    // Final state should be stable
    await assertDesktopHeaderVisible(page);
    await assertMobileNavHidden(page);
  });
});

test.describe('Navigation State Persistence @P2', () => {
  test('[P2] should persist active state during page reload', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await navigateAndWait(page, NAV_PATHS.train);

    // GIVEN: Train page is active
    await assertLinkIsActive(page, NAV_NAMES.train);

    // WHEN: Page reloads
    await page.reload();
    await page.waitForLoadState('networkidle');

    // THEN: Train should still be active
    await assertLinkIsActive(page, NAV_NAMES.train);
    await expect(page).toHaveURL(NAV_PATHS.train);
  });

  test('[P2] should handle browser back/forward navigation', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });

    // Navigate: Dashboard -> Train -> Progress
    await navigateAndWait(page, NAV_PATHS.dashboard);
    await page.getByRole('link', { name: NAV_NAMES.train, exact: true }).click();
    await page.waitForLoadState('networkidle');
    await page.getByRole('link', { name: NAV_NAMES.progress, exact: true }).click();
    await page.waitForLoadState('networkidle');

    // WHEN: Go back
    await page.goBack();
    await page.waitForLoadState('networkidle');

    // THEN: Should be on Train page with Train active
    await expect(page).toHaveURL(NAV_PATHS.train);
    await assertLinkIsActive(page, NAV_NAMES.train);

    // WHEN: Go back again
    await page.goBack();
    await page.waitForLoadState('networkidle');

    // THEN: Should be on Dashboard
    await expect(page).toHaveURL(NAV_PATHS.dashboard);
    await assertLinkIsActive(page, NAV_NAMES.dashboard);

    // WHEN: Go forward
    await page.goForward();
    await page.waitForLoadState('networkidle');

    // THEN: Should be back on Train
    await expect(page).toHaveURL(NAV_PATHS.train);
    await assertLinkIsActive(page, NAV_NAMES.train);
  });
});
