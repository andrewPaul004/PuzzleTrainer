'use client';

/**
 * Skill Progress Card Skeleton Component
 *
 * Loading placeholder for SkillProgressCard component.
 * Displays while skill progress data is being loaded from Dexie.
 *
 * @see docs/sprint-artifacts/6-2-skill-progress-cards.md - Story requirements
 */

import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * SkillProgressCardSkeleton Component
 *
 * Renders a loading skeleton matching the layout of SkillProgressCard.
 * Used in grids while useLiveQuery is fetching data.
 *
 * @example
 * {!skillProgress ? (
 *   <SkillProgressCardSkeleton />
 * ) : (
 *   <SkillProgressCard skill={skillProgress} />
 * )}
 */
export function SkillProgressCardSkeleton() {
  return (
    <Card className="p-4 relative" data-testid="skill-card-skeleton">
      {/* Icon + Name + Level */}
      <div className="flex items-center gap-3 mb-3">
        {/* Icon skeleton */}
        <Skeleton className="w-10 h-10 rounded-full" />

        {/* Name + Level */}
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-16" />
        </div>
      </div>

      {/* Progress bar section */}
      <div className="space-y-2 mb-3">
        <div className="flex justify-between text-sm">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-8" />
        </div>
        <Skeleton className="h-2 w-full" />
      </div>

      {/* Sessions + Last trained */}
      <div className="flex justify-between text-sm mb-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-28" />
      </div>

      {/* Trend indicator */}
      <Skeleton className="h-4 w-24" />
    </Card>
  );
}
