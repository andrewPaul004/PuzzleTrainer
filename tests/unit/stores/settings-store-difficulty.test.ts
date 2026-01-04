import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { useSettingsStore } from '@/lib/stores/settings-store';

describe('SettingsStore Difficulty Persistence', () => {
  const STORAGE_KEY = 'puzzletrainer-settings';

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    // Reset the store state
    useSettingsStore.setState(useSettingsStore.getInitialState());
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('[P1] Default Difficulty Initialization', () => {
    it('should initialize with defaultDifficulty="medium" on first load', () => {
      const state = useSettingsStore.getState();
      expect(state.defaultDifficulty).toBe('medium');
    });
  });

  describe('[P1] setDefaultDifficulty Action', () => {
    it('should update defaultDifficulty in store state', () => {
      const { setDefaultDifficulty } = useSettingsStore.getState();

      setDefaultDifficulty('easy');
      expect(useSettingsStore.getState().defaultDifficulty).toBe('easy');

      setDefaultDifficulty('hard');
      expect(useSettingsStore.getState().defaultDifficulty).toBe('hard');

      setDefaultDifficulty('medium');
      expect(useSettingsStore.getState().defaultDifficulty).toBe('medium');
    });

    it('should persist defaultDifficulty to localStorage immediately', () => {
      const { setDefaultDifficulty } = useSettingsStore.getState();

      setDefaultDifficulty('easy');

      const stored = localStorage.getItem(STORAGE_KEY);
      expect(stored).not.toBeNull();

      const parsed = JSON.parse(stored!);
      expect(parsed.state.defaultDifficulty).toBe('easy');
    });
  });

  describe('[P1] LocalStorage Persistence', () => {
    it('should read persisted difficulty from localStorage on subsequent loads', () => {
      // First: Set a difficulty and verify it persists
      const { setDefaultDifficulty } = useSettingsStore.getState();
      setDefaultDifficulty('hard');

      const stored = localStorage.getItem(STORAGE_KEY);
      expect(stored).not.toBeNull();

      // Second: Simulate page reload by resetting store and hydrating from localStorage
      const parsed = JSON.parse(stored!);
      expect(parsed.state.defaultDifficulty).toBe('hard');

      // Verify that hydration would restore the state
      useSettingsStore.setState(parsed.state);
      expect(useSettingsStore.getState().defaultDifficulty).toBe('hard');
    });

    it('should update localStorage when difficulty changes', () => {
      const { setDefaultDifficulty } = useSettingsStore.getState();

      // Set to easy
      setDefaultDifficulty('easy');
      let stored = localStorage.getItem(STORAGE_KEY);
      let parsed = JSON.parse(stored!);
      expect(parsed.state.defaultDifficulty).toBe('easy');

      // Change to hard
      setDefaultDifficulty('hard');
      stored = localStorage.getItem(STORAGE_KEY);
      parsed = JSON.parse(stored!);
      expect(parsed.state.defaultDifficulty).toBe('hard');

      // Change to medium
      setDefaultDifficulty('medium');
      stored = localStorage.getItem(STORAGE_KEY);
      parsed = JSON.parse(stored!);
      expect(parsed.state.defaultDifficulty).toBe('medium');
    });
  });

  describe('[P2] Type Safety', () => {
    it('should only accept valid difficulty levels', () => {
      const { setDefaultDifficulty } = useSettingsStore.getState();

      // These should be valid
      setDefaultDifficulty('easy');
      setDefaultDifficulty('medium');
      setDefaultDifficulty('hard');

      // TypeScript should prevent invalid values at compile time
      // @ts-expect-error - invalid difficulty level
      setDefaultDifficulty('invalid');
    });
  });
});
