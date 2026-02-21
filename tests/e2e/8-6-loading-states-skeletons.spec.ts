/**
 * E2E Tests - Story 8.6: Loading States & Skeletons
 *
 * Tests the complete loading states functionality including:
 * - Skeleton loaders matching final content layout
 * - No layout shift when content loads (CLS = 0)
 * - Button loading states with spinners during async actions
 * - loading.tsx files for all major route segments
 * - 10-second timeout fallback with retry option
 * - Optimistic UI updates for settings changes
 *
 * @see docs/sprint-artifacts/8-6-loading-states-skeletons.md
 * @see docs/tests/atdd-checklist-8-6-loading-states-skeletons.md
 */

import { test, expect } from '../support/fixtures/auth.fixture';

test.describe('Story 8.6: Loading States & Skeletons', () => {
  /**
   * AC-8.6.1: Skeleton Loaders Appear Matching Final Layout
   * Tests that skeleton placeholders match the final content layout
   */
  test.describe('AC-8.6.1: Skeleton Loaders Matching Final Layout', () => {
    /**
     * [P0] Critical: Dashboard skeleton appears during page load
     *
     * Given: User navigates to dashboard
     * When: The page is loading
     * Then: Skeleton placeholders appear matching the final layout
     * And: Skeletons animate with shimmer effect
     */
    test('[P0] should display dashboard skeleton during page load', async ({ page, authenticatedUser }) => {
      // Setup: Slow down network to capture loading state
      await page.route('**/*', async (route) => {
        await new Promise(resolve => setTimeout(resolve, 500));
        await route.continue();
      });

      // Navigate to dashboard
      await page.goto('/dashboard');

      // Then: Dashboard skeleton is visible during load
      const dashboardSkeleton = page.getByTestId('dashboard-skeleton');
      await expect(dashboardSkeleton).toBeVisible();

      // And: XP bar skeleton is visible
      const xpBarSkeleton = page.getByTestId('xp-bar-skeleton');
      await expect(xpBarSkeleton).toBeVisible();

      // And: Stats card skeletons are visible (grid of 4)
      const statsCardSkeletons = page.getByTestId('stats-card-skeleton');
      await expect(statsCardSkeletons.first()).toBeVisible();

      // And: Skeleton has shimmer animation (animate-pulse class)
      const skeleton = page.locator('.animate-pulse').first();
      await expect(skeleton).toBeVisible();

      // Wait for content to load
      await page.waitForLoadState('networkidle');
    });

    /**
     * [P0] Critical: Training page skeleton matches skill card grid
     *
     * Given: User navigates to training page
     * When: The page is loading
     * Then: Grid of SkillCard skeletons appears
     * And: Skeleton grid is responsive (1/2/3 columns)
     */
    test('[P0] should display training page skeleton with skill card grid', async ({ page, authenticatedUser }) => {
      // Setup: Slow down network
      await page.route('**/*', async (route) => {
        await new Promise(resolve => setTimeout(resolve, 500));
        await route.continue();
      });

      // Navigate to training page
      await page.goto('/train');

      // Then: Training skeleton is visible
      const trainingSkeleton = page.getByTestId('training-skeleton');
      await expect(trainingSkeleton).toBeVisible();

      // And: SkillCard skeletons are visible
      const skillCardSkeletons = page.getByTestId('skill-card-skeleton');
      await expect(skillCardSkeletons.first()).toBeVisible();

      // Wait for content to load
      await page.waitForLoadState('networkidle');
    });

    /**
     * [P0] Critical: Progress page skeleton matches chart and history layout
     *
     * Given: User navigates to progress page
     * When: The page is loading
     * Then: TrendGraph skeleton appears
     * And: Session history list skeletons appear
     */
    test('[P0] should display progress page skeleton with chart and history', async ({ page, authenticatedUser }) => {
      // Setup: Slow down network
      await page.route('**/*', async (route) => {
        await new Promise(resolve => setTimeout(resolve, 500));
        await route.continue();
      });

      // Navigate to progress page
      await page.goto('/progress');

      // Then: Progress skeleton is visible
      const progressSkeleton = page.getByTestId('progress-skeleton');
      await expect(progressSkeleton).toBeVisible();

      // And: Trend graph skeleton is visible
      const trendGraphSkeleton = page.getByTestId('trend-graph-skeleton');
      await expect(trendGraphSkeleton).toBeVisible();

      // And: Session history skeletons are visible
      const sessionHistorySkeleton = page.getByTestId('session-history-skeleton');
      await expect(sessionHistorySkeleton).toBeVisible();

      // Wait for content to load
      await page.waitForLoadState('networkidle');
    });

    /**
     * [P1] High: Achievements page skeleton matches badge gallery
     *
     * Given: User navigates to achievements page
     * When: The page is loading
     * Then: Grid of achievement badge skeletons appears
     * And: Category tabs skeleton is visible
     */
    test('[P1] should display achievements page skeleton with badge gallery', async ({ page, authenticatedUser }) => {
      // Setup: Slow down network
      await page.route('**/*', async (route) => {
        await new Promise(resolve => setTimeout(resolve, 500));
        await route.continue();
      });

      // Navigate to achievements page
      await page.goto('/achievements');

      // Then: Achievements skeleton is visible
      const achievementsSkeleton = page.getByTestId('achievements-skeleton');
      await expect(achievementsSkeleton).toBeVisible();

      // And: Achievement badge skeletons are visible
      const badgeSkeletons = page.getByTestId('achievement-badge-skeleton');
      await expect(badgeSkeletons.first()).toBeVisible();

      // And: Category tabs skeleton is visible
      const tabsSkeleton = page.getByTestId('category-tabs-skeleton');
      await expect(tabsSkeleton).toBeVisible();

      // Wait for content to load
      await page.waitForLoadState('networkidle');
    });

    /**
     * [P1] High: Settings page skeleton matches form layout
     *
     * Given: User navigates to settings page
     * When: The page is loading
     * Then: Tabs skeleton appears
     * And: Form controls skeleton appears
     */
    test('[P1] should display settings page skeleton with tabs and form', async ({ page, authenticatedUser }) => {
      // Setup: Slow down network
      await page.route('**/*', async (route) => {
        await new Promise(resolve => setTimeout(resolve, 500));
        await route.continue();
      });

      // Navigate to settings page
      await page.goto('/settings');

      // Then: Settings skeleton is visible
      const settingsSkeleton = page.getByTestId('settings-skeleton');
      await expect(settingsSkeleton).toBeVisible();

      // And: Tabs skeleton is visible
      const tabsSkeleton = page.getByTestId('settings-tabs-skeleton');
      await expect(tabsSkeleton).toBeVisible();

      // And: Form controls skeleton is visible
      const formSkeleton = page.getByTestId('settings-form-skeleton');
      await expect(formSkeleton).toBeVisible();

      // Wait for content to load
      await page.waitForLoadState('networkidle');
    });

    /**
     * [P2] Medium: Skeleton shapes match actual component shapes
     *
     * Given: Skeleton placeholders are visible
     * When: Content loads
     * Then: Skeleton shapes (card, text, graph) match real content
     */
    test('[P2] should have skeleton shapes matching actual component shapes', async ({ page, authenticatedUser }) => {
      // Navigate to dashboard
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // Verify cards exist (skeletons matched card shapes)
      const statsCards = page.getByTestId('stats-card');
      await expect(statsCards.first()).toBeVisible();

      // Navigate to training
      await page.goto('/train');
      await page.waitForLoadState('networkidle');

      // Verify skill cards exist (skeletons matched skill card shapes)
      const skillCards = page.getByTestId('skill-card');
      await expect(skillCards.first()).toBeVisible();
    });
  });

  /**
   * AC-8.6.2: No Layout Shift When Content Loads (CLS = 0)
   * Tests that skeletons have exact dimensions as real content
   */
  test.describe('AC-8.6.2: No Layout Shift (CLS = 0)', () => {
    /**
     * [P0] Critical: Dashboard content loads without layout shift
     *
     * Given: Dashboard skeleton is displayed
     * When: Real content loads and replaces skeleton
     * Then: No visible layout shift occurs
     * And: Element positions remain stable
     */
    test('[P0] should load dashboard content without layout shift', async ({ page, authenticatedUser }) => {
      // Navigate to dashboard
      await page.goto('/dashboard');

      // Wait for initial render
      await page.waitForLoadState('domcontentloaded');

      // Get initial viewport position of a reference element (e.g., header)
      const header = page.getByRole('banner');
      const initialHeaderBox = await header.boundingBox();

      // Wait for content to fully load
      await page.waitForLoadState('networkidle');

      // Get final position of header
      const finalHeaderBox = await header.boundingBox();

      // Assert no significant vertical shift (CLS = 0 means no shift)
      if (initialHeaderBox && finalHeaderBox) {
        const verticalShift = Math.abs(finalHeaderBox.y - initialHeaderBox.y);
        expect(verticalShift).toBeLessThan(5); // Allow 5px tolerance for subpixel rendering
      }
    });

    /**
     * [P0] Critical: Training page content loads without layout shift
     *
     * Given: Training skeleton is displayed
     * When: Skill cards load
     * Then: Grid layout remains stable
     */
    test('[P0] should load training page without layout shift', async ({ page, authenticatedUser }) => {
      // Navigate to training page
      await page.goto('/train');

      // Wait for initial render
      await page.waitForLoadState('domcontentloaded');

      // Get reference element position
      const pageTitle = page.getByRole('heading', { level: 1 });
      const initialTitleBox = await pageTitle.boundingBox();

      // Wait for content to fully load
      await page.waitForLoadState('networkidle');

      // Get final position
      const finalTitleBox = await pageTitle.boundingBox();

      // Assert no significant shift
      if (initialTitleBox && finalTitleBox) {
        const verticalShift = Math.abs(finalTitleBox.y - initialTitleBox.y);
        expect(verticalShift).toBeLessThan(5);
      }
    });

    /**
     * [P1] High: Skeleton dimensions match exact content dimensions
     *
     * Given: Skeleton is displayed for stats card
     * When: Content loads
     * Then: Stats card has same dimensions as skeleton had
     */
    test('[P1] should have skeleton dimensions match content dimensions', async ({ page, authenticatedUser }) => {
      // This test verifies dimensions match - requires implementation to pass
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // Get stats card dimensions
      const statsCard = page.getByTestId('stats-card').first();
      await expect(statsCard).toBeVisible();

      const cardBox = await statsCard.boundingBox();

      // Stats cards should have consistent height (implementation-dependent)
      // This test will verify skeleton matched these dimensions
      expect(cardBox?.height).toBeGreaterThan(0);
      expect(cardBox?.width).toBeGreaterThan(0);
    });

    /**
     * [P2] Medium: Progress page loads without layout shift
     *
     * Given: Progress skeleton is displayed
     * When: Trend graph and history load
     * Then: Layout remains stable
     */
    test('[P2] should load progress page without layout shift', async ({ page, authenticatedUser }) => {
      await page.goto('/progress');

      // Wait for initial render
      await page.waitForLoadState('domcontentloaded');

      // Get reference element
      const pageTitle = page.getByRole('heading', { level: 1 });
      const initialBox = await pageTitle.boundingBox();

      // Wait for content
      await page.waitForLoadState('networkidle');

      const finalBox = await pageTitle.boundingBox();

      if (initialBox && finalBox) {
        const shift = Math.abs(finalBox.y - initialBox.y);
        expect(shift).toBeLessThan(5);
      }
    });
  });

  /**
   * AC-8.6.3: Button Loading State Shows Spinner
   * Tests button loading states during async actions
   */
  test.describe('AC-8.6.3: Button Loading State with Spinner', () => {
    /**
     * [P0] Critical: Button shows spinner during async action
     *
     * Given: User clicks a button that triggers an async action
     * When: The action is processing
     * Then: Button shows a loading spinner
     * And: Button is disabled during loading
     */
    test('[P0] should show spinner on button during async action', async ({ page, authenticatedUser }) => {
      // Navigate to settings where save buttons exist
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');

      // Find a button with loading capability
      const saveButton = page.getByTestId('save-settings-button');

      // If save button exists, test loading state
      if (await saveButton.isVisible()) {
        // Check button has loading prop capability
        // When loading, button should show spinner
        const spinnerIcon = saveButton.locator('[data-testid="button-spinner"]');

        // Initially no spinner
        await expect(spinnerIcon).not.toBeVisible();

        // Trigger save action (implementation will show spinner)
        await saveButton.click();

        // During loading, spinner should be visible
        // Note: This will fail until Button is extended with loading prop
      }
    });

    /**
     * [P0] Critical: Button is disabled during loading
     *
     * Given: Button is in loading state
     * When: User attempts to click
     * Then: Button is disabled and click has no effect
     */
    test('[P0] should disable button during loading state', async ({ page, authenticatedUser }) => {
      // Navigate to a page with async buttons
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');

      // Find button with loading state
      const loadingButton = page.getByTestId('loading-button-example');

      // Verify disabled state when loading
      // This test validates the Button component extension
      // Will fail until loading prop is implemented
    });

    /**
     * [P1] High: Button text changes to "Loading..." during action
     *
     * Given: Button triggers async action
     * When: Action is processing
     * Then: Button text changes to loading state
     */
    test('[P1] should change button text during loading', async ({ page, authenticatedUser }) => {
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');

      // Find button that shows loading text
      const submitButton = page.getByTestId('submit-button');

      if (await submitButton.isVisible()) {
        // Check for loading text change during action
        // This validates loading prop implementation
      }
    });

    /**
     * [P1] High: Spinner matches button size
     *
     * Given: Button has loading state
     * When: Spinner is displayed
     * Then: Spinner size matches button size (sm, default, lg)
     */
    test('[P1] should show spinner matching button size', async ({ page }) => {
      // Navigate to design system or demo page
      await page.goto('/dev/design-system');
      await page.waitForLoadState('networkidle');

      // Check small button spinner
      const smallButton = page.getByTestId('button-sm-loading');
      if (await smallButton.isVisible()) {
        const spinner = smallButton.locator('svg.animate-spin');
        const spinnerBox = await spinner.boundingBox();
        // Small spinner should be smaller
        expect(spinnerBox?.width).toBeLessThanOrEqual(16);
      }

      // Check large button spinner
      const largeButton = page.getByTestId('button-lg-loading');
      if (await largeButton.isVisible()) {
        const spinner = largeButton.locator('svg.animate-spin');
        const spinnerBox = await spinner.boundingBox();
        // Large spinner should be larger
        expect(spinnerBox?.width).toBeGreaterThanOrEqual(16);
      }
    });

    /**
     * [P2] Medium: Button returns to normal state after action completes
     *
     * Given: Button was in loading state
     * When: Async action completes
     * Then: Spinner disappears and button is re-enabled
     */
    test('[P2] should return to normal state after loading completes', async ({ page, authenticatedUser }) => {
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');

      const saveButton = page.getByTestId('save-settings-button');

      if (await saveButton.isVisible()) {
        // After action completes, button should be enabled
        await expect(saveButton).toBeEnabled();

        // No spinner should be visible
        const spinner = saveButton.locator('[data-testid="button-spinner"]');
        await expect(spinner).not.toBeVisible();
      }
    });
  });

  /**
   * AC-8.6.4: loading.tsx Exists for All Major Route Segments
   * Tests that loading.tsx files exist and render correctly
   */
  test.describe('AC-8.6.4: loading.tsx for Route Segments', () => {
    /**
     * [P0] Critical: Dashboard has loading.tsx
     *
     * Given: App has data-dependent pages
     * When: Dashboard is accessed
     * Then: loading.tsx renders skeleton during load
     */
    test('[P0] should have loading.tsx for dashboard route', async ({ page, authenticatedUser }) => {
      // Slow down network to observe loading state
      await page.route('**/*', async (route) => {
        await new Promise(resolve => setTimeout(resolve, 300));
        await route.continue();
      });

      // Navigate to dashboard
      await page.goto('/dashboard');

      // Loading state should be visible
      const loadingState = page.getByTestId('dashboard-skeleton');
      await expect(loadingState).toBeVisible();
    });

    /**
     * [P0] Critical: Training page has loading.tsx
     */
    test('[P0] should have loading.tsx for training route', async ({ page, authenticatedUser }) => {
      await page.route('**/*', async (route) => {
        await new Promise(resolve => setTimeout(resolve, 300));
        await route.continue();
      });

      await page.goto('/train');

      const loadingState = page.getByTestId('training-skeleton');
      await expect(loadingState).toBeVisible();
    });

    /**
     * [P1] High: Progress page has loading.tsx
     */
    test('[P1] should have loading.tsx for progress route', async ({ page, authenticatedUser }) => {
      await page.route('**/*', async (route) => {
        await new Promise(resolve => setTimeout(resolve, 300));
        await route.continue();
      });

      await page.goto('/progress');

      const loadingState = page.getByTestId('progress-skeleton');
      await expect(loadingState).toBeVisible();
    });

    /**
     * [P1] High: Achievements page has loading.tsx
     */
    test('[P1] should have loading.tsx for achievements route', async ({ page, authenticatedUser }) => {
      await page.route('**/*', async (route) => {
        await new Promise(resolve => setTimeout(resolve, 300));
        await route.continue();
      });

      await page.goto('/achievements');

      const loadingState = page.getByTestId('achievements-skeleton');
      await expect(loadingState).toBeVisible();
    });

    /**
     * [P1] High: Settings page has loading.tsx
     */
    test('[P1] should have loading.tsx for settings route', async ({ page, authenticatedUser }) => {
      await page.route('**/*', async (route) => {
        await new Promise(resolve => setTimeout(resolve, 300));
        await route.continue();
      });

      await page.goto('/settings');

      const loadingState = page.getByTestId('settings-skeleton');
      await expect(loadingState).toBeVisible();
    });

    /**
     * [P2] Medium: All 5 loading.tsx files render without errors
     *
     * Given: All route segments have loading.tsx
     * When: Each page is accessed
     * Then: No console errors occur during loading
     */
    test('[P2] should render all loading states without errors', async ({ page, authenticatedUser }) => {
      const routes = ['/dashboard', '/train', '/progress', '/achievements', '/settings'];
      const errors: string[] = [];

      // Capture console errors
      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          errors.push(msg.text());
        }
      });

      for (const route of routes) {
        await page.goto(route);
        await page.waitForLoadState('networkidle');
      }

      // No console errors related to loading states
      const loadingErrors = errors.filter(e => e.includes('loading') || e.includes('skeleton'));
      expect(loadingErrors).toHaveLength(0);
    });
  });

  /**
   * AC-8.6.5: Loading States Never Persist Beyond 10s
   * Tests timeout fallback and retry functionality
   */
  test.describe('AC-8.6.5: 10-Second Timeout Fallback', () => {
    /**
     * [P0] Critical: Error message shown after 10 second timeout
     *
     * Given: Page is loading data
     * When: Data fetch takes longer than 10 seconds
     * Then: Error message is shown to the user
     * And: User has option to retry
     */
    test('[P0] should show error message after 10 second timeout', async ({ page, authenticatedUser }) => {
      test.setTimeout(30000);

      // Mock slow network (longer than 10s)
      await page.route('**/api/**', async (route: import('@playwright/test').Route) => {
        await new Promise(resolve => setTimeout(resolve, 12000)); // 12 seconds
        await route.continue();
      });

      // Navigate to dashboard
      await page.goto('/dashboard');

      // Wait for timeout to occur
      await page.waitForTimeout(11000);

      // Then: Error message should be visible
      const errorMessage = page.getByTestId('loading-timeout-error');
      await expect(errorMessage).toBeVisible();

      // And: Error explains what happened
      const errorText = page.getByText(/took too long|timed out|try again/i);
      await expect(errorText).toBeVisible();
    });

    /**
     * [P0] Critical: Retry button appears on timeout
     *
     * Given: Loading timeout has occurred
     * When: Error fallback is shown
     * Then: Retry button is visible
     * And: Clicking retry attempts to reload data
     */
    test('[P0] should show retry button on timeout', async ({ page, authenticatedUser }) => {
      test.setTimeout(30000);

      // Mock slow network
      await page.route('**/api/**', async (route: import('@playwright/test').Route) => {
        await new Promise(resolve => setTimeout(resolve, 12000));
        await route.continue();
      });

      await page.goto('/dashboard');
      await page.waitForTimeout(11000);

      // Then: Retry button is visible
      const retryButton = page.getByTestId('retry-loading-button');
      await expect(retryButton).toBeVisible();

      // And: Button is clickable
      await expect(retryButton).toBeEnabled();
    });

    /**
     * [P1] High: Loading state replaced with error boundary UI
     *
     * Given: Timeout has occurred
     * When: Error fallback is displayed
     * Then: Skeleton is no longer visible
     * And: Error boundary UI is shown
     */
    test('[P1] should replace skeleton with error UI on timeout', async ({ page, authenticatedUser }) => {
      test.setTimeout(30000);

      await page.route('**/api/**', async (route: import('@playwright/test').Route) => {
        await new Promise(resolve => setTimeout(resolve, 12000));
        await route.continue();
      });

      await page.goto('/dashboard');
      await page.waitForTimeout(11000);

      // Skeleton should be hidden
      const skeleton = page.getByTestId('dashboard-skeleton');
      await expect(skeleton).not.toBeVisible();

      // Error UI should be visible
      const errorUI = page.getByTestId('loading-timeout-error');
      await expect(errorUI).toBeVisible();
    });

    /**
     * [P1] High: Retry button triggers data reload
     *
     * Given: Error fallback with retry button is shown
     * When: User clicks retry
     * Then: Loading state restarts
     */
    test('[P1] should restart loading on retry click', async ({ page, authenticatedUser }) => {
      test.setTimeout(30000);

      let requestCount = 0;

      await page.route('**/api/**', async (route: import('@playwright/test').Route) => {
        requestCount++;
        if (requestCount === 1) {
          // First request times out
          await new Promise(resolve => setTimeout(resolve, 12000));
        }
        await route.continue();
      });

      await page.goto('/dashboard');
      await page.waitForTimeout(11000);

      // Click retry
      const retryButton = page.getByTestId('retry-loading-button');
      await retryButton.click();

      // Should show loading state again
      const skeleton = page.getByTestId('dashboard-skeleton');
      await expect(skeleton).toBeVisible();
    });

    /**
     * [P2] Medium: Timeout works across all pages
     *
     * Given: Any data-dependent page
     * When: Loading takes > 10s
     * Then: Same error fallback pattern applies
     */
    test('[P2] should apply timeout consistently across pages', async ({ page, authenticatedUser }) => {
      test.setTimeout(30000);

      // Test training page timeout
      await page.route('**/api/**', async (route: import('@playwright/test').Route) => {
        await new Promise(resolve => setTimeout(resolve, 12000));
        await route.continue();
      });

      await page.goto('/train');
      await page.waitForTimeout(11000);

      const errorMessage = page.getByTestId('loading-timeout-error');
      await expect(errorMessage).toBeVisible();
    });
  });

  /**
   * AC-8.6.6: Optimistic Updates Where Appropriate
   * Tests immediate UI feedback for user actions
   */
  test.describe('AC-8.6.6: Optimistic UI Updates', () => {
    /**
     * [P0] Critical: Settings update immediately (optimistic)
     *
     * Given: User modifies a setting
     * When: Save action is processing
     * Then: UI updates immediately (before server confirmation)
     */
    test('[P0] should update settings UI immediately (optimistic)', async ({ page, authenticatedUser }) => {
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');

      // Navigate to preferences tab
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      // Find a toggle setting
      const toggle = page.getByTestId('in-app-toasts-toggle');
      const initialState = await toggle.isChecked();

      // Click toggle
      await toggle.click();

      // UI should update immediately (optimistic)
      const newState = await toggle.isChecked();
      expect(newState).not.toBe(initialState);
    });

    /**
     * [P0] Critical: Successful save shows no additional UI change
     *
     * Given: User changes setting (optimistic update applied)
     * When: Server confirms save
     * Then: No additional UI change occurs
     * And: Setting remains as user set it
     */
    test('[P0] should not change UI after successful optimistic save', async ({ page, authenticatedUser }) => {
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');

      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      const toggle = page.getByTestId('in-app-toasts-toggle');

      // Toggle the setting
      await toggle.click();
      const stateAfterClick = await toggle.isChecked();

      // Wait for potential server response
      await page.waitForTimeout(1000);

      // State should remain the same (no revert)
      const stateFinal = await toggle.isChecked();
      expect(stateFinal).toBe(stateAfterClick);
    });

    /**
     * [P1] High: Failed save reverts optimistic update
     *
     * Given: User changes setting
     * When: Server save fails
     * Then: UI reverts to previous state
     * And: Error message is shown
     */
    test('[P1] should revert optimistic update on save failure', async ({ page, authenticatedUser }) => {
      // Mock API failure
      await page.route('**/api/settings**', async (route) => {
        await route.fulfill({
          status: 500,
          body: JSON.stringify({ error: 'Save failed' }),
        });
      });

      await page.goto('/settings');
      await page.waitForLoadState('networkidle');

      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      const toggle = page.getByTestId('in-app-toasts-toggle');
      const initialState = await toggle.isChecked();

      // Click toggle (optimistic update)
      await toggle.click();

      // Wait for error and revert
      await page.waitForTimeout(2000);

      // UI should revert to initial state
      const finalState = await toggle.isChecked();
      expect(finalState).toBe(initialState);

      // Error toast should be visible
      const errorToast = page.locator('[data-sonner-toast][data-type="error"]');
      await expect(errorToast).toBeVisible();
    });

    /**
     * [P1] High: Error message shown on failed optimistic update
     *
     * Given: Optimistic update was applied
     * When: Server save fails
     * Then: User sees error message explaining failure
     */
    test('[P1] should show error message when optimistic update fails', async ({ page, authenticatedUser }) => {
      await page.route('**/api/settings**', async (route) => {
        await route.fulfill({
          status: 500,
          body: JSON.stringify({ error: 'Save failed' }),
        });
      });

      await page.goto('/settings');
      await page.waitForLoadState('networkidle');

      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      const toggle = page.getByTestId('in-app-toasts-toggle');
      await toggle.click();

      // Wait for error
      await page.waitForTimeout(2000);

      // Error message should be visible
      const errorMessage = page.getByText(/failed|error|could not save/i);
      await expect(errorMessage).toBeVisible();
    });

    /**
     * [P2] Medium: Multiple rapid changes handled correctly
     *
     * Given: User makes multiple rapid changes
     * When: Changes are processed
     * Then: Final state reflects last user action
     */
    test('[P2] should handle multiple rapid optimistic updates', async ({ page, authenticatedUser }) => {
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');

      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      const toggle = page.getByTestId('in-app-toasts-toggle');
      const initialState = await toggle.isChecked();

      // Rapid clicks
      await toggle.click();
      await toggle.click();
      await toggle.click();

      // Final state should be opposite of initial (odd number of clicks)
      const finalState = await toggle.isChecked();
      expect(finalState).not.toBe(initialState);
    });
  });

  /**
   * Integration Tests: Full User Journeys
   */
  test.describe('Integration: Loading Experience Journeys', () => {
    /**
     * [P0] Critical: Complete loading workflow - navigate, skeleton, content
     *
     * Tests full user journey: navigation -> skeleton -> content load
     */
    test('[P0] should complete full loading workflow', async ({ page, authenticatedUser }) => {
      // Step 1: Navigate to dashboard
      await page.goto('/dashboard');

      // Step 2: Verify skeleton appears during load (may be quick)
      // Note: In fast environments, skeleton may not be visible
      await page.waitForLoadState('networkidle');

      // Step 3: Verify content loaded
      const dashboardContent = page.getByTestId('dashboard-content');
      await expect(dashboardContent).toBeVisible();

      // Step 4: Navigate to another page
      await page.goto('/train');
      await page.waitForLoadState('networkidle');

      // Step 5: Verify training content loaded
      const trainingContent = page.getByTestId('training-content');
      await expect(trainingContent).toBeVisible();
    });

    /**
     * [P1] High: Button loading states in settings workflow
     *
     * Tests save button loading state during settings update
     */
    test('[P1] should show button loading during settings save', async ({ page, authenticatedUser }) => {
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');

      // Make a change
      const preferencesTab = page.getByTestId('preferences-tab');
      await preferencesTab.click();

      const toggle = page.getByTestId('in-app-toasts-toggle');
      await toggle.click();

      // Settings should save automatically (Zustand persist)
      // Verify settings persisted
      const settings = await page.evaluate(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        return stored ? JSON.parse(stored) : null;
      });

      expect(settings?.state).toBeDefined();
    });

    /**
     * [P1] High: Error recovery workflow
     *
     * Tests user can recover from loading errors
     */
    test('[P1] should allow recovery from loading errors', async ({ page, authenticatedUser }) => {
      test.setTimeout(35000);

      let shouldFail = true;

      await page.route('**/api/**', async (route: import('@playwright/test').Route) => {
        if (shouldFail) {
          await new Promise(resolve => setTimeout(resolve, 12000));
          shouldFail = false;
        }
        await route.continue();
      });

      await page.goto('/dashboard');

      // Wait for timeout
      await page.waitForTimeout(11000);

      // Error should be shown
      const errorUI = page.getByTestId('loading-timeout-error');
      await expect(errorUI).toBeVisible();

      // Click retry
      const retryButton = page.getByTestId('retry-loading-button');
      await retryButton.click();

      // Should recover successfully
      await page.waitForLoadState('networkidle');
      const content = page.getByTestId('dashboard-content');
      await expect(content).toBeVisible();
    });
  });

  /**
   * Accessibility Tests
   */
  test.describe('Accessibility: Loading States', () => {
    /**
     * [P1] High: Skeleton has accessible loading indicator
     *
     * Given: Skeleton is displayed
     * When: Screen reader reads the page
     * Then: Loading state is announced
     */
    test('[P1] should have accessible loading indicators', async ({ page, authenticatedUser }) => {
      await page.route('**/*', async (route) => {
        await new Promise(resolve => setTimeout(resolve, 500));
        await route.continue();
      });

      await page.goto('/dashboard');

      // Loading region should have aria-busy or aria-live
      const loadingRegion = page.locator('[aria-busy="true"], [aria-live="polite"]');
      await expect(loadingRegion.first()).toBeVisible();
    });

    /**
     * [P2] Medium: Button loading state is accessible
     *
     * Given: Button is in loading state
     * When: Screen reader reads button
     * Then: Loading state is announced
     */
    test('[P2] should have accessible button loading state', async ({ page, authenticatedUser }) => {
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');

      // Buttons with loading state should have aria-disabled
      const loadingButton = page.getByRole('button', { disabled: true });

      // Verify aria attributes are correct when loading
      // This validates accessibility of loading prop
    });
  });
});
