/**
 * ErrorFallback Component Tests
 * Story 8.6: Loading States & Skeletons (AC-8.6.5)
 *
 * Tests for error fallback component shown when loading times out.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorFallback } from '@/components/shared/error-fallback';

describe('ErrorFallback Component', () => {
  describe('Rendering', () => {
    it('renders with default message', () => {
      render(<ErrorFallback />);

      expect(screen.getByTestId('error-fallback')).toBeInTheDocument();
      expect(screen.getByText('Taking longer than expected...')).toBeInTheDocument();
    });

    it('renders with custom message', () => {
      render(<ErrorFallback message="Custom timeout message" />);

      expect(screen.getByText('Custom timeout message')).toBeInTheDocument();
    });

    it('renders with default retry button text', () => {
      render(<ErrorFallback />);

      expect(screen.getByTestId('retry-button')).toHaveTextContent('Retry');
    });

    it('renders with custom retry button text', () => {
      render(<ErrorFallback retryText="Try Again" />);

      expect(screen.getByTestId('retry-button')).toHaveTextContent('Try Again');
    });

    it('displays alert icon', () => {
      render(<ErrorFallback />);

      // AlertCircle icon is rendered
      const icon = screen.getByTestId('error-fallback').querySelector('svg');
      expect(icon).toBeInTheDocument();
    });

    it('displays helpful description text', () => {
      render(<ErrorFallback />);

      expect(
        screen.getByText(/The page is taking longer to load than usual/i)
      ).toBeInTheDocument();
      expect(
        screen.getByText(/slow connection or server issue/i)
      ).toBeInTheDocument();
    });
  });

  describe('Retry Behavior', () => {
    it('calls window.location.reload when retry clicked (default behavior)', async () => {
      const user = userEvent.setup();
      const reloadSpy = vi.fn();
      Object.defineProperty(window, 'location', {
        value: { reload: reloadSpy },
        writable: true,
      });

      render(<ErrorFallback />);

      const retryButton = screen.getByTestId('retry-button');
      await user.click(retryButton);

      expect(reloadSpy).toHaveBeenCalledTimes(1);
    });

    it('calls custom onRetry callback when provided', async () => {
      const user = userEvent.setup();
      const onRetry = vi.fn();

      render(<ErrorFallback onRetry={onRetry} />);

      const retryButton = screen.getByTestId('retry-button');
      await user.click(retryButton);

      expect(onRetry).toHaveBeenCalledTimes(1);
    });

    it('does not call window.location.reload when custom onRetry provided', async () => {
      const user = userEvent.setup();
      const reloadSpy = vi.fn();
      Object.defineProperty(window, 'location', {
        value: { reload: reloadSpy },
        writable: true,
      });
      const onRetry = vi.fn();

      render(<ErrorFallback onRetry={onRetry} />);

      const retryButton = screen.getByTestId('retry-button');
      await user.click(retryButton);

      expect(onRetry).toHaveBeenCalledTimes(1);
      expect(reloadSpy).not.toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA attributes on icon', () => {
      render(<ErrorFallback />);

      const icon = screen.getByTestId('error-fallback').querySelector('svg');
      expect(icon).toHaveAttribute('aria-hidden', 'true');
    });

    it('retry button is keyboard accessible', () => {
      render(<ErrorFallback />);

      const retryButton = screen.getByTestId('retry-button');
      expect(retryButton).toBeEnabled();
      expect(retryButton.tagName).toBe('BUTTON');
    });
  });

  describe('Visual Layout', () => {
    it('applies centered layout classes', () => {
      render(<ErrorFallback />);

      const container = screen.getByTestId('error-fallback');
      expect(container).toHaveClass('flex', 'flex-col', 'items-center', 'justify-center');
    });

    it('has minimum height for proper spacing', () => {
      render(<ErrorFallback />);

      const container = screen.getByTestId('error-fallback');
      expect(container).toHaveClass('min-h-[400px]');
    });
  });
});
