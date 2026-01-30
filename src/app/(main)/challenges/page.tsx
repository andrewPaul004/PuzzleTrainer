/**
 * Challenges Page - Server Component
 * Story 7.6: Daily Challenges
 *
 * Displays today's challenge and challenge history
 * Server component wrapper with Suspense boundary
 *
 * @see AC-7.6.3
 * @see docs/sprint-artifacts/7-6-daily-challenges.md
 */

import { Suspense } from 'react';
import { Metadata } from 'next';
import ChallengesClient from './client';

/**
 * Metadata for Challenges Page
 */
export const metadata: Metadata = {
  title: 'Daily Challenges - PuzzleTrainer',
  description: 'View your daily challenges and track your completion streak',
};

/**
 * Challenges Page Skeleton Loader
 * Shows loading state while data is fetching
 */
function ChallengesSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header skeleton */}
      <div className="mb-8">
        <div className="h-10 w-64 bg-muted animate-pulse rounded mb-2" />
        <div className="h-6 w-96 bg-muted animate-pulse rounded" />
      </div>

      {/* Today's challenge skeleton */}
      <div className="mb-8">
        <div className="h-8 w-48 bg-muted animate-pulse rounded mb-4" />
        <div className="h-64 bg-muted animate-pulse rounded" />
      </div>

      {/* Stats grid skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="h-24 bg-muted animate-pulse rounded" />
        <div className="h-24 bg-muted animate-pulse rounded" />
        <div className="h-24 bg-muted animate-pulse rounded" />
      </div>

      {/* History skeleton */}
      <div className="mb-8">
        <div className="h-8 w-48 bg-muted animate-pulse rounded mb-4" />
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-20 bg-muted animate-pulse rounded" />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Challenges Page - Server Component
 * Wraps client component with Suspense boundary
 */
export default function ChallengesPage() {
  return (
    <Suspense fallback={<ChallengesSkeleton />}>
      <ChallengesClient />
    </Suspense>
  );
}
