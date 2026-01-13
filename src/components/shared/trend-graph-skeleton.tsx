'use client';

import * as React from 'react';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export interface TrendGraphSkeletonProps {
  /** Height of the skeleton graph in pixels */
  height?: number;
}

/**
 * Loading skeleton for TrendGraph component
 *
 * Displays a placeholder while graph data is loading.
 * Matches the layout of the actual TrendGraph component.
 *
 * @example
 * ```tsx
 * {!graphData ? (
 *   <TrendGraphSkeleton height={300} />
 * ) : (
 *   <TrendGraph data={graphData} type="xp" title="Overall XP" />
 * )}
 * ```
 */
export const TrendGraphSkeleton: React.FC<TrendGraphSkeletonProps> = ({
  height = 300,
}) => {
  return (
    <div className="w-full" data-testid="trend-graph-skeleton">
      {/* Title Skeleton */}
      <Skeleton className="h-6 w-1/3 mb-4" />

      {/* Card Container */}
      <Card className="p-6 bg-card border rounded-lg">
        {/* Graph Area Skeleton */}
        <Skeleton
          className="w-full"
          style={{ height: `${height}px` }}
        />
      </Card>
    </div>
  );
};
