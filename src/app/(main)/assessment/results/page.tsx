/**
 * @file page.tsx
 * @description Assessment results display page
 * Story 5.5: Assessment Results Display (AC-5.5.1, AC-5.5.2, AC-5.5.3, AC-5.5.4, AC-5.5.5)
 *
 * This page displays:
 * - Congratulations header with assessment date
 * - Radar chart visualizing all skill scores
 * - Focus areas highlighting weakest skills
 * - Comparison indicators (if previous assessment exists)
 * - "View Recommended Training" CTA
 */

import { Suspense } from 'react';
import AssessmentResultsClient from './client';

export const metadata = {
  title: 'Assessment Results | PuzzleTrainer',
  description: 'View your cognitive skill assessment results and personalized training recommendations',
};

/**
 * Server Component wrapper for Assessment Results page
 * Uses Next.js 15 searchParams pattern with Suspense boundary
 */
export default function AssessmentResultsPage() {
  return (
    <Suspense fallback={<ResultsSkeleton />}>
      <AssessmentResultsClient />
    </Suspense>
  );
}

/**
 * Skeleton loader for results page
 */
function ResultsSkeleton() {
  return (
    <div className="container max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Header skeleton */}
      <div className="text-center space-y-2">
        <div className="h-8 w-64 bg-muted animate-pulse rounded mx-auto" />
        <div className="h-4 w-48 bg-muted animate-pulse rounded mx-auto" />
      </div>

      {/* Chart skeleton */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="h-[400px] bg-muted animate-pulse rounded" />
      </div>

      {/* Focus areas skeleton */}
      <div className="space-y-4">
        <div className="h-6 w-48 bg-muted animate-pulse rounded" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-muted animate-pulse rounded" />
          ))}
        </div>
      </div>

      {/* CTA skeleton */}
      <div className="flex justify-center">
        <div className="h-12 w-64 bg-primary/20 animate-pulse rounded" />
      </div>
    </div>
  );
}
