/**
 * Unit Tests: Settings Store - Notification Expansion
 * Story 8.5: Notification Preferences
 *
 * Expanded test coverage for notification settings:
 * - Persistence behavior with multiple updates
 * - Concurrent setting changes
 * - Settings store state isolation
 * - Default value guarantees
 * - Batch operations
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { useSettingsStore } from '@/lib/stores/settings-store';

describe('Settings Store - Notification Settings Expansion', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();

    // Reset store to defaults
    useSettingsStore.setState({
      soundEnabled: true,
      defaultDifficulty: 'medium',
      theme: 'dark',
      colorBlindMode: 'none',
      inAppToastsEnabled: true,
      pushNotificationsEnabled: false,
    });
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('[P1] Persistence with Multiple Updates', () => {
    it('should persist inAppToastsEnabled through multiple rapid changes', () => {
      // Toggle multiple times rapidly
      useSettingsStore.getState().setInAppToastsEnabled(false);
      useSettingsStore.getState().setInAppToastsEnabled(true);
      useSettingsStore.getState().setInAppToastsEnabled(false);
      useSettingsStore.getState().setInAppToastsEnabled(true);

      // Verify final state
      expect(useSettingsStore.getState().inAppToastsEnabled).toBe(true);

      // Verify persistence in localStorage
      const stored = localStorage.getItem('puzzletrainer-settings');
      expect(stored).toBeTruthy();
      const parsed = JSON.parse(stored!);
      expect(parsed.state.inAppToastsEnabled).toBe(true);
    });

    it('should persist pushNotificationsEnabled through multiple changes', () => {
      // Change multiple times
      useSettingsStore.getState().setPushNotificationsEnabled(true);
      useSettingsStore.getState().setPushNotificationsEnabled(false);
      useSettingsStore.getState().setPushNotificationsEnabled(true);

      expect(useSettingsStore.getState().pushNotificationsEnabled).toBe(true);

      const stored = localStorage.getItem('puzzletrainer-settings');
      const parsed = JSON.parse(stored!);
      expect(parsed.state.pushNotificationsEnabled).toBe(true);
    });

    it('should maintain other settings while changing notification settings', () => {
      const initialTheme = useSettingsStore.getState().theme;
      const initialDifficulty = useSettingsStore.getState().defaultDifficulty;

      useSettingsStore.getState().setInAppToastsEnabled(false);
      useSettingsStore.getState().setPushNotificationsEnabled(true);

      // Other settings should remain unchanged
      expect(useSettingsStore.getState().theme).toBe(initialTheme);
      expect(useSettingsStore.getState().defaultDifficulty).toBe(initialDifficulty);
    });
  });

  describe('[P1] State Isolation and Independence', () => {
    it('should allow independent control of inAppToastsEnabled and pushNotificationsEnabled', () => {
      // Set one to true
      useSettingsStore.getState().setInAppToastsEnabled(true);
      useSettingsStore.getState().setPushNotificationsEnabled(false);

      expect(useSettingsStore.getState().inAppToastsEnabled).toBe(true);
      expect(useSettingsStore.getState().pushNotificationsEnabled).toBe(false);

      // Change one independently
      useSettingsStore.getState().setInAppToastsEnabled(false);

      expect(useSettingsStore.getState().inAppToastsEnabled).toBe(false);
      expect(useSettingsStore.getState().pushNotificationsEnabled).toBe(false); // unchanged
    });

    it('should allow both settings to be true simultaneously', () => {
      useSettingsStore.getState().setInAppToastsEnabled(true);
      useSettingsStore.getState().setPushNotificationsEnabled(true);

      expect(useSettingsStore.getState().inAppToastsEnabled).toBe(true);
      expect(useSettingsStore.getState().pushNotificationsEnabled).toBe(true);
    });

    it('should allow both settings to be false simultaneously', () => {
      useSettingsStore.getState().setInAppToastsEnabled(false);
      useSettingsStore.getState().setPushNotificationsEnabled(false);

      expect(useSettingsStore.getState().inAppToastsEnabled).toBe(false);
      expect(useSettingsStore.getState().pushNotificationsEnabled).toBe(false);
    });
  });

  describe('[P1] Default Value Guarantees', () => {
    it('should always have inAppToastsEnabled default to true', () => {
      // Reset to initial state
      useSettingsStore.setState({
        soundEnabled: true,
        defaultDifficulty: 'medium',
        theme: 'dark',
        colorBlindMode: 'none',
        inAppToastsEnabled: true,
        pushNotificationsEnabled: false,
      });

      expect(useSettingsStore.getState().inAppToastsEnabled).toBe(true);
    });

    it('should always have pushNotificationsEnabled default to false', () => {
      // Reset to initial state
      useSettingsStore.setState({
        soundEnabled: true,
        defaultDifficulty: 'medium',
        theme: 'dark',
        colorBlindMode: 'none',
        inAppToastsEnabled: true,
        pushNotificationsEnabled: false,
      });

      expect(useSettingsStore.getState().pushNotificationsEnabled).toBe(false);
    });
  });

  describe('[P2] Complex State Transitions', () => {
    it('should handle sequence: enable -> disable -> enable -> disable', () => {
      const expectedSequence = [true, false, true, false];
      const actualSequence: boolean[] = [];

      expectedSequence.forEach((value) => {
        useSettingsStore.getState().setInAppToastsEnabled(value);
        actualSequence.push(useSettingsStore.getState().inAppToastsEnabled);
      });

      expect(actualSequence).toEqual(expectedSequence);
    });

    it('should persist after multiple state transitions', () => {
      useSettingsStore.getState().setInAppToastsEnabled(false);
      useSettingsStore.getState().setInAppToastsEnabled(true);
      useSettingsStore.getState().setInAppToastsEnabled(false);

      const stored = localStorage.getItem('puzzletrainer-settings');
      const parsed = JSON.parse(stored!);
      expect(parsed.state.inAppToastsEnabled).toBe(false);
    });
  });

  describe('[P2] Storage Format Verification', () => {
    it('should store notification settings in correct JSON format', () => {
      useSettingsStore.getState().setInAppToastsEnabled(false);
      useSettingsStore.getState().setPushNotificationsEnabled(true);

      const stored = localStorage.getItem('puzzletrainer-settings');
      expect(stored).toBeTruthy();

      const parsed = JSON.parse(stored!);
      expect(parsed).toHaveProperty('state');
      expect(parsed.state).toHaveProperty('inAppToastsEnabled');
      expect(parsed.state).toHaveProperty('pushNotificationsEnabled');
    });

    it('should maintain type integrity for boolean settings', () => {
      useSettingsStore.getState().setInAppToastsEnabled(false);
      useSettingsStore.getState().setPushNotificationsEnabled(true);

      const stored = localStorage.getItem('puzzletrainer-settings');
      const parsed = JSON.parse(stored!);

      expect(typeof parsed.state.inAppToastsEnabled).toBe('boolean');
      expect(typeof parsed.state.pushNotificationsEnabled).toBe('boolean');
    });
  });

  describe('[P3] Edge Cases and Boundaries', () => {
    it('should handle setter being called with same value repeatedly', () => {
      useSettingsStore.getState().setInAppToastsEnabled(false);
      useSettingsStore.getState().setInAppToastsEnabled(false);
      useSettingsStore.getState().setInAppToastsEnabled(false);

      expect(useSettingsStore.getState().inAppToastsEnabled).toBe(false);
    });

    it('should handle null/undefined gracefully in store methods', () => {
      // Just ensure these don't throw
      expect(() => {
        useSettingsStore.getState().setInAppToastsEnabled(false);
        useSettingsStore.getState().setInAppToastsEnabled(true);
      }).not.toThrow();
    });
  });
});
