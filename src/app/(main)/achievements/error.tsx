'use client';

/**
 * Achievements Page Error Boundary
 * Story 8.7: Error Handling & Empty States (AC-8.7.1)
 *
 * Next.js 15 error boundary for the achievements route segment.
 * Catches React errors and displays user-friendly error UI.
 */

import { ErrorBoundary } from '@/components/shared/error-boundary';

export default function AchievementsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorBoundary
      error={error}
      reset={reset}
      title="Unable to load achievements"
    />
  );
}
