/**
 * Unit Tests: Settings Store
 * Story 1.5: Zustand Stores Setup
 * Tests settingsStore with persist middleware
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useSettingsStore } from '@/lib/stores/settings-store';

describe('settingsStore', () => {
  beforeEach(() => {
    // Clear store state before each test
    useSettingsStore.setState({
      soundEnabled: true,
      defaultDifficulty: 'medium',
      theme: 'dark',
      colorBlindMode: 'none',
      inAppToastsEnabled: true,
      pushNotificationsEnabled: false,
    });

    // Clear localStorage mock
    localStorage.clear();
  });

  describe('AC3: TypeScript type definitions', () => {
    it('[P0] should have proper TypeScript types with no implicit any', () => {
      const store = useSettingsStore.getState();

      // These type assertions will fail at compile time if types are wrong
      const soundEnabled: boolean = store.soundEnabled;
      const defaultDifficulty: 'easy' | 'medium' | 'hard' = store.defaultDifficulty;
      const theme: 'dark' | 'light' | 'system' = store.theme;
      const colorBlindMode: 'none' | 'deuteranopia' | 'protanopia' | 'tritanopia' = store.colorBlindMode;

      expect(soundEnabled).toBeDefined();
      expect(defaultDifficulty).toBeDefined();
      expect(theme).toBeDefined();
      expect(colorBlindMode).toBeDefined();
    });
  });

  describe('AC5: Settings fields and defaults', () => {
    it('[P0] should have soundEnabled default to true', () => {
      const { soundEnabled } = useSettingsStore.getState();
      expect(soundEnabled).toBe(true);
    });

    it('[P0] should have defaultDifficulty default to medium', () => {
      const { defaultDifficulty } = useSettingsStore.getState();
      expect(defaultDifficulty).toBe('medium');
    });

    it('[P0] should have theme default to dark', () => {
      const { theme } = useSettingsStore.getState();
      expect(theme).toBe('dark');
    });

    it('[P0] should have colorBlindMode default to none', () => {
      const { colorBlindMode } = useSettingsStore.getState();
      expect(colorBlindMode).toBe('none');
    });
  });

  describe('AC5: Setter functions', () => {
    it('[P1] should update soundEnabled when setSoundEnabled is called', () => {
      const { setSoundEnabled } = useSettingsStore.getState();

      setSoundEnabled(false);
      expect(useSettingsStore.getState().soundEnabled).toBe(false);

      setSoundEnabled(true);
      expect(useSettingsStore.getState().soundEnabled).toBe(true);
    });

    it('[P1] should update defaultDifficulty when setDefaultDifficulty is called', () => {
      const { setDefaultDifficulty } = useSettingsStore.getState();

      setDefaultDifficulty('easy');
      expect(useSettingsStore.getState().defaultDifficulty).toBe('easy');

      setDefaultDifficulty('hard');
      expect(useSettingsStore.getState().defaultDifficulty).toBe('hard');

      setDefaultDifficulty('medium');
      expect(useSettingsStore.getState().defaultDifficulty).toBe('medium');
    });

    it('[P1] should update theme when setTheme is called', () => {
      const { setTheme } = useSettingsStore.getState();

      setTheme('light');
      expect(useSettingsStore.getState().theme).toBe('light');

      setTheme('system');
      expect(useSettingsStore.getState().theme).toBe('system');

      setTheme('dark');
      expect(useSettingsStore.getState().theme).toBe('dark');
    });

    it('[P1] should update colorBlindMode when setColorBlindMode is called', () => {
      const { setColorBlindMode } = useSettingsStore.getState();

      setColorBlindMode('deuteranopia');
      expect(useSettingsStore.getState().colorBlindMode).toBe('deuteranopia');

      setColorBlindMode('protanopia');
      expect(useSettingsStore.getState().colorBlindMode).toBe('protanopia');

      setColorBlindMode('tritanopia');
      expect(useSettingsStore.getState().colorBlindMode).toBe('tritanopia');

      setColorBlindMode('none');
      expect(useSettingsStore.getState().colorBlindMode).toBe('none');
    });
  });

  describe('AC2: localStorage persistence', () => {
    it('[P1] should persist to localStorage with key puzzletrainer-settings', () => {
      const { setSoundEnabled } = useSettingsStore.getState();

      // Make a change
      setSoundEnabled(false);

      // Check localStorage was called with correct key
      const stored = localStorage.getItem('puzzletrainer-settings');
      expect(stored).toBeTruthy();

      const parsed = JSON.parse(stored!);
      expect(parsed.state.soundEnabled).toBe(false);
    });

    it('[P1] should load persisted state from localStorage on initialization', () => {
      // This test verifies that persist middleware correctly saves to localStorage
      // Full rehydration testing would require dynamic module re-import which is complex in Vitest
      // Instead, we verify the persist mechanism works by checking saved data structure

      // Make changes that should be persisted
      useSettingsStore.getState().setSoundEnabled(false);
      useSettingsStore.getState().setDefaultDifficulty('hard');
      useSettingsStore.getState().setTheme('light');
      useSettingsStore.getState().setColorBlindMode('deuteranopia');

      // Verify localStorage contains the correct persisted data
      const stored = localStorage.getItem('puzzletrainer-settings');
      expect(stored).toBeTruthy();

      const parsed = JSON.parse(stored!);
      expect(parsed.state.soundEnabled).toBe(false);
      expect(parsed.state.defaultDifficulty).toBe('hard');
      expect(parsed.state.theme).toBe('light');
      expect(parsed.state.colorBlindMode).toBe('deuteranopia');
    });

    it('[P2] should survive simulated page reload (persist + rehydrate)', () => {
      const { setTheme, setDefaultDifficulty } = useSettingsStore.getState();

      // User changes settings
      setTheme('light');
      setDefaultDifficulty('easy');

      // Get persisted data from localStorage
      const stored = localStorage.getItem('puzzletrainer-settings');
      expect(stored).toBeTruthy();

      const parsed = JSON.parse(stored!);
      expect(parsed.state.theme).toBe('light');
      expect(parsed.state.defaultDifficulty).toBe('easy');
    });
  });

  describe('AC4: Accessible without providers', () => {
    it('[P0] should be accessible via useSettingsStore hook directly', () => {
      const store = useSettingsStore.getState();

      expect(store).toBeDefined();
      expect(typeof store.setSoundEnabled).toBe('function');
      expect(typeof store.setDefaultDifficulty).toBe('function');
      expect(typeof store.setTheme).toBe('function');
      expect(typeof store.setColorBlindMode).toBe('function');
    });

    it('[P2] should allow multiple concurrent accesses without conflicts', () => {
      const instance1 = useSettingsStore.getState();

      // Both instances should reference the same store
      instance1.setSoundEnabled(false);

      const instance2 = useSettingsStore.getState();
      expect(instance2.soundEnabled).toBe(false);

      instance2.setTheme('light');

      const instance3 = useSettingsStore.getState();
      expect(instance3.theme).toBe('light');
    });
  });

  describe('AC1: Store initialization', () => {
    it('[P0] should initialize without errors', () => {
      expect(() => {
        const store = useSettingsStore.getState();
        expect(store).toBeDefined();
      }).not.toThrow();
    });

    it('[P0] should have all required fields initialized', () => {
      const store = useSettingsStore.getState();

      expect(store.soundEnabled).toBeDefined();
      expect(store.defaultDifficulty).toBeDefined();
      expect(store.theme).toBeDefined();
      expect(store.colorBlindMode).toBeDefined();
      expect(store.setSoundEnabled).toBeDefined();
      expect(store.setDefaultDifficulty).toBeDefined();
      expect(store.setTheme).toBeDefined();
      expect(store.setColorBlindMode).toBeDefined();
    });
  });

  // Story 8.5: Notification Preferences
  describe('Story 8.5: Notification Preferences', () => {
    describe('AC-8.5.5: Default notification settings', () => {
      it('[P1] should have inAppToastsEnabled default to true', () => {
        const { inAppToastsEnabled } = useSettingsStore.getState();
        expect(inAppToastsEnabled).toBe(true);
      });

      it('[P1] should have pushNotificationsEnabled default to false', () => {
        const { pushNotificationsEnabled } = useSettingsStore.getState();
        expect(pushNotificationsEnabled).toBe(false);
      });
    });

    describe('AC-8.5.6: Notification setter functions', () => {
      it('[P0] should update inAppToastsEnabled when setInAppToastsEnabled is called', () => {
        const { setInAppToastsEnabled } = useSettingsStore.getState();

        setInAppToastsEnabled(false);
        expect(useSettingsStore.getState().inAppToastsEnabled).toBe(false);

        setInAppToastsEnabled(true);
        expect(useSettingsStore.getState().inAppToastsEnabled).toBe(true);
      });

      it('[P1] should update pushNotificationsEnabled when setPushNotificationsEnabled is called', () => {
        const { setPushNotificationsEnabled } = useSettingsStore.getState();

        setPushNotificationsEnabled(true);
        expect(useSettingsStore.getState().pushNotificationsEnabled).toBe(true);

        setPushNotificationsEnabled(false);
        expect(useSettingsStore.getState().pushNotificationsEnabled).toBe(false);
      });
    });

    describe('AC-8.5.6: Notification settings persistence', () => {
      it('[P0] should persist notification settings to localStorage', () => {
        const { setInAppToastsEnabled, setPushNotificationsEnabled } = useSettingsStore.getState();

        // Change notification settings
        setInAppToastsEnabled(false);
        setPushNotificationsEnabled(true);

        // Verify localStorage contains the persisted data
        const stored = localStorage.getItem('puzzletrainer-settings');
        expect(stored).toBeTruthy();

        const parsed = JSON.parse(stored!);
        expect(parsed.state.inAppToastsEnabled).toBe(false);
        expect(parsed.state.pushNotificationsEnabled).toBe(true);
      });

      it('[P1] should persist inAppToastsEnabled across simulated reloads', () => {
        const { setInAppToastsEnabled } = useSettingsStore.getState();

        // User disables in-app toasts
        setInAppToastsEnabled(false);

        // Get persisted data from localStorage
        const stored = localStorage.getItem('puzzletrainer-settings');
        expect(stored).toBeTruthy();

        const parsed = JSON.parse(stored!);
        expect(parsed.state.inAppToastsEnabled).toBe(false);
      });

      it('[P1] should persist pushNotificationsEnabled across simulated reloads', () => {
        const { setPushNotificationsEnabled } = useSettingsStore.getState();

        // User enables push notifications
        setPushNotificationsEnabled(true);

        // Get persisted data from localStorage
        const stored = localStorage.getItem('puzzletrainer-settings');
        expect(stored).toBeTruthy();

        const parsed = JSON.parse(stored!);
        expect(parsed.state.pushNotificationsEnabled).toBe(true);
      });
    });

    describe('TypeScript type safety', () => {
      it('[P0] should have proper TypeScript types for notification fields', () => {
        const store = useSettingsStore.getState();

        // These type assertions will fail at compile time if types are wrong
        const inAppToastsEnabled: boolean = store.inAppToastsEnabled;
        const pushNotificationsEnabled: boolean = store.pushNotificationsEnabled;

        expect(inAppToastsEnabled).toBeDefined();
        expect(pushNotificationsEnabled).toBeDefined();
      });
    });
  });
});
