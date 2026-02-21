/**
 * ErrorFallback Component
 * Story 8.6: Loading States & Skeletons (AC-8.6.5)
 *
 * Displays a user-friendly error message when loading takes longer than expected.
 * Provides a retry button to attempt reloading the page.
 */

'use client';

import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface ErrorFallbackProps {
  /** Custom message to display (default: "Taking longer than expected...") */
  message?: string;
  /** Custom retry button text (default: "Retry") */
  retryText?: string;
  /** Callback when retry button is clicked (default: reload page) */
  onRetry?: () => void;
}

export function ErrorFallback({
  message = 'Taking longer than expected...',
  retryText = 'Retry',
  onRetry,
}: ErrorFallbackProps) {
  const handleRetry = () => {
    if (onRetry) {
      onRetry();
    } else {
      // Default: reload the page
      window.location.reload();
    }
  };

  return (
    <div
      className="flex flex-col items-center justify-center min-h-[400px] p-6"
      data-testid="error-fallback"
    >
      <div className="flex flex-col items-center space-y-4 max-w-md text-center">
        <AlertCircle className="h-12 w-12 text-destructive" aria-hidden="true" />
        <h2 className="text-xl font-semibold text-foreground">
          {message}
        </h2>
        <p className="text-sm text-muted-foreground">
          The page is taking longer to load than usual. This might be due to a
          slow connection or server issue.
        </p>
        <Button
          onClick={handleRetry}
          variant="default"
          size="default"
          className="mt-4"
          data-testid="retry-button"
        >
          {retryText}
        </Button>
      </div>
    </div>
  );
}
