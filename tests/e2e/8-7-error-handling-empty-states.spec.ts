/**
 * E2E Tests for Story 8.7: Error Handling & Empty States
 *
 * Tests error boundaries, empty states, and error recovery across all route segments.
 * These tests are in RED phase - they will fail until implementation is complete.
 *
 * @see docs/sprint-artifacts/8-7-error-handling-empty-states.md
 */

import { test, expect } from '@playwright/test';

test.describe('Story 8.7: Error Handling & Empty States', () => {
  test.describe('AC-8.7.1: error.tsx exists for all main route segments [@P0]', () => {
    test('dashboard error boundary catches and displays error', async ({ page }) => {
      // GIVEN: User navigates to dashboard
      await page.goto('/dashboard');

      // WHEN: An error is triggered in the dashboard component
      // Simulate error by injecting code to throw
      await page.evaluate(() => {
        // @ts-ignore - intentionally trigger error
        window.__TRIGGER_ERROR__ = true;
      });
      await page.reload();

      // THEN: Error boundary displays
      await expect(page.locator('[data-testid="error-boundary"]')).toBeVisible();
      await expect(page.locator('[data-testid="error-title"]')).toContainText('Unable to load dashboard');
    });

    test('training page error boundary catches and displays error', async ({ page }) => {
      // GIVEN: User navigates to training page
      await page.goto('/train');

      // WHEN: An error is triggered
      await page.evaluate(() => {
        // @ts-ignore
        window.__TRIGGER_ERROR__ = true;
      });
      await page.reload();

      // THEN: Error boundary displays with training-specific title
      await expect(page.locator('[data-testid="error-boundary"]')).toBeVisible();
      await expect(page.locator('[data-testid="error-title"]')).toContainText('Unable to load training');
    });

    test('progress page error boundary catches and displays error', async ({ page }) => {
      // GIVEN: User navigates to progress page
      await page.goto('/progress');

      // WHEN: An error is triggered
      await page.evaluate(() => {
        // @ts-ignore
        window.__TRIGGER_ERROR__ = true;
      });
      await page.reload();

      // THEN: Error boundary displays with progress-specific title
      await expect(page.locator('[data-testid="error-boundary"]')).toBeVisible();
      await expect(page.locator('[data-testid="error-title"]')).toContainText('Unable to load progress');
    });

    test('achievements page error boundary catches and displays error', async ({ page }) => {
      // GIVEN: User navigates to achievements page
      await page.goto('/achievements');

      // WHEN: An error is triggered
      await page.evaluate(() => {
        // @ts-ignore
        window.__TRIGGER_ERROR__ = true;
      });
      await page.reload();

      // THEN: Error boundary displays with achievements-specific title
      await expect(page.locator('[data-testid="error-boundary"]')).toBeVisible();
      await expect(page.locator('[data-testid="error-title"]')).toContainText('Unable to load achievements');
    });

    test('settings page error boundary catches and displays error', async ({ page }) => {
      // GIVEN: User navigates to settings page
      await page.goto('/settings');

      // WHEN: An error is triggered
      await page.evaluate(() => {
        // @ts-ignore
        window.__TRIGGER_ERROR__ = true;
      });
      await page.reload();

      // THEN: Error boundary displays with settings-specific title
      await expect(page.locator('[data-testid="error-boundary"]')).toBeVisible();
      await expect(page.locator('[data-testid="error-title"]')).toContainText('Unable to load settings');
    });
  });

  test.describe('AC-8.7.2: Error messages are human-readable [@P0]', () => {
    test('error boundary shows user-friendly message not technical error', async ({ page }) => {
      // GIVEN: User is on a page that errors
      await page.goto('/dashboard');
      await page.evaluate(() => {
        throw new Error('TypeError: Cannot read property undefined of null');
      });

      // WHEN: Error boundary displays
      const errorMessage = page.locator('[data-testid="error-message"]');

      // THEN: Message is user-friendly
      await expect(errorMessage).not.toContainText('TypeError');
      await expect(errorMessage).not.toContainText('undefined');
      await expect(errorMessage).toContainText(/something went wrong|unexpected error/i);
    });

    test('error message is encouraging and non-patronizing', async ({ page }) => {
      // GIVEN: An error occurs
      await page.goto('/dashboard');
      await page.evaluate(() => {
        throw new Error('Test error');
      });

      // WHEN: Error boundary displays
      const errorMessage = page.locator('[data-testid="error-message"]');

      // THEN: Message tone is appropriate (per UX spec)
      const text = await errorMessage.textContent();
      expect(text).toBeTruthy();
      // Should not be patronizing (avoid "Oops!" or "Whoops!")
      expect(text?.toLowerCase()).not.toContain('oops');
      expect(text?.toLowerCase()).not.toContain('whoops');
    });

    test('technical details are not shown to users', async ({ page }) => {
      // GIVEN: A technical error occurs
      await page.goto('/dashboard');
      await page.evaluate(() => {
        throw new Error('ReferenceError: foo is not defined at line 123');
      });

      // WHEN: Error boundary displays
      const errorBoundary = page.locator('[data-testid="error-boundary"]');

      // THEN: Technical details are hidden
      await expect(errorBoundary).not.toContainText('ReferenceError');
      await expect(errorBoundary).not.toContainText('line 123');
      await expect(errorBoundary).not.toContainText('stack trace');
    });
  });

  test.describe('AC-8.7.3: "Try again" button available [@P0]', () => {
    test('error boundary displays "Try again" button', async ({ page }) => {
      // GIVEN: Error boundary is triggered
      await page.goto('/dashboard');
      await page.evaluate(() => {
        throw new Error('Test error');
      });

      // WHEN: Error boundary displays
      // THEN: "Try again" button is visible
      const retryButton = page.locator('[data-testid="retry-button"]');
      await expect(retryButton).toBeVisible();
      await expect(retryButton).toContainText(/try again/i);
    });

    test('clicking "Try again" button resets error state', async ({ page }) => {
      // GIVEN: Error boundary is displayed
      await page.goto('/dashboard');
      await page.evaluate(() => {
        throw new Error('Test error');
      });
      await expect(page.locator('[data-testid="error-boundary"]')).toBeVisible();

      // WHEN: User clicks "Try again"
      await page.locator('[data-testid="retry-button"]').click();

      // THEN: Error boundary is cleared and component re-renders
      await expect(page.locator('[data-testid="error-boundary"]')).not.toBeVisible();
      // Dashboard content should be visible again
      await expect(page.locator('h1')).toContainText(/dashboard/i);
    });

    test('retry button is keyboard accessible', async ({ page }) => {
      // GIVEN: Error boundary is displayed
      await page.goto('/dashboard');
      await page.evaluate(() => {
        throw new Error('Test error');
      });

      // WHEN: User tabs to retry button and presses Enter
      const retryButton = page.locator('[data-testid="retry-button"]');
      await retryButton.focus();
      await expect(retryButton).toBeFocused();

      // THEN: Button is accessible via keyboard
      await retryButton.press('Enter');
      await expect(page.locator('[data-testid="error-boundary"]')).not.toBeVisible();
    });

    test('retry button has primary variant styling', async ({ page }) => {
      // GIVEN: Error boundary is displayed
      await page.goto('/dashboard');
      await page.evaluate(() => {
        throw new Error('Test error');
      });

      // WHEN: Retry button is rendered
      const retryButton = page.locator('[data-testid="retry-button"]');

      // THEN: Button has primary styling (prominent)
      const classList = await retryButton.getAttribute('class');
      expect(classList).toContain('bg-primary'); // Primary variant uses bg-primary
    });
  });

  test.describe('AC-8.7.4: Empty states show friendly message with CTA [@P1]', () => {
    test('dashboard shows empty state for new user with no sessions', async ({ page }) => {
      // GIVEN: New user with no training sessions
      await page.goto('/dashboard');

      // WHEN: Dashboard page renders
      const emptyState = page.locator('[data-testid="empty-state"]');

      // THEN: Empty state displays with appropriate content
      await expect(emptyState).toBeVisible();
      await expect(emptyState.locator('[data-testid="empty-state-title"]')).toContainText(/no training sessions/i);
      await expect(emptyState.locator('[data-testid="empty-state-description"]')).toContainText(/start your first training/i);

      // AND: CTA button is present
      const ctaButton = emptyState.locator('[data-testid="empty-state-cta"]');
      await expect(ctaButton).toBeVisible();
      await expect(ctaButton).toContainText(/start training/i);
    });

    test('empty state CTA button navigates to training page', async ({ page }) => {
      // GIVEN: Dashboard shows empty state
      await page.goto('/dashboard');
      const ctaButton = page.locator('[data-testid="empty-state-cta"]');

      // WHEN: User clicks CTA button
      await ctaButton.click();

      // THEN: User is navigated to training page
      await expect(page).toHaveURL(/\/train/);
    });

    test('progress page shows empty state for user with no progress data', async ({ page }) => {
      // GIVEN: User with no completed sessions
      await page.goto('/progress');

      // WHEN: Progress page renders
      const emptyState = page.locator('[data-testid="empty-state"]');

      // THEN: Empty state displays
      await expect(emptyState).toBeVisible();
      await expect(emptyState.locator('[data-testid="empty-state-title"]')).toContainText(/no progress data/i);
      await expect(emptyState.locator('[data-testid="empty-state-description"]')).toContainText(/complete training sessions/i);

      // AND: CTA navigates to training
      const ctaButton = emptyState.locator('[data-testid="empty-state-cta"]');
      await expect(ctaButton).toContainText(/start training/i);
    });

    test('achievements page shows empty state for user with no achievements', async ({ page }) => {
      // GIVEN: User with no earned achievements
      await page.goto('/achievements');

      // WHEN: Achievements page renders
      const emptyState = page.locator('[data-testid="empty-state"]');

      // THEN: Empty state displays
      await expect(emptyState).toBeVisible();
      await expect(emptyState.locator('[data-testid="empty-state-title"]')).toContainText(/no achievements/i);
      await expect(emptyState.locator('[data-testid="empty-state-description"]')).toContainText(/keep training/i);
    });

    test('empty state displays icon', async ({ page }) => {
      // GIVEN: Empty state is displayed
      await page.goto('/dashboard');
      const emptyState = page.locator('[data-testid="empty-state"]');

      // WHEN: Component renders
      // THEN: Icon is visible
      const icon = emptyState.locator('svg').first();
      await expect(icon).toBeVisible();
    });
  });

  test.describe('AC-8.7.5: Network errors distinguished [@P1]', () => {
    test('network error shows specific network error message', async ({ page }) => {
      // GIVEN: User is offline
      await page.context().setOffline(true);
      await page.goto('/dashboard');

      // WHEN: Network request fails
      await page.reload();

      // THEN: Network-specific error message is shown
      const errorMessage = page.locator('[data-testid="error-message"]');
      await expect(errorMessage).toContainText(/network|internet connection|offline/i);
    });

    test('network error suggests checking internet connection', async ({ page }) => {
      // GIVEN: Network error occurs
      await page.context().setOffline(true);
      await page.goto('/dashboard');
      await page.reload();

      // WHEN: Error displays
      const errorMessage = page.locator('[data-testid="error-message"]');

      // THEN: Message suggests checking connection
      await expect(errorMessage).toContainText(/check.*internet|check.*connection/i);
    });

    test('network error displays prominently with retry button', async ({ page }) => {
      // GIVEN: Network error occurs
      await page.context().setOffline(true);
      await page.goto('/dashboard');
      await page.reload();

      // WHEN: Error displays
      const retryButton = page.locator('[data-testid="retry-button"]');

      // THEN: Retry button is prominent
      await expect(retryButton).toBeVisible();
      await expect(retryButton).toContainText(/try again|retry/i);
    });

    test('network errors are visually distinguished with icon', async ({ page }) => {
      // GIVEN: Network error occurs
      await page.context().setOffline(true);
      await page.goto('/dashboard');
      await page.reload();

      // WHEN: Error boundary displays
      const errorBoundary = page.locator('[data-testid="error-boundary"]');

      // THEN: Network error icon is displayed
      const icon = errorBoundary.locator('svg[data-icon="network"]').or(
        errorBoundary.locator('svg').first()
      );
      await expect(icon).toBeVisible();
    });
  });

  test.describe('AC-8.7.6: Errors logged for debugging [@P1]', () => {
    test('error is logged to console in development mode', async ({ page }) => {
      const consoleLogs: string[] = [];

      // GIVEN: Development mode (process.env.NODE_ENV !== 'production')
      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          consoleLogs.push(msg.text());
        }
      });

      // WHEN: Error occurs
      await page.goto('/dashboard');
      await page.evaluate(() => {
        throw new Error('Test error for logging');
      });

      // THEN: Error is logged to console
      expect(consoleLogs.some((log) => log.includes('Test error for logging'))).toBe(true);
    });

    test('error log includes stack trace in development', async ({ page }) => {
      const consoleLogs: string[] = [];

      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          consoleLogs.push(msg.text());
        }
      });

      // GIVEN: Error occurs
      await page.goto('/dashboard');
      await page.evaluate(() => {
        const err = new Error('Error with stack');
        throw err;
      });

      // THEN: Stack trace is included in console log
      expect(consoleLogs.some((log) => log.includes('stack') || log.includes('Error'))).toBe(true);
    });

    test('error log includes component context', async ({ page }) => {
      const consoleLogs: string[] = [];

      page.on('console', (msg) => {
        consoleLogs.push(msg.text());
      });

      // GIVEN: Error occurs in specific route
      await page.goto('/dashboard');
      await page.evaluate(() => {
        throw new Error('Dashboard component error');
      });

      // THEN: Component context is logged (dashboard route)
      expect(consoleLogs.some((log) => log.toLowerCase().includes('dashboard'))).toBe(true);
    });
  });

  test.describe('Edge Cases and Error Recovery [@P2]', () => {
    test('multiple errors in sequence are handled correctly', async ({ page }) => {
      // GIVEN: First error occurs
      await page.goto('/dashboard');
      await page.evaluate(() => {
        throw new Error('First error');
      });
      await expect(page.locator('[data-testid="error-boundary"]')).toBeVisible();

      // WHEN: User retries and another error occurs
      await page.locator('[data-testid="retry-button"]').click();
      await page.evaluate(() => {
        throw new Error('Second error');
      });

      // THEN: Error boundary handles second error
      await expect(page.locator('[data-testid="error-boundary"]')).toBeVisible();
    });

    test('error boundary does not interfere with other route segments', async ({ page }) => {
      // GIVEN: Error occurs on dashboard
      await page.goto('/dashboard');
      await page.evaluate(() => {
        throw new Error('Dashboard error');
      });
      await expect(page.locator('[data-testid="error-boundary"]')).toBeVisible();

      // WHEN: User navigates to different route
      await page.goto('/train');

      // THEN: New route loads normally without error
      await expect(page.locator('[data-testid="error-boundary"]')).not.toBeVisible();
      await expect(page.locator('h1')).toContainText(/train|exercise/i);
    });

    test('empty state does not show when data exists', async ({ page }) => {
      // GIVEN: User has completed training sessions
      // (This test assumes user has data - will need test fixture)
      await page.goto('/dashboard');

      // WHEN: Dashboard loads with existing data
      // THEN: Empty state is NOT shown
      await expect(page.locator('[data-testid="empty-state"]')).not.toBeVisible();
    });

    test('empty state CTA button is keyboard accessible', async ({ page }) => {
      // GIVEN: Empty state is displayed
      await page.goto('/dashboard');
      const ctaButton = page.locator('[data-testid="empty-state-cta"]');

      // WHEN: User tabs to CTA and presses Enter
      await ctaButton.focus();
      await expect(ctaButton).toBeFocused();
      await ctaButton.press('Enter');

      // THEN: Navigation occurs
      await expect(page).toHaveURL(/\/train/);
    });
  });
});
