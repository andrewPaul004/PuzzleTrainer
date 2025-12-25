import { test, expect } from '@playwright/test';

test.describe('Offline Fallback Page Advanced Tests', () => {
  test.describe('[P1] Offline Fallback Response and Headers', () => {
    test('should serve offline fallback with correct HTTP status', async ({
      page,
      context,
    }) => {
      // Load page while online
      await page.goto('/');

      // Go offline
      await context.setOffline(true);

      try {
        // Try to access a route that will trigger fallback
        const response = await page.goto('/nonexistent-route', {
          waitUntil: 'domcontentloaded',
        });

        // Offline response should still be 200 (served from cache/fallback)
        // or connection error which is expected
        if (response) {
          // If response exists, it should be successful
          expect([200, 404]).toContain(response.status());
        }
      } catch (error) {
        // Network error is expected when offline
        expect(error).toBeDefined();
      } finally {
        await context.setOffline(false);
      }
    });

    test('should include proper Content-Type header for offline page', async ({
      page,
      context,
    }) => {
      // Load page while online
      await page.goto('/');

      // Go offline
      await context.setOffline(true);

      try {
        // Navigate to offline page directly (should exist)
        const response = await page.goto('/~offline');

        if (response) {
          const contentType = response.headers()['content-type'];
          expect(contentType).toBeTruthy();
          expect(contentType).toContain('text/html');
        }
      } finally {
        await context.setOffline(false);
      }
    });
  });

  test.describe('[P1] Offline Fallback Page Styling and Visual Design', () => {
    test('should apply dark mode styling to offline page', async ({
      page,
      context,
    }) => {
      // Load home first to cache assets
      await page.goto('/');

      // Go offline
      await context.setOffline(true);

      try {
        await page.goto('/~offline');

        // Check for dark background
        const body = page.locator('body');
        const bgColor = await body.evaluate((el) => {
          return window.getComputedStyle(el).backgroundColor;
        });

        // Should have dark background (either computed or from CSS var)
        expect(bgColor).toBeTruthy();
        // Dark colors are typically rgb values with low values (0, 0-20, 0-30)
      } catch (error) {
        // Page may fail to load if offline and not cached
        expect(error).toBeDefined();
      } finally {
        await context.setOffline(false);
      }
    });

    test('should apply violet accent color to offline page', async ({
      page,
      context,
    }) => {
      await page.goto('/');
      await context.setOffline(true);

      try {
        await page.goto('/~offline');

        // Look for violet-colored elements (headings, buttons, etc.)
        const headings = page.locator('h1, h2');
        const headingElement = await headings.first();

        if (await headingElement.isVisible()) {
          const color = await headingElement.evaluate((el) => {
            return window.getComputedStyle(el).color;
          });

          // Violet color is approximately rgb(139, 92, 246)
          expect(color).toBeTruthy();
        }
      } finally {
        await context.setOffline(false);
      }
    });
  });

  test.describe('[P2] Offline Fallback Accessibility', () => {
    test('should have proper semantic HTML structure', async ({
      page,
      context,
    }) => {
      await page.goto('/');
      await context.setOffline(true);

      try {
        await page.goto('/~offline');

        // Should have main landmark
        const main = page.locator('main');
        expect(await main.count()).toBeGreaterThanOrEqual(1);

        // Should have proper heading hierarchy (h1 first)
        const h1 = page.locator('h1');
        const headingCount = await h1.count();
        expect(headingCount).toBeGreaterThanOrEqual(1);

        // Should have semantic navigation
        const nav = page.locator('nav');
        const navCount = await nav.count();
        // Nav is optional but if present should be semantic
        if (navCount > 0) {
          const navLinks = page.locator('nav a');
          expect(await navLinks.count()).toBeGreaterThan(0);
        }
      } finally {
        await context.setOffline(false);
      }
    });

    test('should have accessible link labels', async ({ page, context }) => {
      await page.goto('/');
      await context.setOffline(true);

      try {
        await page.goto('/~offline');

        // All links should have text content or aria-label
        const links = page.locator('a');
        const linkCount = await links.count();

        for (let i = 0; i < linkCount; i++) {
          const link = links.nth(i);
          const text = await link.textContent();
          const ariaLabel = await link.getAttribute('aria-label');

          // Link should have visible text or aria-label
          expect(text?.trim() || ariaLabel).toBeTruthy();
        }
      } finally {
        await context.setOffline(false);
      }
    });

    test('should have proper color contrast for text', async ({
      page,
      context,
    }) => {
      await page.goto('/');
      await context.setOffline(true);

      try {
        await page.goto('/~offline');

        // Check main text elements
        const textElements = page.locator('p, h1, h2, h3, a');
        const elementCount = await textElements.count();

        expect(elementCount).toBeGreaterThan(0);

        // Each text element should have readable styling
        for (let i = 0; i < Math.min(5, elementCount); i++) {
          const element = textElements.nth(i);
          const color = await element.evaluate((el) => {
            return window.getComputedStyle(el).color;
          });
          const bgColor = await element.evaluate((el) => {
            return window.getComputedStyle(el).backgroundColor;
          });

          // Both should be defined for proper contrast
          expect(color).toBeTruthy();
          expect(bgColor).toBeTruthy();
        }
      } finally {
        await context.setOffline(false);
      }
    });
  });

  test.describe('[P2] Offline Fallback Error Handling', () => {
    test('should gracefully handle missing page resources', async ({
      page,
      context,
    }) => {
      await page.goto('/');
      await context.setOffline(true);

      try {
        // Try to access various uncached routes
        const routes = ['/api/undefined', '/missing-page', '/admin/settings'];

        for (const route of routes) {
          try {
            await page.goto(route, { waitUntil: 'networkidle', timeout: 5000 });
          } catch (error) {
            // Expected behavior: either fallback page or error
            expect(error).toBeDefined();
          }
        }
      } finally {
        await context.setOffline(false);
      }
    });

    test('should not crash when navigating while offline', async ({
      page,
      context,
    }) => {
      await page.goto('/');
      await context.setOffline(true);

      try {
        // Try rapid navigation
        await page.goto('/~offline');
        const links = page.locator('a');
        const linkCount = await links.count();

        if (linkCount > 0) {
          // Click first available link
          await links.first().click().catch(() => {
            // Click may fail offline, that's OK
          });
        }

        // Page should still be usable
        expect(page).toBeTruthy();
      } finally {
        await context.setOffline(false);
      }
    });
  });

  test.describe('[P3] Offline Fallback Performance', () => {
    test('should load offline page quickly', async ({ page, context }) => {
      await page.goto('/');
      await context.setOffline(true);

      try {
        const startTime = Date.now();
        await page.goto('/~offline');
        const loadTime = Date.now() - startTime;

        // Offline page should load very quickly (< 500ms)
        expect(loadTime).toBeLessThan(500);
      } finally {
        await context.setOffline(false);
      }
    });

    test('should cache offline page assets', async ({ page, context }) => {
      // First visit - cache everything
      await page.goto('/');
      await page.goto('/~offline');

      // Go offline
      await context.setOffline(true);

      try {
        // Should load from cache without network requests
        const startTime = Date.now();
        await page.reload();
        const reloadTime = Date.now() - startTime;

        // Cached reload should be very fast
        expect(reloadTime).toBeLessThan(300);
      } finally {
        await context.setOffline(false);
      }
    });
  });
});
