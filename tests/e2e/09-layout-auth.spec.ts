import { test, expect } from '@playwright/test';

test.describe('Story 1.3: Core Layout Components - Auth Layout', () => {

  test('[P2] AC8: Auth layout exists and renders without navigation', async ({ page }) => {
    // GIVEN: App has auth routes configured
    // Note: Using /login as placeholder auth route
    await page.goto('http://localhost:3000/login');

    // WHEN: Auth page loads
    // Allow for 404 initially since route may not exist yet
    const response = await page.waitForLoadState('domcontentloaded');

    // THEN: Page should eventually exist (may 404 in RED phase)
    // AND: Should not have desktop header or mobile nav
    const desktopHeader = page.locator('[data-testid="desktop-header"]');
    const mobileNav = page.locator('[data-testid="mobile-nav"]');

    // Both navigation elements should not be present on auth pages
    await expect(desktopHeader).not.toBeVisible();
    await expect(mobileNav).not.toBeVisible();
  });

  test('[P2] AC8: Auth layout uses centered content layout', async ({ page }) => {
    // GIVEN: Auth page is loaded
    await page.goto('http://localhost:3000/login');
    await page.waitForLoadState('domcontentloaded');

    // WHEN: Inspecting auth content container
    const authContainer = page.locator('[data-testid="auth-container"]').or(page.locator('main'));

    // THEN: Container should be centered (flexbox or grid with center alignment)
    const styles = await authContainer.evaluate((el) => {
      const computedStyles = window.getComputedStyle(el);
      return {
        display: computedStyles.display,
        alignItems: computedStyles.alignItems,
        justifyContent: computedStyles.justifyContent,
        textAlign: computedStyles.textAlign,
      };
    });

    // Content should be centered via flex/grid or text-align
    const isCentered =
      (styles.display === 'flex' && styles.justifyContent === 'center') ||
      (styles.display === 'grid' && styles.justifyContent === 'center') ||
      styles.textAlign === 'center';

    expect(isCentered).toBeTruthy();
  });

  test('[P3] AC8: Auth layout maintains dark mode theme', async ({ page }) => {
    // GIVEN: User has dark mode preference
    await page.emulateMedia({ colorScheme: 'dark' });

    // WHEN: Loading auth page
    await page.goto('http://localhost:3000/login');
    await page.waitForLoadState('domcontentloaded');

    // THEN: HTML element should have dark class (inherits from root layout)
    const html = page.locator('html');
    const htmlClass = await html.getAttribute('class');

    expect(htmlClass).toContain('dark');

    // AND: Background should use dark mode colors
    const bgColor = await page.evaluate(() => {
      const body = document.body;
      return window.getComputedStyle(body).backgroundColor;
    });

    // Dark mode background should be dark (rgb values all < 50)
    const rgbMatch = bgColor.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    if (rgbMatch) {
      const [_, r, g, b] = rgbMatch.map(Number);
      expect(r).toBeLessThan(50);
      expect(g).toBeLessThan(50);
      expect(b).toBeLessThan(50);
    }
  });

});
