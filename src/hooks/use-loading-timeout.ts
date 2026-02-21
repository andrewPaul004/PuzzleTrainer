/**
 * useLoadingTimeout Hook
 * Story 8.6: Loading States & Skeletons (AC-8.6.5)
 *
 * Custom hook that triggers a timeout flag after a specified duration.
 * Used to show error fallback when loading states persist too long.
 *
 * @param timeoutMs - Timeout duration in milliseconds (default: 10000ms = 10 seconds)
 * @returns Object with isTimeout boolean flag
 *
 * @example
 * ```tsx
 * function MyLoadingComponent() {
 *   const { isTimeout } = useLoadingTimeout(10000);
 *
 *   if (isTimeout) {
 *     return <ErrorFallback />;
 *   }
 *
 *   return <LoadingSkeleton />;
 * }
 * ```
 */

'use client';

import { useEffect, useState } from 'react';

export interface UseLoadingTimeoutReturn {
  /** Boolean flag that becomes true after timeout duration */
  isTimeout: boolean;
}

export function useLoadingTimeout(
  timeoutMs: number = 10000
): UseLoadingTimeoutReturn {
  const [isTimeout, setIsTimeout] = useState(false);

  useEffect(() => {
    // Set timeout to trigger after specified duration
    const timerId = setTimeout(() => {
      setIsTimeout(true);
    }, timeoutMs);

    // Clear timeout on unmount
    return () => {
      clearTimeout(timerId);
    };
  }, [timeoutMs]);

  return { isTimeout };
}
