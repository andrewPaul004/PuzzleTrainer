/**
 * Progress Page Loading State
 * Story 8.6: Loading States & Skeletons (AC-8.6.1, AC-8.6.2, AC-8.6.4, AC-8.6.5)
 *
 * Loading state for progress tracking page.
 * Shows TrendGraph skeleton, time range selector, and session history list.
 * Shows error fallback after 10 seconds if data doesn't load.
 */

'use client';

import { TrendGraphSkeleton, SessionHistorySkeleton } from '@/components/shared/skeletons';
import { ErrorFallback } from '@/components/shared/error-fallback';
import { useLoadingTimeout } from '@/hooks/use-loading-timeout';

export default function ProgressLoading() {
  const { isTimeout } = useLoadingTimeout(10000);

  // Show error fallback after 10 seconds
  if (isTimeout) {
    return <ErrorFallback message="Progress data is taking longer than expected..." />;
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Page title skeleton */}
      <div className="animate-pulse h-8 w-48 bg-muted rounded mb-4" />

      {/* Time Range Selector Skeleton */}
      <div className="flex gap-2 mb-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="animate-pulse h-9 w-20 bg-muted rounded" />
        ))}
      </div>

      {/* Trend Graph Skeleton */}
      <TrendGraphSkeleton height={300} />

      {/* Session History Section */}
      <div className="mt-8">
        <div className="animate-pulse h-6 w-40 bg-muted rounded mb-4" />
        <SessionHistorySkeleton count={8} />
      </div>
    </div>
  );
}
