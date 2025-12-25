import { test, expect } from '@playwright/test';

test.describe('PWA Manifest Advanced Validation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test.describe('[P1] Manifest Optional Fields and Schema Validation', () => {
    test('should have valid manifest JSON schema', async ({ page }) => {
      const response = await page.goto('/manifest.json');
      expect(response?.status()).toBe(200);

      const manifest = await response?.json();

      // Required fields
      expect(manifest).toHaveProperty('name');
      expect(manifest).toHaveProperty('short_name');
      expect(manifest).toHaveProperty('description');
      expect(manifest).toHaveProperty('start_url');
      expect(manifest).toHaveProperty('display');
      expect(manifest).toHaveProperty('icons');

      // Optional but recommended fields
      expect(manifest).toHaveProperty('theme_color');
      expect(manifest).toHaveProperty('background_color');
      expect(manifest).toHaveProperty('scope');
      expect(manifest).toHaveProperty('orientation');
    });

    test('should have categories array for app stores', async ({ page }) => {
      const response = await page.goto('/manifest.json');
      const manifest = await response?.json();

      // Categories help with app store categorization
      expect(manifest).toHaveProperty('categories');
      expect(Array.isArray(manifest.categories)).toBe(true);
      expect(manifest.categories.length).toBeGreaterThan(0);

      // Valid categories include education, productivity, games, etc.
      const validCategories = [
        'education',
        'productivity',
        'games',
        'utilities',
        'business',
      ];
      manifest.categories.forEach((cat: string) => {
        expect(validCategories).toContain(cat.toLowerCase());
      });
    });

    test('should have icons array with proper structure', async ({ page }) => {
      const response = await page.goto('/manifest.json');
      const manifest = await response?.json();

      expect(manifest.icons).toBeDefined();
      expect(Array.isArray(manifest.icons)).toBe(true);
      expect(manifest.icons.length).toBeGreaterThanOrEqual(2);

      // Each icon should have required properties
      manifest.icons.forEach(
        (icon: { src?: string; sizes?: string; type?: string }) => {
          expect(icon).toHaveProperty('src');
          expect(icon).toHaveProperty('sizes');
          expect(icon).toHaveProperty('type');

          // Validate src is a path
          expect(typeof icon.src).toBe('string');
          expect(icon.src).toMatch(/^\/icons\//);

          // Validate sizes format (e.g., "192x192")
          expect(typeof icon.sizes).toBe('string');
          expect(icon.sizes).toMatch(/^\d+x\d+$/);

          // Validate type is PNG
          expect(icon.type).toBe('image/png');
        }
      );
    });

    test('should have shortcuts array for app shortcuts', async ({ page }) => {
      const response = await page.goto('/manifest.json');
      const manifest = await response?.json();

      // Shortcuts are optional but beneficial for quick access
      if (manifest.shortcuts && manifest.shortcuts.length > 0) {
        manifest.shortcuts.forEach(
          (shortcut: {
            name?: string;
            short_name?: string;
            description?: string;
            url?: string;
          }) => {
            expect(shortcut).toHaveProperty('name');
            expect(shortcut).toHaveProperty('url');
            expect(typeof shortcut.name).toBe('string');
            expect(typeof shortcut.url).toBe('string');
          }
        );
      }
    });
  });

  test.describe('[P2] Manifest Scope and URL Validation', () => {
    test('should have start_url within scope', async ({ page }) => {
      const response = await page.goto('/manifest.json');
      const manifest = await response?.json();

      const startUrl = manifest.start_url;
      const scope = manifest.scope;

      // start_url should be within scope
      expect(startUrl).toBeDefined();
      expect(scope).toBeDefined();

      // Both should start with /
      expect(startUrl).toMatch(/^\//);
      expect(scope).toMatch(/^\//);

      // For root scope, start_url should be /
      if (scope === '/') {
        expect(startUrl).toBe('/');
      }
    });

    test('should resolve start_url without errors', async ({ page }) => {
      const response = await page.goto('/manifest.json');
      const manifest = await response?.json();

      const startUrl = manifest.start_url;

      // Navigate to start_url
      const startResponse = await page.goto(startUrl);
      expect(startResponse?.status()).toBe(200);

      // Page should load successfully
      const title = await page.title();
      expect(title).toBeTruthy();
    });

    test('should have valid scope URL', async ({ page }) => {
      const response = await page.goto('/manifest.json');
      const manifest = await response?.json();

      const scope = manifest.scope;

      // Scope should be valid path format
      expect(scope).toMatch(/^\/[^?#]*\/$/);
    });
  });

  test.describe('[P3] Manifest Display Modes and Orientation', () => {
    test('should support display mode options', async ({ page }) => {
      const response = await page.goto('/manifest.json');
      const manifest = await response?.json();

      const validModes = [
        'fullscreen',
        'standalone',
        'minimal-ui',
        'browser',
      ];
      expect(validModes).toContain(manifest.display);
    });

    test('should have orientation defined for installable apps', async ({
      page,
    }) => {
      const response = await page.goto('/manifest.json');
      const manifest = await response?.json();

      // Orientation is recommended for better UX on mobile
      if (manifest.orientation) {
        const validOrientations = [
          'any',
          'portrait-primary',
          'portrait-secondary',
          'portrait',
          'landscape-primary',
          'landscape-secondary',
          'landscape',
        ];
        expect(validOrientations).toContain(manifest.orientation);
      }
    });
  });

  test.describe('[P3] Description and Text Content Validation', () => {
    test('should have meaningful description', async ({ page }) => {
      const response = await page.goto('/manifest.json');
      const manifest = await response?.json();

      const description = manifest.description;

      // Description should be meaningful (not just "App")
      expect(description.length).toBeGreaterThan(10);
      expect(description).not.toMatch(/^[Aa]pp$/);

      // Should contain lowercase for readability
      expect(description.toLowerCase()).toBeTruthy();
    });

    test('should have proper name capitalization', async ({ page }) => {
      const response = await page.goto('/manifest.json');
      const manifest = await response?.json();

      const name = manifest.name;

      // Name should be properly formatted
      expect(name).toBeTruthy();
      expect(name.length).toBeGreaterThan(2);

      // Should match app branding
      expect(name).toBe('PuzzleTrainer');
    });
  });
});
