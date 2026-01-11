/**
 * Assessment History Page
 * Story 5.7: Assessment History & Progress
 * Route: /assessment/history
 *
 * Displays user's assessment history with:
 * - List of past assessments (newest first)
 * - Score comparison indicators between consecutive assessments
 * - Trend visualization (line chart)
 * - Most improved skills section
 * - "Retake Assessment" CTA
 */

import { Suspense } from 'react';
import AssessmentHistoryClient from './client';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * Server Component wrapper for assessment history page
 * Uses Next.js 15 App Router pattern with client component for data loading
 */
export default function AssessmentHistoryPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <Suspense fallback={<AssessmentHistorySkeleton />}>
        <AssessmentHistoryClient />
      </Suspense>
    </div>
  );
}

/**
 * Loading skeleton for assessment history page
 */
function AssessmentHistorySkeleton() {
  return (
    <div className="space-y-6">
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-10 w-40" />
      </div>

      {/* Chart skeleton */}
      <Skeleton className="h-[400px] w-full rounded-lg" />

      {/* Most improved skills skeleton */}
      <div className="space-y-4">
        <Skeleton className="h-6 w-48" />
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>

      {/* Assessment list skeleton */}
      <div className="space-y-4">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    </div>
  );
}
