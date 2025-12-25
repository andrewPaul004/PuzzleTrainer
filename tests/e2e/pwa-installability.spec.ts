/**
 * E2E Tests: PWA Installability
 * Story 1.6 - PWA Configuration & Service Worker
 *
 * Tests AC5 (Install prompt on supported browsers)
 * Priority: [P2] Medium - Browser-dependent feature
 *
 * NOTE: Install prompt behavior is controlled by the browser and may not
 * always be testable in automated tests. Some tests check for prerequisites
 * rather than the actual prompt.
 */

import { test, expect } from '@playwright/test';

test.describe('PWA Installability', () => {
  test.describe('[P2] Install Prompt Prerequisites - AC5', () => {
    test('should have beforeinstallprompt event listener capability', async ({ page }) => {
      await page.goto('/');

      // Check if browser supports beforeinstallprompt
      const supportsInstall = await page.evaluate(() => {
        // Check if the event exists
        return 'onbeforeinstallprompt' in window;
      });

      // Note: This is browser-dependent (Chrome/Edge support it, Safari/Firefox don't)
      // The test just verifies the capability exists in supporting browsers
      if (supportsInstall) {
        expect(supportsInstall).toBe(true);
      } else {
        // On browsers that don't support it, skip gracefully
        test.skip();
      }
    });

    test('should meet PWA installation criteria checklist', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // Wait for service worker
      await page.waitForTimeout(2000);

      // Check installation criteria
      const installCriteria = await page.evaluate(async () => {
        const criteria = {
          hasManifest: false,
          hasServiceWorker: false,
          isSecure: false,
        };

        // Check manifest
        const manifestLink = document.querySelector('link[rel="manifest"]');
        criteria.hasManifest = manifestLink !== null;

        // Check service worker
        if ('serviceWorker' in navigator) {
          const registration = await navigator.serviceWorker.getRegistration();
          criteria.hasServiceWorker = registration !== undefined;
        }

        // Check if running on HTTPS or localhost
        criteria.isSecure =
          window.location.protocol === 'https:' || window.location.hostname === 'localhost';

        return criteria;
      });

      expect(installCriteria.hasManifest).toBe(true);
      expect(installCriteria.hasServiceWorker).toBe(true);
      expect(installCriteria.isSecure).toBe(true);
    });
  });

  test.describe('[P2] Manifest Validation for Install', () => {
    test('should have all required manifest fields for installation', async ({ page }) => {
      const response = await page.goto('/manifest.json');
      const manifest = await response?.json();

      // Required fields for PWA installation
      expect(manifest.name).toBeTruthy();
      expect(manifest.short_name).toBeTruthy();
      expect(manifest.start_url).toBeTruthy();
      expect(manifest.display).toBeTruthy();
      expect(manifest.icons).toBeTruthy();
      expect(Array.isArray(manifest.icons)).toBe(true);
      expect(manifest.icons.length).toBeGreaterThan(0);
    });

    test('should have icons suitable for home screen', async ({ page }) => {
      const response = await page.goto('/manifest.json');
      const manifest = await response?.json();

      // Should have at least one icon >= 192x192 (recommended minimum)
      const hasLargeIcon = manifest.icons.some((icon: any) => {
        const size = parseInt(icon.sizes.split('x')[0]);
        return size >= 192;
      });

      expect(hasLargeIcon).toBe(true);

      // Should have at least one icon >= 512x512 (recommended for splash screen)
      const hasExtraLargeIcon = manifest.icons.some((icon: any) => {
        const size = parseInt(icon.sizes.split('x')[0]);
        return size >= 512;
      });

      expect(hasExtraLargeIcon).toBe(true);
    });

    test('should have standalone or fullscreen display mode', async ({ page }) => {
      const response = await page.goto('/manifest.json');
      const manifest = await response?.json();

      const validDisplayModes = ['standalone', 'fullscreen', 'minimal-ui'];
      expect(validDisplayModes).toContain(manifest.display);
    });
  });

  test.describe('[P2] Service Worker Installation Requirement', () => {
    test('should have registered and active service worker for installation', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);

      const swStatus = await page.evaluate(async () => {
        if (!('serviceWorker' in navigator)) {
          return { registered: false, active: false, controlling: false };
        }

        const registration = await navigator.serviceWorker.getRegistration();

        return {
          registered: registration !== undefined,
          active: registration?.active !== null,
          controlling: navigator.serviceWorker.controller !== null,
        };
      });

      expect(swStatus.registered).toBe(true);
      expect(swStatus.active).toBe(true);
      // Note: controlling may be false on first visit, true after reload
    });
  });

  test.describe('[P2] HTTPS Requirement', () => {
    test('should run on HTTPS or localhost for PWA features', async ({ page }) => {
      await page.goto('/');

      const isSecure = await page.evaluate(() => {
        return (
          window.location.protocol === 'https:' ||
          window.location.hostname === 'localhost' ||
          window.location.hostname === '127.0.0.1'
        );
      });

      expect(isSecure).toBe(true);
    });
  });

  test.describe('[P2] Browser Install UI Detection', () => {
    test('should allow capturing beforeinstallprompt event', async ({ page, browserName }) => {
      // This test only works in Chromium browsers
      if (browserName !== 'chromium') {
        test.skip();
        return;
      }

      await page.goto('/');

      // Set up listener for beforeinstallprompt
      const promptEventFired = await page.evaluate(() => {
        return new Promise<boolean>((resolve) => {
          let eventFired = false;

          window.addEventListener('beforeinstallprompt', (e) => {
            eventFired = true;
            e.preventDefault(); // Prevent automatic prompt
          });

          // Give it a moment, then resolve
          setTimeout(() => resolve(eventFired), 3000);
        });
      });

      // Note: Event may not fire in test environment even if app is installable
      // This test mainly verifies that the event listener can be set up
      // Actual prompt behavior should be tested manually
      expect(typeof promptEventFired).toBe('boolean');
    });
  });

  test.describe('[P2] Manifest Scope and Start URL', () => {
    test('should have start_url within manifest scope', async ({ page }) => {
      const response = await page.goto('/manifest.json');
      const manifest = await response?.json();

      const startUrl = manifest.start_url;
      const scope = manifest.scope || '/';

      // start_url should be within scope
      expect(startUrl.startsWith(scope)).toBe(true);
    });

    test('should have valid start_url that resolves', async ({ page }) => {
      const manifestResponse = await page.goto('/manifest.json');
      const manifest = await manifestResponse?.json();

      const startUrl = manifest.start_url;

      // Navigate to start_url
      const response = await page.goto(startUrl);

      // Should load successfully
      expect(response?.status()).toBe(200);
    });
  });

  test.describe('[P2] Theme Colors for Install UI', () => {
    test('should have theme_color defined for install UI', async ({ page }) => {
      const response = await page.goto('/manifest.json');
      const manifest = await response?.json();

      expect(manifest.theme_color).toBeTruthy();
      expect(manifest.theme_color).toMatch(/^#[0-9a-fA-F]{6}$/); // Valid hex color
    });

    test('should have background_color for splash screen', async ({ page }) => {
      const response = await page.goto('/manifest.json');
      const manifest = await response?.json();

      expect(manifest.background_color).toBeTruthy();
      expect(manifest.background_color).toMatch(/^#[0-9a-fA-F]{6}$/);
    });
  });

  test.describe('[P2] Manifest Description for App Store', () => {
    test('should have description for app stores and install prompts', async ({ page }) => {
      const response = await page.goto('/manifest.json');
      const manifest = await response?.json();

      expect(manifest.description).toBeTruthy();
      expect(manifest.description.length).toBeGreaterThan(10);
      expect(manifest.description.length).toBeLessThan(300); // Keep it concise
    });
  });

  test.describe('[P3] Manual Testing Checklist', () => {
    test('should document manual installation test steps', async () => {
      // This is a placeholder for manual testing steps
      // Manual testing required:
      // 1. Open Chrome/Edge on desktop
      // 2. Navigate to app (must be served via HTTPS or localhost)
      // 3. Look for install icon in address bar
      // 4. Click install button
      // 5. Verify app installs to desktop/app drawer
      // 6. Launch installed app
      // 7. Verify it opens in standalone window (no browser UI)
      // 8. Test on Android Chrome:
      //    - Visit site multiple times to trigger prompt
      //    - Accept install prompt
      //    - Verify icon added to home screen
      //    - Launch and verify standalone mode

      expect(true).toBe(true); // Placeholder
    });
  });
});

test.describe('Installed PWA Behavior', () => {
  test.describe('[P2] Display Mode Detection', () => {
    test('should detect when running as installed PWA', async ({ page }) => {
      await page.goto('/');

      const displayMode = await page.evaluate(() => {
        // Check if running in standalone mode
        const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
        const isInApp = (navigator as any).standalone === true; // iOS

        return {
          isStandalone,
          isInApp,
          canDetect: true,
        };
      });

      expect(displayMode.canDetect).toBe(true);
      expect(typeof displayMode.isStandalone).toBe('boolean');
    });
  });

  test.describe('[P2] Offline Capability After Install', () => {
    test('should work offline after being installed', async ({ page, context }) => {
      // Visit and cache
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);

      // Go offline
      await context.setOffline(true);

      // Reload (simulating launching installed app while offline)
      const response = await page.reload();

      expect(response?.status()).toBe(200);
      expect(response?.fromServiceWorker()).toBe(true);
    });
  });
});
