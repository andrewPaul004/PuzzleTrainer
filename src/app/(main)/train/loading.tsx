/**
 * Training Page Loading State
 * Story 8.6: Loading States & Skeletons (AC-8.6.1, AC-8.6.2, AC-8.6.4, AC-8.6.5)
 *
 * Loading state for training module browser.
 * Shows grid of SkillCard skeletons matching final layout.
 * Shows error fallback after 10 seconds if data doesn't load.
 */

'use client';

import { SkillCardSkeleton } from '@/components/shared/skeletons';
import { ErrorFallback } from '@/components/shared/error-fallback';
import { useLoadingTimeout } from '@/hooks/use-loading-timeout';

export default function TrainLoading() {
  const { isTimeout } = useLoadingTimeout(10000);

  // Show error fallback after 10 seconds
  if (isTimeout) {
    return <ErrorFallback message="Training modules are taking longer than expected..." />;
  }

  return (
    <div className="container mx-auto p-6">
      {/* Page title skeleton */}
      <div className="mb-6">
        <div className="animate-pulse h-8 w-64 bg-muted rounded mb-2" />
        <div className="animate-pulse h-4 w-96 bg-muted rounded" />
      </div>

      {/* Skill Cards Grid - responsive: 1/2/3 columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <SkillCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
