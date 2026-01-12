import { test, expect } from '@playwright/test';

test.describe('Story 1.1: Application Loads Successfully', () => {

  test('AC1, AC10: App loads on localhost:3000 without errors', async ({ page }) => {
    // GIVEN: Development server is running
    // WHEN: I navigate to the application root
    await page.goto('http://localhost:3000');

    // THEN: Page should load successfully (no console errors)
    const errors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    page.on('pageerror', error => {
      errors.push(error.message);
    });

    // Wait for page to be in a stable state
    await page.waitForLoadState('networkidle');

    // THEN: No console errors should be present
    expect(errors.length).toBe(0);
  });

  test('AC6, AC7: Design tokens and fonts are applied', async ({ page }) => {
    // GIVEN: App is loaded with dark color scheme preference
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('domcontentloaded');

    // WHEN: Inspecting the root HTML element
    const html = page.locator('html');

    // THEN: Dark mode class should be applied
    await expect(html).toHaveClass(/dark/);

    // AND: Font family should be Inter
    const bodyFontFamily = await page.evaluate(() => {
      return window.getComputedStyle(document.body).fontFamily;
    });

    expect(bodyFontFamily).toContain('Inter');
  });

  test('AC4: Page structure includes required Next.js elements', async ({ page }) => {
    // GIVEN: App is loaded
    await page.goto('http://localhost:3000');

    // WHEN: Inspecting page structure
    // THEN: Body element should exist (Next.js 15 doesn't use #__next)
    const body = page.locator('body');
    await expect(body).toBeAttached();

    // AND: Main content area should be present
    const main = page.locator('main');
    await expect(main).toBeAttached();
  });

  test('AC6: Primary color CSS variable is defined', async ({ page }) => {
    // GIVEN: App is loaded with styles
    await page.goto('http://localhost:3000');

    // WHEN: Checking CSS variables
    const primaryColor = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();
    });

    // THEN: Primary color should be Energetic Purple (#8b5cf6)
    expect(primaryColor).toBeTruthy();
    expect(primaryColor).toMatch(/#8b5cf6|rgb\(139,\s*92,\s*246\)/i);
  });

  test('App renders without hydration errors', async ({ page }) => {
    // GIVEN: Fresh page load
    const hydrationErrors: string[] = [];

    page.on('console', msg => {
      const text = msg.text();
      if (text.toLowerCase().includes('hydrat') && msg.type() === 'error') {
        hydrationErrors.push(text);
      }
    });

    // WHEN: Loading the application
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');

    // THEN: No hydration errors should occur
    expect(hydrationErrors.length).toBe(0);
  });
});
