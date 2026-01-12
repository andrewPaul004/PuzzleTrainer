/**
 * Dashboard Page - Server Component
 * Story 6.1: Dashboard Layout & Overview
 * Loads initial data server-side, then hydrates with client component
 *
 * NOTE: Dexie (IndexedDB) is only available in browser.
 * Server component passes default values, client component hydrates with live data.
 */

import { Suspense } from 'react';
import { Metadata } from 'next';
import { DashboardClient } from './client';
import type { DashboardStats } from '@/lib/utils/dashboard-stats';

/**
 * Metadata for Dashboard Page
 */
export const metadata: Metadata = {
  title: 'Dashboard - PuzzleTrainer',
  description: 'Your training overview and progress',
};

/**
 * Dashboard Page Skeleton Loader
 * Shows loading state while data is fetching
 */
function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-10 bg-muted rounded animate-pulse" />
      <div className="h-12 bg-muted rounded animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="h-24 bg-muted rounded animate-pulse" />
        <div className="h-24 bg-muted rounded animate-pulse" />
        <div className="h-24 bg-muted rounded animate-pulse" />
      </div>
      <div className="h-48 bg-muted rounded animate-pulse" />
    </div>
  );
}

/**
 * Dashboard Page - Server Component
 * Passes default initial values to client component
 * Client component will hydrate with live Dexie data
 */
export default function DashboardPage() {
  // Initial values (will be replaced by useLiveQuery in client component)
  const initialStats: DashboardStats = {
    sessionsThisWeek: 0,
    totalXP: 0,
    totalTimeMs: 0,
    lastModuleTrained: null,
    recommendedModule: null,
  };

  // Default user values (will be replaced by userStore/gamificationStore in client)
  const userId = 'guest';
  const userName = 'Guest';
  const initialXP = 0;
  const initialLevel = 1;
  const initialStreak = 0;

  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardClient
        userId={userId}
        initialStats={initialStats}
        userName={userName}
        initialXP={initialXP}
        initialLevel={initialLevel}
        initialStreak={initialStreak}
      />
    </Suspense>
  );
}
