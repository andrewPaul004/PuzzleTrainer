import { test, expect } from '@playwright/test';

test.describe('Story 1.2: Design System & Theme Configuration', () => {

  test('AC2: Inter and JetBrains Mono fonts load and apply correctly', async ({ page }) => {
    // GIVEN: App is loaded with design system
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');

    // WHEN: Inspecting font families
    const bodyFontFamily = await page.evaluate(() => {
      return window.getComputedStyle(document.body).fontFamily;
    });

    // THEN: Inter should be applied to body
    expect(bodyFontFamily).toContain('Inter');

    // AND: JetBrains Mono should be available as CSS variable
    const monoFontVar = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--font-jetbrains-mono').trim();
    });
    expect(monoFontVar).toBeTruthy();
  });

  test('AC6: Dark mode is default with system preference detection', async ({ page, context }) => {
    // GIVEN: Fresh browser context with dark mode preference
    await context.emulateMedia({ colorScheme: 'dark' });

    // WHEN: Loading the application
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');

    // THEN: HTML element should have dark class applied
    const html = page.locator('html');
    const htmlClass = await html.getAttribute('class');
    expect(htmlClass).toContain('dark');
  });

  test('AC6: Light mode applies when system preference is light', async ({ page, context }) => {
    // GIVEN: Fresh browser context with light mode preference
    await context.emulateMedia({ colorScheme: 'light' });

    // WHEN: Loading the application
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');

    // THEN: HTML element should NOT have dark class OR should have light class
    const html = page.locator('html');
    const htmlClass = await html.getAttribute('class');
    // Should either not have 'dark' class or have 'light' class
    expect(htmlClass === null || !htmlClass.includes('dark') || htmlClass.includes('light')).toBeTruthy();
  });

  test('AC8: /dev/design-system test page exists and loads', async ({ page }) => {
    // GIVEN: Design system is configured
    // WHEN: Navigating to design system test page
    const response = await page.goto('http://localhost:3000/dev/design-system');

    // THEN: Page should load successfully
    expect(response?.status()).toBe(200);

    // AND: Page should not show 404
    const pageContent = await page.textContent('body');
    expect(pageContent).not.toContain('404');
    expect(pageContent).not.toContain('Not Found');
  });

  test('AC8: Design system page displays all color tokens', async ({ page }) => {
    // GIVEN: Design system test page is loaded
    await page.goto('http://localhost:3000/dev/design-system');
    await page.waitForLoadState('networkidle');

    // WHEN: Inspecting page content
    // THEN: Color swatches should be present for primary colors
    await expect(page.locator('[data-testid="color-primary"]')).toBeVisible();
    await expect(page.locator('[data-testid="color-success"]')).toBeVisible();
    await expect(page.locator('[data-testid="color-error"]')).toBeVisible();
    await expect(page.locator('[data-testid="color-warning"]')).toBeVisible();
  });

  test('AC8: Design system page displays typography samples', async ({ page }) => {
    // GIVEN: Design system test page is loaded
    await page.goto('http://localhost:3000/dev/design-system');
    await page.waitForLoadState('networkidle');

    // WHEN: Inspecting typography section
    // THEN: Typography samples should be visible
    await expect(page.locator('[data-testid="typography-h1"]')).toBeVisible();
    await expect(page.locator('[data-testid="typography-h2"]')).toBeVisible();
    await expect(page.locator('[data-testid="typography-h3"]')).toBeVisible();
    await expect(page.locator('[data-testid="typography-body"]')).toBeVisible();
    await expect(page.locator('[data-testid="typography-mono"]')).toBeVisible();
  });

  test('AC8: Design system page displays spacing examples', async ({ page }) => {
    // GIVEN: Design system test page is loaded
    await page.goto('http://localhost:3000/dev/design-system');
    await page.waitForLoadState('networkidle');

    // WHEN: Inspecting spacing section
    // THEN: Spacing examples should be visible
    await expect(page.locator('[data-testid="spacing-xs"]')).toBeVisible();
    await expect(page.locator('[data-testid="spacing-sm"]')).toBeVisible();
    await expect(page.locator('[data-testid="spacing-md"]')).toBeVisible();
    await expect(page.locator('[data-testid="spacing-lg"]')).toBeVisible();
    await expect(page.locator('[data-testid="spacing-xl"]')).toBeVisible();
  });

  test('AC8: Design system page displays shadcn/ui components', async ({ page }) => {
    // GIVEN: Design system test page is loaded
    await page.goto('http://localhost:3000/dev/design-system');
    await page.waitForLoadState('networkidle');

    // WHEN: Inspecting component section
    // THEN: shadcn/ui components should be rendered
    await expect(page.locator('[data-testid="component-button"]')).toBeVisible();
    await expect(page.locator('[data-testid="component-card"]')).toBeVisible();
    await expect(page.locator('[data-testid="component-progress"]')).toBeVisible();
    await expect(page.locator('[data-testid="component-input"]')).toBeVisible();
  });

  test('AC7: shadcn/ui Button uses Energetic Purple primary color', async ({ page }) => {
    // GIVEN: Design system test page is loaded with components
    await page.goto('http://localhost:3000/dev/design-system');
    await page.waitForLoadState('networkidle');

    // WHEN: Inspecting primary Button component
    const button = page.locator('[data-testid="component-button"]').first();

    // THEN: Button should use primary color (#8b5cf6)
    const buttonBgColor = await button.evaluate((el) => {
      return window.getComputedStyle(el).backgroundColor;
    });

    // Convert hex #8b5cf6 to rgb(139, 92, 246)
    expect(buttonBgColor).toMatch(/rgb\(139,\s*92,\s*246\)/i);
  });
});
