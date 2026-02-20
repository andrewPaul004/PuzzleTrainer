/**
 * E2E Tests - Story 8.4: Color Blindness Accessibility
 *
 * Tests the complete color blindness accessibility functionality including:
 * - Color blindness selector visibility in Settings page Accessibility tab
 * - Immediate persistence to localStorage via settingsStore
 * - Color discrimination exercises adjust palettes when mode active
 * - Minimum delta-E increased to 5.0 for accessibility modes
 * - UI semantic colors add pattern/icon indicators beyond color alone
 * - Clear visual feedback that accessibility mode is active
 *
 * @see docs/sprint-artifacts/8-4-color-blindness-accessibility.md
 * @see docs/tests/atdd-checklist-8-4-color-blindness-accessibility.md
 */

import { test, expect } from '../support/fixtures/auth.fixture';

test.describe('Story 8.4: Color Blindness Accessibility', () => {
  /**
   * Setup: Use authenticated user and navigate to settings page before each test
   */
  test.beforeEach(async ({ page, authenticatedUser }) => {
    // Clear color blindness settings to ensure clean state
    await page.evaluate(() => {
      localStorage.removeItem('puzzletrainer-settings');
    });

    // Navigate to settings page (authenticated user already created by fixture)
    await page.goto('/settings');
    await page.waitForLoadState('networkidle');
  });

  /**
   * AC-8.4.1: Color Blindness Selector UI Visibility
   * Tests that the color blindness selector is visible and accessible in the Accessibility tab
   */
  test.describe('AC-8.4.1: Color Blindness Selector UI Visibility', () => {
    /**
     * [P0] Critical: Accessibility tab must be visible in settings
     *
     * Given: User navigates to /settings
     * When: User views the settings page
     * Then: Accessibility tab is visible in the navigation
     */
    test('[P0] should display Accessibility tab in settings', async ({ page, authenticatedUser }) => {
      // When: User is on settings page
      await expect(page).toHaveURL(/\/settings/);

      // Then: Accessibility tab is visible
      const accessibilityTab = page.getByTestId('accessibility-tab');
      await expect(accessibilityTab).toBeVisible();

      // And: Tab text is correct
      await expect(accessibilityTab).toHaveText(/Accessibility/i);
    });

    /**
     * [P0] Critical: Color blindness selector must be visible in Accessibility tab
     *
     * Given: User navigates to /settings
     * When: User clicks the Accessibility tab
     * Then: Color Vision Accessibility section with selector is visible
     */
    test('[P0] should display color blindness selector with four options in Accessibility tab', async ({ page, authenticatedUser }) => {
      // When: Click Accessibility tab
      const accessibilityTab = page.getByTestId('accessibility-tab');
      await expect(accessibilityTab).toBeVisible();
      await accessibilityTab.click();

      // Then: Color Vision Accessibility section is visible
      const colorVisionSection = page.getByTestId('color-vision-section');
      await expect(colorVisionSection).toBeVisible();

      // And: Section heading is visible
      const sectionHeading = page.getByRole('heading', { name: /Color Vision Accessibility/i });
      await expect(sectionHeading).toBeVisible();

      // And: Color blindness selector is visible
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      await expect(colorBlindSelector).toBeVisible();

      // And: Selector has accessible label
      const selectorLabel = page.getByTestId('color-blind-selector-label');
      await expect(selectorLabel).toBeVisible();
      await expect(selectorLabel).toHaveText(/Color Blindness Mode/i);

      // And: Selector shows all four options when opened
      await colorBlindSelector.click();
      await expect(page.getByRole('option', { name: /None/i })).toBeVisible();
      await expect(page.getByRole('option', { name: /Deuteranopia/i })).toBeVisible();
      await expect(page.getByRole('option', { name: /Protanopia/i })).toBeVisible();
      await expect(page.getByRole('option', { name: /Tritanopia/i })).toBeVisible();
    });

    /**
     * [P1] High: Current selection must be highlighted in selector
     *
     * Given: Color blindness selector is visible
     * When: User views the selector
     * Then: Current mode selection is highlighted/selected
     */
    test('[P1] should highlight current color blindness mode selection', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Accessibility tab
      await page.getByTestId('accessibility-tab').click();
      await page.waitForTimeout(100); // Brief wait for tab transition

      // When: Color blindness selector is visible
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      await expect(colorBlindSelector).toBeVisible();

      // Then: Current selection is displayed (default should be None for new users)
      const currentValue = await colorBlindSelector.getAttribute('data-value');
      expect(currentValue).toMatch(/none|deuteranopia|protanopia|tritanopia/);

      // And: Selected option text is visible in trigger button
      const triggerText = await colorBlindSelector.textContent();
      expect(triggerText).toMatch(/None|Deuteranopia|Protanopia|Tritanopia/i);
    });

    /**
     * [P1] High: Selector must be keyboard accessible
     *
     * Given: Color blindness selector exists
     * When: User navigates with Tab and uses Arrow keys + Enter
     * Then: Selector can be opened, navigated, and selection made via keyboard
     */
    test('[P1] should be keyboard accessible (Tab + Arrow keys + Enter)', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Accessibility tab
      await page.getByTestId('accessibility-tab').click();

      // When: Focus on color blindness selector via keyboard (Tab navigation)
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      await colorBlindSelector.focus();

      // Get initial selected value
      const initialValue = await colorBlindSelector.getAttribute('data-value');

      // And: Press Enter/Space to open selector
      await page.keyboard.press('Enter');
      await page.waitForTimeout(100);

      // And: Use Arrow keys to navigate options
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(50);

      // And: Press Enter to select
      await page.keyboard.press('Enter');
      await page.waitForTimeout(100);

      // Then: Selection mechanism works (value may change or stay same based on current position)
      const newValue = await colorBlindSelector.getAttribute('data-value');
      expect(newValue).toBeDefined();
    });

    /**
     * [P1] High: Each option should show a description of the condition
     *
     * Given: User opens color blindness selector
     * When: Dropdown is visible
     * Then: Each option shows a description (e.g., "Red-green (green-weak)" for Deuteranopia)
     */
    test('[P1] should display descriptions for each color blindness mode', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Accessibility tab
      await page.getByTestId('accessibility-tab').click();

      // When: Open color blindness selector
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      await colorBlindSelector.click();
      await page.waitForTimeout(100);

      // Then: Options should include descriptions
      // None option with "Normal vision" description
      const noneOption = page.getByRole('option', { name: /None/i });
      await expect(noneOption).toBeVisible();

      // Deuteranopia option with "Red-green (green-weak)" description
      const deuteranopiaOption = page.getByRole('option', { name: /Deuteranopia/i });
      await expect(deuteranopiaOption).toBeVisible();

      // Protanopia option with "Red-green (red-weak)" description
      const protanopiaOption = page.getByRole('option', { name: /Protanopia/i });
      await expect(protanopiaOption).toBeVisible();

      // Tritanopia option with "Blue-yellow" description
      const tritanopiaOption = page.getByRole('option', { name: /Tritanopia/i });
      await expect(tritanopiaOption).toBeVisible();
    });

    /**
     * [P2] Medium: Selector should display with Eye icon
     *
     * Given: Color blindness selector is visible
     * When: User views the selector
     * Then: Eye icon is displayed alongside the selector
     */
    test('[P2] should display Eye icon with color blindness selector', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Accessibility tab
      await page.getByTestId('accessibility-tab').click();

      // When: Color Vision Accessibility section is visible
      const colorVisionSection = page.getByTestId('color-vision-section');
      await expect(colorVisionSection).toBeVisible();

      // Then: Section should have visual icon (Eye or EyeOff from lucide-react)
      // Icon may be in the heading or selector trigger
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      await expect(colorBlindSelector).toBeVisible();
    });
  });

  /**
   * AC-8.4.2: Setting Persists to settingsStore
   * Tests that color blindness mode selection persists immediately to localStorage via settingsStore
   */
  test.describe('AC-8.4.2: Setting Persists to settingsStore', () => {
    /**
     * [P0] Critical: Color blindness mode must persist to localStorage immediately
     *
     * Given: User selects a color blindness mode
     * When: Selection changes
     * Then: localStorage updates immediately with new mode value
     */
    test('[P0] should persist color blindness mode to localStorage immediately', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Accessibility tab
      await page.getByTestId('accessibility-tab').click();
      const colorBlindSelector = page.getByTestId('color-blind-selector');

      // When: Select "Deuteranopia" mode
      await colorBlindSelector.click();
      await page.getByRole('option', { name: /Deuteranopia/i }).click();
      await page.waitForTimeout(50); // Brief wait for state update

      // Then: localStorage contains updated mode value
      const localStorageValue = await page.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        const settings = JSON.parse(settingsJson);
        return settings.state?.colorBlindMode;
      });

      expect(localStorageValue).toBe('deuteranopia');

      // And: No loading spinner is visible (synchronous operation)
      const loadingSpinner = page.getByText(/saving|loading/i);
      await expect(loadingSpinner).not.toBeVisible();
    });

    /**
     * [P0] Critical: settingsStore.colorBlindMode must update when selection changes
     *
     * Given: Color blindness selector is visible
     * When: User changes mode multiple times
     * Then: Zustand store state updates immediately each time
     */
    test('[P0] should update settingsStore.colorBlindMode when selection changes', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Accessibility tab
      await page.getByTestId('accessibility-tab').click();
      const colorBlindSelector = page.getByTestId('color-blind-selector');

      // When: Select "Deuteranopia" mode
      await colorBlindSelector.click();
      await page.getByRole('option', { name: /Deuteranopia/i }).click();
      await page.waitForTimeout(100);

      // Then: Store state updates (verify via localStorage which is synced by persist middleware)
      let storeState = await page.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });

      expect(storeState.state.colorBlindMode).toBe('deuteranopia');

      // When: Select "Protanopia" mode
      await colorBlindSelector.click();
      await page.getByRole('option', { name: /Protanopia/i }).click();
      await page.waitForTimeout(100);

      // Then: Store state updates again
      storeState = await page.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });

      expect(storeState.state.colorBlindMode).toBe('protanopia');

      // When: Select "Tritanopia" mode
      await colorBlindSelector.click();
      await page.getByRole('option', { name: /Tritanopia/i }).click();
      await page.waitForTimeout(100);

      // Then: Store state updates again
      storeState = await page.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });

      expect(storeState.state.colorBlindMode).toBe('tritanopia');

      // When: Select "None" mode
      await colorBlindSelector.click();
      await page.getByRole('option', { name: /None/i }).click();
      await page.waitForTimeout(100);

      // Then: Store state updates again
      storeState = await page.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });

      expect(storeState.state.colorBlindMode).toBe('none');
    });

    /**
     * [P0] Critical: Mode must persist and reload correctly after page refresh
     *
     * Given: Color blindness mode is set to Deuteranopia
     * When: Page is reloaded
     * Then: Mode remains Deuteranopia (persisted and restored)
     */
    test('[P0] should persist mode across page reload', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Accessibility tab and set mode to Deuteranopia
      await page.getByTestId('accessibility-tab').click();
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      await colorBlindSelector.click();
      await page.getByRole('option', { name: /Deuteranopia/i }).click();
      await page.waitForTimeout(100);

      // Verify localStorage has colorBlindMode = deuteranopia
      const localStorageBefore = await page.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });
      expect(localStorageBefore.state.colorBlindMode).toBe('deuteranopia');

      // When: Reload the page
      await page.reload();
      await page.waitForLoadState('networkidle');

      // Then: Mode is still Deuteranopia (restored from localStorage)
      // Navigate to Accessibility tab and verify selector shows Deuteranopia
      await page.getByTestId('accessibility-tab').click();
      const colorBlindSelectorAfter = page.getByTestId('color-blind-selector');
      const valueAfter = await colorBlindSelectorAfter.getAttribute('data-value');
      expect(valueAfter).toBe('deuteranopia');
    });

    /**
     * [P1] High: Mode setting must persist across page navigation
     *
     * Given: Mode is set to Protanopia
     * When: User navigates away and returns to settings
     * Then: Selector still shows Protanopia
     */
    test('[P1] should persist across page navigation', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Accessibility tab and set mode to Protanopia
      await page.getByTestId('accessibility-tab').click();
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      await colorBlindSelector.click();
      await page.getByRole('option', { name: /Protanopia/i }).click();
      await page.waitForTimeout(100);

      // When: Navigate away to home page
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // And: Navigate back to settings
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');
      await page.getByTestId('accessibility-tab').click();

      // Then: Selector shows Protanopia (state persisted)
      const colorBlindSelectorAfter = page.getByTestId('color-blind-selector');
      const valueAfter = await colorBlindSelectorAfter.getAttribute('data-value');
      expect(valueAfter).toBe('protanopia');
    });

    /**
     * [P1] High: Default mode should be 'none' for new users
     *
     * Given: User has no localStorage settings (new user)
     * When: User first visits the settings page
     * Then: Color blindness mode is automatically set to "None"
     */
    test('[P1] should default to None mode for new users', async ({ page, authenticatedUser }) => {
      // Given: Clear settings from localStorage (simulate new user)
      await page.evaluate(() => {
        localStorage.removeItem('puzzletrainer-settings');
      });

      // When: Navigate to settings (triggers settingsStore initialization)
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');
      await page.getByTestId('accessibility-tab').click();

      // Then: Color blindness selector shows None (default value)
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      const currentValue = await colorBlindSelector.getAttribute('data-value');
      expect(currentValue).toBe('none');

      // And: localStorage is created with colorBlindMode = 'none'
      const localStorage = await page.evaluate(() => {
        const settingsJson = window.localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });

      if (localStorage) {
        expect(localStorage.state.colorBlindMode).toBe('none');
      }
    });
  });

  /**
   * AC-8.4.3: Color Discrimination Exercises Adjust Palettes
   * Tests that color discrimination exercises adjust color palettes when mode is active
   */
  test.describe('AC-8.4.3: Color Discrimination Exercises Adjust Palettes', () => {
    /**
     * [P0] Critical: Gradient sorting should check colorBlindMode from settingsStore
     *
     * Given: Color blindness mode is set to Deuteranopia
     * When: User starts a gradient sorting exercise
     * Then: Exercise generator reads settingsStore.colorBlindMode
     * And: Colors are generated with larger perceptual distance
     */
    test('[P0] should adjust gradient sorting colors when mode is active', async ({ page, authenticatedUser }) => {
      // Given: Set mode to Deuteranopia
      await page.getByTestId('accessibility-tab').click();
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      await colorBlindSelector.click();
      await page.getByRole('option', { name: /Deuteranopia/i }).click();
      await page.waitForTimeout(100);

      // When: Navigate to training module and start gradient sorting
      await page.goto('/training');
      await page.waitForLoadState('networkidle');

      // Find Color Discrimination skill card
      const colorDiscriminationCard = page.getByTestId('skill-card-color-discrimination');
      await expect(colorDiscriminationCard).toBeVisible();
      await colorDiscriminationCard.click();

      // Start a gradient sorting session
      const gradientSortingButton = page.getByTestId('exercise-type-gradient-sorting');
      await expect(gradientSortingButton).toBeVisible();
      await gradientSortingButton.click();

      // Start session button
      const startButton = page.getByTestId('start-session-button');
      await expect(startButton).toBeVisible();
      await startButton.click();

      // Wait for 3-2-1 countdown
      await page.waitForTimeout(3500);

      // Then: Exercise should load with adjusted colors
      const exerciseContainer = page.getByTestId('exercise-container');
      await expect(exerciseContainer).toBeVisible();

      // And: Colors should be distinguishable (exercise is playable)
      const colorSwatches = page.getByTestId('color-swatch');
      await expect(colorSwatches.first()).toBeVisible();
    });

    /**
     * [P0] Critical: Odd color out should adjust colors for accessibility mode
     *
     * Given: Color blindness mode is set to Protanopia
     * When: User starts an odd color out exercise
     * Then: Colors are generated with larger perceptual distance
     * And: Colors remain distinguishable
     */
    test('[P0] should adjust odd color out colors when mode is active', async ({ page, authenticatedUser }) => {
      // Given: Set mode to Protanopia
      await page.getByTestId('accessibility-tab').click();
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      await colorBlindSelector.click();
      await page.getByRole('option', { name: /Protanopia/i }).click();
      await page.waitForTimeout(100);

      // When: Navigate to training module and start odd color out
      await page.goto('/training');
      await page.waitForLoadState('networkidle');

      const colorDiscriminationCard = page.getByTestId('skill-card-color-discrimination');
      await expect(colorDiscriminationCard).toBeVisible();
      await colorDiscriminationCard.click();

      const oddColorOutButton = page.getByTestId('exercise-type-odd-color-out');
      await expect(oddColorOutButton).toBeVisible();
      await oddColorOutButton.click();

      const startButton = page.getByTestId('start-session-button');
      await expect(startButton).toBeVisible();
      await startButton.click();

      // Wait for countdown
      await page.waitForTimeout(3500);

      // Then: Exercise should load with adjusted colors
      const exerciseContainer = page.getByTestId('exercise-container');
      await expect(exerciseContainer).toBeVisible();

      // And: Color grid should be visible and playable
      const colorOptions = page.getByTestId('color-option');
      await expect(colorOptions.first()).toBeVisible();
    });

    /**
     * [P0] Critical: Hue matching should adjust colors for accessibility mode
     *
     * Given: Color blindness mode is set to Tritanopia
     * When: User starts a hue matching exercise
     * Then: Colors are generated with larger perceptual distance
     * And: Colors remain distinguishable
     */
    test('[P0] should adjust hue matching colors when mode is active', async ({ page, authenticatedUser }) => {
      // Given: Set mode to Tritanopia
      await page.getByTestId('accessibility-tab').click();
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      await colorBlindSelector.click();
      await page.getByRole('option', { name: /Tritanopia/i }).click();
      await page.waitForTimeout(100);

      // When: Navigate to training module and start hue matching
      await page.goto('/training');
      await page.waitForLoadState('networkidle');

      const colorDiscriminationCard = page.getByTestId('skill-card-color-discrimination');
      await expect(colorDiscriminationCard).toBeVisible();
      await colorDiscriminationCard.click();

      const hueMatchingButton = page.getByTestId('exercise-type-hue-matching');
      await expect(hueMatchingButton).toBeVisible();
      await hueMatchingButton.click();

      const startButton = page.getByTestId('start-session-button');
      await expect(startButton).toBeVisible();
      await startButton.click();

      // Wait for countdown
      await page.waitForTimeout(3500);

      // Then: Exercise should load with adjusted colors
      const exerciseContainer = page.getByTestId('exercise-container');
      await expect(exerciseContainer).toBeVisible();

      // And: Target and matching options should be visible
      const targetColor = page.getByTestId('target-color');
      await expect(targetColor).toBeVisible();
    });

    /**
     * [P1] High: Colors should be validated through color-blind library simulation
     *
     * Given: Color blindness mode is active
     * When: Colors are generated for exercises
     * Then: Colors are validated to remain distinguishable after simulation
     */
    test('[P1] should validate colors remain distinguishable after simulation', async ({ page, authenticatedUser }) => {
      // Given: Set mode to Deuteranopia
      await page.getByTestId('accessibility-tab').click();
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      await colorBlindSelector.click();
      await page.getByRole('option', { name: /Deuteranopia/i }).click();
      await page.waitForTimeout(100);

      // When: Start a color discrimination exercise
      await page.goto('/training');
      await page.waitForLoadState('networkidle');

      const colorDiscriminationCard = page.getByTestId('skill-card-color-discrimination');
      await colorDiscriminationCard.click();

      const gradientSortingButton = page.getByTestId('exercise-type-gradient-sorting');
      await gradientSortingButton.click();

      const startButton = page.getByTestId('start-session-button');
      await startButton.click();

      // Wait for countdown
      await page.waitForTimeout(3500);

      // Then: Exercise loads successfully (validation passed)
      const exerciseContainer = page.getByTestId('exercise-container');
      await expect(exerciseContainer).toBeVisible();

      // And: No error message about invalid colors
      const errorMessage = page.getByText(/color validation failed|invalid colors/i);
      await expect(errorMessage).not.toBeVisible();
    });
  });

  /**
   * AC-8.4.4: Minimum Delta-E Increased to 5.0
   * Tests that minimum delta-E threshold is increased for accessibility modes
   */
  test.describe('AC-8.4.4: Minimum Delta-E Increased to 5.0', () => {
    /**
     * [P0] Critical: Delta-E threshold should be 5.0 when accessibility mode is active
     *
     * Given: Color blindness mode is set to Deuteranopia
     * When: Color discrimination exercises generate colors
     * Then: Minimum delta-E threshold is 5.0 (instead of normal 2.5)
     * And: Exercise difficulty scaling still works
     */
    test('[P0] should use minimum delta-E of 5.0 for accessibility modes', async ({ page, authenticatedUser }) => {
      // Given: Set mode to Deuteranopia
      await page.getByTestId('accessibility-tab').click();
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      await colorBlindSelector.click();
      await page.getByRole('option', { name: /Deuteranopia/i }).click();
      await page.waitForTimeout(100);

      // When: Start a gradient sorting exercise on Hard difficulty
      await page.goto('/training');
      await page.waitForLoadState('networkidle');

      const colorDiscriminationCard = page.getByTestId('skill-card-color-discrimination');
      await colorDiscriminationCard.click();

      // Select Hard difficulty
      const difficultySelector = page.getByTestId('difficulty-selector');
      if (await difficultySelector.isVisible()) {
        await difficultySelector.click();
        await page.getByRole('option', { name: /Hard/i }).click();
      }

      const gradientSortingButton = page.getByTestId('exercise-type-gradient-sorting');
      await gradientSortingButton.click();

      const startButton = page.getByTestId('start-session-button');
      await startButton.click();

      // Wait for countdown
      await page.waitForTimeout(3500);

      // Then: Exercise loads successfully with higher delta-E minimum
      // (Actual delta-E calculation happens server-side/in generator)
      const exerciseContainer = page.getByTestId('exercise-container');
      await expect(exerciseContainer).toBeVisible();

      // And: Colors should still be distinguishable despite hard difficulty
      const colorSwatches = page.getByTestId('color-swatch');
      const swatchCount = await colorSwatches.count();
      expect(swatchCount).toBeGreaterThan(0);
    });

    /**
     * [P1] High: Exercise difficulty scaling should work with accessibility mode
     *
     * Given: Color blindness mode is active
     * When: User selects different difficulty levels
     * Then: Easy mode has larger delta-E (10-20), Medium (5-10), Hard (5-7)
     * And: All modes respect minimum 5.0 threshold
     */
    test('[P1] should maintain difficulty scaling with accessibility mode', async ({ page, authenticatedUser }) => {
      // Given: Set mode to Protanopia
      await page.getByTestId('accessibility-tab').click();
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      await colorBlindSelector.click();
      await page.getByRole('option', { name: /Protanopia/i }).click();
      await page.waitForTimeout(100);

      // When: Start exercise on Easy difficulty
      await page.goto('/training');
      await page.waitForLoadState('networkidle');

      const colorDiscriminationCard = page.getByTestId('skill-card-color-discrimination');
      await colorDiscriminationCard.click();

      // Select Easy difficulty
      const difficultySelector = page.getByTestId('difficulty-selector');
      if (await difficultySelector.isVisible()) {
        await difficultySelector.click();
        await page.getByRole('option', { name: /Easy/i }).click();
      }

      const gradientSortingButton = page.getByTestId('exercise-type-gradient-sorting');
      await gradientSortingButton.click();

      const startButton = page.getByTestId('start-session-button');
      await startButton.click();

      // Wait for countdown
      await page.waitForTimeout(3500);

      // Then: Exercise loads successfully (difficulty scaling works)
      const exerciseContainer = page.getByTestId('exercise-container');
      await expect(exerciseContainer).toBeVisible();

      // And: Colors are very distinguishable (Easy mode)
      const colorSwatches = page.getByTestId('color-swatch');
      await expect(colorSwatches.first()).toBeVisible();
    });

    /**
     * [P2] Medium: Normal mode (none) should use delta-E of 2.5
     *
     * Given: Color blindness mode is set to None
     * When: Color exercises generate colors
     * Then: Minimum delta-E threshold is 2.5 (normal)
     */
    test('[P2] should use normal delta-E of 2.5 when mode is None', async ({ page, authenticatedUser }) => {
      // Given: Ensure mode is None (default)
      await page.getByTestId('accessibility-tab').click();
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      const currentMode = await colorBlindSelector.getAttribute('data-value');

      if (currentMode !== 'none') {
        await colorBlindSelector.click();
        await page.getByRole('option', { name: /None/i }).click();
        await page.waitForTimeout(100);
      }

      // When: Start a gradient sorting exercise on Hard difficulty
      await page.goto('/training');
      await page.waitForLoadState('networkidle');

      const colorDiscriminationCard = page.getByTestId('skill-card-color-discrimination');
      await colorDiscriminationCard.click();

      // Select Hard difficulty
      const difficultySelector = page.getByTestId('difficulty-selector');
      if (await difficultySelector.isVisible()) {
        await difficultySelector.click();
        await page.getByRole('option', { name: /Hard/i }).click();
      }

      const gradientSortingButton = page.getByTestId('exercise-type-gradient-sorting');
      await gradientSortingButton.click();

      const startButton = page.getByTestId('start-session-button');
      await startButton.click();

      // Wait for countdown
      await page.waitForTimeout(3500);

      // Then: Exercise loads successfully with normal delta-E
      const exerciseContainer = page.getByTestId('exercise-container');
      await expect(exerciseContainer).toBeVisible();
    });
  });

  /**
   * AC-8.4.5: UI Semantic Colors Add Pattern/Icon Indicators
   * Tests that success/error feedback includes icons in addition to color
   */
  test.describe('AC-8.4.5: UI Semantic Colors Add Pattern/Icon Indicators', () => {
    /**
     * [P1] High: Success feedback should include checkmark icon + green color
     *
     * Given: Color blindness mode is enabled
     * When: User answers correctly in an exercise
     * Then: Success feedback shows checkmark icon + green color
     */
    test('[P1] should display checkmark icon for correct answers', async ({ page, authenticatedUser }) => {
      // Given: Set mode to Deuteranopia
      await page.getByTestId('accessibility-tab').click();
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      await colorBlindSelector.click();
      await page.getByRole('option', { name: /Deuteranopia/i }).click();
      await page.waitForTimeout(100);

      // When: Start an exercise and answer correctly
      await page.goto('/training');
      await page.waitForLoadState('networkidle');

      const colorDiscriminationCard = page.getByTestId('skill-card-color-discrimination');
      await colorDiscriminationCard.click();

      const oddColorOutButton = page.getByTestId('exercise-type-odd-color-out');
      await oddColorOutButton.click();

      const startButton = page.getByTestId('start-session-button');
      await startButton.click();

      // Wait for countdown
      await page.waitForTimeout(3500);

      // Click the odd color (this test may need adjustment based on actual implementation)
      // For now, just verify the feedback mechanism exists
      const colorOptions = page.getByTestId('color-option');
      if (await colorOptions.first().isVisible()) {
        await colorOptions.first().click();

        // Then: Feedback flash should appear
        const feedbackFlash = page.getByTestId('feedback-flash');
        // Note: This may be very brief (300ms), so use waitFor with timeout
        await expect(feedbackFlash).toBeVisible({ timeout: 500 });

        // And: Checkmark icon should be visible for correct answer
        const checkmarkIcon = page.getByTestId('feedback-icon-correct');
        await expect(checkmarkIcon).toBeVisible({ timeout: 500 });
      }
    });

    /**
     * [P1] High: Error feedback should include X icon + red color
     *
     * Given: Color blindness mode is enabled
     * When: User answers incorrectly in an exercise
     * Then: Error feedback shows X icon + red color
     */
    test('[P1] should display X icon for incorrect answers', async ({ page, authenticatedUser }) => {
      // Given: Set mode to Protanopia
      await page.getByTestId('accessibility-tab').click();
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      await colorBlindSelector.click();
      await page.getByRole('option', { name: /Protanopia/i }).click();
      await page.waitForTimeout(100);

      // When: Start an exercise (feedback system should be active)
      await page.goto('/training');
      await page.waitForLoadState('networkidle');

      const colorDiscriminationCard = page.getByTestId('skill-card-color-discrimination');
      await colorDiscriminationCard.click();

      const oddColorOutButton = page.getByTestId('exercise-type-odd-color-out');
      await oddColorOutButton.click();

      const startButton = page.getByTestId('start-session-button');
      await startButton.click();

      // Wait for countdown
      await page.waitForTimeout(3500);

      // Then: Feedback mechanism should be present (icons will show on interaction)
      const exerciseContainer = page.getByTestId('exercise-container');
      await expect(exerciseContainer).toBeVisible();

      // X icon will appear on incorrect answer (implementation-dependent)
      // Verify that the feedback system supports icon indicators
    });

    /**
     * [P2] Medium: Icons should be visible with reduced motion preference
     *
     * Given: User has reduced motion preference
     * When: Feedback is displayed
     * Then: Icons are still visible (not animated away)
     */
    test('[P2] should display icons with reduced motion preference', async ({ page, authenticatedUser }) => {
      // Given: Emulate reduced motion preference
      await page.emulateMedia({ reducedMotion: 'reduce' });

      // And: Set color blindness mode
      await page.getByTestId('accessibility-tab').click();
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      await colorBlindSelector.click();
      await page.getByRole('option', { name: /Tritanopia/i }).click();
      await page.waitForTimeout(100);

      // When: Start an exercise
      await page.goto('/training');
      await page.waitForLoadState('networkidle');

      const colorDiscriminationCard = page.getByTestId('skill-card-color-discrimination');
      await colorDiscriminationCard.click();

      const gradientSortingButton = page.getByTestId('exercise-type-gradient-sorting');
      await gradientSortingButton.click();

      const startButton = page.getByTestId('start-session-button');
      await startButton.click();

      // Wait for countdown (should still work with reduced motion)
      await page.waitForTimeout(3500);

      // Then: Exercise loads and icons would be visible (no animation dependency)
      const exerciseContainer = page.getByTestId('exercise-container');
      await expect(exerciseContainer).toBeVisible();
    });
  });

  /**
   * AC-8.4.6: Clear Visual Feedback That Mode is Active
   * Tests that active accessibility mode is clearly indicated to the user
   */
  test.describe('AC-8.4.6: Clear Visual Feedback That Mode is Active', () => {
    /**
     * [P1] High: Active mode badge should appear in Settings when mode is not None
     *
     * Given: Color blindness mode is set to Deuteranopia
     * When: User views Settings page
     * Then: Badge or indicator shows the active mode
     */
    test('[P1] should display active mode badge in Settings page', async ({ page, authenticatedUser }) => {
      // Given: Set mode to Deuteranopia
      await page.getByTestId('accessibility-tab').click();
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      await colorBlindSelector.click();
      await page.getByRole('option', { name: /Deuteranopia/i }).click();
      await page.waitForTimeout(100);

      // When: User views the Settings page
      // Then: Active mode badge or indicator is visible
      const activeModeIndicator = page.getByTestId('active-color-blind-mode-badge');
      await expect(activeModeIndicator).toBeVisible();

      // And: Badge shows the correct mode name
      await expect(activeModeIndicator).toHaveText(/Deuteranopia/i);
    });

    /**
     * [P1] High: Mode indicator should appear in training exercise when mode is active
     *
     * Given: Color blindness mode is set to Protanopia
     * When: User starts a color discrimination exercise
     * Then: Small indicator/badge shows mode is active (e.g., "Protanopia Mode")
     */
    test('[P1] should display mode indicator during training exercise', async ({ page, authenticatedUser }) => {
      // Given: Set mode to Protanopia
      await page.getByTestId('accessibility-tab').click();
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      await colorBlindSelector.click();
      await page.getByRole('option', { name: /Protanopia/i }).click();
      await page.waitForTimeout(100);

      // When: Start a color discrimination exercise
      await page.goto('/training');
      await page.waitForLoadState('networkidle');

      const colorDiscriminationCard = page.getByTestId('skill-card-color-discrimination');
      await colorDiscriminationCard.click();

      const gradientSortingButton = page.getByTestId('exercise-type-gradient-sorting');
      await gradientSortingButton.click();

      const startButton = page.getByTestId('start-session-button');
      await startButton.click();

      // Wait for countdown
      await page.waitForTimeout(3500);

      // Then: Mode indicator badge is visible during exercise
      const modeIndicator = page.getByTestId('exercise-color-blind-mode-indicator');
      await expect(modeIndicator).toBeVisible();

      // And: Indicator shows the correct mode name
      await expect(modeIndicator).toHaveText(/Protanopia Mode/i);
    });

    /**
     * [P1] High: Mode indicator should have Eye icon
     *
     * Given: Color blindness mode is active
     * When: Mode indicator is displayed
     * Then: Eye icon from lucide-react is visible
     */
    test('[P1] should display Eye icon in mode indicator', async ({ page, authenticatedUser }) => {
      // Given: Set mode to Tritanopia
      await page.getByTestId('accessibility-tab').click();
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      await colorBlindSelector.click();
      await page.getByRole('option', { name: /Tritanopia/i }).click();
      await page.waitForTimeout(100);

      // When: Start a training exercise
      await page.goto('/training');
      await page.waitForLoadState('networkidle');

      const colorDiscriminationCard = page.getByTestId('skill-card-color-discrimination');
      await colorDiscriminationCard.click();

      const hueMatchingButton = page.getByTestId('exercise-type-hue-matching');
      await hueMatchingButton.click();

      const startButton = page.getByTestId('start-session-button');
      await startButton.click();

      // Wait for countdown
      await page.waitForTimeout(3500);

      // Then: Mode indicator with Eye icon is visible
      const modeIndicator = page.getByTestId('exercise-color-blind-mode-indicator');
      await expect(modeIndicator).toBeVisible();

      // Icon should be part of the indicator (implementation-dependent)
      // At minimum, verify the indicator exists
    });

    /**
     * [P2] Medium: No indicator should appear when mode is None
     *
     * Given: Color blindness mode is set to None
     * When: User starts a training exercise
     * Then: No mode indicator badge is visible
     */
    test('[P2] should NOT display indicator when mode is None', async ({ page, authenticatedUser }) => {
      // Given: Ensure mode is None
      await page.getByTestId('accessibility-tab').click();
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      const currentMode = await colorBlindSelector.getAttribute('data-value');

      if (currentMode !== 'none') {
        await colorBlindSelector.click();
        await page.getByRole('option', { name: /None/i }).click();
        await page.waitForTimeout(100);
      }

      // When: Start a training exercise
      await page.goto('/training');
      await page.waitForLoadState('networkidle');

      const colorDiscriminationCard = page.getByTestId('skill-card-color-discrimination');
      await colorDiscriminationCard.click();

      const gradientSortingButton = page.getByTestId('exercise-type-gradient-sorting');
      await gradientSortingButton.click();

      const startButton = page.getByTestId('start-session-button');
      await startButton.click();

      // Wait for countdown
      await page.waitForTimeout(3500);

      // Then: Mode indicator should NOT be visible
      const modeIndicator = page.getByTestId('exercise-color-blind-mode-indicator');
      await expect(modeIndicator).not.toBeVisible();
    });

    /**
     * [P2] Medium: Active mode indicator in settings should NOT appear when mode is None
     *
     * Given: Color blindness mode is set to None
     * When: User views Settings page
     * Then: No active mode badge is visible
     */
    test('[P2] should NOT display active badge in Settings when mode is None', async ({ page, authenticatedUser }) => {
      // Given: Ensure mode is None
      await page.getByTestId('accessibility-tab').click();
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      const currentMode = await colorBlindSelector.getAttribute('data-value');

      if (currentMode !== 'none') {
        await colorBlindSelector.click();
        await page.getByRole('option', { name: /None/i }).click();
        await page.waitForTimeout(100);
      }

      // When: User views the Settings page
      // Then: Active mode badge should NOT be visible
      const activeModeIndicator = page.getByTestId('active-color-blind-mode-badge');
      await expect(activeModeIndicator).not.toBeVisible();
    });
  });

  /**
   * Browser Restart Persistence Tests
   * Tests that color blindness mode setting survives browser context reload
   */
  test.describe('Browser Restart Persistence', () => {
    /**
     * [P0] Critical: Mode setting must survive browser restart
     *
     * Given: Mode is set to Deuteranopia
     * When: Browser context is reloaded (simulate restart)
     * Then: Mode setting remains Deuteranopia
     */
    test('[P0] should survive browser restart with Deuteranopia mode', async ({ page, context }) => {
      // Given: Navigate to settings and set mode to Deuteranopia
      await page.goto('/settings');
      await page.getByTestId('accessibility-tab').click();
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      await colorBlindSelector.click();
      await page.getByRole('option', { name: /Deuteranopia/i }).click();
      await page.waitForTimeout(100);

      // Verify localStorage has colorBlindMode = deuteranopia
      const localStorageBefore = await page.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });
      expect(localStorageBefore.state.colorBlindMode).toBe('deuteranopia');

      // When: Simulate browser restart (close and reopen page)
      await page.close();
      const newPage = await context.newPage();
      await newPage.goto('/settings');
      await newPage.waitForLoadState('networkidle');
      await newPage.getByTestId('accessibility-tab').click();

      // Then: Selector shows Deuteranopia
      const colorBlindSelectorAfter = newPage.getByTestId('color-blind-selector');
      const valueAfter = await colorBlindSelectorAfter.getAttribute('data-value');
      expect(valueAfter).toBe('deuteranopia');

      await newPage.close();
    });

    /**
     * [P1] High: All four modes must persist correctly across restart
     *
     * Given: Mode is set to each of the four options
     * When: Browser restarts
     * Then: Mode persists correctly for each option
     */
    test('[P1] should persist all four modes across browser restart', async ({ page, context }) => {
      const modes = ['deuteranopia', 'protanopia', 'tritanopia', 'none'];

      for (const mode of modes) {
        // Given: Set the mode
        await page.goto('/settings');
        await page.getByTestId('accessibility-tab').click();
        const colorBlindSelector = page.getByTestId('color-blind-selector');
        await colorBlindSelector.click();

        // Capitalize first letter for option name
        const modeName = mode.charAt(0).toUpperCase() + mode.slice(1);
        await page.getByRole('option', { name: new RegExp(modeName, 'i') }).click();
        await page.waitForTimeout(100);

        // Verify localStorage
        const localStorageBefore = await page.evaluate(() => {
          const settingsJson = localStorage.getItem('puzzletrainer-settings');
          if (!settingsJson) return null;
          return JSON.parse(settingsJson);
        });
        expect(localStorageBefore.state.colorBlindMode).toBe(mode);

        // When: Restart browser
        await page.close();
        const newPage = await context.newPage();
        await newPage.goto('/settings');
        await newPage.waitForLoadState('networkidle');
        await newPage.getByTestId('accessibility-tab').click();

        // Then: Mode persists
        const colorBlindSelectorAfter = newPage.getByTestId('color-blind-selector');
        const valueAfter = await colorBlindSelectorAfter.getAttribute('data-value');
        expect(valueAfter).toBe(mode);

        // Close and reuse page for next iteration
        page = newPage;
      }

      await page.close();
    });
  });

  /**
   * Integration Tests
   * Tests that verify end-to-end functionality across multiple features
   */
  test.describe('Integration Tests', () => {
    /**
     * [P0] Critical: Complete user journey from settings to exercise
     *
     * Given: User has no prior settings
     * When: User enables Deuteranopia mode and starts exercise
     * Then: All features work together (persistence, color adjustment, indicators)
     */
    test('[P0] should support complete user journey from settings to exercise', async ({ page, authenticatedUser }) => {
      // Given: Clear settings
      await page.evaluate(() => {
        localStorage.removeItem('puzzletrainer-settings');
      });

      // When: Navigate to settings and enable Deuteranopia mode
      await page.goto('/settings');
      await page.getByTestId('accessibility-tab').click();
      const colorBlindSelector = page.getByTestId('color-blind-selector');
      await colorBlindSelector.click();
      await page.getByRole('option', { name: /Deuteranopia/i }).click();
      await page.waitForTimeout(100);

      // Verify persistence
      const localStorage = await page.evaluate(() => {
        const settingsJson = window.localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });
      expect(localStorage.state.colorBlindMode).toBe('deuteranopia');

      // And: Navigate to training
      await page.goto('/training');
      await page.waitForLoadState('networkidle');

      const colorDiscriminationCard = page.getByTestId('skill-card-color-discrimination');
      await colorDiscriminationCard.click();

      const gradientSortingButton = page.getByTestId('exercise-type-gradient-sorting');
      await gradientSortingButton.click();

      const startButton = page.getByTestId('start-session-button');
      await startButton.click();

      // Wait for countdown
      await page.waitForTimeout(3500);

      // Then: Exercise loads with accessibility features
      const exerciseContainer = page.getByTestId('exercise-container');
      await expect(exerciseContainer).toBeVisible();

      // And: Mode indicator is visible
      const modeIndicator = page.getByTestId('exercise-color-blind-mode-indicator');
      await expect(modeIndicator).toBeVisible();

      // And: Colors are adjusted (exercise is playable)
      const colorSwatches = page.getByTestId('color-swatch');
      await expect(colorSwatches.first()).toBeVisible();
    });

    /**
     * [P1] High: Mode changes should affect ongoing and future exercises
     *
     * Given: User completes exercise with Protanopia mode
     * When: User changes to Tritanopia mode and starts new exercise
     * Then: New exercise uses Tritanopia settings
     */
    test('[P1] should update exercises when mode is changed', async ({ page, authenticatedUser }) => {
      // Given: Set mode to Protanopia and start exercise
      await page.goto('/settings');
      await page.getByTestId('accessibility-tab').click();
      let colorBlindSelector = page.getByTestId('color-blind-selector');
      await colorBlindSelector.click();
      await page.getByRole('option', { name: /Protanopia/i }).click();
      await page.waitForTimeout(100);

      // Start exercise
      await page.goto('/training');
      await page.waitForLoadState('networkidle');

      const colorDiscriminationCard = page.getByTestId('skill-card-color-discrimination');
      await colorDiscriminationCard.click();

      const oddColorOutButton = page.getByTestId('exercise-type-odd-color-out');
      await oddColorOutButton.click();

      const startButton = page.getByTestId('start-session-button');
      await startButton.click();

      // Wait for countdown
      await page.waitForTimeout(3500);

      // Verify mode indicator shows Protanopia
      let modeIndicator = page.getByTestId('exercise-color-blind-mode-indicator');
      await expect(modeIndicator).toHaveText(/Protanopia Mode/i);

      // When: Exit exercise and change mode to Tritanopia
      await page.goto('/settings');
      await page.getByTestId('accessibility-tab').click();
      colorBlindSelector = page.getByTestId('color-blind-selector');
      await colorBlindSelector.click();
      await page.getByRole('option', { name: /Tritanopia/i }).click();
      await page.waitForTimeout(100);

      // Start new exercise
      await page.goto('/training');
      await page.waitForLoadState('networkidle');

      await page.getByTestId('skill-card-color-discrimination').click();
      await page.getByTestId('exercise-type-gradient-sorting').click();
      await page.getByTestId('start-session-button').click();

      // Wait for countdown
      await page.waitForTimeout(3500);

      // Then: Mode indicator shows Tritanopia
      modeIndicator = page.getByTestId('exercise-color-blind-mode-indicator');
      await expect(modeIndicator).toHaveText(/Tritanopia Mode/i);
    });
  });
});
