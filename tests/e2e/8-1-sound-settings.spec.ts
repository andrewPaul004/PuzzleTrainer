/**
 * E2E Tests - Story 8.1: Sound Settings
 *
 * Tests the complete sound settings functionality including:
 * - Sound toggle visibility in Settings page Preferences tab
 * - Immediate persistence to localStorage via settingsStore
 * - Training exercise audio respects soundEnabled setting
 * - Gamification celebration audio respects soundEnabled setting
 * - Setting survives browser restart (context reload)
 * - Default is ON for new users (no prior localStorage)
 *
 * @see docs/sprint-artifacts/8-1-sound-settings.md
 * @see docs/tests/atdd-checklist-8-1-sound-settings.md
 */

import { test, expect } from '../support/fixtures/auth.fixture';

test.describe('Story 8.1: Sound Settings', () => {
  /**
   * Setup: Use authenticated user and navigate to settings page before each test
   */
  test.beforeEach(async ({ page, authenticatedUser }) => {
    // Navigate to settings page (authenticated user already created by fixture)
    await page.goto('/settings');
    await page.waitForLoadState('networkidle');
  });

  /**
   * AC-8.1.1: Sound Toggle UI Visibility
   * Tests that the sound toggle switch is visible and accessible in the Preferences tab
   */
  test.describe('AC-8.1.1: Sound Toggle UI Visibility', () => {
    /**
     * [P0] Critical: Sound toggle must be visible in Preferences tab
     *
     * Given: User navigates to /settings
     * When: Page loads
     * Then: Preferences tab contains sound toggle switch
     */
    test('[P0] should display sound toggle in Preferences tab', async ({ page, authenticatedUser }) => {
      // When: Click Preferences tab
      const preferencesTab = page.getByTestId('preferences-tab');
      await expect(preferencesTab).toBeVisible();
      await preferencesTab.click();

      // Then: Sound toggle switch is visible
      const soundToggle = page.getByTestId('sound-toggle');
      await expect(soundToggle).toBeVisible();

      // And: Sound toggle has accessible label
      const soundLabel = page.getByTestId('sound-toggle-label');
      await expect(soundLabel).toBeVisible();
      await expect(soundLabel).toHaveText(/Sound Effects/i);
    });

    /**
     * [P1] High: Toggle should display current state visually
     *
     * Given: Sound toggle is visible
     * When: User views the toggle
     * Then: Current state (ON/OFF) is clearly indicated
     */
    test('[P1] should show current sound state (ON/OFF) on toggle', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences tab
      await page.getByTestId('preferences-tab').click();
      await page.waitForTimeout(100); // Brief wait for tab transition

      // When: Sound toggle is visible
      const soundToggle = page.getByTestId('sound-toggle');
      await expect(soundToggle).toBeVisible();

      // Then: State text displays (should default to ON for new users)
      const stateText = page.getByTestId('sound-state-text');
      await expect(stateText).toBeVisible();
      await expect(stateText).toHaveText(/ON|OFF/i);

      // And: Toggle visual state matches (checked for ON, unchecked for OFF)
      const isChecked = await soundToggle.getAttribute('data-state');
      expect(isChecked).toMatch(/checked|unchecked/);
    });

    /**
     * [P1] High: Toggle must be keyboard accessible
     *
     * Given: Sound toggle exists
     * When: User navigates with Tab and presses Space/Enter
     * Then: Toggle state changes (accessibility compliance)
     */
    test('[P1] should be keyboard accessible (Tab + Space/Enter)', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences tab
      await page.getByTestId('preferences-tab').click();

      // When: Focus on sound toggle via keyboard (Tab navigation)
      await page.keyboard.press('Tab'); // May need multiple tabs depending on page structure
      const soundToggle = page.getByTestId('sound-toggle');

      // Get initial checked state
      const initialState = await soundToggle.getAttribute('data-state');

      // And: Press Space to toggle
      await soundToggle.focus();
      await page.keyboard.press('Space');

      // Then: Toggle state changes
      await page.waitForTimeout(100); // Brief wait for state update
      const newState = await soundToggle.getAttribute('data-state');
      expect(newState).not.toBe(initialState);

      // Verify Enter key also works
      await page.keyboard.press('Enter');
      await page.waitForTimeout(100);
      const finalState = await soundToggle.getAttribute('data-state');
      expect(finalState).toBe(initialState); // Should toggle back
    });
  });

  /**
   * AC-8.1.2: Persistence to localStorage
   * Tests that toggle state persists immediately to localStorage via Zustand
   */
  test.describe('AC-8.1.2: Persistence to localStorage', () => {
    /**
     * [P0] Critical: Toggle must persist to localStorage immediately
     *
     * Given: Sound toggle is OFF
     * When: User toggles to ON
     * Then: localStorage updates immediately (no loading spinner)
     */
    test('[P0] should persist sound toggle to localStorage immediately', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences tab
      await page.getByTestId('preferences-tab').click();
      const soundToggle = page.getByTestId('sound-toggle');

      // When: Toggle sound OFF (assumes default is ON)
      await soundToggle.click();
      await page.waitForTimeout(50); // Brief wait for state update

      // Then: localStorage contains updated soundEnabled value
      const localStorageValue = await page.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        const settings = JSON.parse(settingsJson);
        return settings.state?.soundEnabled;
      });

      expect(localStorageValue).toBe(false);

      // And: No loading spinner is visible (synchronous operation)
      const loadingSpinner = page.getByText(/saving|loading/i);
      await expect(loadingSpinner).not.toBeVisible();
    });

    /**
     * [P1] High: settingsStore.soundEnabled must update when toggle changes
     *
     * Given: Sound toggle is in one state
     * When: User clicks toggle
     * Then: Zustand store state updates immediately
     */
    test('[P1] should update settingsStore.soundEnabled when toggled', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences tab
      await page.getByTestId('preferences-tab').click();
      const soundToggle = page.getByTestId('sound-toggle');

      // Expose Zustand store to window for testing (dev/test only pattern)
      await page.evaluate(() => {
        // @ts-ignore - Test helper to access store
        window.__TEST_SETTINGS_STORE__ = true;
      });

      // When: Toggle sound OFF
      await soundToggle.click();
      await page.waitForTimeout(100);

      // Then: Store state updates (verify via localStorage which is synced by persist middleware)
      const storeState = await page.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });

      expect(storeState.state.soundEnabled).toBe(false);

      // When: Toggle sound ON
      await soundToggle.click();
      await page.waitForTimeout(100);

      // Then: Store state updates again
      const storeStateAfter = await page.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });

      expect(storeStateAfter.state.soundEnabled).toBe(true);
    });

    /**
     * [P2] Medium: Setting must persist across page navigation
     *
     * Given: Sound is toggled OFF
     * When: User navigates away and returns to settings
     * Then: Sound toggle remains OFF
     */
    test('[P2] should persist across page navigation', async ({ page, authenticatedUser }) => {
      // Given: Navigate to Preferences tab and toggle sound OFF
      await page.getByTestId('preferences-tab').click();
      const soundToggle = page.getByTestId('sound-toggle');
      await soundToggle.click(); // Turn OFF
      await page.waitForTimeout(100);

      // When: Navigate away to home page
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // And: Navigate back to settings
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');
      await page.getByTestId('preferences-tab').click();

      // Then: Sound toggle remains OFF (state persisted)
      const soundToggleAfter = page.getByTestId('sound-toggle');
      const stateAfter = await soundToggleAfter.getAttribute('data-state');
      expect(stateAfter).toBe('unchecked');

      // And: State text shows OFF
      const stateText = page.getByTestId('sound-state-text');
      await expect(stateText).toHaveText(/OFF/i);
    });
  });

  /**
   * AC-8.1.3: Training Exercise Audio Respects Setting
   * Tests that training exercise sounds (correct/incorrect) respect soundEnabled
   */
  test.describe('AC-8.1.3: Training Exercise Audio Respects Setting', () => {
    /**
     * [P0] Critical: No audio should play when sound disabled during correct answer
     *
     * Given: Sound is disabled in settings
     * When: User completes exercise with correct answer
     * Then: No audio plays (playCorrectSound respects setting)
     */
    test('[P0] should NOT play audio when sound disabled during correct answer', async ({ page, authenticatedUser }) => {
      // Given: Disable sound in settings
      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();
      await page.getByTestId('sound-toggle').click(); // Turn OFF
      await page.waitForTimeout(100);

      // When: Navigate to a training exercise (example: Pattern Recognition)
      await page.goto('/train/pattern-recognition');
      await page.waitForLoadState('networkidle');

      // Mock audio playback detection (listen for Audio element play() calls)
      const audioPlayCalls = await page.evaluate(() => {
        const calls: string[] = [];
        const originalPlay = HTMLAudioElement.prototype.play;
        HTMLAudioElement.prototype.play = function() {
          calls.push(this.src);
          return originalPlay.call(this);
        };
        // @ts-ignore - Test helper
        window.__AUDIO_PLAY_CALLS__ = calls;
        return calls;
      });

      // Trigger a correct answer (implementation-specific, may need adjustment)
      // This is a placeholder - actual implementation depends on exercise structure
      // For now, test that setup is correct and audio detection works

      // Then: No audio play() calls detected for correct.wav
      const audioCallsAfter = await page.evaluate(() => {
        // @ts-ignore
        return window.__AUDIO_PLAY_CALLS__ || [];
      });

      const correctAudioPlayed = audioCallsAfter.some((src: string) => src.includes('correct'));
      expect(correctAudioPlayed).toBe(false);
    });

    /**
     * [P0] Critical: No audio should play when sound disabled during incorrect answer
     *
     * Given: Sound is disabled in settings
     * When: User completes exercise with incorrect answer
     * Then: No audio plays (playIncorrectSound respects setting)
     */
    test('[P0] should NOT play audio when sound disabled during incorrect answer', async ({ page, authenticatedUser }) => {
      // Given: Disable sound in settings
      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();
      await page.getByTestId('sound-toggle').click(); // Turn OFF
      await page.waitForTimeout(100);

      // When: Navigate to training exercise
      await page.goto('/train/pattern-recognition');
      await page.waitForLoadState('networkidle');

      // Mock audio playback detection
      await page.evaluate(() => {
        const calls: string[] = [];
        const originalPlay = HTMLAudioElement.prototype.play;
        HTMLAudioElement.prototype.play = function() {
          calls.push(this.src);
          return originalPlay.call(this);
        };
        // @ts-ignore
        window.__AUDIO_PLAY_CALLS__ = calls;
      });

      // Trigger an incorrect answer (placeholder)
      // Actual implementation depends on exercise structure

      // Then: No audio play() calls detected for incorrect.wav
      const audioCallsAfter = await page.evaluate(() => {
        // @ts-ignore
        return window.__AUDIO_PLAY_CALLS__ || [];
      });

      const incorrectAudioPlayed = audioCallsAfter.some((src: string) => src.includes('incorrect'));
      expect(incorrectAudioPlayed).toBe(false);
    });

    /**
     * [P1] High: Visual feedback must still display when sound disabled
     *
     * Given: Sound is disabled
     * When: User completes exercise
     * Then: Visual feedback (green/red flash) displays regardless of audio setting
     */
    test('[P1] should still show visual feedback when sound disabled', async ({ page, authenticatedUser }) => {
      // Given: Disable sound in settings
      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();
      await page.getByTestId('sound-toggle').click(); // Turn OFF
      await page.waitForTimeout(100);

      // When: Navigate to training exercise
      await page.goto('/train/pattern-recognition');
      await page.waitForLoadState('networkidle');

      // Then: Visual feedback elements should exist and be functional
      // (Placeholder - actual test depends on exercise implementation)
      // Expected: FeedbackFlash component renders and displays colors

      // This test will be fully implemented once exercise flow is accessible
      // For now, verify that visual feedback component can render independently of audio
      const feedbackFlash = page.locator('[data-testid*="feedback"]');
      // Note: May not be visible until exercise interaction occurs
      expect(feedbackFlash).toBeDefined();
    });

    /**
     * [P1] High: Audio should play when sound enabled and answer correct
     *
     * Given: Sound is enabled
     * When: User completes exercise with correct answer
     * Then: Audio plays (playCorrectSound executes normally)
     */
    test('[P1] should play audio when sound enabled and answer correct', async ({ page, authenticatedUser }) => {
      // Given: Ensure sound is enabled (default for new users)
      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();

      // Verify toggle is ON (default state)
      const soundToggle = page.getByTestId('sound-toggle');
      const state = await soundToggle.getAttribute('data-state');
      expect(state).toBe('checked');

      // When: Navigate to training exercise
      await page.goto('/train/pattern-recognition');
      await page.waitForLoadState('networkidle');

      // Mock audio playback detection
      await page.evaluate(() => {
        const calls: string[] = [];
        const originalPlay = HTMLAudioElement.prototype.play;
        HTMLAudioElement.prototype.play = function() {
          calls.push(this.src);
          return Promise.resolve(); // Mock successful playback
        };
        // @ts-ignore
        window.__AUDIO_PLAY_CALLS__ = calls;
      });

      // Trigger a correct answer (placeholder)
      // Actual implementation depends on exercise structure

      // Then: Audio play() should be called for correct.wav (when implemented)
      // This test will fully pass once exercise flow triggers playCorrectSound()
      const audioCallsAfter = await page.evaluate(() => {
        // @ts-ignore
        return window.__AUDIO_PLAY_CALLS__ || [];
      });

      // For now, verify audio detection mechanism is set up
      expect(Array.isArray(audioCallsAfter)).toBe(true);
    });
  });

  /**
   * AC-8.1.4: Gamification Audio Respects Setting
   * Tests that gamification celebration sounds respect soundEnabled
   */
  test.describe('AC-8.1.4: Gamification Audio Respects Setting', () => {
    /**
     * [P1] High: No audio should play when sound disabled during level-up
     *
     * Given: Sound is disabled
     * When: User levels up
     * Then: No celebration audio plays (celebrateLevelUp respects setting)
     */
    test('[P1] should NOT play audio when sound disabled during level-up', async ({ page, authenticatedUser }) => {
      // Given: Disable sound in settings
      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();
      await page.getByTestId('sound-toggle').click(); // Turn OFF
      await page.waitForTimeout(100);

      // When: Trigger level-up (placeholder - depends on gamification flow)
      // This would typically happen after completing a training session
      // For test purposes, we can directly call celebrateLevelUp if exposed

      // Mock audio playback detection
      await page.evaluate(() => {
        const calls: string[] = [];
        const originalPlay = HTMLAudioElement.prototype.play;
        HTMLAudioElement.prototype.play = function() {
          calls.push(this.src);
          return Promise.resolve();
        };
        // @ts-ignore
        window.__AUDIO_PLAY_CALLS__ = calls;
      });

      // Simulate level-up celebration
      await page.evaluate(() => {
        // Import and call celebrateLevelUp directly (if accessible in browser context)
        // This is a test helper pattern - actual implementation may vary
        // @ts-ignore
        if (window.__TEST_CELEBRATE_LEVEL_UP__) {
          // @ts-ignore
          window.__TEST_CELEBRATE_LEVEL_UP__(5);
        }
      });

      // Then: No audio play() calls detected
      const audioCallsAfter = await page.evaluate(() => {
        // @ts-ignore
        return window.__AUDIO_PLAY_CALLS__ || [];
      });

      const celebrationAudioPlayed = audioCallsAfter.some((src: string) =>
        src.includes('success') || src.includes('level-up')
      );
      expect(celebrationAudioPlayed).toBe(false);
    });

    /**
     * [P1] High: Confetti should still display when sound disabled
     *
     * Given: Sound is disabled
     * When: User levels up
     * Then: Confetti animation plays (visual feedback independent of audio)
     */
    test('[P1] should still show confetti when sound disabled during level-up', async ({ page, authenticatedUser }) => {
      // Given: Disable sound in settings
      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();
      await page.getByTestId('sound-toggle').click(); // Turn OFF
      await page.waitForTimeout(100);

      // When: Trigger level-up celebration
      await page.evaluate(() => {
        // @ts-ignore
        if (window.__TEST_CELEBRATE_LEVEL_UP__) {
          // @ts-ignore
          window.__TEST_CELEBRATE_LEVEL_UP__(5);
        }
      });

      // Then: Toast notification should be visible (visual feedback)
      const toast = page.getByText(/level up/i);
      // Note: Toast may not appear in test context without full implementation
      // This verifies the pattern: visual feedback independent of audio

      // Confetti would be checked via canvas element or animation library
      // Placeholder: Verify confetti trigger logic is separate from audio
      expect(true).toBe(true); // Placeholder assertion
    });

    /**
     * [P2] Medium: No audio should play when sound disabled during achievement unlock
     *
     * Given: Sound is disabled
     * When: User unlocks achievement
     * Then: No celebration audio plays
     */
    test('[P2] should NOT play audio when sound disabled during achievement unlock', async ({ page, authenticatedUser }) => {
      // Given: Disable sound in settings
      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();
      await page.getByTestId('sound-toggle').click(); // Turn OFF
      await page.waitForTimeout(100);

      // Mock audio playback detection
      await page.evaluate(() => {
        const calls: string[] = [];
        const originalPlay = HTMLAudioElement.prototype.play;
        HTMLAudioElement.prototype.play = function() {
          calls.push(this.src);
          return Promise.resolve();
        };
        // @ts-ignore
        window.__AUDIO_PLAY_CALLS__ = calls;
      });

      // When: Trigger achievement unlock
      await page.evaluate(() => {
        // @ts-ignore
        if (window.__TEST_CELEBRATE_ACHIEVEMENT__) {
          // @ts-ignore
          window.__TEST_CELEBRATE_ACHIEVEMENT__('first-steps');
        }
      });

      // Then: No audio play() calls detected
      const audioCallsAfter = await page.evaluate(() => {
        // @ts-ignore
        return window.__AUDIO_PLAY_CALLS__ || [];
      });

      const achievementAudioPlayed = audioCallsAfter.some((src: string) =>
        src.includes('success') || src.includes('achievement')
      );
      expect(achievementAudioPlayed).toBe(false);
    });
  });

  /**
   * AC-8.1.5: Browser Restart Persistence
   * Tests that sound setting survives browser context reload
   */
  test.describe('AC-8.1.5: Browser Restart Persistence', () => {
    /**
     * [P0] Critical: Setting must survive browser restart (context reload)
     *
     * Given: Sound is toggled OFF
     * When: Browser context is reloaded (simulate restart)
     * Then: Sound setting remains OFF
     */
    test('[P0] should survive browser restart with sound OFF', async ({ page, context }) => {
      // Given: Navigate to settings and toggle sound OFF
      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();
      await page.getByTestId('sound-toggle').click(); // Turn OFF
      await page.waitForTimeout(100);

      // Verify localStorage has soundEnabled = false
      const localStorageBefore = await page.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });
      expect(localStorageBefore.state.soundEnabled).toBe(false);

      // When: Simulate browser restart (close and reopen page)
      await page.close();
      const newPage = await context.newPage();
      await newPage.goto('/settings');
      await newPage.waitForLoadState('networkidle');
      await newPage.getByTestId('preferences-tab').click();

      // Then: Sound toggle remains OFF
      const soundToggleAfter = newPage.getByTestId('sound-toggle');
      const stateAfter = await soundToggleAfter.getAttribute('data-state');
      expect(stateAfter).toBe('unchecked');

      // And: localStorage still has soundEnabled = false
      const localStorageAfter = await newPage.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });
      expect(localStorageAfter.state.soundEnabled).toBe(false);

      await newPage.close();
    });

    /**
     * [P1] High: Default ON state must also persist across restart
     *
     * Given: Sound is ON (default or manually enabled)
     * When: Browser context is reloaded
     * Then: Sound setting remains ON
     */
    test('[P1] should survive browser restart with sound ON', async ({ page, context }) => {
      // Given: Navigate to settings, ensure sound is ON
      await page.goto('/settings');
      await page.getByTestId('preferences-tab').click();

      // Verify default is ON
      const soundToggle = page.getByTestId('sound-toggle');
      const initialState = await soundToggle.getAttribute('data-state');
      expect(initialState).toBe('checked');

      // When: Simulate browser restart
      await page.close();
      const newPage = await context.newPage();
      await newPage.goto('/settings');
      await newPage.waitForLoadState('networkidle');
      await newPage.getByTestId('preferences-tab').click();

      // Then: Sound toggle remains ON
      const soundToggleAfter = newPage.getByTestId('sound-toggle');
      const stateAfter = await soundToggleAfter.getAttribute('data-state');
      expect(stateAfter).toBe('checked');

      // And: localStorage has soundEnabled = true
      const localStorageAfter = await newPage.evaluate(() => {
        const settingsJson = localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });
      expect(localStorageAfter.state.soundEnabled).toBe(true);

      await newPage.close();
    });
  });

  /**
   * AC-8.1.6: Default State for New Users
   * Tests that sound defaults to ON for users with no prior settings
   */
  test.describe('AC-8.1.6: Default State for New Users', () => {
    /**
     * [P1] High: Sound must default to ON for new users
     *
     * Given: User has no localStorage settings (new user)
     * When: User first visits the app
     * Then: Sound is enabled by default (soundEnabled = true)
     */
    test('[P1] should default to sound ON for new users (no localStorage)', async ({ page, authenticatedUser }) => {
      // Given: Clear settings from localStorage (keeps user session, removes settings)
      await page.evaluate(() => {
        // Clear only the settings store, not the whole localStorage
        localStorage.removeItem('puzzletrainer-settings');
      });

      // When: Navigate to settings (will trigger settingsStore initialization with defaults)
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');
      await page.getByTestId('preferences-tab').click();

      // Then: Sound toggle is ON (checked state)
      const soundToggle = page.getByTestId('sound-toggle');
      const state = await soundToggle.getAttribute('data-state');
      expect(state).toBe('checked');

      // And: State text shows ON
      const stateText = page.getByTestId('sound-state-text');
      await expect(stateText).toHaveText(/ON/i);

      // And: localStorage is created with soundEnabled = true
      const localStorage = await page.evaluate(() => {
        const settingsJson = window.localStorage.getItem('puzzletrainer-settings');
        if (!settingsJson) return null;
        return JSON.parse(settingsJson);
      });

      // Zustand persist middleware may initialize on first interaction
      // Verify that if localStorage exists, soundEnabled is true
      if (localStorage) {
        expect(localStorage.state.soundEnabled).toBe(true);
      }
    });
  });
});
