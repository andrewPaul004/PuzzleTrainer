import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SessionTimer } from '@/components/training/session-timer';

/**
 * Component Unit Tests: SessionTimer
 * Story 3.2 - AC6, AC10 Tests (RED Phase)
 *
 * These tests WILL FAIL until SessionTimer component is implemented.
 */

describe('SessionTimer Component', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should display time in MM:SS format', () => {
    // GIVEN: SessionTimer with 135 seconds (2:15)
    const onComplete = vi.fn();
    render(<SessionTimer initialSeconds={135} onComplete={onComplete} />);

    // THEN: Displays "02:15"
    expect(screen.getByText('02:15')).toBeInTheDocument();
  });

  it('should count down from initial time', async () => {
    // GIVEN: SessionTimer with 60 seconds
    const onComplete = vi.fn();
    render(<SessionTimer initialSeconds={60} onComplete={onComplete} />);

    // THEN: Initially shows "01:00"
    expect(screen.getByText('01:00')).toBeInTheDocument();

    // WHEN: 1 second passes
    await vi.advanceTimersByTimeAsync(1000);

    // THEN: Shows "00:59"
    expect(screen.getByText('00:59')).toBeInTheDocument();

    // WHEN: Another 58 seconds pass
    await vi.advanceTimersByTimeAsync(58000);

    // THEN: Shows "00:01"
    expect(screen.getByText('00:01')).toBeInTheDocument();
  });

  it('should call onComplete when time reaches 0', async () => {
    // GIVEN: SessionTimer with 3 seconds
    const onComplete = vi.fn();
    render(<SessionTimer initialSeconds={3} onComplete={onComplete} />);

    // WHEN: 3 seconds pass
    await vi.advanceTimersByTimeAsync(3000);

    // THEN: onComplete is called
    expect(onComplete).toHaveBeenCalledOnce();

    // AND: Timer shows "00:00"
    expect(screen.getByText('00:00')).toBeInTheDocument();
  });

  it('should apply normal state styling when time > 30s', () => {
    // GIVEN: SessionTimer with 45 seconds
    const onComplete = vi.fn();
    const { container } = render(<SessionTimer initialSeconds={45} onComplete={onComplete} />);

    // THEN: Timer has normal styling (white text, no animation)
    const timer = container.querySelector('[data-testid="session-timer"]');
    expect(timer).toHaveClass('text-white');
    expect(timer).not.toHaveClass('text-warning');
    expect(timer).not.toHaveClass('text-error');
  });

  it('should apply warning state styling when 10s < time <= 30s', () => {
    // GIVEN: SessionTimer with 25 seconds
    const onComplete = vi.fn();
    const { container } = render(<SessionTimer initialSeconds={25} onComplete={onComplete} />);

    // THEN: Timer has warning styling (amber text, animate-pulse)
    const timer = container.querySelector('[data-testid="session-timer"]');
    expect(timer).toHaveClass('text-warning');
    expect(timer).toHaveClass('animate-pulse');
  });

  it('should apply critical state styling when time <= 10s', () => {
    // GIVEN: SessionTimer with 8 seconds
    const onComplete = vi.fn();
    const { container } = render(<SessionTimer initialSeconds={8} onComplete={onComplete} />);

    // THEN: Timer has critical styling (red text, animate-pulse)
    const timer = container.querySelector('[data-testid="session-timer"]');
    expect(timer).toHaveClass('text-error');
    expect(timer).toHaveClass('animate-pulse');
  });

  it('should transition from normal to warning to critical states', async () => {
    // GIVEN: SessionTimer with 35 seconds
    const onComplete = vi.fn();
    const { container } = render(<SessionTimer initialSeconds={35} onComplete={onComplete} />);

    // THEN: Initially normal state
    let timer = container.querySelector('[data-testid="session-timer"]');
    expect(timer).toHaveClass('text-white');

    // WHEN: 10 seconds pass (now at 25s)
    await vi.advanceTimersByTimeAsync(10000);

    // THEN: Warning state
    timer = container.querySelector('[data-testid="session-timer"]');
    expect(timer).toHaveClass('text-warning');

    // WHEN: 20 more seconds pass (now at 5s)
    await vi.advanceTimersByTimeAsync(20000);

    // THEN: Critical state
    timer = container.querySelector('[data-testid="session-timer"]');
    expect(timer).toHaveClass('text-error');
  });

  it('should support pause functionality', async () => {
    // GIVEN: SessionTimer with isPaused prop
    const onComplete = vi.fn();
    const { rerender } = render(
      <SessionTimer initialSeconds={30} onComplete={onComplete} isPaused={false} />
    );

    // WHEN: 1 second passes
    await vi.advanceTimersByTimeAsync(1000);

    // THEN: Timer counts down to 29s
    expect(screen.getByText('00:29')).toBeInTheDocument();

    // WHEN: Timer is paused (keep same initialSeconds)
    rerender(<SessionTimer initialSeconds={30} onComplete={onComplete} isPaused={true} />);

    // AND: More time passes
    await vi.advanceTimersByTimeAsync(5000);

    // THEN: Timer remains at 29s (paused - timer doesn't change when paused)
    expect(screen.getByText('00:29')).toBeInTheDocument();
  });

  it('should resume from paused state', async () => {
    // GIVEN: SessionTimer that starts running, then paused at 29s
    const onComplete = vi.fn();
    const { rerender } = render(
      <SessionTimer initialSeconds={30} onComplete={onComplete} isPaused={false} />
    );

    // WHEN: 1 second passes
    await vi.advanceTimersByTimeAsync(1000);

    // THEN: Shows "00:29"
    expect(screen.getByText('00:29')).toBeInTheDocument();

    // WHEN: Timer is paused
    rerender(<SessionTimer initialSeconds={30} onComplete={onComplete} isPaused={true} />);

    // AND: Time passes (should not count down)
    await vi.advanceTimersByTimeAsync(2000);

    // THEN: Still shows "00:29" (paused)
    expect(screen.getByText('00:29')).toBeInTheDocument();

    // WHEN: Timer resumes
    rerender(<SessionTimer initialSeconds={30} onComplete={onComplete} isPaused={false} />);

    // AND: 1 second passes
    await vi.advanceTimersByTimeAsync(1000);

    // THEN: Timer counts down to 28s (resumed from 29)
    expect(screen.getByText('00:28')).toBeInTheDocument();
  });

  it('should use JetBrains Mono font', () => {
    // GIVEN: SessionTimer is rendered
    const onComplete = vi.fn();
    const { container } = render(<SessionTimer initialSeconds={60} onComplete={onComplete} />);

    // THEN: Timer uses monospace font class
    const timer = container.querySelector('[data-testid="session-timer"]');
    expect(timer).toHaveClass('font-mono');
  });

  it('should clean up interval on unmount', () => {
    // GIVEN: SessionTimer is mounted
    const onComplete = vi.fn();
    const { unmount } = render(<SessionTimer initialSeconds={10} onComplete={onComplete} />);

    // WHEN: Component unmounts
    unmount();

    // AND: Time passes
    vi.advanceTimersByTime(15000);

    // THEN: onComplete should NOT be called (cleanup happened)
    expect(onComplete).not.toHaveBeenCalled();
  });
});
