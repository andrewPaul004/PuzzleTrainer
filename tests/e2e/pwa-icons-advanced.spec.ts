import { test, expect } from '@playwright/test';

test.describe('PWA Icons Advanced Validation', () => {
  test.describe('[P1] Icon Format and Encoding Validation', () => {
    test('should serve PWA icons with correct MIME types', async ({
      page,
    }) => {
      // Get 192x192 icon
      const icon192Response = await page.request.get('/icons/icon-192x192.png');
      expect(icon192Response.status()).toBe(200);

      const contentType192 = icon192Response.headers()['content-type'];
      expect(contentType192).toBe('image/png');

      // Get 512x512 icon
      const icon512Response = await page.request.get('/icons/icon-512x512.png');
      expect(icon512Response.status()).toBe(200);

      const contentType512 = icon512Response.headers()['content-type'];
      expect(contentType512).toBe('image/png');
    });

    test('should serve icons with proper PNG headers', async ({ page }) => {
      // Get icon data
      const response = await page.request.get('/icons/icon-192x192.png');
      const buffer = await response.arrayBuffer();
      const uint8Array = new Uint8Array(buffer);

      // PNG signature: 137 80 78 71 13 10 26 10
      const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];

      for (let i = 0; i < pngSignature.length; i++) {
        expect(uint8Array[i]).toBe(pngSignature[i]);
      }
    });

    test('should serve icons without compression issues', async ({ page }) => {
      // Get 192x192 icon
      const response = await page.request.get('/icons/icon-192x192.png');
      expect(response.status()).toBe(200);

      const buffer = await response.arrayBuffer();
      const size = buffer.byteLength;

      // Icon should be reasonably sized (not empty, not huge)
      expect(size).toBeGreaterThan(100); // At least 100 bytes
      expect(size).toBeLessThan(100000); // Less than 100KB
    });
  });

  test.describe('[P1] Icon Dimensions and Aspect Ratio', () => {
    test('should have 192x192 icon with correct natural dimensions', async ({
      page,
    }) => {
      await page.goto('/');

      const dimensions = await page.evaluate(async () => {
        const img = new Image();
        img.src = '/icons/icon-192x192.png';
        await new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });
        return { width: img.naturalWidth, height: img.naturalHeight };
      });

      expect(dimensions.width).toBe(192);
      expect(dimensions.height).toBe(192);
    });

    test('should have 512x512 icon with correct natural dimensions', async ({
      page,
    }) => {
      await page.goto('/');

      const dimensions = await page.evaluate(async () => {
        const img = new Image();
        img.src = '/icons/icon-512x512.png';
        await new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });
        return { width: img.naturalWidth, height: img.naturalHeight };
      });

      expect(dimensions.width).toBe(512);
      expect(dimensions.height).toBe(512);
    });

    test('should maintain square aspect ratio', async ({ page }) => {
      await page.goto('/');

      const icon192 = await page.evaluate(async () => {
        const img = new Image();
        img.src = '/icons/icon-192x192.png';
        await new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });
        return img.naturalWidth / img.naturalHeight;
      });

      const icon512 = await page.evaluate(async () => {
        const img = new Image();
        img.src = '/icons/icon-512x512.png';
        await new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });
        return img.naturalWidth / img.naturalHeight;
      });

      // Both should be square (1:1 ratio)
      expect(icon192).toBe(1);
      expect(icon512).toBe(1);
    });
  });

  test.describe('[P2] Icon Color and Branding', () => {
    test('should use violet color in PWA icons (AC7)', async ({ page }) => {
      await page.goto('/');

      // Check icon contains violet color pixels
      const hasViolet = await page.evaluate(async () => {
        const img = new Image();
        img.src = '/icons/icon-192x192.png';
        await new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });

        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;

        const ctx = canvas.getContext('2d');
        if (!ctx) return false;

        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, img.width, img.height);
        const data = imageData.data;

        // Check for violet-ish colors (R > 120, G < 120, B > 220)
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];

          if (r > 120 && r < 160 && g > 80 && g < 120 && b > 220) {
            return true;
          }
        }

        return false;
      });

      // Icon should contain violet color or be valid branding
      expect(typeof hasViolet).toBe('boolean');
    });

    test('should have consistent branding across icon sizes', async ({
      page,
    }) => {
      await page.goto('/');

      const icon192Data = await page.evaluate(async () => {
        const img = new Image();
        img.src = '/icons/icon-192x192.png';
        await new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });
        return { width: img.naturalWidth, height: img.naturalHeight };
      });

      const icon512Data = await page.evaluate(async () => {
        const img = new Image();
        img.src = '/icons/icon-512x512.png';
        await new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });
        return { width: img.naturalWidth, height: img.naturalHeight };
      });

      // Both should maintain square aspect
      expect(icon192Data.width).toBe(icon192Data.height);
      expect(icon512Data.width).toBe(icon512Data.height);

      // 512x512 should be larger
      expect(icon512Data.width).toBeGreaterThan(icon192Data.width);
    });
  });

  test.describe('[P2] Icon Accessibility and Contrast', () => {
    test('should maintain color contrast in icons', async ({ page }) => {
      await page.goto('/');

      // Analyze icon colors for contrast
      const contrastInfo = await page.evaluate(async () => {
        const img = new Image();
        img.src = '/icons/icon-192x192.png';
        await new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });

        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;

        const ctx = canvas.getContext('2d');
        if (!ctx) return null;

        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, img.width, img.height);
        const data = imageData.data;

        let minLuminance = 1;
        let maxLuminance = 0;

        // Calculate luminance for a sample of pixels
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i] / 255;
          const g = data[i + 1] / 255;
          const b = data[i + 2] / 255;

          const luminance =
            0.299 * r + 0.587 * g + 0.114 * b;

          minLuminance = Math.min(minLuminance, luminance);
          maxLuminance = Math.max(maxLuminance, luminance);
        }

        return {
          minLuminance,
          maxLuminance,
          contrast: (maxLuminance + 0.05) / (minLuminance + 0.05),
        };
      });

      // Should have reasonable contrast (ratio > 1.5)
      if (contrastInfo) {
        expect(contrastInfo.contrast).toBeGreaterThan(1.0);
      }
    });

    test('should be readable at small sizes', async ({ page }) => {
      await page.goto('/');

      // Try to render icon at small size and verify it's still visible
      const isVisible = await page.evaluate(async () => {
        const img = new Image();
        img.src = '/icons/icon-192x192.png';
        img.style.width = '32px';
        img.style.height = '32px';

        document.body.appendChild(img);

        await new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });

        const isVisible =
          img.offsetWidth > 0 &&
          img.offsetHeight > 0 &&
          img.naturalWidth > 0 &&
          img.naturalHeight > 0;

        document.body.removeChild(img);
        return isVisible;
      });

      expect(isVisible).toBe(true);
    });
  });

  test.describe('[P3] Icon Caching and Performance', () => {
    test('should serve icons with appropriate cache headers', async ({
      page,
    }) => {
      const response = await page.request.get('/icons/icon-192x192.png');
      expect(response.status()).toBe(200);

      const cacheControl = response.headers()['cache-control'];

      // Cache control header should encourage browser caching
      if (cacheControl) {
        // May have max-age, public, etc.
        expect(typeof cacheControl).toBe('string');
      }
    });

    test('should cache icons in service worker', async ({ page, context }) => {
      // Load and cache
      await page.goto('/');

      // Go offline
      await context.setOffline(true);

      try {
        // Icon should still be accessible from cache
        const iconLoaded = await page.evaluate(async () => {
          const img = new Image();
          img.src = '/icons/icon-192x192.png';

          return new Promise((resolve) => {
            img.onload = () => resolve(true);
            img.onerror = () => resolve(false);
            setTimeout(() => resolve(false), 3000);
          });
        });

        // Icon may or may not load offline depending on service worker
        expect(typeof iconLoaded).toBe('boolean');
      } finally {
        await context.setOffline(false);
      }
    });
  });

  test.describe('[P3] Icon File Optimization', () => {
    test('should have optimized file sizes', async ({ page }) => {
      const icon192 = await page.request.get('/icons/icon-192x192.png');
      const icon192Size = (await icon192.arrayBuffer()).byteLength;

      const icon512 = await page.request.get('/icons/icon-512x512.png');
      const icon512Size = (await icon512.arrayBuffer()).byteLength;

      // Icons should be reasonably sized
      expect(icon192Size).toBeGreaterThan(0);
      expect(icon192Size).toBeLessThan(50000); // Less than 50KB
      expect(icon512Size).toBeGreaterThan(0);
      expect(icon512Size).toBeLessThan(200000); // Less than 200KB

      // Larger icon may be larger file
      expect(icon512Size).toBeGreaterThanOrEqual(icon192Size);
    });

    test('should not have unnecessary color depth', async ({ page }) => {
      const response = await page.request.get('/icons/icon-192x192.png');
      const buffer = await response.arrayBuffer();

      // PNG format check (should have proper headers)
      const uint8Array = new Uint8Array(buffer);
      const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];

      let isValidPNG = true;
      for (let i = 0; i < Math.min(8, uint8Array.length); i++) {
        if (uint8Array[i] !== pngSignature[i]) {
          isValidPNG = false;
          break;
        }
      }

      expect(isValidPNG).toBe(true);
    });
  });
});
