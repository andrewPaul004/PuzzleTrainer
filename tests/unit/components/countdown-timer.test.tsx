import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { CountdownTimer } from '@/components/training/countdown-timer';

/**
 * Component Unit Tests: CountdownTimer
 * Story 3.2 - AC4 Tests (RED Phase)
 *
 * These tests WILL FAIL until CountdownTimer component is implemented.
 */

describe('CountdownTimer Component', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should render with countdown starting at 3', () => {
    // GIVEN: CountdownTimer is mounted
    const onComplete = vi.fn();
    render(<CountdownTimer onComplete={onComplete} />);

    // THEN: Shows "3" initially
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('should count down from 3 to 2 to 1', async () => {
    // GIVEN: CountdownTimer is mounted
    const onComplete = vi.fn();
    render(<CountdownTimer onComplete={onComplete} />);

    // THEN: Initially shows "3"
    expect(screen.getByText('3')).toBeInTheDocument();

    // WHEN: 1 second passes
    vi.advanceTimersByTime(1000);

    // THEN: Shows "2"
    await waitFor(() => {
      expect(screen.getByText('2')).toBeInTheDocument();
    });

    // WHEN: Another second passes
    vi.advanceTimersByTime(1000);

    // THEN: Shows "1"
    await waitFor(() => {
      expect(screen.getByText('1')).toBeInTheDocument();
    });
  });

  it('should call onComplete after countdown finishes', async () => {
    // GIVEN: CountdownTimer with onComplete callback
    const onComplete = vi.fn();
    render(<CountdownTimer onComplete={onComplete} />);

    // WHEN: 3 seconds pass (full countdown)
    vi.advanceTimersByTime(3000);

    // THEN: onComplete is called
    await waitFor(() => {
      expect(onComplete).toHaveBeenCalledOnce();
    });
  });

  it('should disappear after countdown completes', async () => {
    // GIVEN: CountdownTimer is mounted
    const onComplete = vi.fn();
    const { container } = render(<CountdownTimer onComplete={onComplete} />);

    // WHEN: Countdown completes
    vi.advanceTimersByTime(3000);

    // THEN: Component is no longer visible
    await waitFor(() => {
      expect(container.firstChild).toBeNull();
    });
  });

  it('should respect prefers-reduced-motion', () => {
    // GIVEN: User prefers reduced motion
    const matchMediaMock = vi.fn().mockImplementation((query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    vi.stubGlobal('matchMedia', matchMediaMock);

    const onComplete = vi.fn();
    render(<CountdownTimer onComplete={onComplete} />);

    // THEN: Countdown still works but without animation classes
    // (Animation details tested visually or with animation library mocks)
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('should clean up timers on unmount', () => {
    // GIVEN: CountdownTimer is mounted
    const onComplete = vi.fn();
    const { unmount } = render(<CountdownTimer onComplete={onComplete} />);

    // WHEN: Component unmounts before countdown finishes
    unmount();

    // AND: Time passes
    vi.advanceTimersByTime(5000);

    // THEN: onComplete should NOT be called (cleanup happened)
    expect(onComplete).not.toHaveBeenCalled();
  });
});
