/**
 * Theme Utility Functions
 * Story 8.3: Theme Settings
 *
 * Handles theme application to DOM using Tailwind's class-based dark mode strategy.
 * Supports three theme modes: 'dark', 'light', and 'system' (follows OS preference).
 */

export type Theme = 'dark' | 'light' | 'system';

/**
 * Apply theme to the DOM by manipulating the 'dark' class on <html> element
 *
 * @param theme - Theme preference ('dark' | 'light' | 'system')
 *
 * Logic:
 * - 'dark': Add 'dark' class to <html>
 * - 'light': Remove 'dark' class from <html>
 * - 'system': Detect OS preference via matchMedia and apply accordingly
 *
 * Tailwind dark mode uses class strategy (darkMode: 'class' in tailwind.config.ts)
 * Presence of 'dark' class on <html> activates dark mode styles
 *
 * @example
 * ```ts
 * applyTheme('dark'); // <html class="dark">
 * applyTheme('light'); // <html class="">
 * applyTheme('system'); // Follows OS preference
 * ```
 */
export function applyTheme(theme: Theme): void {
  const html = document.documentElement;

  if (theme === 'system') {
    // Detect OS preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (prefersDark) {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  } else if (theme === 'dark') {
    html.classList.add('dark');
  } else {
    // theme === 'light'
    html.classList.remove('dark');
  }
}

/**
 * Get the current effective theme (resolved from 'system' to 'dark' or 'light')
 *
 * @param theme - Theme preference ('dark' | 'light' | 'system')
 * @returns Resolved theme ('dark' | 'light')
 *
 * @example
 * ```ts
 * // OS is in dark mode
 * getEffectiveTheme('system'); // Returns 'dark'
 * getEffectiveTheme('light'); // Returns 'light'
 * ```
 */
export function getEffectiveTheme(theme: Theme): 'dark' | 'light' {
  if (theme === 'system') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'light';
  }
  return theme;
}

/**
 * Check if system prefers dark mode
 *
 * @returns true if OS is in dark mode, false otherwise
 *
 * @example
 * ```ts
 * if (systemPrefersDark()) {
 *   console.log('OS is in dark mode');
 * }
 * ```
 */
export function systemPrefersDark(): boolean {
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/**
 * Add event listener for OS preference changes
 *
 * @param callback - Function to call when OS preference changes
 * @returns Cleanup function to remove the event listener
 *
 * @example
 * ```tsx
 * useEffect(() => {
 *   const cleanup = listenToSystemPreferenceChanges(() => {
 *     console.log('OS theme changed');
 *     applyTheme('system');
 *   });
 *   return cleanup;
 * }, []);
 * ```
 */
export function listenToSystemPreferenceChanges(callback: (prefersDark: boolean) => void): () => void {
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  const handler = (e: MediaQueryListEvent) => {
    callback(e.matches);
  };

  // Modern API (addEventListener)
  mediaQuery.addEventListener('change', handler);

  // Return cleanup function
  return () => {
    mediaQuery.removeEventListener('change', handler);
  };
}
