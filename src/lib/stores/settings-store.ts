/**
 * Settings Store
 * Story 1.5: Zustand Stores Setup
 * Manages user preferences with localStorage persistence
 */

'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

/**
 * SettingsState Interface
 * Defines user preference settings
 * All settings persist to localStorage and survive browser restart
 */
interface SettingsState {
  /** Audio feedback enabled/disabled */
  soundEnabled: boolean;
  /** Default difficulty level for training modules */
  defaultDifficulty: 'easy' | 'medium' | 'hard';
  /** UI theme preference */
  theme: 'dark' | 'light' | 'system';
  /** Color blindness accessibility mode */
  colorBlindMode: 'none' | 'deuteranopia' | 'protanopia' | 'tritanopia';

  // Actions
  /** Update sound preference */
  setSoundEnabled: (enabled: boolean) => void;
  /** Update default difficulty */
  setDefaultDifficulty: (difficulty: 'easy' | 'medium' | 'hard') => void;
  /** Update theme preference */
  setTheme: (theme: 'dark' | 'light' | 'system') => void;
  /** Update color blindness mode */
  setColorBlindMode: (mode: 'none' | 'deuteranopia' | 'protanopia' | 'tritanopia') => void;
}

/**
 * Settings Store
 * Zustand store with persist middleware for user preferences
 * Persists to localStorage with key 'puzzletrainer-settings'
 *
 * @example
 * ```tsx
 * import { useSettingsStore } from '@/lib/stores/settings-store';
 *
 * function SettingsPanel() {
 *   const { soundEnabled, setSoundEnabled } = useSettingsStore();
 *   return (
 *     <button onClick={() => setSoundEnabled(!soundEnabled)}>
 *       {soundEnabled ? 'Mute' : 'Unmute'}
 *     </button>
 *   );
 * }
 * ```
 */
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      // Default values
      soundEnabled: true,
      defaultDifficulty: 'medium',
      theme: 'dark', // Dark mode default per CLAUDE.md requirement
      colorBlindMode: 'none',

      // Actions
      setSoundEnabled: (enabled: boolean) => set({ soundEnabled: enabled }),
      setDefaultDifficulty: (difficulty: 'easy' | 'medium' | 'hard') => set({ defaultDifficulty: difficulty }),
      setTheme: (theme: 'dark' | 'light' | 'system') => set({ theme }),
      setColorBlindMode: (mode: 'none' | 'deuteranopia' | 'protanopia' | 'tritanopia') => set({ colorBlindMode: mode }),
    }),
    {
      name: 'puzzletrainer-settings', // localStorage key
      storage: createJSONStorage(() => localStorage),
    }
  )
);
