/**
 * Error Utilities
 * Story 8.7: Error Handling & Empty States
 *
 * Provides utilities for:
 * - Network error detection (AC-8.7.5)
 * - User-friendly error messages (AC-8.7.2)
 * - Error logging with context (AC-8.7.6)
 */

/**
 * Checks if an error is a network-related error (AC-8.7.5)
 *
 * Network errors are detected by:
 * - Error message contains "network", "fetch", "offline", or "connection" (case-insensitive)
 * - navigator.onLine is false
 *
 * @param error - Error object to check (or error-like object with message property)
 * @returns true if error is network-related, false otherwise
 */
export function isNetworkError(error: unknown): boolean {
  // Handle null/undefined
  if (!error) {
    return false;
  }

  // Check navigator.onLine status (browser is offline)
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return true;
  }

  // Extract message from error object
  let message = '';
  if (error instanceof Error) {
    message = error.message;
  } else if (typeof error === 'object' && 'message' in error) {
    message = String((error as { message: unknown }).message);
  } else {
    return false;
  }

  // Check for network-related keywords (case-insensitive)
  const networkKeywords = ['network', 'fetch', 'offline', 'connection'];
  const lowerMessage = message.toLowerCase();

  return networkKeywords.some((keyword) => lowerMessage.includes(keyword));
}

/**
 * Generates a user-friendly error message (AC-8.7.2, AC-8.7.5)
 *
 * Returns network-specific message for network errors, generic message for others.
 * Never exposes technical details to users (e.g., stack traces, type names).
 *
 * @param error - Error object
 * @returns User-friendly error message
 */
export function getErrorMessage(error: unknown): string {
  // Check if it's a network error
  if (isNetworkError(error)) {
    return 'Check your internet connection and try again.';
  }

  // Generic message for all other errors (non-patronizing, encouraging)
  return 'Something went wrong. Please try again.';
}

/**
 * Logs an error with context for debugging (AC-8.7.6)
 *
 * In development: Logs full error details to console
 * In production: Logs to console (Vercel Analytics integration would go here)
 *
 * Automatically sanitizes sensitive information (passwords, tokens, API keys)
 *
 * @param error - Error to log
 * @param context - Optional context object (component name, action, etc.)
 */
export function logError(error: unknown, context?: Record<string, unknown>): void {
  // Prepare timestamp
  const timestamp = new Date().toISOString();

  // Extract error details
  let errorMessage = 'Unknown error';
  let errorStack: string | undefined;

  if (error instanceof Error) {
    errorMessage = error.message;
    errorStack = error.stack;
  } else if (typeof error === 'object' && error !== null && 'message' in error) {
    errorMessage = String((error as { message: unknown }).message);
  } else if (typeof error === 'string') {
    errorMessage = error;
  }

  // Sanitize context to remove sensitive fields
  const sensitiveFields = ['password', 'token', 'apikey', 'secret', 'authorization'];
  const sanitizedContext: Record<string, unknown> = {};

  if (context) {
    for (const [key, value] of Object.entries(context)) {
      if (sensitiveFields.some((field) => key.toLowerCase().includes(field.toLowerCase()))) {
        sanitizedContext[key] = '[REDACTED]';
      } else {
        sanitizedContext[key] = value;
      }
    }
  }

  // Build log message
  const logMessage = `[Error] ${timestamp}`;
  const logContext = Object.keys(sanitizedContext).length > 0
    ? `Context: ${JSON.stringify(sanitizedContext)}`
    : '';

  // Log to console (in both dev and production for now)
  // In future, production could send to Vercel Analytics or external service
  console.error(logMessage);
  console.error(`Message: ${errorMessage}`);
  if (logContext) {
    console.error(logContext);
  }
  if (errorStack) {
    console.error(`Stack: ${errorStack}`);
  }

  // Future: Send to Vercel Analytics in production
  // if (process.env.NODE_ENV === 'production') {
  //   // Send to analytics service
  // }
}
