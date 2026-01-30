/**
 * Achievements Gallery Page
 * Story 7.5: Achievements Gallery
 *
 * Server Component wrapper that uses Suspense boundary
 * for the client component that uses useSearchParams.
 *
 * @see docs/sprint-artifacts/7-5-achievements-gallery.md
 */

import { Suspense } from 'react';
import AchievementsClient from './client';

export const metadata = {
  title: 'Achievements | PuzzleTrainer',
  description: 'View your earned achievements and track progress toward new ones',
};

/**
 * Server Component wrapper for Achievements page
 * Uses Next.js 15 searchParams pattern with Suspense boundary
 */
export default function AchievementsPage() {
  return (
    <Suspense fallback={<AchievementsSkeleton />}>
      <AchievementsClient />
    </Suspense>
  );
}

/**
 * Skeleton loader for achievements page
 */
function AchievementsSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header skeleton */}
      <div className="mb-8">
        <div className="h-10 w-48 bg-muted animate-pulse rounded mb-2" />
        <div className="h-8 w-32 bg-muted animate-pulse rounded" />
      </div>

      {/* Filter skeleton */}
      <div className="mb-6 flex justify-end">
        <div className="h-10 w-[180px] bg-muted animate-pulse rounded" />
      </div>

      {/* Tabs skeleton */}
      <div className="h-10 w-full bg-muted animate-pulse rounded mb-8" />

      {/* Grid skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div key={i} className="h-48 bg-muted animate-pulse rounded-lg" />
        ))}
      </div>
    </div>
  );
}
