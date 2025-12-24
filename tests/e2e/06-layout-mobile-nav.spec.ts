import { test, expect } from '@playwright/test';

test.describe('Story 1.3: Core Layout Components - Mobile Navigation', () => {

  test('[P1] AC2: Mobile nav renders at viewport width <1024px', async ({ page }) => {
    // GIVEN: App is loaded
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');

    // WHEN: Viewport is mobile width (640px)
    await page.setViewportSize({ width: 640, height: 960 });
    // THEN: Mobile nav should be visible
    const mobileNav = page.locator('[data-testid="mobile-nav"]');
    await expect(mobileNav).toBeVisible();

    // WHEN: Viewport is tablet width (768px)
    await page.setViewportSize({ width: 768, height: 1024 });
    // THEN: Mobile nav should still be visible
    await expect(mobileNav).toBeVisible();

    // WHEN: Viewport is desktop width (1024px)
    await page.setViewportSize({ width: 1024, height: 768 });
    // THEN: Mobile nav should be hidden
    await expect(mobileNav).not.toBeVisible();

    // WHEN: Viewport is large width (1280px)
    await page.setViewportSize({ width: 1280, height: 1024 });
    // THEN: Mobile nav should be hidden
    await expect(mobileNav).not.toBeVisible();
  });

  test('[P1] AC2: Mobile nav positioned fixed at bottom', async ({ page }) => {
    // GIVEN: App is loaded at mobile width
    await page.setViewportSize({ width: 640, height: 960 });
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');

    // WHEN: Inspecting mobile nav positioning
    const mobileNav = page.locator('[data-testid="mobile-nav"]');

    const position = await mobileNav.evaluate((el) => {
      const styles = window.getComputedStyle(el);
      return {
        position: styles.position,
        bottom: styles.bottom,
      };
    });

    // THEN: Mobile nav should have fixed positioning
    expect(position.position).toBe('fixed');

    // AND: Mobile nav should be at bottom (0 or 0px)
    expect(position.bottom).toMatch(/^0(px)?$/);
  });

  test('[P1] AC8: Mobile nav displays all 4 tab items', async ({ page }) => {
    // GIVEN: App is loaded at mobile width
    await page.setViewportSize({ width: 640, height: 960 });
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');

    // WHEN: Inspecting tab items
    const tabDashboard = page.locator('[data-testid="mobile-tab-dashboard"]');
    const tabTrain = page.locator('[data-testid="mobile-tab-train"]');
    const tabProgress = page.locator('[data-testid="mobile-tab-progress"]');
    const tabProfile = page.locator('[data-testid="mobile-tab-profile"]');

    // THEN: All tabs should be visible
    await expect(tabDashboard).toBeVisible();
    await expect(tabTrain).toBeVisible();
    await expect(tabProgress).toBeVisible();
    await expect(tabProfile).toBeVisible();

    // AND: Tabs should have correct labels (may be in aria-label or text)
    const dashboardLabel = await tabDashboard.textContent() || await tabDashboard.getAttribute('aria-label') || '';
    const trainLabel = await tabTrain.textContent() || await tabTrain.getAttribute('aria-label') || '';
    const progressLabel = await tabProgress.textContent() || await tabProgress.getAttribute('aria-label') || '';
    const profileLabel = await tabProfile.textContent() || await tabProfile.getAttribute('aria-label') || '';

    expect(dashboardLabel.toLowerCase()).toContain('dashboard');
    expect(trainLabel.toLowerCase()).toContain('train');
    expect(progressLabel.toLowerCase()).toContain('progress');
    expect(profileLabel.toLowerCase()).toContain('profile');
  });

  test('[P1] AC7: Touch targets are minimum 44x44px', async ({ page }) => {
    // GIVEN: App is loaded at mobile width
    await page.setViewportSize({ width: 640, height: 960 });
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');

    // WHEN: Inspecting tab touch target sizes
    const tabs = [
      '[data-testid="mobile-tab-dashboard"]',
      '[data-testid="mobile-tab-train"]',
      '[data-testid="mobile-tab-progress"]',
      '[data-testid="mobile-tab-profile"]',
    ];

    for (const tabSelector of tabs) {
      const tab = page.locator(tabSelector);

      const dimensions = await tab.evaluate((el) => {
        const rect = el.getBoundingClientRect();
        const styles = window.getComputedStyle(el);
        return {
          width: rect.width,
          height: rect.height,
          minHeight: styles.minHeight,
          minWidth: styles.minWidth,
        };
      });

      // THEN: Each tab should meet minimum touch target size (44x44px)
      expect(dimensions.width).toBeGreaterThanOrEqual(44);
      expect(dimensions.height).toBeGreaterThanOrEqual(44);
    }
  });

  test('[P1] AC4: Active tab uses primary color indicator', async ({ page }) => {
    // GIVEN: App is loaded at mobile width on dashboard page
    await page.setViewportSize({ width: 640, height: 960 });
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');

    // WHEN: Inspecting the active tab
    const activeTabSelector = '[data-testid="mobile-tab-dashboard"][data-active="true"]';
    const activeTab = page.locator(activeTabSelector);

    // THEN: Active tab should exist
    await expect(activeTab).toBeVisible();

    // AND: Active tab should use primary color (#8b5cf6 = rgb(139, 92, 246))
    // Check color on the tab or its child elements
    const color = await activeTab.evaluate((el) => {
      const elColor = window.getComputedStyle(el).color;
      // Also check if there's an indicator element
      const indicator = el.querySelector('[data-testid*="indicator"]');
      const indicatorBg = indicator ? window.getComputedStyle(indicator).backgroundColor : null;
      return { elColor, indicatorBg };
    });

    // Primary color should appear in either text color or indicator background
    const hasPrimaryColor =
      color.elColor.match(/rgb\(139,\s*92,\s*246\)/) ||
      (color.indicatorBg && color.indicatorBg.match(/rgb\(139,\s*92,\s*246\)/));

    expect(hasPrimaryColor).toBeTruthy();
  });

  test('[P2] AC4: Active tab indicator updates on route change', async ({ page }) => {
    // GIVEN: App is loaded at mobile width on dashboard page
    await page.setViewportSize({ width: 640, height: 960 });
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');

    // WHEN: Dashboard tab is active initially
    const dashboardTab = page.locator('[data-testid="mobile-tab-dashboard"]');
    await expect(dashboardTab).toHaveAttribute('data-active', 'true');

    // WHEN: Clicking on Progress tab
    const progressTab = page.locator('[data-testid="mobile-tab-progress"]');
    await progressTab.click();
    await page.waitForLoadState('networkidle');

    // THEN: Progress tab should now be active
    await expect(progressTab).toHaveAttribute('data-active', 'true');

    // AND: Dashboard tab should no longer be active
    await expect(dashboardTab).toHaveAttribute('data-active', 'false');
  });

  test('[P2] AC2: Mobile nav includes icons for each tab', async ({ page }) => {
    // GIVEN: App is loaded at mobile width
    await page.setViewportSize({ width: 640, height: 960 });
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');

    // WHEN: Inspecting tab items for icons
    const tabs = [
      '[data-testid="mobile-tab-dashboard"]',
      '[data-testid="mobile-tab-train"]',
      '[data-testid="mobile-tab-progress"]',
      '[data-testid="mobile-tab-profile"]',
    ];

    for (const tabSelector of tabs) {
      const tab = page.locator(tabSelector);

      // THEN: Each tab should contain an icon (SVG or icon component)
      const hasIcon = await tab.evaluate((el) => {
        const svg = el.querySelector('svg');
        const iconElement = el.querySelector('[data-icon]') || el.querySelector('[class*="icon"]');
        return !!(svg || iconElement);
      });

      expect(hasIcon).toBeTruthy();
    }
  });

  test('[P3] AC2: Mobile nav respects safe area insets on iOS', async ({ page }) => {
    // GIVEN: App is loaded at mobile width (simulating iOS)
    await page.setViewportSize({ width: 375, height: 812 }); // iPhone X dimensions
    await page.goto('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');

    // WHEN: Inspecting mobile nav padding
    const mobileNav = page.locator('[data-testid="mobile-nav"]');

    const padding = await mobileNav.evaluate((el) => {
      const styles = window.getComputedStyle(el);
      return {
        paddingBottom: styles.paddingBottom,
      };
    });

    // THEN: Mobile nav should have bottom padding for safe area
    // Safe area insets typically add env(safe-area-inset-bottom) which is > 0 on iOS
    // In testing environment, this might not be set, so we check for presence of padding
    // or env() variable in computed styles or inline styles
    const hasSafeAreaPadding = parseInt(padding.paddingBottom) > 0;

    expect(hasSafeAreaPadding).toBeTruthy();
  });

});
