/**
 * Achievements Page Loading State
 * Story 8.6: Loading States & Skeletons (AC-8.6.1, AC-8.6.2, AC-8.6.4, AC-8.6.5)
 *
 * Loading state for achievements gallery.
 * Shows category tabs skeleton, badge grid, and filter controls.
 * Shows error fallback after 10 seconds if data doesn't load.
 */

'use client';

import { AchievementBadgeSkeleton } from '@/components/shared/skeletons';
import { ErrorFallback } from '@/components/shared/error-fallback';
import { useLoadingTimeout } from '@/hooks/use-loading-timeout';

export default function AchievementsLoading() {
  const { isTimeout } = useLoadingTimeout(10000);

  // Show error fallback after 10 seconds
  if (isTimeout) {
    return <ErrorFallback message="Achievements are taking longer than expected..." />;
  }

  return (
    <div className="container mx-auto p-6">
      {/* Page title skeleton */}
      <div className="animate-pulse h-8 w-56 bg-muted rounded mb-6" />

      {/* Category Tabs Skeleton */}
      <div className="flex gap-2 mb-6 border-b pb-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="animate-pulse h-10 w-24 bg-muted rounded" />
        ))}
      </div>

      {/* Filter Controls Skeleton */}
      <div className="flex gap-2 mb-6">
        <div className="animate-pulse h-9 w-32 bg-muted rounded" />
        <div className="animate-pulse h-9 w-32 bg-muted rounded" />
      </div>

      {/* Achievement Badge Grid - responsive */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
          <AchievementBadgeSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
