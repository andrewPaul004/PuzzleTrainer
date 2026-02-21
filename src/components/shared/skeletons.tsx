/**
 * Composite Skeleton Components
 * Story 8.6: Loading States & Skeletons
 *
 * Skeleton placeholders that match exact dimensions of real components
 * to prevent Cumulative Layout Shift (CLS) during loading.
 *
 * @see docs/sprint-artifacts/8-6-loading-states-skeletons.md
 */

'use client';

import * as React from 'react';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

/**
 * SkillCardSkeleton
 * Matches the layout and dimensions of SkillCard from Story 3.1
 * Used in training module browser loading state
 */
export interface SkillCardSkeletonProps {
  className?: string;
}

export const SkillCardSkeleton: React.FC<SkillCardSkeletonProps> = ({
  className,
}) => {
  return (
    <Card
      data-testid="skill-card-skeleton"
      className={cn('p-4', className)}
    >
      {/* Icon placeholder - matches SkillCard icon area */}
      <Skeleton
        className="w-12 h-12 rounded-full mb-3"
        data-testid="skill-card-icon-skeleton"
      />

      {/* Title placeholder - matches SkillCard title */}
      <Skeleton
        className="h-5 w-3/4 mb-2"
        data-testid="skill-card-title-skeleton"
      />

      {/* Description placeholder - matches SkillCard description (2 lines) */}
      <Skeleton
        className="h-4 w-full mb-1"
        data-testid="skill-card-description-skeleton"
      />
      <Skeleton className="h-4 w-5/6" />
    </Card>
  );
};

/**
 * StatsCardSkeleton
 * Matches the layout and dimensions of StatsCard from Story 6.1
 * Used in dashboard loading state
 */
export interface StatsCardSkeletonProps {
  className?: string;
}

export const StatsCardSkeleton: React.FC<StatsCardSkeletonProps> = ({
  className,
}) => {
  return (
    <Card
      data-testid="stats-card-skeleton"
      className={cn('p-4', className)}
    >
      <div className="flex justify-between items-start">
        <div className="flex-1">
          {/* Label skeleton - matches "text-sm" */}
          <Skeleton
            className="h-4 w-24 mb-1"
            data-testid="stats-card-label-skeleton"
          />

          {/* Value skeleton - matches "text-2xl font-bold" */}
          <Skeleton
            className="h-8 w-16"
            data-testid="stats-card-value-skeleton"
          />
        </div>

        {/* Icon placeholder in top-right */}
        <Skeleton className="w-6 h-6 ml-2" />
      </div>
    </Card>
  );
};

/**
 * SessionHistorySkeleton
 * Matches the layout of session history list items from Story 6.4
 * Used in progress page loading state
 */
export interface SessionHistorySkeletonProps {
  /** Number of skeleton items to render */
  count?: number;
  className?: string;
}

export const SessionHistorySkeleton: React.FC<SessionHistorySkeletonProps> = ({
  count = 5,
  className,
}) => {
  return (
    <div className={cn('space-y-2', className)}>
      {Array.from({ length: count }).map((_, index) => (
        <Card
          key={index}
          data-testid="session-history-item-skeleton"
          className="p-4"
        >
          <div className="flex justify-between items-center">
            <div className="flex-1">
              {/* Date skeleton */}
              <Skeleton
                className="h-4 w-28 mb-2"
                data-testid="session-date-skeleton"
              />

              {/* Module name skeleton */}
              <Skeleton
                className="h-5 w-48"
                data-testid="session-module-skeleton"
              />
            </div>

            {/* Score skeleton */}
            <Skeleton
              className="h-6 w-16"
              data-testid="session-score-skeleton"
            />
          </div>
        </Card>
      ))}
    </div>
  );
};

/**
 * AchievementBadgeSkeleton
 * Matches the layout of AchievementBadge from Story 7.5
 * Used in achievements gallery loading state
 */
export interface AchievementBadgeSkeletonProps {
  className?: string;
}

export const AchievementBadgeSkeleton: React.FC<AchievementBadgeSkeletonProps> = ({
  className,
}) => {
  return (
    <Card
      data-testid="achievement-badge-skeleton"
      className={cn('p-4 flex flex-col items-center justify-center aspect-square', className)}
    >
      {/* Icon placeholder - circular like achievement badges */}
      <Skeleton
        className="w-16 h-16 rounded-full mb-3"
        data-testid="achievement-icon-skeleton"
      />

      {/* Title skeleton */}
      <Skeleton
        className="h-4 w-24"
        data-testid="achievement-title-skeleton"
      />
    </Card>
  );
};

/**
 * XpBarSkeleton
 * Matches the layout of XpBar component from Story 7.2
 * Used in dashboard header loading state
 */
export interface XpBarSkeletonProps {
  className?: string;
}

export const XpBarSkeleton: React.FC<XpBarSkeletonProps> = ({
  className,
}) => {
  return (
    <div
      data-testid="xp-bar-skeleton"
      className={cn('space-y-2', className)}
    >
      {/* Level label skeleton */}
      <div className="flex justify-between items-center">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-32" />
      </div>

      {/* Progress bar skeleton */}
      <Skeleton
        className="h-3 w-full rounded-full"
        data-testid="xp-bar-progress-skeleton"
      />
    </div>
  );
};

/**
 * Export TrendGraphSkeleton for consistency
 * (already exists from previous story, re-export here)
 */
export { TrendGraphSkeleton } from './trend-graph-skeleton';
