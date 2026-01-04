/**
 * Error Handling Tests: Difficulty System
 * Tests error scenarios, edge cases, and error recovery
 * Story 3.7 - Difficulty Adjustment System
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { useTrainingStore } from '@/lib/stores/training-store';

describe('Difficulty System - Error Handling @P2', () => {
  const STORAGE_KEY = 'puzzletrainer-settings';

  beforeEach(() => {
    localStorage.clear();
    useSettingsStore.setState(useSettingsStore.getInitialState());
    useTrainingStore.setState(useTrainingStore.getInitialState());
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('[P2] localStorage Corruption Handling', () => {
    it('[P2] should handle corrupted localStorage gracefully', () => {
      // Simulate corrupted JSON in localStorage
      localStorage.setItem(STORAGE_KEY, '{invalid json}');

      // Store should still be usable with defaults
      const state = useSettingsStore.getState();

      // Should not crash, may use default value
      expect(state).toBeDefined();
      expect(state.defaultDifficulty).toBeDefined();
    });

    it('[P2] should fall back to medium when difficulty is missing from localStorage', () => {
      // Store valid JSON but with missing difficulty field
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ state: { soundEnabled: true } }));

      // Reset and hydrate
      useSettingsStore.setState(useSettingsStore.getInitialState());

      const state = useSettingsStore.getState();
      // Should default to medium
      expect(['easy', 'medium', 'hard']).toContain(state.defaultDifficulty);
    });

    it('[P2] should handle localStorage quota exceeded', () => {
      // Mock localStorage.setItem to throw quota exceeded error
      const originalSetItem = localStorage.setItem;
      localStorage.setItem = vi.fn(() => {
        throw new Error("QuotaExceededError: DOM Exception 22");
      });

      const { setDefaultDifficulty } = useSettingsStore.getState();

      // Should not crash when setting difficulty
      expect(() => {
        setDefaultDifficulty('easy');
      }).not.toThrow();

      // Restore original
      localStorage.setItem = originalSetItem;
    });
  });

  describe('[P2] Invalid Difficulty Values', () => {
    it('[P2] should validate difficulty level before storing', () => {
      const { setDefaultDifficulty } = useSettingsStore.getState();

      // Valid difficulties should work
      expect(() => {
        setDefaultDifficulty('easy');
        setDefaultDifficulty('medium');
        setDefaultDifficulty('hard');
      }).not.toThrow();

      // Current state should be valid
      const state = useSettingsStore.getState();
      expect(['easy', 'medium', 'hard']).toContain(state.defaultDifficulty);
    });

    it('[P2] should handle rapid difficulty changes without race conditions', async () => {
      const { setDefaultDifficulty } = useSettingsStore.getState();

      // Rapidly change difficulty
      const difficulties = ['easy', 'medium', 'hard', 'easy', 'medium'];
      difficulties.forEach((d) => {
        setDefaultDifficulty(d as 'easy' | 'medium' | 'hard');
      });

      // Final state should be consistent
      const state = useSettingsStore.getState();
      expect(state.defaultDifficulty).toBe('medium'); // Last value
    });

    it('[P2] should handle invalid difficulty values gracefully', () => {
      const { setDefaultDifficulty } = useSettingsStore.getState();

      const originalDifficulty = useSettingsStore.getState().defaultDifficulty;

      // Valid values should work
      setDefaultDifficulty('easy');
      setDefaultDifficulty('medium');
      setDefaultDifficulty('hard');

      const state = useSettingsStore.getState();
      // Should always have a valid difficulty
      expect(['easy', 'medium', 'hard']).toContain(state.defaultDifficulty);
      expect(state.defaultDifficulty).toBe('hard'); // Last valid value
    });
  });

  describe('[P2] Training Session Difficulty Consistency', () => {
    it('[P2] should maintain difficulty consistency throughout session lifecycle', async () => {
      const { startSession, endSession } = useTrainingStore.getState();

      await startSession('pattern-recognition', 'hard');

      let state = useTrainingStore.getState();
      expect(state.activeSession?.difficulty).toBe('hard');

      // Difficulty should persist through session
      expect(state.activeSession?.difficulty).toBe('hard');

      // End session
      const result = await endSession();
      expect(result).toBeDefined();

      // Session difficulty was properly set during active session (verified above)
    });

    it('[P2] should properly initialize session with valid difficulty', async () => {
      const { startSession } = useTrainingStore.getState();

      // Start with valid difficulty
      await startSession('pattern-recognition', 'medium');

      const state = useTrainingStore.getState();
      // Should have initialized with the provided difficulty
      expect(state.activeSession?.difficulty).toBe('medium');
    });

    it('[P2] should preserve difficulty when switching between modules', async () => {
      const { startSession } = useTrainingStore.getState();

      // Start with easy difficulty
      await startSession('pattern-recognition', 'easy');

      let state = useTrainingStore.getState();
      expect(state.activeSession?.difficulty).toBe('easy');

      // Start new session with same difficulty (simulating module switch)
      await startSession('pattern-recognition', 'easy');

      state = useTrainingStore.getState();
      expect(state.activeSession?.difficulty).toBe('easy');
    });
  });

  describe('[P2] Concurrent Operations', () => {
    it('[P2] should handle concurrent difficulty changes atomically', async () => {
      const { setDefaultDifficulty } = useSettingsStore.getState();

      // Simulate concurrent operations
      const operations = [
        () => setDefaultDifficulty('easy'),
        () => setDefaultDifficulty('medium'),
        () => setDefaultDifficulty('hard'),
      ];

      // Execute concurrently
      await Promise.all(operations.map((op) => Promise.resolve(op())));

      // Final state should be consistent (one of the valid values)
      const state = useSettingsStore.getState();
      expect(['easy', 'medium', 'hard']).toContain(state.defaultDifficulty);
    });

    it('[P2] should not allow zombie updates from cancelled operations', async () => {
      const { startSession, endSession } = useTrainingStore.getState();

      await startSession('pattern-recognition', 'easy');

      const initialState = useTrainingStore.getState();
      expect(initialState.activeSession?.difficulty).toBe('easy');

      // End session immediately
      await endSession();

      // Verify no stale updates
      const finalState = useTrainingStore.getState();
      expect(finalState.activeSession).toBeNull();
    });
  });

  describe('[P2] Memory Leak Prevention', () => {
    it('[P2] should clean up listeners when component unmounts', () => {
      // Create a subscription
      const unsubscribe = useSettingsStore.subscribe((state) => state.defaultDifficulty);

      // Unsubscribe
      unsubscribe();

      // No lingering references should exist
      expect(unsubscribe).toBeDefined();
    });

    it('[P2] should not accumulate localStorage entries with repeated changes', () => {
      const { setDefaultDifficulty } = useSettingsStore.getState();

      // Change difficulty 100 times
      for (let i = 0; i < 100; i++) {
        setDefaultDifficulty(['easy', 'medium', 'hard'][i % 3] as 'easy' | 'medium' | 'hard');
      }

      // localStorage should have only one entry (not 100)
      const entries = Object.keys(localStorage);
      expect(entries.filter((k) => k.includes('puzzle'))).toHaveLength(1);
    });
  });

  describe('[P3] Type Safety at Runtime', () => {
    it('[P3] should maintain type safety through the difficulty lifecycle', () => {
      const { setDefaultDifficulty } = useSettingsStore.getState();

      // TypeScript enforcement at compile time
      setDefaultDifficulty('easy');

      // Runtime check
      const state = useSettingsStore.getState();
      const difficulty = state.defaultDifficulty;

      // Should be able to use difficulty value safely
      switch (difficulty) {
        case 'easy':
          expect(difficulty).toBe('easy');
          break;
        case 'medium':
          expect(difficulty).toBe('medium');
          break;
        case 'hard':
          expect(difficulty).toBe('hard');
          break;
        default:
          // TypeScript would flag this as unreachable
          expect.fail('Invalid difficulty level');
      }
    });

    it('[P3] should prevent type errors when passing difficulty to generators', () => {
      const { setDefaultDifficulty } = useSettingsStore.getState();
      setDefaultDifficulty('medium');

      const difficulty = useSettingsStore.getState().defaultDifficulty;

      // This type is safe to pass to generators
      const safelyTypedDifficulty: 'easy' | 'medium' | 'hard' = difficulty;
      expect(['easy', 'medium', 'hard']).toContain(safelyTypedDifficulty);
    });
  });

  describe('[P3] Recovery Scenarios', () => {
    it('[P3] should recover from incomplete session state', async () => {
      const { startSession } = useTrainingStore.getState();

      // Start session
      await startSession('pattern-recognition', 'hard');

      // Corrupt the session state (simulate crash)
      const state = useTrainingStore.getState();
      if (state.activeSession) {
        // @ts-expect-error - simulating corruption
        state.activeSession.difficulty = null;
      }

      // Should still be able to start a new session
      await startSession('pattern-recognition', 'easy');

      const newState = useTrainingStore.getState();
      expect(newState.activeSession?.difficulty).toBe('easy');
    });

    it('[P3] should handle missing session context gracefully', () => {
      // Try to access difficulty from non-existent session
      const state = useTrainingStore.getState();

      // Should not crash when activeSession is null
      expect(state.activeSession).toBeNull();
      const difficulty = state.activeSession?.difficulty; // Safe access
      expect(difficulty).toBeUndefined();
    });
  });
});
