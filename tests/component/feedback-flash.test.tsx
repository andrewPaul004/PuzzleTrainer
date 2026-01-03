import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { FeedbackFlash } from '@/components/training/feedback-flash';

/**
 * Component Tests: FeedbackFlash
 * Story 3.3 - RED Phase
 *
 * Tests the FeedbackFlash component in isolation
 *
 * @priority P1 - Core visual feedback component
 */

describe('FeedbackFlash Component', () => {
  let onCompleteMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    onCompleteMock = vi.fn();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should not render when type is null @P1', () => {
    // GIVEN: type is null
    // WHEN: Component renders
    const { container } = render(
      <FeedbackFlash type={null} onComplete={onCompleteMock} />
    );

    // THEN: Nothing is rendered
    expect(container.firstChild).toBeNull();
  });

  it('should render with green background for correct type @P1', () => {
    // GIVEN: type is "correct"
    // WHEN: Component renders
    render(<FeedbackFlash type="correct" onComplete={onCompleteMock} />);

    // THEN: Flash overlay is visible
    const flash = screen.getByTestId('feedback-flash');
    expect(flash).toBeInTheDocument();

    // AND: Has green background color (#10b981)
    const style = window.getComputedStyle(flash);
    expect(style.backgroundColor).toContain('16, 185, 129'); // RGB for #10b981
  });

  it('should render with red background for incorrect type @P1', () => {
    // GIVEN: type is "incorrect"
    // WHEN: Component renders
    render(<FeedbackFlash type="incorrect" onComplete={onCompleteMock} />);

    // THEN: Flash overlay is visible
    const flash = screen.getByTestId('feedback-flash');
    expect(flash).toBeInTheDocument();

    // AND: Has red background color (#f43f5e)
    const style = window.getComputedStyle(flash);
    expect(style.backgroundColor).toContain('244, 63, 94'); // RGB for #f43f5e
  });

  it('should call onComplete after 300ms @P1', async () => {
    // GIVEN: Component renders with type "correct"
    render(<FeedbackFlash type="correct" onComplete={onCompleteMock} />);

    // WHEN: 300ms elapses
    vi.advanceTimersByTime(300);

    // THEN: onComplete callback is called
    await waitFor(() => {
      expect(onCompleteMock).toHaveBeenCalledTimes(1);
    });
  });

  it('should have full-screen overlay with pointer-events-none @P1', () => {
    // GIVEN: Component renders
    render(<FeedbackFlash type="correct" onComplete={onCompleteMock} />);

    // THEN: Flash has full-screen positioning
    const flash = screen.getByTestId('feedback-flash');
    const style = window.getComputedStyle(flash);

    expect(style.position).toBe('fixed');
    expect(style.inset).toBe('0px'); // equivalent to top:0, right:0, bottom:0, left:0

    // AND: Has pointer-events-none (doesn't block interactions)
    expect(style.pointerEvents).toBe('none');

    // AND: Has high z-index (appears on top)
    expect(parseInt(style.zIndex)).toBeGreaterThanOrEqual(50);
  });

  it('should use Framer Motion animation when motion is not reduced @P2', () => {
    // GIVEN: prefers-reduced-motion is NOT set
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query) => ({
        matches: false, // reduced motion NOT preferred
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });

    // WHEN: Component renders
    render(<FeedbackFlash type="correct" onComplete={onCompleteMock} />);

    // THEN: Flash uses Framer Motion (has motion.div attributes)
    const flash = screen.getByTestId('feedback-flash');

    // Framer Motion adds data attributes or specific class names
    // Check for animation-related styles
    const style = window.getComputedStyle(flash);
    expect(style.opacity).toBeDefined();
  });

  it('should show static color when reduced motion is preferred @P1', () => {
    // GIVEN: prefers-reduced-motion is set
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query) => ({
        matches: query === '(prefers-reduced-motion: reduce)', // reduced motion preferred
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });

    // WHEN: Component renders
    render(<FeedbackFlash type="correct" onComplete={onCompleteMock} />);

    // THEN: Flash is rendered with static color (no animation)
    const flash = screen.getByTestId('feedback-flash');
    expect(flash).toBeInTheDocument();

    // AND: Has green background (color still shows)
    const style = window.getComputedStyle(flash);
    expect(style.backgroundColor).toContain('16, 185, 129');

    // AND: Has static opacity (0.3 for reduced motion)
    expect(style.opacity).toBe('0.3');
  });

  it('should cleanup timer on unmount @P2', () => {
    // GIVEN: Component is rendered
    const { unmount } = render(
      <FeedbackFlash type="correct" onComplete={onCompleteMock} />
    );

    // WHEN: Component unmounts before timer completes
    unmount();

    // AND: Timer advances
    vi.advanceTimersByTime(300);

    // THEN: onComplete should NOT be called (timer was cleaned up)
    expect(onCompleteMock).not.toHaveBeenCalled();
  });

  it('should handle rapid type changes @P2', async () => {
    // GIVEN: Component renders with "correct"
    const { rerender } = render(
      <FeedbackFlash type="correct" onComplete={onCompleteMock} />
    );

    // WHEN: Type changes to "incorrect" before timer completes
    rerender(<FeedbackFlash type="incorrect" onComplete={onCompleteMock} />);

    // AND: Timer advances
    vi.advanceTimersByTime(300);

    // THEN: onComplete is called once
    await waitFor(() => {
      expect(onCompleteMock).toHaveBeenCalledTimes(1);
    });
  });
});
