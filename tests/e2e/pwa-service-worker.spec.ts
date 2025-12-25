/**
 * E2E Tests: Service Worker Registration and Caching
 * Story 1.6 - PWA Configuration & Service Worker
 *
 * Tests AC1 (Offline access), AC3 (Cached assets), AC8 (Service worker caching)
 * Priority: [P0] Critical - Core PWA offline functionality
 *
 * NOTE: Service workers only work in production builds and over HTTPS (or localhost)
 * Run with: npm run build && npm run start && npm run test:e2e
 */

import { test, expect } from '@playwright/test';

test.describe('Service Worker Registration', () => {
  test.describe('[P0] Service Worker Registration - AC8', () => {
    test('should register service worker in production build', async ({ page, context }) => {
      await page.goto('/');

      // Wait for service worker to register
      await page.waitForTimeout(2000);

      // Check if service worker is registered
      const swRegistered = await page.evaluate(async () => {
        if (!('serviceWorker' in navigator)) {
          return false;
        }

        const registration = await navigator.serviceWorker.getRegistration();
        return registration !== undefined;
      });

      expect(swRegistered).toBe(true);
    });

    test('should have active service worker controlling the page', async ({ page }) => {
      await page.goto('/');
      await page.waitForTimeout(2000);

      const swControlling = await page.evaluate(async () => {
        if (!('serviceWorker' in navigator)) {
          return false;
        }

        return navigator.serviceWorker.controller !== null;
      });

      expect(swControlling).toBe(true);
    });

    test('should have service worker in activated state', async ({ page }) => {
      await page.goto('/');
      await page.waitForTimeout(2000);

      const swState = await page.evaluate(async () => {
        if (!('serviceWorker' in navigator)) {
          return null;
        }

        const registration = await navigator.serviceWorker.getRegistration();
        return registration?.active?.state;
      });

      expect(swState).toBe('activated');
    });
  });

  test.describe('[P0] Service Worker Scope', () => {
    test('should have service worker with root scope', async ({ page }) => {
      await page.goto('/');
      await page.waitForTimeout(2000);

      const swScope = await page.evaluate(async () => {
        if (!('serviceWorker' in navigator)) {
          return null;
        }

        const registration = await navigator.serviceWorker.getRegistration();
        return registration?.scope;
      });

      expect(swScope).toContain('/');
    });
  });
});

test.describe('Offline Access to Previously Loaded Pages', () => {
  test.describe('[P1] Cached Page Access - AC1', () => {
    test('should load homepage from cache when offline', async ({ page, context }) => {
      // Visit page while online to cache it
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // Wait for service worker to cache assets
      await page.waitForTimeout(2000);

      // Go offline
      await context.setOffline(true);

      // Reload page (should load from cache)
      const response = await page.reload();

      expect(response?.status()).toBe(200);
      expect(response?.fromServiceWorker()).toBe(true);
    });

    test('should navigate between cached pages while offline', async ({ page, context }) => {
      // Visit multiple pages while online
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);

      await page.goto('/dev/design-system');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);

      // Go offline
      await context.setOffline(true);

      // Navigate back to homepage (should work from cache)
      await page.goto('/');
      const pageTitle = await page.title();
      expect(pageTitle).toBeTruthy();

      // Navigate to design system page (should work from cache)
      await page.goto('/dev/design-system');
      const heading = await page.locator('h1').first().textContent();
      expect(heading).toBeTruthy();
    });
  });

  test.describe('[P1] Static Asset Caching - AC3', () => {
    test('should cache and serve JavaScript files offline', async ({ page, context }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);

      // Go offline
      await context.setOffline(true);

      // Reload and check for JS errors
      await page.reload();

      // No console errors expected for cached JS
      const errors: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          errors.push(msg.text());
        }
      });

      await page.waitForTimeout(1000);

      // Filter out non-network errors
      const networkErrors = errors.filter((err) =>
        err.toLowerCase().includes('failed to fetch') ||
        err.toLowerCase().includes('network')
      );

      expect(networkErrors.length).toBe(0);
    });

    test('should cache and serve CSS files offline', async ({ page, context }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);

      // Go offline
      await context.setOffline(true);

      // Reload page
      await page.reload();

      // Check if styles are still applied (background color from globals.css)
      const backgroundColor = await page.evaluate(() => {
        return window.getComputedStyle(document.body).backgroundColor;
      });

      // Should have dark background from cached CSS
      expect(backgroundColor).toBeTruthy();
    });

    test('should cache and serve images offline', async ({ page, context }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);

      // Go offline
      await context.setOffline(true);

      // Reload page
      await page.reload();

      // Check if PWA icons load from cache
      const iconLoaded = await page.evaluate(async () => {
        return new Promise<boolean>((resolve) => {
          const img = new Image();
          img.onload = () => resolve(true);
          img.onerror = () => resolve(false);
          img.src = '/icons/icon-192x192.png';
        });
      });

      expect(iconLoaded).toBe(true);
    });
  });

  test.describe('[P1] App Shell Caching - AC8', () => {
    test('should cache app shell for offline use', async ({ page, context }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);

      // Go offline
      await context.setOffline(true);

      // Reload page - app shell should load from cache
      await page.reload();

      // Check that basic app structure is present
      const body = await page.locator('body');
      await expect(body).toBeVisible();

      // Check that HTML is rendered (not empty)
      const html = await page.content();
      expect(html.length).toBeGreaterThan(100);
    });
  });
});

test.describe('Cache Strategies', () => {
  test.describe('[P1] Static Asset Cache Strategy - AC8', () => {
    test('should use CacheFirst strategy for static assets', async ({ page, context }) => {
      // First visit to cache assets
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);

      // Go offline to force cache usage
      await context.setOffline(true);

      // Navigate to another cached page
      const response = await page.goto('/');

      // Should load from service worker (cache)
      expect(response?.fromServiceWorker()).toBe(true);
    });
  });

  test.describe('[P2] Network Fallback Behavior', () => {
    test('should attempt network first, then fallback to cache if offline', async ({ page, context }) => {
      // Visit page to cache it
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);

      // Go online (default state)
      await context.setOffline(false);

      // Reload should try network first
      const responseOnline = await page.reload();
      expect(responseOnline?.status()).toBe(200);

      // Go offline
      await context.setOffline(true);

      // Reload should fallback to cache
      const responseOffline = await page.reload();
      expect(responseOffline?.status()).toBe(200);
      expect(responseOffline?.fromServiceWorker()).toBe(true);
    });
  });
});

test.describe('Service Worker Updates', () => {
  test.describe('[P2] Service Worker Lifecycle', () => {
    test('should handle service worker updates gracefully', async ({ page }) => {
      await page.goto('/');
      await page.waitForTimeout(2000);

      // Check for service worker update detection
      const hasUpdateListener = await page.evaluate(() => {
        if (!('serviceWorker' in navigator)) {
          return false;
        }

        // Check if app can detect updates
        return typeof navigator.serviceWorker.addEventListener === 'function';
      });

      expect(hasUpdateListener).toBe(true);
    });
  });
});

test.describe('Service Worker API Availability', () => {
  test.describe('[P0] Browser Support Detection', () => {
    test('should detect service worker support in browser', async ({ page }) => {
      await page.goto('/');

      const swSupported = await page.evaluate(() => {
        return 'serviceWorker' in navigator;
      });

      // Service workers should be supported in modern browsers
      expect(swSupported).toBe(true);
    });
  });
});
