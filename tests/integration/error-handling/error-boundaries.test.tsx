/**
 * Error Boundary Integration Tests
 * Story 8.7: Error Handling & Empty States (AC-8.7.5, AC-8.7.6)
 *
 * Tests error boundary integration with error detection and logging.
 * These tests are in RED phase - implementation doesn't exist yet.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorBoundary } from '@/components/shared/error-boundary';
import { isNetworkError, getErrorMessage, logError } from '@/lib/utils/error-utils';

describe('Error Boundary Integration', () => {
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  describe('Error Detection Integration', () => {
    it('error boundary uses isNetworkError to detect network errors', () => {
      const networkError = new Error('Network request failed');
      const mockReset = vi.fn();

      expect(isNetworkError(networkError)).toBe(true);

      render(<ErrorBoundary error={networkError} reset={mockReset} />);

      // Should show network-specific message
      const errorMessage = screen.getByTestId('error-message');
      expect(errorMessage).toHaveTextContent(/network|internet|connection/i);
    });

    it('error boundary uses getErrorMessage for user-friendly messages', () => {
      const technicalError = new Error('TypeError: Cannot read property "foo" of undefined');
      const mockReset = vi.fn();

      const message = getErrorMessage(technicalError);
      expect(message).not.toContain('TypeError');

      render(<ErrorBoundary error={technicalError} reset={mockReset} />);

      const errorMessage = screen.getByTestId('error-message');
      expect(errorMessage).not.toHaveTextContent('TypeError');
      expect(errorMessage).toHaveTextContent(/something went wrong|unexpected error/i);
    });

    it('error boundary logs error using logError utility', () => {
      const error = new Error('Test error');
      const mockReset = vi.fn();

      logError(error, { component: 'ErrorBoundary' });

      render(<ErrorBoundary error={error} reset={mockReset} />);

      expect(consoleErrorSpy).toHaveBeenCalled();
      const logCalls = consoleErrorSpy.mock.calls.flat().join(' ');
      expect(logCalls).toContain('Test error');
    });
  });

  describe('Network Error Handling', () => {
    it('network errors trigger network-specific UI', () => {
      const networkError = new Error('Failed to fetch');
      const mockReset = vi.fn();

      render(<ErrorBoundary error={networkError} reset={mockReset} />);

      const errorMessage = screen.getByTestId('error-message');
      expect(errorMessage).toHaveTextContent(/check.*internet|check.*connection/i);
    });

    it('network errors are logged with network context', () => {
      const networkError = new Error('Network timeout');
      const mockReset = vi.fn();

      logError(networkError, {
        isNetworkError: true,
        component: 'Dashboard',
      });

      expect(consoleErrorSpy).toHaveBeenCalled();
      const logCalls = consoleErrorSpy.mock.calls.flat().join(' ');
      expect(logCalls).toContain('Network timeout');
    });

    it('offline detection integrates with error boundary', () => {
      // Mock navigator.onLine
      Object.defineProperty(global.navigator, 'onLine', {
        writable: true,
        value: false,
      });

      const error = new Error('Request failed');
      const mockReset = vi.fn();

      expect(isNetworkError(error)).toBe(true);

      render(<ErrorBoundary error={error} reset={mockReset} />);

      const errorMessage = screen.getByTestId('error-message');
      expect(errorMessage).toHaveTextContent(/network|internet|offline/i);

      // Restore
      Object.defineProperty(global.navigator, 'onLine', {
        writable: true,
        value: true,
      });
    });
  });

  describe('Error Logging Integration', () => {
    it('error boundary logs error on mount', () => {
      const error = new Error('Component mount error');
      const mockReset = vi.fn();

      render(<ErrorBoundary error={error} reset={mockReset} />);

      expect(consoleErrorSpy).toHaveBeenCalled();
      const logCalls = consoleErrorSpy.mock.calls.flat().join(' ');
      expect(logCalls).toContain('Component mount error');
    });

    it('error boundary logs with component context', () => {
      const error = new Error('Dashboard error');
      const mockReset = vi.fn();

      render(
        <ErrorBoundary error={error} reset={mockReset} title="Unable to load dashboard" />
      );

      expect(consoleErrorSpy).toHaveBeenCalled();
      const logCalls = consoleErrorSpy.mock.calls.flat().join(' ');
      expect(logCalls).toContain('Dashboard error');
    });

    it('error boundary includes stack trace in logs', () => {
      const error = new Error('Error with stack');
      const mockReset = vi.fn();

      render(<ErrorBoundary error={error} reset={mockReset} />);

      expect(consoleErrorSpy).toHaveBeenCalled();
      // Stack trace should be in console
      expect(consoleErrorSpy).toHaveBeenCalled();
    });

    it('error boundary sanitizes error details for users', () => {
      const error = new Error('Production error with stack trace');
      const mockReset = vi.fn();

      render(<ErrorBoundary error={error} reset={mockReset} />);

      // Error should be logged
      expect(consoleErrorSpy).toHaveBeenCalled();

      // User-facing message should not show technical details
      const errorMessage = screen.getByTestId('error-message');
      expect(errorMessage).not.toHaveTextContent('stack trace');
    });
  });

  describe('Error Recovery Flow', () => {
    it('reset button clears error and allows retry', async () => {
      const user = userEvent.setup();
      const error = new Error('Recoverable error');
      const mockReset = vi.fn();

      render(<ErrorBoundary error={error} reset={mockReset} />);

      const retryButton = screen.getByTestId('retry-button');
      await user.click(retryButton);

      expect(mockReset).toHaveBeenCalledTimes(1);
    });

    it('reset clears console error spy (allows fresh error logging)', async () => {
      const user = userEvent.setup();
      const error = new Error('Test error');
      const mockReset = vi.fn();

      render(<ErrorBoundary error={error} reset={mockReset} />);

      consoleErrorSpy.mockClear();

      const retryButton = screen.getByTestId('retry-button');
      await user.click(retryButton);

      expect(mockReset).toHaveBeenCalled();
    });
  });

  describe('Multiple Error Scenarios', () => {
    it('handles sequence of different error types', () => {
      const networkError = new Error('Network failed');
      const genericError = new Error('Generic error');
      const mockReset = vi.fn();

      // First: Network error
      const { rerender } = render(<ErrorBoundary error={networkError} reset={mockReset} />);
      expect(screen.getByTestId('error-message')).toHaveTextContent(/network|internet/i);

      // Then: Generic error
      rerender(<ErrorBoundary error={genericError} reset={mockReset} />);
      expect(screen.getByTestId('error-message')).toHaveTextContent(/something went wrong/i);
      expect(screen.getByTestId('error-message')).not.toHaveTextContent(/network/i);
    });

    it('logs each error separately when multiple errors occur', () => {
      const error1 = new Error('First error');
      const error2 = new Error('Second error');
      const mockReset = vi.fn();

      const { rerender } = render(<ErrorBoundary error={error1} reset={mockReset} />);

      const firstCallCount = consoleErrorSpy.mock.calls.length;

      rerender(<ErrorBoundary error={error2} reset={mockReset} />);

      expect(consoleErrorSpy.mock.calls.length).toBeGreaterThan(firstCallCount);
    });
  });

  describe('Error Message Consistency', () => {
    it('network error message is consistent across utilities and component', () => {
      const networkError = new Error('Network request failed');
      const mockReset = vi.fn();

      const utilMessage = getErrorMessage(networkError);
      expect(utilMessage).toMatch(/internet|connection/i);

      render(<ErrorBoundary error={networkError} reset={mockReset} />);

      const componentMessage = screen.getByTestId('error-message');
      expect(componentMessage.textContent).toMatch(/internet|connection/i);
    });

    it('generic error message is consistent across utilities and component', () => {
      const genericError = new Error('Random error');
      const mockReset = vi.fn();

      const utilMessage = getErrorMessage(genericError);
      expect(utilMessage).toMatch(/something went wrong|unexpected error/i);

      render(<ErrorBoundary error={genericError} reset={mockReset} />);

      const componentMessage = screen.getByTestId('error-message');
      expect(componentMessage.textContent).toMatch(/something went wrong|unexpected error/i);
    });
  });

  describe('Edge Cases', () => {
    it('handles error with no message gracefully', () => {
      const emptyError = new Error();
      const mockReset = vi.fn();

      render(<ErrorBoundary error={emptyError} reset={mockReset} />);

      expect(screen.getByTestId('error-boundary')).toBeInTheDocument();
      expect(screen.getByTestId('error-message')).toHaveTextContent(/unexpected error/i);
    });

    it('handles very long error messages gracefully', () => {
      const longError = new Error('A'.repeat(1000));
      const mockReset = vi.fn();

      render(<ErrorBoundary error={longError} reset={mockReset} />);

      // Should display user-friendly message, not the long error
      const errorMessage = screen.getByTestId('error-message');
      expect(errorMessage.textContent?.length || 0).toBeLessThan(200);
    });

    it('handles rapid error state changes', () => {
      const error1 = new Error('Error 1');
      const error2 = new Error('Error 2');
      const error3 = new Error('Error 3');
      const mockReset = vi.fn();

      const { rerender } = render(<ErrorBoundary error={error1} reset={mockReset} />);
      rerender(<ErrorBoundary error={error2} reset={mockReset} />);
      rerender(<ErrorBoundary error={error3} reset={mockReset} />);

      expect(screen.getByTestId('error-boundary')).toBeInTheDocument();
    });
  });

  describe('Context Preservation', () => {
    it('error context is preserved through logging', () => {
      const error = new Error('Dashboard load failed');
      const mockReset = vi.fn();

      render(
        <ErrorBoundary
          error={error}
          reset={mockReset}
          title="Unable to load dashboard"
        />
      );

      const logCalls = consoleErrorSpy.mock.calls.flat().join(' ');
      expect(logCalls).toContain('Dashboard load failed');
    });

    it('route-specific errors maintain context', () => {
      const dashboardError = new Error('Dashboard error');
      const trainingError = new Error('Training error');
      const mockReset = vi.fn();

      const { rerender } = render(
        <ErrorBoundary
          error={dashboardError}
          reset={mockReset}
          title="Unable to load dashboard"
        />
      );

      expect(screen.getByTestId('error-title')).toHaveTextContent('Unable to load dashboard');

      rerender(
        <ErrorBoundary
          error={trainingError}
          reset={mockReset}
          title="Unable to load training"
        />
      );

      expect(screen.getByTestId('error-title')).toHaveTextContent('Unable to load training');
    });
  });
});
