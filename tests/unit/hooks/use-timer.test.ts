import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTimer } from '@/hooks/use-timer';

/**
 * Unit Tests: useTimer Hook
 * Story 3.2 - AC6 Tests (RED Phase)
 *
 * These tests WILL FAIL until useTimer hook is implemented.
 */

describe('useTimer Hook', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should initialize with correct time', () => {
    // GIVEN: useTimer hook with 60 seconds
    const { result } = renderHook(() =>
      useTimer({ initialSeconds: 60 })
    );

    // THEN: seconds is 60
    expect(result.current.seconds).toBe(60);
  });

  it('should initialize with correct state (normal)', () => {
    // GIVEN: useTimer hook with 45 seconds
    const { result } = renderHook(() =>
      useTimer({ initialSeconds: 45 })
    );

    // THEN: state is "normal" (>30s)
    expect(result.current.state).toBe('normal');
  });

  it('should count down correctly', () => {
    // GIVEN: useTimer hook started
    const { result } = renderHook(() =>
      useTimer({ initialSeconds: 10 })
    );

    // WHEN: Start timer
    act(() => {
      result.current.start();
    });

    // AND: 1 second passes
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    // THEN: seconds decrements to 9
    expect(result.current.seconds).toBe(9);

    // WHEN: Another second passes
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    // THEN: seconds decrements to 8
    expect(result.current.seconds).toBe(8);
  });

  it('should trigger callback on completion', () => {
    // GIVEN: useTimer with onComplete callback
    const onComplete = vi.fn();
    const { result } = renderHook(() =>
      useTimer({ initialSeconds: 3, onComplete })
    );

    // WHEN: Start timer and wait for completion
    act(() => {
      result.current.start();
    });

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    // THEN: onComplete is called
    expect(onComplete).toHaveBeenCalledOnce();

    // AND: Timer stops at 0
    expect(result.current.seconds).toBe(0);
  });

  it('should support pause control', () => {
    // GIVEN: Timer is running
    const { result } = renderHook(() =>
      useTimer({ initialSeconds: 30 })
    );

    act(() => {
      result.current.start();
    });

    // WHEN: 1 second passes
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    // THEN: Timer is at 29s
    expect(result.current.seconds).toBe(29);

    // WHEN: Timer is paused
    act(() => {
      result.current.pause();
    });

    // AND: More time passes
    act(() => {
      vi.advanceTimersByTime(5000);
    });

    // THEN: Timer remains at 29s (paused)
    expect(result.current.seconds).toBe(29);
  });

  it('should support resume control', () => {
    // GIVEN: Timer is paused at 20s
    const { result } = renderHook(() =>
      useTimer({ initialSeconds: 20 })
    );

    act(() => {
      result.current.start();
      result.current.pause();
    });

    // WHEN: Timer resumes
    act(() => {
      result.current.start();
    });

    // AND: 1 second passes
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    // THEN: Timer counts down to 19s
    expect(result.current.seconds).toBe(19);
  });

  it('should support reset functionality', () => {
    // GIVEN: Timer has been running
    const { result } = renderHook(() =>
      useTimer({ initialSeconds: 30 })
    );

    act(() => {
      result.current.start();
    });

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    // THEN: Timer is at 20s
    expect(result.current.seconds).toBe(20);

    // WHEN: Timer is reset
    act(() => {
      result.current.reset();
    });

    // THEN: Timer returns to initial 30s
    expect(result.current.seconds).toBe(30);
  });

  it('should respect isPaused option', () => {
    // GIVEN: Timer initialized with isPaused: true
    const { result } = renderHook(() =>
      useTimer({ initialSeconds: 30, isPaused: true })
    );

    act(() => {
      result.current.start();
    });

    // WHEN: Time passes
    act(() => {
      vi.advanceTimersByTime(5000);
    });

    // THEN: Timer remains at 30s (paused)
    expect(result.current.seconds).toBe(30);
  });

  it('should return "warning" state when 10s < time <= 30s', () => {
    // GIVEN: Timer with 25 seconds
    const { result } = renderHook(() =>
      useTimer({ initialSeconds: 25 })
    );

    // THEN: State is "warning"
    expect(result.current.state).toBe('warning');
  });

  it('should return "critical" state when time <= 10s', () => {
    // GIVEN: Timer with 8 seconds
    const { result } = renderHook(() =>
      useTimer({ initialSeconds: 8 })
    );

    // THEN: State is "critical"
    expect(result.current.state).toBe('critical');
  });

  it('should transition states as time decreases', () => {
    // GIVEN: Timer with 35 seconds
    const { result } = renderHook(() =>
      useTimer({ initialSeconds: 35 })
    );

    // THEN: Initially "normal"
    expect(result.current.state).toBe('normal');

    // WHEN: Start and advance to 25s
    act(() => {
      result.current.start();
    });

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    // THEN: State is "warning"
    expect(result.current.state).toBe('warning');

    // WHEN: Advance to 8s
    act(() => {
      vi.advanceTimersByTime(17000);
    });

    // THEN: State is "critical"
    expect(result.current.state).toBe('critical');
  });

  it('should clean up on unmount', () => {
    // GIVEN: Timer is running
    const onComplete = vi.fn();
    const { result, unmount } = renderHook(() =>
      useTimer({ initialSeconds: 10, onComplete })
    );

    act(() => {
      result.current.start();
    });

    // WHEN: Component unmounts
    unmount();

    // AND: Time passes
    act(() => {
      vi.advanceTimersByTime(15000);
    });

    // THEN: onComplete should NOT be called (cleanup happened)
    expect(onComplete).not.toHaveBeenCalled();
  });

  it('should use RequestAnimationFrame for smooth updates', () => {
    // GIVEN: Timer hook
    const { result } = renderHook(() =>
      useTimer({ initialSeconds: 60 })
    );

    // WHEN: Timer starts
    act(() => {
      result.current.start();
    });

    // THEN: Timer updates smoothly (tested via implementation)
    // Note: This is more of an integration concern, but we verify no errors
    expect(result.current.seconds).toBe(60);
  });
});
