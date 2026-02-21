/**
 * ErrorBoundary Component
 * Story 8.7: Error Handling & Empty States
 *
 * Reusable error boundary component for displaying user-friendly error messages.
 * Used by Next.js error.tsx files in route segments.
 *
 * Implements:
 * - AC-8.7.1: Error boundary component for all route segments
 * - AC-8.7.2: Human-readable error messages (hides technical details)
 * - AC-8.7.3: "Try again" button with reset functionality
 * - AC-8.7.5: Network error detection and specific messaging
 * - AC-8.7.6: Error logging with context
 */

import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { isNetworkError, getErrorMessage, logError } from '@/lib/utils/error-utils';

export interface ErrorBoundaryProps {
  /** Error object from Next.js error boundary */
  error: Error & { digest?: string };
  /** Reset function to retry rendering */
  reset: () => void;
  /** Custom title (default: "Something went wrong") */
  title?: string;
  /** Custom message (default: auto-generated from error type) */
  message?: string;
}

/**
 * Shared error boundary component
 *
 * Displays user-friendly error UI with:
 * - AlertTriangle icon
 * - Title (customizable per route)
 * - User-friendly message (auto-detects network errors)
 * - "Try again" button to reset error state
 *
 * Technical error details are logged but hidden from users.
 */
export function ErrorBoundary({ error, reset, title, message }: ErrorBoundaryProps) {
  // Log error on mount (AC-8.7.6)
  useEffect(() => {
    logError(error, {
      component: 'ErrorBoundary',
      isNetworkError: isNetworkError(error),
      digest: error?.digest,
    });
  }, [error]);

  // Determine user-friendly message (AC-8.7.2, AC-8.7.5)
  const displayTitle = title || 'Something went wrong';
  const displayMessage = message || getErrorMessage(error);

  // Determine if network error for potential styling differences (AC-8.7.5)
  const isNetwork = isNetworkError(error);

  return (
    <div
      className="flex min-h-[400px] w-full items-center justify-center p-6"
      data-testid="error-boundary"
    >
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-3" role="alert">
            <div
              className={`rounded-full p-2 ${
                isNetwork
                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                  : 'bg-destructive/10 text-destructive'
              }`}
            >
              <AlertTriangle
                className="h-6 w-6"
                aria-hidden="true"
                data-testid="error-icon"
              />
            </div>
            <h2
              className="text-xl font-semibold"
              data-testid="error-title"
            >
              {displayTitle}
            </h2>
          </div>
        </CardHeader>

        <CardContent>
          <p
            className="text-muted-foreground"
            data-testid="error-message"
          >
            {displayMessage}
          </p>
        </CardContent>

        <CardFooter>
          <Button
            onClick={reset}
            variant="default"
            className="w-full"
            data-testid="retry-button"
          >
            Try again
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
