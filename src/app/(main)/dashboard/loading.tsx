/**
 * Dashboard Loading State
 * Story 8.6: Loading States & Skeletons (AC-8.6.1, AC-8.6.2, AC-8.6.4, AC-8.6.5)
 *
 * Next.js 15 route-level loading state shown while dashboard page.tsx loads.
 * Matches the dashboard layout structure to prevent layout shift (CLS = 0).
 * Shows error fallback after 10 seconds if data doesn't load.
 */

'use client';

import { StatsCardSkeleton, XpBarSkeleton } from '@/components/shared/skeletons';
import { ErrorFallback } from '@/components/shared/error-fallback';
import { useLoadingTimeout } from '@/hooks/use-loading-timeout';

export default function DashboardLoading() {
  const { isTimeout } = useLoadingTimeout(10000);

  // Show error fallback after 10 seconds
  if (isTimeout) {
    return <ErrorFallback message="Dashboard is taking longer than expected..." />;
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* XP Bar Skeleton at top */}
      <XpBarSkeleton />

      {/* Stats Cards Grid - 4 columns on desktop, 2 on tablet, 1 on mobile */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCardSkeleton />
        <StatsCardSkeleton />
        <StatsCardSkeleton />
        <StatsCardSkeleton />
      </div>

      {/* Streak Display Skeleton */}
      <div className="flex items-center space-x-4 p-4 bg-card rounded-lg border">
        <div className="animate-pulse h-12 w-12 rounded-full bg-muted" />
        <div className="flex-1 space-y-2">
          <div className="animate-pulse h-5 w-32 bg-muted rounded" />
          <div className="animate-pulse h-4 w-48 bg-muted rounded" />
        </div>
      </div>

      {/* Recent Activity Skeleton */}
      <div className="space-y-2">
        <div className="animate-pulse h-6 w-40 bg-muted rounded mb-4" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center space-x-4 p-4 bg-card rounded-lg border">
            <div className="animate-pulse h-10 w-10 rounded-full bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="animate-pulse h-4 w-3/4 bg-muted rounded" />
              <div className="animate-pulse h-3 w-1/2 bg-muted rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
