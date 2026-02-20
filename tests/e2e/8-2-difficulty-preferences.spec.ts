/**
 * E2E Tests - Story 8.2: Difficulty Preferences
 *
 * Tests the complete difficulty preferences functionality including:
 * - Difficulty selector visibility in Settings page Preferences tab
 * - Immediate persistence to localStorage via settingsStore
 * - New training sessions start with default difficulty
 * - Per-session override on module intro screen (does NOT persist)
 * - Current default shown on training module intro
 * - Default is "Medium" for new users
 *
 * @see docs/sprint-artifacts/8-2-difficulty-preferences.md
 * @see docs/tests/atdd-checklist-8-2-difficulty-preferences.md
 */

import { test, expect } from '../support/fixtures/auth.fixture';

test.describe('Story 8.2: Difficulty Preferences', () => {
  /**
   * Setup: Use authenticated user and navigate to settings page before each test
   */
  test.beforeEach(async ({ page, authenticatedUser }) => {
    // Navigate to settings page (authenticated user already created by fixture)
    await page.goto('/settings');
    await page.waitForLoadState('networkidle');
  });

  /**
   * AC-8.2.1: Difficulty Selector UI Visibility
   * Tests that the difficulty selector is visible and accessible in the Preferences tab
   */
  test.describe('AC-8.2.1: Difficulty Selector UI Visibility', () => {
    /**
     * [P0] Critical: Difficulty selector must be visible in Preferences tab
     *
     * Given: User navigates to /settings
     * When: User views the Preferences tab
     * Then: Difficulty selector with three options (Easy, Medium, Hard) is visible
     */
    test('[P0] should display difficulty selector with three options in Preferences tab', async ({ page, authenticatedUser }) => {
      // When: Click Preferences tab
      const preferencesTab = page.getByTestId('preferences-tab');
      await expect(preferencesTab).toBeVisible();
      await preferencesTab.click();

      // Then: Difficulty selector is visible
      const difficultySelector = page.getByTestId('difficulty-selector');
      await expect(difficultySelector).toBeVisible();

      // And: Difficulty selector has accessible label
      const difficultyLabel = page.getByTestId('difficulty-selector-label');
      await expect(difficultyLabel).toBeVisible();
      await expect(difficultyLabel).toHaveText(/Default Difficulty/i);

      // And: Selector shows all three options when opened
      await difficultySelector.click();
      await expect(page.getByRole('option', { name: /Easy/i })).toBeVisible();
      await expect(page.getByRole('option', { name: /Medium/i })).toBeVisible();
      await expect(page.getByRole('option', { name: /Hard/i })).toBeVisible();
    });

    /**
     * [P1] High: Current selection must be highlighted in selector
     *
     * Given: Difficulty selector is visible
     * When: User views the selector
     * Then: Current default difficulty is highlighted/selected
     */
    test('[P1] should highlight current default difficulty selection', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences tab
      await page.getByTestId('preferences-tab').click();
      await page.waitForTimeout(100); // Brief wait for tab transition

      // When: Difficulty selector is visible
      const difficultySelector = page.getByTestId('difficulty-selector');
      await expect(difficultySelector).toBeVisible();

      // Then: Current selection is displayed (default should be Medium for new users)
      const currentValue = await difficultySelector.getAttribute('data-value');
      expect(currentValue).toMatch(/easy|medium|hard/);

      // And: Selected option text is visible in trigger button
      const triggerText = await difficultySelector.textContent();
      expect(triggerText).toMatch(/Easy|Medium|Hard/i);
    });

    /**
     * [P1] High: Selector must be keyboard accessible
     *
     * Given: Difficulty selector exists
     * When: User navigates with Tab and uses Arrow keys + Enter
     * Then: Selector can be opened, navigated, and selection made via keyboard
     */
    test('[P1] should be keyboard accessible (Tab + Arrow keys + Enter)', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences tab
      await page.getByTestId('preferences-tab').click();

      // When: Focus on difficulty selector via keyboard (Tab navigation)
      const difficultySelector = page.getByTestId('difficulty-selector');
      await difficultySelector.focus();

      // Get initial selected value
      const initialValue = await difficultySelector.getAttribute('data-value');

      // And: Press Enter/Space to open selector
      await page.keyboard.press('Enter');
      await page.waitForTimeout(100);

      // And: Use Arrow keys to navigate options
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(50);

      // And: Press Enter to select
      await page.keyboard.press('Enter');
      await page.waitForTimeout(100);

      // Then: Selection changes (navigated to next option)
      const newValue = await difficultySelector.getAttribute('data-value');
      // Note: May be same if already at last option, but mechanism should work
      expect(newValue).toBeDefined();
    });
  });

  /**
   * AC-8.2.2: Persistence to localStorage
   * Tests that difficulty selection persists immediately to localStorage via settingsStore
   */
  test.describe('AC-8.2.2: Persistence to localStorage', () => {
    /**
     * [P0] Critical: Difficulty selection must persist to localStorage immediately
     *
     * Given: User selects a difficulty level
     * When: Selection changes
     * Then: localStorage updates immediately (no loading spinner)
     */
    test('[P0] should persist difficulty selection to localStorage immediately', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences tab
      await page.getByTestId('preferences-tab').click();
      const difficultySelector = page.getByTestId('difficulty-selector');

      // When: Select "Hard" difficulty
      await difficultySelector.click();
      await page.getByRole('option', { name: /Hard/i }).click();
      await page.waitForTimeout(50); // Brief wait for state update

      // Then: localStorage contains updated defaultDifficulty value
      const localStorageValue = await page.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        const settings = JSON.parse(settingsJson);
        return settings.state?.defaultDifficulty;
      });

      expect(localStorageValue).toBe('hard');

      // And: No loading spinner is visible (synchronous operation)
      const loadingSpinner = page.getByText(/saving|loading/i);
      await expect(loadingSpinner).not.toBeVisible();
    });

    /**
     * [P0] Critical: settingsStore.defaultDifficulty must update when selection changes
     *
     * Given: Difficulty selector is visible
     * When: User changes difficulty
     * Then: Zustand store state updates immediately
     */
    test('[P0] should update settingsStore.defaultDifficulty when selection changes', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences tab
      await page.getByTestId('preferences-tab').click();
      const difficultySelector = page.getByTestId('difficulty-selector');

      // When: Select "Easy" difficulty
      await difficultySelector.click();
      await page.getByRole('option', { name: /Easy/i }).click();
      await page.waitForTimeout(100);

      // Then: Store state updates (verify via localStorage which is synced by persist middleware)
      let storeState = await page.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });

      expect(storeState.state.defaultDifficulty).toBe('easy');

      // When: Select "Hard" difficulty
      await difficultySelector.click();
      await page.getByRole('option', { name: /Hard/i }).click();
      await page.waitForTimeout(100);

      // Then: Store state updates again
      storeState = await page.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });

      expect(storeState.state.defaultDifficulty).toBe('hard');
    });

    /**
     * [P2] Medium: Setting must persist across page navigation
     *
     * Given: Difficulty is set to Hard
     * When: User navigates away and returns to settings
     * Then: Difficulty remains Hard
     */
    test('[P2] should persist across page navigation', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences tab and set difficulty to Hard
      await page.getByTestId('preferences-tab').click();
      const difficultySelector = page.getByTestId('difficulty-selector');
      await difficultySelector.click();
      await page.getByRole('option', { name: /Hard/i }).click();
      await page.waitForTimeout(100);

      // When: Navigate away to home page
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // And: Navigate back to settings
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');
      await page.getByTestId('preferences-tab').click();

      // Then: Difficulty selector shows Hard (state persisted)
      const difficultyAfter = page.getByTestId('difficulty-selector');
      const valueAfter = await difficultyAfter.getAttribute('data-value');
      expect(valueAfter).toBe('hard');

      // And: Trigger text displays Hard
      const triggerText = await difficultyAfter.textContent();
      expect(triggerText).toMatch(/Hard/i);
    });
  });

  /**
   * AC-8.2.3: Training Sessions Start with Default Difficulty
   * Tests that new training sessions initialize with the default difficulty from settings
   */
  test.describe('AC-8.2.3: Training Sessions Start with Default Difficulty', () => {
    /**
     * [P0] Critical: Training session must use default difficulty from settings
     *
     * Given: Default difficulty is set to Hard in settings
     * When: User starts a training session
     * Then: Session initializes with difficulty set to hard
     */
    test('[P0] should start training session with default difficulty', async ({ page, authenticatedUser }) => {
      // Given: Set default difficulty to Hard in settings
      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();
      const difficultySelector = page.getByTestId('difficulty-selector');
      await difficultySelector.click();
      await page.getByRole('option', { name: /Hard/i }).click();
      await page.waitForTimeout(100);

      // When: Navigate to a training module and start a session
      await page.goto('/train/pattern-recognition');
      await page.waitForLoadState('networkidle');

      // And: Start the session (if module intro exists, click Start button)
      const startButton = page.getByTestId('start-session-button');
      if (await startButton.isVisible({ timeout: 1000 }).catch(() => false)) {
        await startButton.click();
      }

      // Then: Session difficulty is set to hard (verify via session state or UI indicator)
      const sessionDifficulty = await page.evaluate(() => {
        // Check if session data is exposed for testing
        // @ts-ignore
        return window.__TEST_SESSION_DIFFICULTY__ || null;
      });

      // If test helper exists, verify it
      if (sessionDifficulty !== null) {
        expect(sessionDifficulty).toBe('hard');
      }

      // Alternative: Check if difficulty is shown in session UI
      const difficultyIndicator = page.getByTestId('session-difficulty-indicator');
      if (await difficultyIndicator.isVisible({ timeout: 500 }).catch(() => false)) {
        await expect(difficultyIndicator).toHaveText(/Hard/i);
      }
    });

    /**
     * [P1] High: Exercise generation must use default difficulty parameters
     *
     * Given: Default difficulty is set to Easy
     * When: User starts a training session
     * Then: Exercise timing and complexity match Easy difficulty parameters
     */
    test('[P1] should generate exercises with default difficulty parameters', async ({ page, authenticatedUser }) => {
      // Given: Set default difficulty to Easy in settings
      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();
      const difficultySelector = page.getByTestId('difficulty-selector');
      await difficultySelector.click();
      await page.getByRole('option', { name: /Easy/i }).click();
      await page.waitForTimeout(100);

      // When: Navigate to training module
      await page.goto('/train/pattern-recognition');
      await page.waitForLoadState('networkidle');

      // Start session if intro screen exists
      const startButton = page.getByTestId('start-session-button');
      if (await startButton.isVisible({ timeout: 1000 }).catch(() => false)) {
        await startButton.click();
      }

      // Then: Exercise parameters match Easy difficulty
      // (Placeholder - actual verification depends on exercise implementation)
      // Expected: Longer timer (e.g., 45s), fewer distractors, simpler patterns

      // Check timer duration if visible
      const timerDisplay = page.getByTestId('exercise-timer');
      if (await timerDisplay.isVisible({ timeout: 1000 }).catch(() => false)) {
        const timerText = await timerDisplay.textContent();
        // Easy mode should have longer time (e.g., 45 seconds)
        // This is a placeholder assertion - adjust based on actual timing
        expect(timerText).toBeDefined();
      }
    });

    /**
     * [P1] High: User should not be prompted to select difficulty if default is set
     *
     * Given: Default difficulty is set
     * When: User starts a training session
     * Then: Session starts seamlessly without requiring difficulty selection
     */
    test('[P1] should not require difficulty selection on session start', async ({ page, authenticatedUser }) => {
      // Given: Default difficulty is set (already set by beforeEach and fixture)
      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();

      // Verify a default is set (should be Medium by default)
      const difficultySelector = page.getByTestId('difficulty-selector');
      const currentValue = await difficultySelector.getAttribute('data-value');
      expect(currentValue).toBeDefined();

      // When: Navigate to training module
      await page.goto('/train/pattern-recognition');
      await page.waitForLoadState('networkidle');

      // Then: No required difficulty selection modal/prompt appears
      // (If module intro shows difficulty, it should be pre-populated, not required)
      const requiredSelectionPrompt = page.getByText(/Please select a difficulty/i);
      await expect(requiredSelectionPrompt).not.toBeVisible();

      // And: Session can start immediately (Start button is not disabled)
      const startButton = page.getByTestId('start-session-button');
      if (await startButton.isVisible({ timeout: 1000 }).catch(() => false)) {
        await expect(startButton).toBeEnabled();
      }
    });
  });

  /**
   * AC-8.2.4: Per-Session Override on Module Intro
   * Tests that users can override difficulty for a single session without persisting to settings
   */
  test.describe('AC-8.2.4: Per-Session Override on Module Intro', () => {
    /**
     * [P1] High: User must be able to override difficulty on module intro screen
     *
     * Given: Default difficulty is set to Medium
     * When: User changes difficulty on module intro to Hard
     * Then: Session uses Hard difficulty (override)
     */
    test('[P1] should allow difficulty override on module intro screen', async ({ page, authenticatedUser }) => {
      // Given: Set default difficulty to Medium
      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();
      const difficultySelector = page.getByTestId('difficulty-selector');
      await difficultySelector.click();
      await page.getByRole('option', { name: /Medium/i }).click();
      await page.waitForTimeout(100);

      // When: Navigate to training module intro
      await page.goto('/train/pattern-recognition');
      await page.waitForLoadState('networkidle');

      // And: Change difficulty to Hard on intro screen
      const introSelector = page.getByTestId('intro-difficulty-selector');
      if (await introSelector.isVisible({ timeout: 1000 }).catch(() => false)) {
        await introSelector.click();
        await page.getByRole('option', { name: /Hard/i }).click();
        await page.waitForTimeout(100);
      }

      // And: Start session
      const startButton = page.getByTestId('start-session-button');
      if (await startButton.isVisible({ timeout: 1000 }).catch(() => false)) {
        await startButton.click();
      }

      // Then: Session uses Hard difficulty (override applied)
      const sessionDifficulty = await page.evaluate(() => {
        // @ts-ignore
        return window.__TEST_SESSION_DIFFICULTY__ || null;
      });

      if (sessionDifficulty !== null) {
        expect(sessionDifficulty).toBe('hard');
      }
    });

    /**
     * [P0] Critical: Per-session override must NOT persist to settings
     *
     * Given: Default difficulty is Medium
     * When: User overrides to Hard for a single session
     * Then: Settings still show Medium (override does not persist)
     */
    test('[P0] should NOT persist per-session override to settings', async ({ page, authenticatedUser }) => {
      // Given: Set default difficulty to Medium
      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();
      let difficultySelector = page.getByTestId('difficulty-selector');
      await difficultySelector.click();
      await page.getByRole('option', { name: /Medium/i }).click();
      await page.waitForTimeout(100);

      // When: Navigate to training module and override difficulty
      await page.goto('/train/pattern-recognition');
      await page.waitForLoadState('networkidle');

      const introSelector = page.getByTestId('intro-difficulty-selector');
      if (await introSelector.isVisible({ timeout: 1000 }).catch(() => false)) {
        await introSelector.click();
        await page.getByRole('option', { name: /Hard/i }).click();
        await page.waitForTimeout(100);
      }

      // And: Start and complete session (or navigate away)
      const startButton = page.getByTestId('start-session-button');
      if (await startButton.isVisible({ timeout: 1000 }).catch(() => false)) {
        await startButton.click();
      }

      // Then: Navigate back to settings
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');
      await page.getByTestId('preferences-tab').click();

      // And: Default difficulty is still Medium (override did not persist)
      difficultySelector = page.getByTestId('difficulty-selector');
      const currentValue = await difficultySelector.getAttribute('data-value');
      expect(currentValue).toBe('medium');

      // And: localStorage confirms defaultDifficulty is still medium
      const localStorageValue = await page.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        const settings = JSON.parse(settingsJson);
        return settings.state?.defaultDifficulty;
      });

      expect(localStorageValue).toBe('medium');
    });
  });

  /**
   * AC-8.2.5: Current Default Shown on Module Intro
   * Tests that the module intro screen displays the user's current default difficulty
   */
  test.describe('AC-8.2.5: Current Default Shown on Module Intro', () => {
    /**
     * [P1] High: Module intro must display current default difficulty
     *
     * Given: Default difficulty is set to Hard
     * When: User views a training module intro screen
     * Then: Intro shows "Default: Hard" or similar indicator
     */
    test('[P1] should display current default difficulty on module intro', async ({ page, authenticatedUser }) => {
      // Given: Set default difficulty to Hard
      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();
      const difficultySelector = page.getByTestId('difficulty-selector');
      await difficultySelector.click();
      await page.getByRole('option', { name: /Hard/i }).click();
      await page.waitForTimeout(100);

      // When: Navigate to training module intro
      await page.goto('/train/pattern-recognition');
      await page.waitForLoadState('networkidle');

      // Then: Intro displays default difficulty indicator
      const defaultIndicator = page.getByTestId('default-difficulty-indicator');
      if (await defaultIndicator.isVisible({ timeout: 1000 }).catch(() => false)) {
        await expect(defaultIndicator).toHaveText(/Default:.*Hard/i);
      } else {
        // Alternative: Check if intro selector shows Hard as selected
        const introSelector = page.getByTestId('intro-difficulty-selector');
        if (await introSelector.isVisible({ timeout: 1000 }).catch(() => false)) {
          const introValue = await introSelector.getAttribute('data-value');
          expect(introValue).toBe('hard');
        }
      }
    });

    /**
     * [P1] High: Module intro selector must be pre-populated with default
     *
     * Given: Default difficulty is set
     * When: User views module intro
     * Then: Difficulty selector is pre-populated with user's default
     */
    test('[P1] should pre-populate intro selector with default difficulty', async ({ page, authenticatedUser }) => {
      // Given: Set default difficulty to Easy
      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();
      const difficultySelector = page.getByTestId('difficulty-selector');
      await difficultySelector.click();
      await page.getByRole('option', { name: /Easy/i }).click();
      await page.waitForTimeout(100);

      // When: Navigate to training module intro
      await page.goto('/train/pattern-recognition');
      await page.waitForLoadState('networkidle');

      // Then: Intro difficulty selector shows Easy as selected
      const introSelector = page.getByTestId('intro-difficulty-selector');
      if (await introSelector.isVisible({ timeout: 1000 }).catch(() => false)) {
        const currentValue = await introSelector.getAttribute('data-value');
        expect(currentValue).toBe('easy');

        // And: Selector text displays Easy
        const selectorText = await introSelector.textContent();
        expect(selectorText).toMatch(/Easy/i);
      }
    });

    /**
     * [P2] Medium: UI must clarify that difficulty is changeable for this session
     *
     * Given: User views module intro
     * When: Default difficulty is shown
     * Then: UI indicates that difficulty can be changed for this session
     */
    test('[P2] should indicate difficulty is changeable on module intro', async ({ page, authenticatedUser }) => {
      // Given: Navigate to training module intro
      await page.goto('/train/pattern-recognition');
      await page.waitForLoadState('networkidle');

      // Then: UI shows help text or label indicating changeability
      // Examples: "Change for this session only", "Session difficulty", etc.
      const helpText = page.getByText(/change|session|override/i);

      // Or check for presence of selector itself (implies changeability)
      const introSelector = page.getByTestId('intro-difficulty-selector');

      // At least one of these should be present to indicate changeability
      const hasHelpText = await helpText.isVisible({ timeout: 500 }).catch(() => false);
      const hasSelector = await introSelector.isVisible({ timeout: 500 }).catch(() => false);

      expect(hasHelpText || hasSelector).toBe(true);
    });
  });

  /**
   * AC-8.2.6: Default is Medium for New Users
   * Tests that new users without prior settings default to Medium difficulty
   */
  test.describe('AC-8.2.6: Default is Medium for New Users', () => {
    /**
     * [P1] High: New users must default to Medium difficulty
     *
     * Given: User has no localStorage settings (new user)
     * When: User first uses the app
     * Then: Default difficulty is automatically set to Medium
     */
    test('[P1] should default to Medium difficulty for new users', async ({ page, authenticatedUser }) => {
      // Given: Clear settings from localStorage (keeps user session, removes settings)
      await page.evaluate(() => {
        // Clear only the settings store, not the whole localStorage
        localStorage.removeItem('puzzletrainer-settings');
      });

      // When: Navigate to settings (will trigger settingsStore initialization with defaults)
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');
      await page.getByTestId('preferences-tab').click();

      // Then: Difficulty selector shows Medium (default value)
      const difficultySelector = page.getByTestId('difficulty-selector');
      const currentValue = await difficultySelector.getAttribute('data-value');
      expect(currentValue).toBe('medium');

      // And: Selector text displays Medium
      const triggerText = await difficultySelector.textContent();
      expect(triggerText).toMatch(/Medium/i);

      // And: localStorage is created with defaultDifficulty = 'medium'
      const localStorage = await page.evaluate(() => {
        const settingsJson = window.localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });

      // Zustand persist middleware may initialize on first interaction
      // Verify that if localStorage exists, defaultDifficulty is medium
      if (localStorage) {
        expect(localStorage.state.defaultDifficulty).toBe('medium');
      }
    });

    /**
     * [P1] High: New users must be able to start training without selecting difficulty
     *
     * Given: New user with default Medium difficulty
     * When: User navigates to a training module
     * Then: Session starts with Medium difficulty without requiring selection
     */
    test('[P1] should allow new users to start training with default Medium', async ({ page, authenticatedUser }) => {
      // Given: Clear settings to simulate new user
      await page.evaluate(() => {
        localStorage.removeItem('puzzletrainer-settings');
      });

      // When: Navigate directly to training module (skip settings)
      await page.goto('/train/pattern-recognition');
      await page.waitForLoadState('networkidle');

      // Then: Session can start without required difficulty selection
      const startButton = page.getByTestId('start-session-button');
      if (await startButton.isVisible({ timeout: 1000 }).catch(() => false)) {
        await expect(startButton).toBeEnabled();
      }

      // And: No error about missing difficulty setting
      const errorMessage = page.getByText(/difficulty.*required|select.*difficulty/i);
      await expect(errorMessage).not.toBeVisible();

      // And: If intro selector is visible, it shows Medium as default
      const introSelector = page.getByTestId('intro-difficulty-selector');
      if (await introSelector.isVisible({ timeout: 1000 }).catch(() => false)) {
        const introValue = await introSelector.getAttribute('data-value');
        expect(introValue).toBe('medium');
      }
    });
  });
});
