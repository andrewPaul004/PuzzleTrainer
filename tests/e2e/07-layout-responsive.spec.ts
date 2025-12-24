import { test, expect } from '@playwright/test';

test.describe('Story 1.3: Core Layout Components - Responsive Behavior', () => {

  test('[P1] AC5: Layout adapts at mobile breakpoint (0-767px)', async ({ page }) => {
    // GIVEN: App is loaded
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');

    const mobileNav = page.locator('[data-testid="mobile-nav"]');
    const desktopHeader = page.locator('[data-testid="desktop-header"]');

    // WHEN: Viewport is at 320px (small mobile)
    await page.setViewportSize({ width: 320, height: 568 });
    // THEN: Mobile nav shown, header hidden
    await expect(mobileNav).toBeVisible();
    await expect(desktopHeader).not.toBeVisible();

    // WHEN: Viewport is at 640px (mobile)
    await page.setViewportSize({ width: 640, height: 960 });
    // THEN: Mobile nav shown, header hidden
    await expect(mobileNav).toBeVisible();
    await expect(desktopHeader).not.toBeVisible();

    // WHEN: Viewport is at 767px (just before tablet)
    await page.setViewportSize({ width: 767, height: 1024 });
    // THEN: Mobile nav shown, header hidden
    await expect(mobileNav).toBeVisible();
    await expect(desktopHeader).not.toBeVisible();
  });

  test('[P1] AC5: Layout adapts at tablet breakpoint (768-1023px)', async ({ page }) => {
    // GIVEN: App is loaded
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');

    const mobileNav = page.locator('[data-testid="mobile-nav"]');
    const desktopHeader = page.locator('[data-testid="desktop-header"]');

    // WHEN: Viewport is at 768px (tablet start)
    await page.setViewportSize({ width: 768, height: 1024 });
    // THEN: Mobile nav shown, header hidden (tablet still uses mobile nav)
    await expect(mobileNav).toBeVisible();
    await expect(desktopHeader).not.toBeVisible();

    // WHEN: Viewport is at 900px (mid-tablet)
    await page.setViewportSize({ width: 900, height: 1024 });
    // THEN: Mobile nav shown, header hidden
    await expect(mobileNav).toBeVisible();
    await expect(desktopHeader).not.toBeVisible();
  });

  test('[P1] AC5: Layout adapts at desktop breakpoint (1024px+)', async ({ page }) => {
    // GIVEN: App is loaded
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');

    const mobileNav = page.locator('[data-testid="mobile-nav"]');
    const desktopHeader = page.locator('[data-testid="desktop-header"]');

    // WHEN: Viewport is at 1024px (desktop start)
    await page.setViewportSize({ width: 1024, height: 768 });
    // THEN: Header shown, mobile nav hidden
    await expect(desktopHeader).toBeVisible();
    await expect(mobileNav).not.toBeVisible();

    // WHEN: Viewport is at 1200px (desktop)
    await page.setViewportSize({ width: 1200, height: 900 });
    // THEN: Header shown, mobile nav hidden
    await expect(desktopHeader).toBeVisible();
    await expect(mobileNav).not.toBeVisible();
  });

  test('[P1] AC5: Layout adapts at large breakpoint (1280px+)', async ({ page }) => {
    // GIVEN: App is loaded
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');

    const mobileNav = page.locator('[data-testid="mobile-nav"]');
    const desktopHeader = page.locator('[data-testid="desktop-header"]');

    // WHEN: Viewport is at 1280px (large screen)
    await page.setViewportSize({ width: 1280, height: 1024 });
    // THEN: Header shown, mobile nav hidden
    await expect(desktopHeader).toBeVisible();
    await expect(mobileNav).not.toBeVisible();

    // WHEN: Viewport is at 1440px (extra large)
    await page.setViewportSize({ width: 1440, height: 1024 });
    // THEN: Header shown, mobile nav hidden
    await expect(desktopHeader).toBeVisible();
    await expect(mobileNav).not.toBeVisible();
  });

  test('[P1] AC6: Content container has max-width of 1200px on large screens', async ({ page }) => {
    // GIVEN: App is loaded at large screen width
    await page.setViewportSize({ width: 1280, height: 1024 });
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');

    // WHEN: Inspecting main content container
    const mainContainer = page.locator('[data-testid="main-content-container"]').or(page.locator('main'));

    // THEN: Container should have max-width of 1200px
    const maxWidth = await mainContainer.evaluate((el) => {
      return window.getComputedStyle(el).maxWidth;
    });

    expect(maxWidth).toBe('1200px');
  });

  test('[P2] AC6: Content container is centered with auto margins', async ({ page }) => {
    // GIVEN: App is loaded at large screen width
    await page.setViewportSize({ width: 1280, height: 1024 });
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');

    // WHEN: Inspecting main content container
    const mainContainer = page.locator('[data-testid="main-content-container"]').or(page.locator('main'));

    // THEN: Container should have auto left and right margins
    const margins = await mainContainer.evaluate((el) => {
      const styles = window.getComputedStyle(el);
      return {
        marginLeft: styles.marginLeft,
        marginRight: styles.marginRight,
      };
    });

    expect(margins.marginLeft).toBe('auto');
    expect(margins.marginRight).toBe('auto');
  });

  test('[P2] AC5: Layout uses design token breakpoints', async ({ page }) => {
    // GIVEN: App is loaded
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');

    // WHEN: Testing breakpoint transitions at exact Tailwind values
    // md: 768px, lg: 1024px, xl: 1280px

    const mobileNav = page.locator('[data-testid="mobile-nav"]');
    const desktopHeader = page.locator('[data-testid="desktop-header"]');

    // THEN: At 1023px (just before lg breakpoint), should use mobile layout
    await page.setViewportSize({ width: 1023, height: 768 });
    await expect(mobileNav).toBeVisible();
    await expect(desktopHeader).not.toBeVisible();

    // AND: At 1024px (lg breakpoint), should switch to desktop layout
    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(desktopHeader).toBeVisible();
    await expect(mobileNav).not.toBeVisible();
  });

});
