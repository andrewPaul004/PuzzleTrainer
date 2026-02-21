/**
 * Hook to detect if user prefers reduced motion
 *
 * Respects both system preference (prefers-reduced-motion media query)
 * and user's explicit setting in PuzzleTrainer settings store.
 *
 * @returns True if reduced motion should be enabled, false otherwise
 *
 * @example
 * function MyComponent() {
 *   const shouldReduceMotion = useReducedMotion();
 *
 *   return (
 *     <motion.div
 *       animate={shouldReduceMotion ? {} : { opacity: [0, 1] }}
 *       transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.3 }}
 *     >
 *       Content
 *     </motion.div>
 *   );
 * }
 */

'use client';

import { useEffect, useState } from 'react';
import { useSettingsStore } from '@/lib/stores/settings-store';

export function useReducedMotion(): boolean {
  const settingsReducedMotion = useSettingsStore((state) => state.reducedMotion);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    // Check system preference
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    // Listen for changes
    const listener = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };

    mediaQuery.addEventListener('change', listener);

    return () => {
      mediaQuery.removeEventListener('change', listener);
    };
  }, []);

  // Priority: explicit user setting > system preference
  if (settingsReducedMotion === 'on') {
    return true;
  }

  if (settingsReducedMotion === 'off') {
    return false;
  }

  // settingsReducedMotion === 'system' - respect system preference
  return prefersReducedMotion;
}
