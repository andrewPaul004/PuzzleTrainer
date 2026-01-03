import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { FeedbackFlash } from '@/components/training/feedback-flash';

describe('FeedbackFlash', () => {
  beforeEach(() => {
    vi.useFakeTimers();

    // Mock matchMedia by default (no reduced motion)
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  describe('AC1: Visual feedback with correct/incorrect types', () => {
    it('renders with correct type (green flash)', () => {
      const onComplete = vi.fn();
      const { container } = render(
        <FeedbackFlash type="correct" onComplete={onComplete} />
      );

      // Should render overlay
      const overlay = container.querySelector('div');
      expect(overlay).toBeInTheDocument();
      expect(overlay).toHaveClass('fixed', 'inset-0', 'pointer-events-none', 'z-50');
    });

    it('renders with incorrect type (red flash)', () => {
      const onComplete = vi.fn();
      const { container } = render(
        <FeedbackFlash type="incorrect" onComplete={onComplete} />
      );

      // Should render overlay
      const overlay = container.querySelector('div');
      expect(overlay).toBeInTheDocument();
      expect(overlay).toHaveClass('fixed', 'inset-0', 'pointer-events-none', 'z-50');
    });

    it('renders nothing when type is null', () => {
      const onComplete = vi.fn();
      const { container } = render(
        <FeedbackFlash type={null} onComplete={onComplete} />
      );

      // Should not render anything
      expect(container.firstChild).toBeNull();
    });

    it('uses green color (#10b981) for correct feedback', () => {
      const onComplete = vi.fn();
      const { container } = render(
        <FeedbackFlash type="correct" onComplete={onComplete} />
      );

      const overlay = container.querySelector('div');
      expect(overlay).toHaveStyle({ backgroundColor: '#10b981' });
    });

    it('uses red color (#f43f5e) for incorrect feedback', () => {
      const onComplete = vi.fn();
      const { container } = render(
        <FeedbackFlash type="incorrect" onComplete={onComplete} />
      );

      const overlay = container.querySelector('div');
      expect(overlay).toHaveStyle({ backgroundColor: '#f43f5e' });
    });
  });

  describe('AC1: 300ms duration and onComplete callback', () => {
    it('calls onComplete after 300ms', async () => {
      const onComplete = vi.fn();
      render(<FeedbackFlash type="correct" onComplete={onComplete} />);

      // Should not call immediately
      expect(onComplete).not.toHaveBeenCalled();

      // Fast-forward 299ms
      vi.advanceTimersByTime(299);
      expect(onComplete).not.toHaveBeenCalled();

      // Fast-forward to 300ms
      vi.advanceTimersByTime(1);
      expect(onComplete).toHaveBeenCalledOnce();
    });

    it('does not call onComplete when type is null', () => {
      const onComplete = vi.fn();
      render(<FeedbackFlash type={null} onComplete={onComplete} />);

      vi.advanceTimersByTime(300);
      expect(onComplete).not.toHaveBeenCalled();
    });

    it('cleans up timeout on unmount', () => {
      const onComplete = vi.fn();
      const { unmount } = render(
        <FeedbackFlash type="correct" onComplete={onComplete} />
      );

      // Unmount before timeout completes
      unmount();
      vi.advanceTimersByTime(300);

      // Should not call onComplete after unmount
      expect(onComplete).not.toHaveBeenCalled();
    });
  });

  describe('AC7: Framer Motion animation', () => {
    it('uses motion.div for animated feedback', () => {
      const onComplete = vi.fn();
      const { container } = render(
        <FeedbackFlash type="correct" onComplete={onComplete} />
      );

      // Check for motion div (will have framer-motion data attributes)
      const overlay = container.querySelector('div');
      expect(overlay).toBeTruthy();
    });
  });

  describe('AC8: Reduced motion support', () => {
    it('shows static color when prefers-reduced-motion is enabled', () => {
      // Mock matchMedia for reduced motion
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: vi.fn().mockImplementation((query) => ({
          matches: query === '(prefers-reduced-motion: reduce)',
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        })),
      });

      const onComplete = vi.fn();
      const { container } = render(
        <FeedbackFlash type="correct" onComplete={onComplete} />
      );

      const overlay = container.querySelector('div');
      expect(overlay).toBeInTheDocument();
      // Should have reduced opacity for static display
      expect(overlay).toHaveStyle({ opacity: '0.3' });
    });

    it('uses animation when prefers-reduced-motion is disabled', () => {
      // Mock matchMedia for no reduced motion
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: vi.fn().mockImplementation((query) => ({
          matches: false,
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        })),
      });

      const onComplete = vi.fn();
      const { container } = render(
        <FeedbackFlash type="correct" onComplete={onComplete} />
      );

      const overlay = container.querySelector('div');
      expect(overlay).toBeInTheDocument();
      // Should not have static opacity (will be animated)
      expect(overlay).not.toHaveStyle({ opacity: '0.3' });
    });

    it('maintains 300ms duration even with reduced motion', () => {
      // Mock reduced motion
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: vi.fn().mockImplementation((query) => ({
          matches: query === '(prefers-reduced-motion: reduce)',
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        })),
      });

      const onComplete = vi.fn();
      render(<FeedbackFlash type="correct" onComplete={onComplete} />);

      // Should still call onComplete after 300ms
      vi.advanceTimersByTime(300);
      expect(onComplete).toHaveBeenCalledOnce();
    });
  });

  describe('Full-screen overlay styles', () => {
    it('has pointer-events-none to prevent interaction blocking', () => {
      const onComplete = vi.fn();
      const { container } = render(
        <FeedbackFlash type="correct" onComplete={onComplete} />
      );

      const overlay = container.querySelector('div');
      expect(overlay).toHaveClass('pointer-events-none');
    });

    it('has fixed positioning with inset-0', () => {
      const onComplete = vi.fn();
      const { container } = render(
        <FeedbackFlash type="correct" onComplete={onComplete} />
      );

      const overlay = container.querySelector('div');
      expect(overlay).toHaveClass('fixed', 'inset-0');
    });

    it('has z-50 for proper layering', () => {
      const onComplete = vi.fn();
      const { container } = render(
        <FeedbackFlash type="correct" onComplete={onComplete} />
      );

      const overlay = container.querySelector('div');
      expect(overlay).toHaveClass('z-50');
    });
  });
});
