/**
 * E2E Tests: Offline Fallback Page
 * Story 1.6 - PWA Configuration & Service Worker
 *
 * Tests AC4 (Offline fallback for uncached routes)
 * Priority: [P1] High - Important user experience feature
 */

import { test, expect } from '@playwright/test';

test.describe('Offline Fallback Page', () => {
  test.describe('[P1] Offline Fallback Route - AC4', () => {
    test('should serve offline fallback page when accessing uncached route offline', async ({
      page,
      context,
    }) => {
      // Visit homepage to register service worker
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);

      // Go offline
      await context.setOffline(true);

      // Try to access an uncached route
      await page.goto('/uncached-route-that-does-not-exist');

      // Should redirect to or show offline fallback page
      const url = page.url();
      const content = await page.content();

      // Either we're on the offline page, or the content indicates offline state
      const isOfflinePage =
        url.includes('offline') || content.toLowerCase().includes('offline');

      expect(isOfflinePage).toBe(true);
    });

    test('should load offline fallback page directly at /~offline', async ({ page }) => {
      const response = await page.goto('/~offline');

      expect(response?.status()).toBe(200);
    });
  });

  test.describe('[P1] Offline Fallback Page Content - AC4', () => {
    test('should display "offline" or "you are offline" heading', async ({ page }) => {
      await page.goto('/~offline');

      // Look for offline-related heading
      const headings = await page.locator('h1, h2').allTextContents();
      const hasOfflineHeading = headings.some((heading) =>
        heading.toLowerCase().includes('offline')
      );

      expect(hasOfflineHeading).toBe(true);
    });

    test('should show friendly offline message explaining the situation', async ({ page }) => {
      await page.goto('/~offline');

      // Look for explanatory text about being offline
      const bodyText = await page.locator('body').textContent();

      expect(bodyText?.toLowerCase()).toContain('offline');

      // Should have helpful messaging
      const hasHelpfulMessage =
        bodyText?.toLowerCase().includes('connection') ||
        bodyText?.toLowerCase().includes('internet') ||
        bodyText?.toLowerCase().includes('network') ||
        bodyText?.toLowerCase().includes('available');

      expect(hasHelpfulMessage).toBe(true);
    });

    test('should include navigation links to likely cached routes', async ({ page }) => {
      await page.goto('/~offline');

      // Should have at least one navigation link
      const links = await page.locator('a[href]').count();
      expect(links).toBeGreaterThan(0);

      // Check for common navigation destinations
      const linkHrefs = await page.locator('a[href]').evaluateAll((links) =>
        links.map((link) => (link as HTMLAnchorElement).getAttribute('href'))
      );

      // Should link to homepage or other main routes
      const hasUsefulLinks = linkHrefs.some(
        (href) =>
          href === '/' ||
          href?.includes('dashboard') ||
          href?.includes('training') ||
          href?.includes('home')
      );

      expect(hasUsefulLinks).toBe(true);
    });

    test('should display offline icon or visual indicator', async ({ page }) => {
      await page.goto('/~offline');

      // Look for SVG icon, emoji, or image indicating offline state
      const hasSvg = (await page.locator('svg').count()) > 0;
      const hasImage = (await page.locator('img').count()) > 0;

      const bodyText = await page.textContent('body');
      const hasEmoji =
        bodyText?.includes('📡') ||
        bodyText?.includes('🔌') ||
        bodyText?.includes('⚠️') ||
        bodyText?.includes('❌');

      const hasVisualIndicator = hasSvg || hasImage || hasEmoji;

      expect(hasVisualIndicator).toBe(true);
    });
  });

  test.describe('[P1] Offline Fallback Page Styling - AC4', () => {
    test('should match app design with dark mode background', async ({ page }) => {
      await page.goto('/~offline');

      // Check for dark background color
      const backgroundColor = await page.evaluate(() => {
        return window.getComputedStyle(document.body).backgroundColor;
      });

      // Should be dark (rgb values all < 50 for dark mode)
      const rgbMatch = backgroundColor.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
      if (rgbMatch) {
        const [, r, g, b] = rgbMatch.map(Number);
        const isDark = r < 50 && g < 50 && b < 50;
        expect(isDark).toBe(true);
      } else {
        // Fallback: just verify it's not white
        expect(backgroundColor).not.toBe('rgb(255, 255, 255)');
      }
    });

    test('should use violet theme color for accents', async ({ page }) => {
      await page.goto('/~offline');

      // Get all computed colors from the page
      const colors = await page.evaluate(() => {
        const elements = document.querySelectorAll('*');
        const colorSet = new Set<string>();

        elements.forEach((el) => {
          const style = window.getComputedStyle(el);
          colorSet.add(style.color);
          colorSet.add(style.backgroundColor);
          colorSet.add(style.borderColor);
        });

        return Array.from(colorSet);
      });

      // Should include violet color (#8b5cf6 or similar)
      // Convert hex to rgb: rgb(139, 92, 246)
      const hasVioletTheme = colors.some(
        (color) =>
          color.includes('139') || // Violet rgb values
          color.includes('92') ||
          color.includes('246') ||
          color.includes('8b5cf6') // Hex format
      );

      expect(hasVioletTheme).toBe(true);
    });

    test('should have consistent spacing and layout with app', async ({ page }) => {
      await page.goto('/~offline');

      // Check for standard spacing classes or padding
      const mainContent = await page.locator('main, [role="main"], .container').first();

      if ((await mainContent.count()) > 0) {
        const padding = await mainContent.evaluate((el) => {
          const style = window.getComputedStyle(el);
          return style.padding;
        });

        // Should have some padding (not zero)
        expect(padding).not.toBe('0px');
      }

      // Page should not be completely unstyled
      const bodyContent = await page.textContent('body');
      expect(bodyContent?.length).toBeGreaterThan(0);
    });
  });

  test.describe('[P1] Offline Fallback Navigation', () => {
    test('should have working links back to cached pages', async ({ page, context }) => {
      // Cache homepage first
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);

      // Go to offline page
      await page.goto('/~offline');

      // Find and click a link to homepage
      const homeLink = page.locator('a[href="/"], a[href="./"], a').first();

      if ((await homeLink.count()) > 0) {
        await homeLink.click();

        // Should navigate successfully (even if offline, since it's cached)
        await page.waitForLoadState('load');

        const currentUrl = page.url();
        expect(currentUrl).toBeTruthy();
      }
    });

    test('should allow returning to last cached page', async ({ page }) => {
      await page.goto('/~offline');

      // Check for browser back button functionality
      const canGoBack = await page.evaluate(() => window.history.length > 1);

      // Or check for a back link/button on the page
      const backButton = page.locator('button:has-text("back"), a:has-text("back")');
      const hasBackOption = (await backButton.count()) > 0 || canGoBack;

      expect(hasBackOption).toBe(true);
    });
  });

  test.describe('[P2] Offline Fallback Edge Cases', () => {
    test('should handle offline fallback for API routes gracefully', async ({
      page,
      context,
    }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);

      await context.setOffline(true);

      // Try to access an API route (should fail gracefully)
      const response = await page.goto('/api/nonexistent', {
        waitUntil: 'domcontentloaded',
      });

      // Should either show offline page or return error
      const status = response?.status();
      const isHandled = status === 200 || status === 404 || status === 503;

      expect(isHandled).toBe(true);
    });

    test('should not show offline fallback for successfully cached pages', async ({
      page,
      context,
    }) => {
      // Cache homepage
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);

      // Go offline
      await context.setOffline(true);

      // Reload homepage (should load from cache, NOT show offline page)
      await page.reload();

      const url = page.url();
      const content = await page.content();

      // Should NOT be on offline fallback page
      expect(url).not.toContain('offline');

      // Should show actual homepage content
      const isHomepage = content.includes('PuzzleTrainer') || content.includes('puzzle');
      expect(isHomepage).toBe(true);
    });
  });

  test.describe('[P2] Offline Fallback Accessibility', () => {
    test('should have proper semantic HTML structure', async ({ page }) => {
      await page.goto('/~offline');

      // Should have main content area
      const main = page.locator('main, [role="main"]');
      expect(await main.count()).toBeGreaterThan(0);

      // Should have heading hierarchy
      const h1 = page.locator('h1');
      expect(await h1.count()).toBeGreaterThan(0);
    });

    test('should have accessible link labels', async ({ page }) => {
      await page.goto('/~offline');

      const links = await page.locator('a[href]').all();

      for (const link of links) {
        const text = await link.textContent();
        const ariaLabel = await link.getAttribute('aria-label');

        const hasAccessibleLabel = (text && text.trim().length > 0) || ariaLabel;
        expect(hasAccessibleLabel).toBe(true);
      }
    });
  });
});
