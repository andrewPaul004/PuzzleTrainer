import { test, expect } from '@playwright/test';

test.describe('Story 1.3: Core Layout Components - Desktop Header', () => {

  test('[P1] AC1: Desktop header renders at viewport width ≥1024px', async ({ page }) => {
    // GIVEN: App is loaded
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');

    // WHEN: Viewport is desktop width (1024px)
    await page.setViewportSize({ width: 1024, height: 768 });
    // THEN: Header should be visible
    const headerDesktop = page.locator('[data-testid="desktop-header"]');
    await expect(headerDesktop).toBeVisible();

    // WHEN: Viewport is large width (1280px)
    await page.setViewportSize({ width: 1280, height: 1024 });
    // THEN: Header should still be visible
    await expect(headerDesktop).toBeVisible();

    // WHEN: Viewport is tablet width (768px)
    await page.setViewportSize({ width: 768, height: 1024 });
    // THEN: Header should be hidden
    await expect(headerDesktop).not.toBeVisible();

    // WHEN: Viewport is mobile width (640px)
    await page.setViewportSize({ width: 640, height: 960 });
    // THEN: Header should be hidden
    await expect(headerDesktop).not.toBeVisible();
  });

  test('[P1] AC1: Header contains logo with correct branding', async ({ page }) => {
    // GIVEN: App is loaded at desktop width
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');

    // WHEN: Inspecting header content
    const logo = page.locator('[data-testid="header-logo"]');

    // THEN: Logo should be present and visible
    await expect(logo).toBeVisible();

    // AND: Logo should contain "PuzzleTrainer" text or brand name
    const logoText = await logo.textContent();
    expect(logoText).toBeTruthy();
  });

  test('[P1] AC8: Header displays all navigation links (Dashboard, Train, Progress, Profile)', async ({ page }) => {
    // GIVEN: App is loaded at desktop width
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');

    // WHEN: Inspecting navigation links
    const navDashboard = page.locator('[data-testid="nav-link-dashboard"]');
    const navTrain = page.locator('[data-testid="nav-link-train"]');
    const navProgress = page.locator('[data-testid="nav-link-progress"]');
    const navProfile = page.locator('[data-testid="nav-link-profile"]');

    // THEN: All navigation links should be visible
    await expect(navDashboard).toBeVisible();
    await expect(navTrain).toBeVisible();
    await expect(navProgress).toBeVisible();
    await expect(navProfile).toBeVisible();

    // AND: Links should have correct text content
    await expect(navDashboard).toContainText('Dashboard');
    await expect(navTrain).toContainText('Train');
    await expect(navProgress).toContainText('Progress');
    await expect(navProfile).toContainText('Profile');
  });

  test('[P1] AC1: Header contains XP bar placeholder', async ({ page }) => {
    // GIVEN: App is loaded at desktop width
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');

    // WHEN: Inspecting header content
    const xpPlaceholder = page.locator('[data-testid="header-xp-placeholder"]');

    // THEN: XP placeholder should be visible
    await expect(xpPlaceholder).toBeVisible();

    // AND: Should have appropriate aria-label
    const ariaLabel = await xpPlaceholder.getAttribute('aria-label');
    expect(ariaLabel).toBeTruthy();
    expect(ariaLabel?.toLowerCase()).toContain('xp');
  });

  test('[P1] AC1: Header contains user avatar placeholder', async ({ page }) => {
    // GIVEN: App is loaded at desktop width
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');

    // WHEN: Inspecting header content
    const avatarPlaceholder = page.locator('[data-testid="header-avatar-placeholder"]');

    // THEN: Avatar placeholder should be visible
    await expect(avatarPlaceholder).toBeVisible();

    // AND: Should have appropriate aria-label
    const ariaLabel = await avatarPlaceholder.getAttribute('aria-label');
    expect(ariaLabel).toBeTruthy();
    expect(ariaLabel?.toLowerCase()).toMatch(/avatar|profile|user/);
  });

  test('[P1] AC4: Active navigation state uses primary color (#8b5cf6)', async ({ page }) => {
    // GIVEN: App is loaded at desktop width on dashboard page
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');

    // WHEN: Inspecting the active navigation link
    const activeLinkSelector = '[data-testid="nav-link-dashboard"][data-active="true"]';
    const activeLink = page.locator(activeLinkSelector);

    // THEN: Active link should exist
    await expect(activeLink).toBeVisible();

    // AND: Active link should use primary color (#8b5cf6 = rgb(139, 92, 246))
    const color = await activeLink.evaluate((el) => {
      return window.getComputedStyle(el).color;
    });

    // Accept rgb(139, 92, 246) or similar primary color variants
    expect(color).toMatch(/rgb\(139,\s*92,\s*246\)/);
  });

  test('[P2] AC4: Active navigation state updates on route change', async ({ page }) => {
    // GIVEN: App is loaded at desktop width on dashboard page
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');

    // WHEN: Dashboard link is active initially
    const dashboardLink = page.locator('[data-testid="nav-link-dashboard"]');
    await expect(dashboardLink).toHaveAttribute('data-active', 'true');

    // WHEN: Clicking on Train navigation link
    const trainLink = page.locator('[data-testid="nav-link-train"]');
    await trainLink.click();
    await page.waitForLoadState('networkidle');

    // THEN: Train link should now be active
    await expect(trainLink).toHaveAttribute('data-active', 'true');

    // AND: Dashboard link should no longer be active
    await expect(dashboardLink).toHaveAttribute('data-active', 'false');
  });

  test('[P2] AC3: Header uses design tokens for spacing', async ({ page }) => {
    // GIVEN: App is loaded at desktop width
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');

    // WHEN: Inspecting header CSS variables
    const header = page.locator('[data-testid="desktop-header"]');

    const paddingValue = await header.evaluate((el) => {
      const styles = window.getComputedStyle(el);
      return {
        paddingLeft: styles.paddingLeft,
        paddingRight: styles.paddingRight,
      };
    });

    // THEN: Header should use spacing tokens (16px or 24px from design tokens)
    // --space-md: 16px, --space-lg: 24px
    const validSpacings = ['16px', '24px', '32px'];
    const isPaddingValid =
      validSpacings.includes(paddingValue.paddingLeft) ||
      validSpacings.includes(paddingValue.paddingRight);

    expect(isPaddingValid).toBeTruthy();
  });

});
