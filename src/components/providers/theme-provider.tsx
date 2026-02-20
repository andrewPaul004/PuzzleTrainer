/**
 * ThemeProvider Component
 * Story 8.3: Theme Settings
 *
 * Wraps the application and enables theme functionality via useTheme hook.
 * This component:
 * 1. Applies theme from settingsStore to DOM on mount
 * 2. Re-applies when theme changes in store
 * 3. Listens for OS preference changes when theme is 'system'
 */

'use client';

import { useTheme } from '@/hooks/use-theme';

interface ThemeProviderProps {
  children: React.ReactNode;
}

/**
 * ThemeProvider
 *
 * Client component that calls useTheme hook to enable theme functionality.
 * Must be used in layout or root component to ensure theme is applied app-wide.
 *
 * @example
 * ```tsx
 * // In layout.tsx
 * <ThemeProvider>
 *   <SessionRestorer />
 *   {children}
 *   <Toaster />
 * </ThemeProvider>
 * ```
 */
export function ThemeProvider({ children }: ThemeProviderProps) {
  useTheme();

  return <>{children}</>;
}
