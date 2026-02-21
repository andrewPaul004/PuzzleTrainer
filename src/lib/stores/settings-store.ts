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
  /** Reduced motion preference (Story 8.8) */
  reducedMotion: 'system' | 'on' | 'off';
  /** In-app toast notifications enabled/disabled (Story 8.5) */
  inAppToastsEnabled: boolean;
  /** Push notifications enabled/disabled (Story 8.5, future feature) */
  pushNotificationsEnabled: boolean;

  // Actions
  /** Update sound preference */
  setSoundEnabled: (enabled: boolean) => void;
  /** Update default difficulty */
  setDefaultDifficulty: (difficulty: 'easy' | 'medium' | 'hard') => void;
  /** Update theme preference */
  setTheme: (theme: 'dark' | 'light' | 'system') => void;
  /** Update color blindness mode */
  setColorBlindMode: (mode: 'none' | 'deuteranopia' | 'protanopia' | 'tritanopia') => void;
  /** Update reduced motion preference (Story 8.8) */
  setReducedMotion: (mode: 'system' | 'on' | 'off') => void;
  /** Update in-app toast notifications preference (Story 8.5) */
  setInAppToastsEnabled: (enabled: boolean) => void;
  /** Update push notifications preference (Story 8.5) */
  setPushNotificationsEnabled: (enabled: boolean) => void;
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
      reducedMotion: 'system', // Story 8.8: Respect system preference by default
      inAppToastsEnabled: true, // Story 8.5: In-app toasts ON by default
      pushNotificationsEnabled: false, // Story 8.5: Push notifications OFF by default

      // Actions
      setSoundEnabled: (enabled: boolean) => set({ soundEnabled: enabled }),
      setDefaultDifficulty: (difficulty: 'easy' | 'medium' | 'hard') => set({ defaultDifficulty: difficulty }),
      setTheme: (theme: 'dark' | 'light' | 'system') => set({ theme }),
      setColorBlindMode: (mode: 'none' | 'deuteranopia' | 'protanopia' | 'tritanopia') => set({ colorBlindMode: mode }),
      setReducedMotion: (mode: 'system' | 'on' | 'off') => set({ reducedMotion: mode }),
      setInAppToastsEnabled: (enabled: boolean) => set({ inAppToastsEnabled: enabled }),
      setPushNotificationsEnabled: (enabled: boolean) => set({ pushNotificationsEnabled: enabled }),
    }),
    {
      name: 'puzzletrainer-settings', // localStorage key
      storage: createJSONStorage(() => localStorage),
    }
  )
);
