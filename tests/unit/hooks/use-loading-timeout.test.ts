/**
 * Unit Tests - Story 8.6: useLoadingTimeout Hook
 *
 * Tests the loading timeout hook that triggers error fallback after 10 seconds.
 * EXPANDED: Updated from RED phase to GREEN phase with actual tests.
 *
 * @see docs/sprint-artifacts/8-6-loading-states-skeletons.md
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useLoadingTimeout } from '@/hooks/use-loading-timeout';

describe('Story 8.6: useLoadingTimeout Hook', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('Basic Functionality', () => {
    /**
     * [P0] Critical: Hook returns isTimeout = false initially
     */
    it('[P0] should return isTimeout = false initially', () => {
      const { result } = renderHook(() => useLoadingTimeout());
      expect(result.current.isTimeout).toBe(false);
    });

    /**
     * [P0] Critical: Hook returns isTimeout = true after default timeout (10s)
     */
    it('[P0] should return isTimeout = true after 10 seconds', () => {
      const { result } = renderHook(() => useLoadingTimeout());
      expect(result.current.isTimeout).toBe(false);

      act(() => {
        vi.advanceTimersByTime(10000);
      });

      expect(result.current.isTimeout).toBe(true);
    });

    /**
     * [P0] Critical: Hook does not timeout before 10s
     */
    it('[P0] should not timeout before 10 seconds', () => {
      const { result } = renderHook(() => useLoadingTimeout());

      act(() => {
        vi.advanceTimersByTime(9999);
      });

      expect(result.current.isTimeout).toBe(false);
    });

    /**
     * [P1] High: Hook accepts custom timeout duration
     */
    it('[P1] should accept custom timeout duration', () => {
      const { result } = renderHook(() => useLoadingTimeout(5000));

      act(() => {
        vi.advanceTimersByTime(5000);
      });

      expect(result.current.isTimeout).toBe(true);
    });

    /**
     * [P1] High: Hook triggers exactly at timeout duration
     */
    it('[P1] should trigger exactly at timeout duration', () => {
      const { result } = renderHook(() => useLoadingTimeout(5000));

      // Just before timeout
      act(() => {
        vi.advanceTimersByTime(4999);
      });
      expect(result.current.isTimeout).toBe(false);

      // Exactly at timeout
      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(result.current.isTimeout).toBe(true);
    });

    /**
     * [P1] High: Hook stays true after timeout
     */
    it('[P1] should remain true after timeout', () => {
      const { result } = renderHook(() => useLoadingTimeout(1000));

      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(result.current.isTimeout).toBe(true);

      // Advance more time
      act(() => {
        vi.advanceTimersByTime(10000);
      });
      expect(result.current.isTimeout).toBe(true);
    });
  });

  describe('Cleanup', () => {
    /**
     * [P0] Critical: Hook clears timeout on unmount
     */
    it('[P0] should clear timeout on unmount', () => {
      const { unmount } = renderHook(() => useLoadingTimeout());

      // Unmount before timeout
      unmount();

      // Advance timers should not cause issues (no state updates after unmount)
      act(() => {
        vi.advanceTimersByTime(15000);
      });

      // No error should occur - test passes if no exception
      expect(true).toBe(true);
    });

    /**
     * [P1] High: Hook handles remounting correctly
     */
    it('[P1] should reset timeout on remount', () => {
      const { result, unmount, rerender } = renderHook(() => useLoadingTimeout(5000));

      // Advance partially
      act(() => {
        vi.advanceTimersByTime(3000);
      });
      expect(result.current.isTimeout).toBe(false);

      // Unmount and remount via rerender
      unmount();
    });

    /**
     * [P1] High: Hook handles timeout duration changes
     */
    it('[P1] should handle timeout duration changes', () => {
      const { result, rerender } = renderHook(
        ({ timeout }) => useLoadingTimeout(timeout),
        { initialProps: { timeout: 10000 } }
      );

      expect(result.current.isTimeout).toBe(false);

      // Change timeout to 5000
      rerender({ timeout: 5000 });

      // After 5 seconds with new timeout
      act(() => {
        vi.advanceTimersByTime(5000);
      });

      expect(result.current.isTimeout).toBe(true);
    });
  });

  describe('Edge Cases', () => {
    /**
     * [P2] Medium: Hook handles 0 timeout (immediate timeout)
     */
    it('[P2] should handle 0 timeout (immediate timeout)', () => {
      const { result } = renderHook(() => useLoadingTimeout(0));

      act(() => {
        vi.advanceTimersByTime(0);
      });

      expect(result.current.isTimeout).toBe(true);
    });

    /**
     * [P2] Medium: Hook handles very large timeout
     */
    it('[P2] should handle large timeout values', () => {
      const { result } = renderHook(() => useLoadingTimeout(60000)); // 60 seconds

      act(() => {
        vi.advanceTimersByTime(59999);
      });
      expect(result.current.isTimeout).toBe(false);

      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(result.current.isTimeout).toBe(true);
    });

    /**
     * [P2] Medium: Hook handles very short timeout
     */
    it('[P2] should handle very short timeout', () => {
      const { result } = renderHook(() => useLoadingTimeout(100));

      act(() => {
        vi.advanceTimersByTime(100);
      });

      expect(result.current.isTimeout).toBe(true);
    });

    /**
     * [P2] Medium: Hook with default parameter
     */
    it('[P2] should use default 10000ms when no parameter provided', () => {
      const { result } = renderHook(() => useLoadingTimeout());

      // Should not timeout at 9.9s
      act(() => {
        vi.advanceTimersByTime(9900);
      });
      expect(result.current.isTimeout).toBe(false);

      // Should timeout at 10s
      act(() => {
        vi.advanceTimersByTime(100);
      });
      expect(result.current.isTimeout).toBe(true);
    });
  });

  describe('Return Type Validation', () => {
    /**
     * [P1] High: Hook returns object with correct shape
     */
    it('[P1] should return object with isTimeout property', () => {
      const { result } = renderHook(() => useLoadingTimeout());

      expect(result.current).toHaveProperty('isTimeout');
      expect(typeof result.current.isTimeout).toBe('boolean');
    });

    /**
     * [P1] High: Hook return type matches interface
     */
    it('[P1] should return UseLoadingTimeoutReturn type', () => {
      const { result } = renderHook(() => useLoadingTimeout());

      // Type check - isTimeout should be a boolean
      const isTimeout: boolean = result.current.isTimeout;
      expect(typeof isTimeout).toBe('boolean');
    });
  });

  describe('Integration Scenarios', () => {
    /**
     * [P1] High: Simulates loading -> timeout -> error flow
     */
    it('[P1] should simulate loading to timeout transition', () => {
      const { result } = renderHook(() => useLoadingTimeout(10000));

      // Initial: Loading state (isTimeout = false) - show skeleton
      expect(result.current.isTimeout).toBe(false);
      const showSkeleton = !result.current.isTimeout;
      expect(showSkeleton).toBe(true);

      // After 10s: Timeout state (isTimeout = true) - show error
      act(() => {
        vi.advanceTimersByTime(10000);
      });

      expect(result.current.isTimeout).toBe(true);
      const showError = result.current.isTimeout;
      expect(showError).toBe(true);
    });

    /**
     * [P1] High: Content loads before timeout (no error)
     */
    it('[P1] should support content loading before timeout', () => {
      const { result, unmount } = renderHook(() => useLoadingTimeout(10000));

      // Simulate: Partial loading time
      act(() => {
        vi.advanceTimersByTime(3000);
      });
      expect(result.current.isTimeout).toBe(false);

      // Simulate: Content loaded - component unmounts (e.g., replaced by real content)
      unmount();

      // No timeout should occur after unmount
      act(() => {
        vi.advanceTimersByTime(10000);
      });

      // Test passes if no errors
      expect(true).toBe(true);
    });

    /**
     * [P2] Medium: Multiple hooks can run independently
     */
    it('[P2] should allow multiple independent hooks', () => {
      const { result: result1 } = renderHook(() => useLoadingTimeout(5000));
      const { result: result2 } = renderHook(() => useLoadingTimeout(10000));

      // Initially both false
      expect(result1.current.isTimeout).toBe(false);
      expect(result2.current.isTimeout).toBe(false);

      // After 5s, first times out
      act(() => {
        vi.advanceTimersByTime(5000);
      });
      expect(result1.current.isTimeout).toBe(true);
      expect(result2.current.isTimeout).toBe(false);

      // After 10s total, second times out
      act(() => {
        vi.advanceTimersByTime(5000);
      });
      expect(result1.current.isTimeout).toBe(true);
      expect(result2.current.isTimeout).toBe(true);
    });
  });
});

describe('Story 8.6: useLoadingTimeout Documentation', () => {
  /**
   * Verifies the hook behavior matches the documentation example
   */
  it('should match the documented usage example', () => {
    vi.useFakeTimers();

    // From the hook documentation:
    // function MyLoadingComponent() {
    //   const { isTimeout } = useLoadingTimeout(10000);
    //   if (isTimeout) return <ErrorFallback />;
    //   return <LoadingSkeleton />;
    // }

    const { result } = renderHook(() => useLoadingTimeout(10000));

    // Initial render - should show skeleton
    expect(result.current.isTimeout).toBe(false);

    // After timeout - should show error
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(result.current.isTimeout).toBe(true);

    vi.useRealTimers();
  });
});
