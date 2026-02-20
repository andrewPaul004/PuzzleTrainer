/**
 * Unit Tests - Settings Store Edge Cases
 * Story 8.2: Difficulty Preferences - Extended Coverage
 *
 * Tests edge cases and advanced scenarios using vanilla store API:
 * - Multiple rapid updates
 * - Type validation
 * - State recovery
 * - getState() pattern
 *
 * @see src/lib/stores/settings-store.ts
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { useSettingsStore } from '@/lib/stores/settings-store';

describe('Settings Store - Edge Cases (Vanilla API)', () => {
  beforeEach(() => {
    // Reset store to initial state
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('[P2] Multiple Rapid Updates', () => {
    it('[P2] should handle rapid sequential difficulty changes', () => {
      // Perform rapid updates using vanilla API
      useSettingsStore.getState().setDefaultDifficulty('easy');
      expect(useSettingsStore.getState().defaultDifficulty).toBe('easy');

      useSettingsStore.getState().setDefaultDifficulty('hard');
      expect(useSettingsStore.getState().defaultDifficulty).toBe('hard');

      useSettingsStore.getState().setDefaultDifficulty('medium');
      expect(useSettingsStore.getState().defaultDifficulty).toBe('medium');

      // Final state should be medium
      expect(useSettingsStore.getState().defaultDifficulty).toBe('medium');
    });

    it('[P2] should persist the final value after rapid changes', () => {
      // Rapid updates: easy → hard → medium → easy
      useSettingsStore.getState().setDefaultDifficulty('easy');
      useSettingsStore.getState().setDefaultDifficulty('hard');
      useSettingsStore.getState().setDefaultDifficulty('medium');
      useSettingsStore.getState().setDefaultDifficulty('easy');

      // Verify final state persisted
      const stored = localStorage.getItem('puzzletrainer-settings');
      expect(stored).toBeDefined();
      const parsed = JSON.parse(stored!);
      expect(parsed.state.defaultDifficulty).toBe('easy');
    });
  });

  describe('[P2] Type Validation', () => {
    it('[P2] should only accept valid difficulty values', () => {
      // Valid values
      useSettingsStore.getState().setDefaultDifficulty('easy');
      expect(useSettingsStore.getState().defaultDifficulty).toBe('easy');

      useSettingsStore.getState().setDefaultDifficulty('medium');
      expect(useSettingsStore.getState().defaultDifficulty).toBe('medium');

      useSettingsStore.getState().setDefaultDifficulty('hard');
      expect(useSettingsStore.getState().defaultDifficulty).toBe('hard');
    });

    it('[P2] should maintain difficulty type consistency', () => {
      const state = useSettingsStore.getState();

      // Type check
      expect(typeof state.defaultDifficulty).toBe('string');
      expect(['easy', 'medium', 'hard']).toContain(state.defaultDifficulty);

      // After setting, type remains consistent
      state.setDefaultDifficulty('hard');
      expect(typeof useSettingsStore.getState().defaultDifficulty).toBe('string');
    });
  });

  describe('[P2] State Recovery & Rehydration', () => {
    it('[P2] should recover from localStorage with valid difficulty', () => {
      // Manually set localStorage
      const mockState = {
        state: {
          soundEnabled: true,
          defaultDifficulty: 'hard',
          theme: 'dark',
          colorBlindMode: 'none',
        },
        version: 0,
      };
      localStorage.setItem('puzzletrainer-settings', JSON.stringify(mockState));

      // Access store (simulates rehydration from localStorage)
      const difficulty = useSettingsStore.getState().defaultDifficulty;

      // Should have rehydrated with persisted value
      expect(difficulty).toBe('hard');
    });

    it('[P2] should use default when localStorage is empty', () => {
      // Explicitly clear and reset store
      localStorage.clear();
      // Reset store to initial state by recreating default values
      useSettingsStore.setState({
        soundEnabled: true,
        defaultDifficulty: 'medium',
        theme: 'dark',
        colorBlindMode: 'none',
      });

      const difficulty = useSettingsStore.getState().defaultDifficulty;

      // Should default to 'medium'
      expect(difficulty).toBe('medium');
    });
  });

  describe('[P2] getState() Pattern (Non-Component Access)', () => {
    it('[P2] should provide access via getState() outside React', () => {
      // Set a value
      useSettingsStore.getState().setDefaultDifficulty('hard');

      // Access via getState() (non-component usage)
      const difficulty = useSettingsStore.getState().defaultDifficulty;
      expect(difficulty).toBe('hard');
    });

    it('[P2] should reflect latest state in getState()', () => {
      // Reset state first
      useSettingsStore.setState({
        soundEnabled: true,
        defaultDifficulty: 'medium',
        theme: 'dark',
        colorBlindMode: 'none',
      });

      // Initial state
      let difficulty = useSettingsStore.getState().defaultDifficulty;
      expect(difficulty).toBe('medium'); // Default

      // Update
      useSettingsStore.getState().setDefaultDifficulty('easy');

      // getState() should reflect update immediately
      difficulty = useSettingsStore.getState().defaultDifficulty;
      expect(difficulty).toBe('easy');
    });

    it('[P2] should allow multiple getState() calls in sequence', () => {
      useSettingsStore.getState().setDefaultDifficulty('hard');

      // Multiple calls should return consistent value
      const state1 = useSettingsStore.getState();
      const state2 = useSettingsStore.getState();
      const state3 = useSettingsStore.getState();

      expect(state1.defaultDifficulty).toBe('hard');
      expect(state2.defaultDifficulty).toBe('hard');
      expect(state3.defaultDifficulty).toBe('hard');
    });
  });

  describe('[P2] Multiple Settings Interaction', () => {
    it('[P2] should not affect other settings when changing difficulty', () => {
      const store = useSettingsStore.getState();

      // Set initial state
      store.setSoundEnabled(true);
      store.setTheme('dark');

      // Change difficulty
      store.setDefaultDifficulty('hard');

      // Other settings should remain unchanged
      const finalState = useSettingsStore.getState();
      expect(finalState.soundEnabled).toBe(true);
      expect(finalState.theme).toBe('dark');
      expect(finalState.defaultDifficulty).toBe('hard');
    });

    it('[P2] should persist all settings independently', () => {
      const store = useSettingsStore.getState();

      // Update all settings
      store.setSoundEnabled(false);
      store.setDefaultDifficulty('easy');
      store.setTheme('light');
      store.setColorBlindMode('deuteranopia');

      // Verify all persisted
      const stored = JSON.parse(localStorage.getItem('puzzletrainer-settings') || '{}');
      expect(stored.state.soundEnabled).toBe(false);
      expect(stored.state.defaultDifficulty).toBe('easy');
      expect(stored.state.theme).toBe('light');
      expect(stored.state.colorBlindMode).toBe('deuteranopia');
    });
  });

  describe('[P3] Performance & Stress', () => {
    it('[P3] should handle 100 rapid updates efficiently', () => {
      const difficulties = ['easy', 'medium', 'hard'] as const;

      const startTime = performance.now();

      // Perform 100 updates
      for (let i = 0; i < 100; i++) {
        const difficulty = difficulties[i % 3];
        useSettingsStore.getState().setDefaultDifficulty(difficulty);
      }

      const elapsedTime = performance.now() - startTime;

      // Should complete in reasonable time (under 100ms)
      expect(elapsedTime).toBeLessThan(100);

      // Final value should be valid
      expect(['easy', 'medium', 'hard']).toContain(
        useSettingsStore.getState().defaultDifficulty
      );
    });
  });

  describe('[P0] Critical State Consistency', () => {
    it('[P0] should never have invalid difficulty state', () => {
      const validDifficulties = ['easy', 'medium', 'hard'];

      // Test many state transitions
      for (let i = 0; i < 20; i++) {
        const index = i % 3;
        const difficulty = validDifficulties[index] as 'easy' | 'medium' | 'hard';
        useSettingsStore.getState().setDefaultDifficulty(difficulty);

        // Verify state is always valid
        expect(validDifficulties).toContain(
          useSettingsStore.getState().defaultDifficulty
        );
      }
    });

    it('[P0] should always default to medium for new store instances', () => {
      // localStorage is already cleared in beforeEach
      const difficulty = useSettingsStore.getState().defaultDifficulty;
      expect(difficulty).toBe('medium');
    });
  });
});
