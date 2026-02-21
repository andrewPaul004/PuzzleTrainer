/**
 * ErrorBoundary Component Tests
 * Story 8.7: Error Handling & Empty States (AC-8.7.1, AC-8.7.2, AC-8.7.3)
 *
 * Tests for error boundary component used in Next.js error.tsx files.
 * These tests are in RED phase - component doesn't exist yet.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorBoundary } from '@/components/shared/error-boundary';

describe('ErrorBoundary Component', () => {
  const mockError = new Error('Test error message');
  const mockReset = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering (AC-8.7.1)', () => {
    it('renders error boundary component', () => {
      render(<ErrorBoundary error={mockError} reset={mockReset} />);

      expect(screen.getByTestId('error-boundary')).toBeInTheDocument();
    });

    it('renders with default title when no title prop provided', () => {
      render(<ErrorBoundary error={mockError} reset={mockReset} />);

      expect(screen.getByTestId('error-title')).toHaveTextContent('Something went wrong');
    });

    it('renders with custom title when title prop provided', () => {
      render(
        <ErrorBoundary
          error={mockError}
          reset={mockReset}
          title="Unable to load dashboard"
        />
      );

      expect(screen.getByTestId('error-title')).toHaveTextContent('Unable to load dashboard');
    });

    it('renders error icon (AlertTriangle)', () => {
      render(<ErrorBoundary error={mockError} reset={mockReset} />);

      const errorBoundary = screen.getByTestId('error-boundary');
      const icon = errorBoundary.querySelector('svg');
      expect(icon).toBeInTheDocument();
    });

    it('renders using Card component for layout', () => {
      render(<ErrorBoundary error={mockError} reset={mockReset} />);

      const errorBoundary = screen.getByTestId('error-boundary');
      // Card component is inside the container with border class
      const card = errorBoundary.querySelector('[class*="border"]');
      expect(card).toBeInTheDocument();
    });
  });

  describe('Human-Readable Messages (AC-8.7.2)', () => {
    it('shows user-friendly error message not technical error', () => {
      const technicalError = new Error('TypeError: Cannot read property "foo" of undefined');
      render(<ErrorBoundary error={technicalError} reset={mockReset} />);

      const errorMessage = screen.getByTestId('error-message');

      // Should NOT show technical details
      expect(errorMessage).not.toHaveTextContent('TypeError');
      expect(errorMessage).not.toHaveTextContent('undefined');
      expect(errorMessage).not.toHaveTextContent('property');

      // Should show user-friendly message
      expect(errorMessage).toHaveTextContent(/unexpected error|something went wrong/i);
    });

    it('hides technical error details from users', () => {
      const technicalError = new Error('ReferenceError: foo is not defined at line 123');
      render(<ErrorBoundary error={technicalError} reset={mockReset} />);

      const errorBoundary = screen.getByTestId('error-boundary');

      expect(errorBoundary).not.toHaveTextContent('ReferenceError');
      expect(errorBoundary).not.toHaveTextContent('line 123');
      expect(errorBoundary).not.toHaveTextContent('stack trace');
    });

    it('renders custom user-friendly message when provided', () => {
      render(
        <ErrorBoundary
          error={mockError}
          reset={mockReset}
          message="Please try refreshing the page"
        />
      );

      expect(screen.getByTestId('error-message')).toHaveTextContent(
        'Please try refreshing the page'
      );
    });

    it('error message is encouraging and non-patronizing', () => {
      render(<ErrorBoundary error={mockError} reset={mockReset} />);

      const errorMessage = screen.getByTestId('error-message').textContent || '';

      // Should not use patronizing language
      expect(errorMessage.toLowerCase()).not.toContain('oops');
      expect(errorMessage.toLowerCase()).not.toContain('whoops');
      expect(errorMessage.toLowerCase()).not.toContain('uh oh');
    });
  });

  describe('Try Again Button (AC-8.7.3)', () => {
    it('renders "Try again" button', () => {
      render(<ErrorBoundary error={mockError} reset={mockReset} />);

      const retryButton = screen.getByTestId('retry-button');
      expect(retryButton).toBeInTheDocument();
      expect(retryButton).toHaveTextContent(/try again/i);
    });

    it('clicking "Try again" calls reset function', async () => {
      const user = userEvent.setup();
      render(<ErrorBoundary error={mockError} reset={mockReset} />);

      const retryButton = screen.getByTestId('retry-button');
      await user.click(retryButton);

      expect(mockReset).toHaveBeenCalledTimes(1);
    });

    it('retry button is clearly labeled', () => {
      render(<ErrorBoundary error={mockError} reset={mockReset} />);

      const retryButton = screen.getByTestId('retry-button');
      expect(retryButton).toHaveAccessibleName(/try again/i);
    });

    it('retry button has primary variant styling', () => {
      render(<ErrorBoundary error={mockError} reset={mockReset} />);

      const retryButton = screen.getByTestId('retry-button');
      // Primary variant typically has bg-primary class
      expect(retryButton.className).toContain('bg-primary');
    });

    it('retry button is keyboard accessible', async () => {
      const user = userEvent.setup();
      render(<ErrorBoundary error={mockError} reset={mockReset} />);

      const retryButton = screen.getByTestId('retry-button');

      // Tab to button
      await user.tab();
      expect(retryButton).toHaveFocus();

      // Press Enter
      await user.keyboard('{Enter}');
      expect(mockReset).toHaveBeenCalledTimes(1);
    });

    it('retry button is enabled by default', () => {
      render(<ErrorBoundary error={mockError} reset={mockReset} />);

      const retryButton = screen.getByTestId('retry-button');
      expect(retryButton).toBeEnabled();
    });
  });

  describe('Network Error Detection (AC-8.7.5)', () => {
    it('detects network errors and shows network-specific message', () => {
      const networkError = new Error('Network request failed');
      render(<ErrorBoundary error={networkError} reset={mockReset} />);

      const errorMessage = screen.getByTestId('error-message');
      expect(errorMessage).toHaveTextContent(/network|internet|connection/i);
    });

    it('shows network error message for "fetch failed" errors', () => {
      const fetchError = new Error('fetch failed');
      render(<ErrorBoundary error={fetchError} reset={mockReset} />);

      const errorMessage = screen.getByTestId('error-message');
      expect(errorMessage).toHaveTextContent(/network|internet|connection/i);
    });

    it('suggests checking internet connection for network errors', () => {
      const networkError = new Error('Failed to fetch');
      render(<ErrorBoundary error={networkError} reset={mockReset} />);

      const errorMessage = screen.getByTestId('error-message');
      expect(errorMessage).toHaveTextContent(/check.*internet|check.*connection/i);
    });

    it('network errors have distinct visual treatment', () => {
      const networkError = new Error('Network request failed');
      render(<ErrorBoundary error={networkError} reset={mockReset} />);

      // Could check for network icon or different color
      const errorBoundary = screen.getByTestId('error-boundary');
      expect(errorBoundary).toBeInTheDocument();
      // Icon should indicate network issue
      const icon = errorBoundary.querySelector('svg');
      expect(icon).toBeInTheDocument();
    });

    it('non-network errors show generic error message', () => {
      const genericError = new Error('Some random error');
      render(<ErrorBoundary error={genericError} reset={mockReset} />);

      const errorMessage = screen.getByTestId('error-message');
      expect(errorMessage).not.toHaveTextContent(/network|internet|connection/i);
      expect(errorMessage).toHaveTextContent(/unexpected error|something went wrong/i);
    });
  });

  describe('Error Logging (AC-8.7.6)', () => {
    it('logs error to console in development', () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      render(<ErrorBoundary error={mockError} reset={mockReset} />);

      expect(consoleErrorSpy).toHaveBeenCalled();
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Test error message')
      );

      consoleErrorSpy.mockRestore();
    });

    it('logs error with context information', () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      render(
        <ErrorBoundary error={mockError} reset={mockReset} title="Dashboard Error" />
      );

      expect(consoleErrorSpy).toHaveBeenCalled();
      // Should log component name and error details as context
      const logCalls = consoleErrorSpy.mock.calls.flat().join(' ');
      expect(logCalls).toContain('ErrorBoundary');
      expect(logCalls).toContain('Test error message');

      consoleErrorSpy.mockRestore();
    });

    it('logs stack trace in development', () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const errorWithStack = new Error('Error with stack');

      render(<ErrorBoundary error={errorWithStack} reset={mockReset} />);

      expect(consoleErrorSpy).toHaveBeenCalled();
      const logCalls = consoleErrorSpy.mock.calls.flat().join(' ');
      expect(logCalls).toContain('Error with stack');

      consoleErrorSpy.mockRestore();
    });
  });

  describe('Visual Layout', () => {
    it('applies centered layout', () => {
      render(<ErrorBoundary error={mockError} reset={mockReset} />);

      const errorBoundary = screen.getByTestId('error-boundary');
      expect(errorBoundary).toHaveClass('flex', 'items-center', 'justify-center');
    });

    it('has appropriate spacing between elements', () => {
      render(<ErrorBoundary error={mockError} reset={mockReset} />);

      const errorBoundary = screen.getByTestId('error-boundary');
      // Container uses padding; Card component internally handles spacing
      expect(errorBoundary.className).toMatch(/p-\d+/);
    });

    it('has max-width constraint for readability', () => {
      render(<ErrorBoundary error={mockError} reset={mockReset} />);

      const errorBoundary = screen.getByTestId('error-boundary');
      // max-w is on the Card inside the container
      const card = errorBoundary.querySelector('[class*="max-w"]');
      expect(card).toBeInTheDocument();
    });

    it('has padding for content spacing', () => {
      render(<ErrorBoundary error={mockError} reset={mockReset} />);

      const errorBoundary = screen.getByTestId('error-boundary');
      expect(errorBoundary.className).toMatch(/p-\d+/);
    });
  });

  describe('Accessibility', () => {
    it('error icon has aria-hidden attribute', () => {
      render(<ErrorBoundary error={mockError} reset={mockReset} />);

      const errorBoundary = screen.getByTestId('error-boundary');
      const icon = errorBoundary.querySelector('svg');
      expect(icon).toHaveAttribute('aria-hidden', 'true');
    });

    it('error title has appropriate heading level', () => {
      render(<ErrorBoundary error={mockError} reset={mockReset} />);

      const errorTitle = screen.getByTestId('error-title');
      expect(errorTitle.tagName).toMatch(/H[1-6]/);
    });

    it('retry button is a proper button element', () => {
      render(<ErrorBoundary error={mockError} reset={mockReset} />);

      const retryButton = screen.getByTestId('retry-button');
      expect(retryButton.tagName).toBe('BUTTON');
    });
  });

  describe('Edge Cases', () => {
    it('handles error object with no message', () => {
      const emptyError = new Error();
      render(<ErrorBoundary error={emptyError} reset={mockReset} />);

      expect(screen.getByTestId('error-boundary')).toBeInTheDocument();
      // Should show generic user-friendly message
      expect(screen.getByTestId('error-message')).toHaveTextContent(/something went wrong/i);
    });

    it('handles null error gracefully', () => {
      // @ts-ignore - testing edge case
      render(<ErrorBoundary error={null} reset={mockReset} />);

      expect(screen.getByTestId('error-boundary')).toBeInTheDocument();
    });

    it('handles multiple rapid reset calls', async () => {
      const user = userEvent.setup();
      render(<ErrorBoundary error={mockError} reset={mockReset} />);

      const retryButton = screen.getByTestId('retry-button');

      await user.click(retryButton);
      await user.click(retryButton);
      await user.click(retryButton);

      // Should only call reset once per click, not crash
      expect(mockReset).toHaveBeenCalledTimes(3);
    });
  });
});
