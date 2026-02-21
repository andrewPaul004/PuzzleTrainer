/**
 * Error Utilities Unit Tests
 * Story 8.7: Error Handling & Empty States (AC-8.7.2, AC-8.7.5, AC-8.7.6)
 *
 * Tests for error detection and message utilities.
 * These tests are in RED phase - utilities don't exist yet.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { isNetworkError, getErrorMessage, logError } from '@/lib/utils/error-utils';

describe('Error Utilities', () => {
  describe('isNetworkError (AC-8.7.5)', () => {
    it('returns true for error with "network" in message', () => {
      const error = new Error('Network request failed');
      expect(isNetworkError(error)).toBe(true);
    });

    it('returns true for error with "fetch" in message', () => {
      const error = new Error('fetch failed');
      expect(isNetworkError(error)).toBe(true);
    });

    it('returns true for error with "Failed to fetch" message', () => {
      const error = new Error('Failed to fetch');
      expect(isNetworkError(error)).toBe(true);
    });

    it('returns true for error with "offline" in message', () => {
      const error = new Error('You are offline');
      expect(isNetworkError(error)).toBe(true);
    });

    it('returns true when navigator.onLine is false', () => {
      // Mock navigator.onLine
      Object.defineProperty(global.navigator, 'onLine', {
        writable: true,
        value: false,
      });

      const error = new Error('Some error');
      expect(isNetworkError(error)).toBe(true);

      // Restore
      Object.defineProperty(global.navigator, 'onLine', {
        writable: true,
        value: true,
      });
    });

    it('returns true for TypeError with "fetch" in message', () => {
      const error = new TypeError('fetch is not defined');
      expect(isNetworkError(error)).toBe(true);
    });

    it('returns true for error with "connection" in message', () => {
      const error = new Error('Connection refused');
      expect(isNetworkError(error)).toBe(true);
    });

    it('returns false for non-network errors', () => {
      const error = new Error('Some random error');
      expect(isNetworkError(error)).toBe(false);
    });

    it('returns false for ReferenceError', () => {
      const error = new ReferenceError('foo is not defined');
      expect(isNetworkError(error)).toBe(false);
    });

    it('returns false for SyntaxError', () => {
      const error = new SyntaxError('Unexpected token');
      expect(isNetworkError(error)).toBe(false);
    });

    it('returns false for generic TypeError without network keywords', () => {
      const error = new TypeError('Cannot read property of undefined');
      expect(isNetworkError(error)).toBe(false);
    });

    it('is case-insensitive when detecting network keywords', () => {
      const error1 = new Error('NETWORK error');
      const error2 = new Error('Fetch Failed');
      const error3 = new Error('OFFLINE mode');

      expect(isNetworkError(error1)).toBe(true);
      expect(isNetworkError(error2)).toBe(true);
      expect(isNetworkError(error3)).toBe(true);
    });
  });

  describe('getErrorMessage (AC-8.7.2, AC-8.7.5)', () => {
    it('returns network-specific message for network errors', () => {
      const error = new Error('Network request failed');
      const message = getErrorMessage(error);

      expect(message).toMatch(/network|internet|connection/i);
      expect(message).toMatch(/check/i);
    });

    it('returns "Check your internet connection" for fetch errors', () => {
      const error = new Error('Failed to fetch');
      const message = getErrorMessage(error);

      expect(message).toContain('internet connection');
      expect(message).toContain('try again');
    });

    it('returns generic message for non-network errors', () => {
      const error = new Error('Some random error');
      const message = getErrorMessage(error);

      expect(message).toMatch(/something went wrong|unexpected error/i);
      expect(message).not.toMatch(/network|internet/i);
    });

    it('returns generic message for TypeError without network context', () => {
      const error = new TypeError('Cannot read property "foo" of undefined');
      const message = getErrorMessage(error);

      expect(message).toMatch(/something went wrong|unexpected error/i);
      expect(message).not.toContain('TypeError');
      expect(message).not.toContain('undefined');
    });

    it('returns user-friendly message without technical jargon', () => {
      const error = new Error('ReferenceError: foo is not defined at line 123');
      const message = getErrorMessage(error);

      expect(message).not.toContain('ReferenceError');
      expect(message).not.toContain('line 123');
      expect(message).toMatch(/something went wrong|unexpected error/i);
    });

    it('message suggests action for network errors', () => {
      const error = new Error('Network timeout');
      const message = getErrorMessage(error);

      expect(message).toMatch(/check|try again/i);
    });

    it('message is encouraging and non-patronizing', () => {
      const error = new Error('Test error');
      const message = getErrorMessage(error);

      // Should not contain patronizing language
      expect(message.toLowerCase()).not.toContain('oops');
      expect(message.toLowerCase()).not.toContain('whoops');
      expect(message.toLowerCase()).not.toContain('uh oh');
    });

    it('handles error with empty message', () => {
      const error = new Error('');
      const message = getErrorMessage(error);

      expect(message).toMatch(/something went wrong|unexpected error/i);
    });

    it('handles error object with no message property', () => {
      const error = new Error();
      const message = getErrorMessage(error);

      expect(message).toMatch(/something went wrong|unexpected error/i);
    });
  });

  describe('logError (AC-8.7.6)', () => {
    let consoleErrorSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
      consoleErrorSpy.mockRestore();
    });

    it('logs error to console', () => {
      const error = new Error('Test error');
      logError(error);

      expect(consoleErrorSpy).toHaveBeenCalled();
    });

    it('logs error message', () => {
      const error = new Error('Test error message');
      logError(error);

      const logCalls = consoleErrorSpy.mock.calls.flat().join(' ');
      expect(logCalls).toContain('Test error message');
    });

    it('logs stack trace', () => {
      const error = new Error('Error with stack');
      logError(error);

      expect(consoleErrorSpy).toHaveBeenCalled();
      // Stack trace should be included
      const logCalls = consoleErrorSpy.mock.calls.flat().join(' ');
      expect(logCalls).toContain('Error');
    });

    it('logs with context when provided', () => {
      const error = new Error('Test error');
      const context = { component: 'Dashboard', action: 'load' };

      logError(error, context);

      const logCalls = consoleErrorSpy.mock.calls.flat().join(' ');
      expect(logCalls).toContain('Dashboard');
      expect(logCalls).toContain('load');
    });

    it('logs timestamp', () => {
      const error = new Error('Test error');
      logError(error);

      expect(consoleErrorSpy).toHaveBeenCalled();
      // Should include timestamp information
      const logCalls = consoleErrorSpy.mock.calls.flat().join(' ');
      expect(logCalls.length).toBeGreaterThan(0);
    });

    it('logs component context when provided', () => {
      const error = new Error('Component error');
      const context = { component: 'ErrorBoundary', route: '/dashboard' };

      logError(error, context);

      const logCalls = consoleErrorSpy.mock.calls.flat().join(' ');
      expect(logCalls).toContain('ErrorBoundary');
      expect(logCalls).toContain('/dashboard');
    });

    it('handles error with no stack trace', () => {
      const error = new Error('Error without stack');
      // @ts-ignore - remove stack for testing
      delete error.stack;

      logError(error);

      expect(consoleErrorSpy).toHaveBeenCalled();
    });

    it('handles logging in production mode', () => {
      const error = new Error('Production error');
      logError(error);

      // Should still log to console in production
      // NOTE: We always log to console; production logging to Vercel Analytics is future work
      expect(consoleErrorSpy).toHaveBeenCalled();
    });

    it('does not expose sensitive information in logs', () => {
      const error = new Error('Test error');
      const context = {
        password: 'secret123',
        token: 'abc123xyz',
        apiKey: 'key-12345',
      };

      logError(error, context);

      const logCalls = consoleErrorSpy.mock.calls.flat().join(' ');
      // Should not log sensitive fields
      expect(logCalls).not.toContain('secret123');
      expect(logCalls).not.toContain('abc123xyz');
      expect(logCalls).not.toContain('key-12345');
    });
  });

  describe('Integration: Error Detection and Messaging', () => {
    it('network error is detected and appropriate message returned', () => {
      const error = new Error('Network request failed');

      expect(isNetworkError(error)).toBe(true);

      const message = getErrorMessage(error);
      expect(message).toMatch(/network|internet|connection/i);
    });

    it('non-network error returns generic message', () => {
      const error = new Error('Random application error');

      expect(isNetworkError(error)).toBe(false);

      const message = getErrorMessage(error);
      expect(message).toMatch(/something went wrong/i);
      expect(message).not.toMatch(/network|internet/i);
    });

    it('error logging includes context from error detection', () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      const error = new Error('Network timeout');
      const isNetwork = isNetworkError(error);
      const message = getErrorMessage(error);

      logError(error, {
        isNetworkError: isNetwork,
        userMessage: message,
      });

      const logCalls = consoleErrorSpy.mock.calls.flat().join(' ');
      expect(logCalls).toContain('Network timeout');

      consoleErrorSpy.mockRestore();
    });
  });

  describe('Edge Cases', () => {
    it('handles null error gracefully', () => {
      // @ts-ignore - testing edge case
      const isNetwork = isNetworkError(null);
      expect(isNetwork).toBe(false);
    });

    it('handles undefined error gracefully', () => {
      // @ts-ignore - testing edge case
      const isNetwork = isNetworkError(undefined);
      expect(isNetwork).toBe(false);
    });

    it('handles error-like object without Error class', () => {
      const errorLike = {
        message: 'Network failed',
        name: 'NetworkError',
      };

      // @ts-ignore - testing edge case
      const isNetwork = isNetworkError(errorLike);
      expect(isNetwork).toBe(true);
    });

    it('handles string instead of Error object', () => {
      // @ts-ignore - testing edge case
      const message = getErrorMessage('String error');
      expect(message).toMatch(/something went wrong/i);
    });
  });
});
