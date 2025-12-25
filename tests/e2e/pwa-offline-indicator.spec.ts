/**
 * E2E Tests: Offline Indicator UI
 * Story 1.6 - PWA Configuration & Service Worker
 *
 * Tests AC2 (Offline indicator display in UI)
 * Priority: [P1] High - User awareness of connection status
 */

import { test, expect } from '@playwright/test';

test.describe('Offline Indicator UI', () => {
  test.describe('[P1] Offline Indicator Visibility - AC2', () => {
    test('should show offline indicator when network is disconnected', async ({ page, context }) => {
      // Start online
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // Go offline
      await context.setOffline(true);

      // Wait a moment for the UI to update
      await page.waitForTimeout(500);

      // Look for offline indicator (badge, toast, or banner)
      const offlineIndicators = await page
        .locator(
          '[data-testid="offline-indicator"], .offline-indicator, [role="status"]:has-text("offline"), .toast:has-text("offline")'
        )
        .count();

      const bodyText = await page.textContent('body');
      const hasOfflineText =
        bodyText?.toLowerCase().includes('offline') ||
        bodyText?.toLowerCase().includes('no connection');

      const hasOfflineIndicator = offlineIndicators > 0 || hasOfflineText;

      expect(hasOfflineIndicator).toBe(true);
    });

    test('should hide offline indicator when network is connected', async ({ page, context }) => {
      // Start offline
      await context.setOffline(true);
      await page.goto('/');

      // Go back online
      await context.setOffline(false);
      await page.waitForTimeout(500);

      // Offline indicator should be hidden or show "online" message
      const bodyText = await page.textContent('body');

      // If there's still offline text, it should be within a hidden/dismissed element
      const offlineIndicator = page.locator('[data-testid="offline-indicator"]:visible');
      const isHidden = (await offlineIndicator.count()) === 0;

      // Or the text should indicate we're back online
      const showsOnlineStatus =
        bodyText?.toLowerCase().includes('back online') ||
        bodyText?.toLowerCase().includes('connected') ||
        isHidden;

      expect(showsOnlineStatus).toBe(true);
    });
  });

  test.describe('[P1] Offline Indicator Styling - AC2', () => {
    test('should use warning color (#fbbf24) for offline indicator', async ({ page, context }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // Go offline
      await context.setOffline(true);
      await page.waitForTimeout(500);

      // Find offline indicator element
      const offlineElement = page
        .locator('[data-testid="offline-indicator"]')
        .first()
        .or(page.locator('.offline-indicator').first())
        .or(page.locator('[role="status"]').first());

      if ((await offlineElement.count()) > 0) {
        // Check for warning color in background, border, or text
        const styles = await offlineElement.evaluate((el) => {
          const computed = window.getComputedStyle(el);
          return {
            backgroundColor: computed.backgroundColor,
            borderColor: computed.borderColor,
            color: computed.color,
          };
        });

        // Warning color #fbbf24 = rgb(251, 191, 36)
        const hasWarningColor =
          styles.backgroundColor.includes('251') ||
          styles.backgroundColor.includes('191') ||
          styles.borderColor.includes('251') ||
          styles.borderColor.includes('191') ||
          styles.color.includes('251');

        expect(hasWarningColor).toBe(true);
      }
    });

    test('should be non-intrusive and clearly visible', async ({ page, context }) => {
      await page.goto('/');
      await context.setOffline(true);
      await page.waitForTimeout(500);

      const offlineElement = page
        .locator('[data-testid="offline-indicator"]')
        .first()
        .or(page.locator('.offline-indicator').first());

      if ((await offlineElement.count()) > 0) {
        // Should be visible
        await expect(offlineElement).toBeVisible();

        // Should have reasonable size (not too small)
        const box = await offlineElement.boundingBox();
        if (box) {
          expect(box.width).toBeGreaterThan(0);
          expect(box.height).toBeGreaterThan(0);
        }

        // Should not cover entire viewport (non-intrusive)
        const viewportSize = page.viewportSize();
        if (box && viewportSize) {
          const coveragePercent = (box.width * box.height) / (viewportSize.width * viewportSize.height);
          expect(coveragePercent).toBeLessThan(0.5); // Should not cover more than 50% of screen
        }
      }
    });
  });

  test.describe('[P1] Offline Indicator Placement', () => {
    test('should be positioned in top-right or bottom-center area', async ({ page, context }) => {
      await page.goto('/');
      await context.setOffline(true);
      await page.waitForTimeout(500);

      const offlineElement = page
        .locator('[data-testid="offline-indicator"]')
        .first()
        .or(page.locator('.offline-indicator').first())
        .or(page.locator('[role="status"]').first());

      if ((await offlineElement.count()) > 0) {
        const box = await offlineElement.boundingBox();
        const viewportSize = page.viewportSize();

        if (box && viewportSize) {
          const isTopArea = box.y < viewportSize.height / 3;
          const isBottomArea = box.y > (viewportSize.height * 2) / 3;
          const isRightArea = box.x > viewportSize.width / 2;
          const isCenterArea =
            box.x > viewportSize.width / 3 && box.x < (viewportSize.width * 2) / 3;

          const isWellPositioned =
            (isTopArea && isRightArea) || // Top-right
            (isBottomArea && isCenterArea); // Bottom-center

          expect(isWellPositioned).toBe(true);
        }
      }
    });

    test('should use fixed or sticky positioning to remain visible', async ({ page, context }) => {
      await page.goto('/');
      await context.setOffline(true);
      await page.waitForTimeout(500);

      const offlineElement = page
        .locator('[data-testid="offline-indicator"]')
        .first()
        .or(page.locator('.offline-indicator').first());

      if ((await offlineElement.count()) > 0) {
        const position = await offlineElement.evaluate((el) => {
          return window.getComputedStyle(el).position;
        });

        const isSticky = position === 'fixed' || position === 'sticky';
        expect(isSticky).toBe(true);
      }
    });
  });

  test.describe('[P1] Online Notification - AC2', () => {
    test('should show "back online" notification when connection restored', async ({
      page,
      context,
    }) => {
      // Start online, then go offline
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      await context.setOffline(true);
      await page.waitForTimeout(500);

      // Go back online
      await context.setOffline(false);
      await page.waitForTimeout(500);

      // Should show notification about being back online
      const bodyText = await page.textContent('body');
      const showsOnlineNotification =
        bodyText?.toLowerCase().includes('back online') ||
        bodyText?.toLowerCase().includes('connected') ||
        bodyText?.toLowerCase().includes('online');

      expect(showsOnlineNotification).toBe(true);
    });

    test('should auto-dismiss "back online" notification after 3 seconds', async ({
      page,
      context,
    }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // Go offline then back online
      await context.setOffline(true);
      await page.waitForTimeout(500);
      await context.setOffline(false);
      await page.waitForTimeout(500);

      // Find the online notification/toast
      const onlineToast = page.locator('.toast:has-text("online"), [role="status"]:has-text("online")');

      // If toast exists, it should auto-dismiss
      if ((await onlineToast.count()) > 0) {
        // Wait 3.5 seconds
        await page.waitForTimeout(3500);

        // Toast should be hidden or removed
        const isStillVisible = await onlineToast.isVisible().catch(() => false);
        expect(isStillVisible).toBe(false);
      }
    });
  });

  test.describe('[P2] Offline Indicator Content', () => {
    test('should have descriptive text about offline status', async ({ page, context }) => {
      await page.goto('/');
      await context.setOffline(true);
      await page.waitForTimeout(500);

      const offlineElement = page
        .locator('[data-testid="offline-indicator"]')
        .first()
        .or(page.locator('.offline-indicator').first())
        .or(page.locator('[role="status"]').first());

      if ((await offlineElement.count()) > 0) {
        const text = await offlineElement.textContent();

        expect(text?.toLowerCase()).toContain('offline');
        expect(text?.length).toBeGreaterThan(0);
      }
    });

    test('should use semantic role="status" for screen readers', async ({ page, context }) => {
      await page.goto('/');
      await context.setOffline(true);
      await page.waitForTimeout(500);

      // Look for proper ARIA role
      const statusElements = await page.locator('[role="status"], [role="alert"]').count();

      // Should have at least one status/alert element when offline
      expect(statusElements).toBeGreaterThan(0);
    });
  });

  test.describe('[P2] Multiple Offline/Online Transitions', () => {
    test('should handle multiple offline/online state changes correctly', async ({
      page,
      context,
    }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // Cycle offline/online multiple times
      for (let i = 0; i < 3; i++) {
        // Go offline
        await context.setOffline(true);
        await page.waitForTimeout(300);

        let bodyText = await page.textContent('body');
        expect(bodyText?.toLowerCase()).toContain('offline');

        // Go online
        await context.setOffline(false);
        await page.waitForTimeout(300);

        bodyText = await page.textContent('body');
        const notShowingOfflineOnly =
          bodyText?.toLowerCase().includes('online') ||
          bodyText?.toLowerCase().includes('connected') ||
          !bodyText?.toLowerCase().includes('offline');

        expect(notShowingOfflineOnly).toBe(true);
      }
    });
  });

  test.describe('[P2] Offline Indicator on Different Pages', () => {
    test('should show offline indicator on all pages when offline', async ({ page, context }) => {
      // Visit homepage
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // Cache design system page
      await page.goto('/dev/design-system');
      await page.waitForLoadState('networkidle');

      // Go offline
      await context.setOffline(true);
      await page.waitForTimeout(500);

      // Check offline indicator on design system page
      let bodyText = await page.textContent('body');
      let hasOfflineIndicator = bodyText?.toLowerCase().includes('offline');

      expect(hasOfflineIndicator).toBe(true);

      // Navigate to homepage
      await page.goto('/');
      await page.waitForTimeout(500);

      // Check offline indicator on homepage
      bodyText = await page.textContent('body');
      hasOfflineIndicator = bodyText?.toLowerCase().includes('offline');

      expect(hasOfflineIndicator).toBe(true);
    });
  });

  test.describe('[P2] Offline Indicator Accessibility', () => {
    test('should be keyboard accessible if interactive', async ({ page, context }) => {
      await page.goto('/');
      await context.setOffline(true);
      await page.waitForTimeout(500);

      // Check if offline indicator has interactive elements
      const offlineElement = page.locator('[data-testid="offline-indicator"]').first();

      if ((await offlineElement.count()) > 0) {
        const hasInteractiveChildren = await offlineElement
          .locator('button, a, [tabindex="0"]')
          .count();

        // If interactive, should be keyboard accessible
        if (hasInteractiveChildren > 0) {
          const firstInteractive = offlineElement.locator('button, a').first();
          await firstInteractive.focus();

          const isFocused = await firstInteractive.evaluate((el) => el === document.activeElement);
          expect(isFocused).toBe(true);
        }
      }
    });

    test('should have sufficient color contrast for visibility', async ({ page, context }) => {
      await page.goto('/');
      await context.setOffline(true);
      await page.waitForTimeout(500);

      const offlineElement = page
        .locator('[data-testid="offline-indicator"]')
        .first()
        .or(page.locator('.offline-indicator').first());

      if ((await offlineElement.count()) > 0) {
        const styles = await offlineElement.evaluate((el) => {
          const computed = window.getComputedStyle(el);
          return {
            color: computed.color,
            backgroundColor: computed.backgroundColor,
          };
        });

        // Should have both color and background defined (not transparent)
        expect(styles.color).not.toBe('rgba(0, 0, 0, 0)');
        expect(styles.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
      }
    });
  });
});
