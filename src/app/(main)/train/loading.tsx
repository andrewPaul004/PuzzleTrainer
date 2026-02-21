/**
 * Training Page Loading State
 * Story 8.6: Loading States & Skeletons (AC-8.6.1, AC-8.6.2, AC-8.6.4)
 *
 * Loading state for training module browser.
 * Shows grid of SkillCard skeletons matching final layout.
 */

import { SkillCardSkeleton } from '@/components/shared/skeletons';

export default function TrainLoading() {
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
