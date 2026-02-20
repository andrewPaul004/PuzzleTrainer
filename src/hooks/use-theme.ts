/**
 * useTheme Hook
 * Story 8.3: Theme Settings
 *
 * Custom hook that:
 * 1. Subscribes to theme changes from settingsStore
 * 2. Applies theme to DOM when it changes
 * 3. Listens for OS preference changes when theme is 'system'
 * 4. Cleans up event listeners on unmount
 *
 * Usage: Call once at app root level to enable theme functionality
 */

'use client';

import { useEffect } from 'react';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { applyTheme, listenToSystemPreferenceChanges } from '@/lib/utils/theme';

/**
 * Apply theme and listen for changes
 *
 * This hook:
 * - Applies the current theme from settingsStore to the DOM
 * - Re-applies when theme changes in the store
 * - Sets up OS preference listener when theme is 'system'
 * - Cleans up listeners when theme changes or component unmounts
 *
 * @example
 * ```tsx
 * // In root layout or provider component
 * function ThemeProvider({ children }) {
 *   useTheme();
 *   return <>{children}</>;
 * }
 * ```
 */
export function useTheme() {
  const theme = useSettingsStore((state) => state.theme);

  useEffect(() => {
    // Apply theme immediately
    applyTheme(theme);

    // If theme is 'system', listen for OS preference changes
    if (theme === 'system') {
      const cleanup = listenToSystemPreferenceChanges(() => {
        // Re-apply theme when OS preference changes
        applyTheme('system');
      });

      // Cleanup listener when theme changes or component unmounts
      return cleanup;
    }

    // No cleanup needed for 'dark' or 'light' themes
  }, [theme]);
}
