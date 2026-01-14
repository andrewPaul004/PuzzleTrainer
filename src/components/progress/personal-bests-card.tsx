'use client';

/**
 * PersonalBestsCard Component
 * Story 6.6: Improvement Metrics
 *
 * Displays personal best scores for each training module with achievement dates.
 * Shows highest score achieved (0-100 scale) and date of personal best.
 *
 * @see docs/sprint-artifacts/6-6-improvement-metrics.md - AC-6.6.2
 */

import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, Calendar } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import type { PersonalBest } from '@/lib/utils/personal-bests';

/**
 * PersonalBestsCard Props
 */
export interface PersonalBestsCardProps {
  /** Personal bests data for all modules */
  personalBests: PersonalBest[];

  /** Loading state */
  isLoading?: boolean;

  /** Maximum number of bests to display (default: 10) */
  maxDisplay?: number;

  /** Size variant */
  size?: 'sm' | 'md' | 'lg';

  /** Test ID for E2E tests */
  testId?: string;
}

/**
 * PersonalBestsCard Component
 *
 * Renders a list of personal bests with:
 * - Module name (formatted as Title Case)
 * - Best score with trophy icon
 * - Date achieved (relative time)
 * - Sorted by score (DESC)
 *
 * @example
 * ```tsx
 * <PersonalBestsCard
 *   personalBests={bests}
 *   maxDisplay={10}
 *   size="md"
 * />
 * ```
 */
export const PersonalBestsCard = React.memo<PersonalBestsCardProps>(
  function PersonalBestsCard({
    personalBests,
    isLoading = false,
    maxDisplay = 10,
    size = 'md',
    testId = 'personal-bests-card',
  }) {
    // Size variants
    const sizeStyles = {
      sm: {
        title: 'text-base font-semibold',
        score: 'text-lg font-bold',
        moduleName: 'text-sm font-medium',
        date: 'text-xs',
        icon: 'w-4 h-4',
        gap: 'gap-2',
        padding: 'p-3',
      },
      md: {
        title: 'text-lg font-semibold',
        score: 'text-xl font-bold',
        moduleName: 'text-base font-medium',
        date: 'text-sm',
        icon: 'w-5 h-5',
        gap: 'gap-3',
        padding: 'p-4',
      },
      lg: {
        title: 'text-xl font-bold',
        score: 'text-2xl font-bold',
        moduleName: 'text-lg font-medium',
        date: 'text-base',
        icon: 'w-6 h-6',
        gap: 'gap-4',
        padding: 'p-6',
      },
    };

    const styles = sizeStyles[size];

    // Loading state
    if (isLoading) {
      return (
        <Card className={styles.padding} data-testid={`${testId}-loading`}>
          <h3 className={cn(styles.title, 'mb-4')}>Personal Bests</h3>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse flex items-center gap-3">
                <div className="h-10 w-10 bg-muted rounded" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </Card>
      );
    }

    // Empty state
    if (personalBests.length === 0) {
      return (
        <Card
          className={styles.padding}
          data-testid={`${testId}-empty`}
          role="status"
          aria-label="No personal bests yet"
        >
          <h3 className={cn(styles.title, 'mb-2')}>Personal Bests</h3>
          <p className={cn(styles.date, 'text-muted-foreground')}>
            Complete your first training session to set a personal best!
          </p>
        </Card>
      );
    }

    // Display limited number of bests
    const displayedBests = personalBests.slice(0, maxDisplay);

    return (
      <Card
        className={styles.padding}
        data-testid={testId}
        role="region"
        aria-label="Personal best scores"
      >
        {/* Header */}
        <div className="flex items-center gap-2 mb-4">
          <Trophy
            className={cn(styles.icon, 'text-primary')}
            aria-hidden="true"
          />
          <h3 className={styles.title} data-testid="personal-bests-title">
            Personal Bests
          </h3>
          <Badge variant="secondary" className="ml-auto">
            {personalBests.length} module{personalBests.length !== 1 ? 's' : ''}
          </Badge>
        </div>

        {/* Personal Bests List */}
        <div className={`space-y-${size === 'sm' ? '2' : '3'}`}>
          {displayedBests.map((best, index) => {
            // Determine score color based on value
            const getScoreColor = (score: number): string => {
              if (score >= 90) return 'text-success';
              if (score >= 70) return 'text-primary';
              if (score >= 50) return 'text-warning';
              return 'text-muted-foreground';
            };

            // Determine trophy variant based on rank
            const getTrophyColor = (rank: number): string => {
              if (rank === 0) return 'text-yellow-500'; // Gold
              if (rank === 1) return 'text-gray-400'; // Silver
              if (rank === 2) return 'text-orange-600'; // Bronze
              return 'text-muted-foreground';
            };

            return (
              <div
                key={best.moduleId}
                className={cn(
                  'flex items-center',
                  styles.gap,
                  'pb-3 border-b border-border last:border-b-0 last:pb-0'
                )}
                data-testid={`personal-best-${best.moduleId}`}
              >
                {/* Trophy Icon with Rank Color */}
                <Trophy
                  className={cn(styles.icon, getTrophyColor(index))}
                  aria-hidden="true"
                  data-testid={`trophy-${best.moduleId}`}
                />

                {/* Module Info */}
                <div className="flex-1 min-w-0">
                  <h4
                    className={cn(styles.moduleName, 'truncate')}
                    data-testid={`module-name-${best.moduleId}`}
                  >
                    {best.moduleName}
                  </h4>
                  <div
                    className={cn(
                      styles.date,
                      'text-muted-foreground flex items-center gap-1'
                    )}
                  >
                    <Calendar
                      className="w-3 h-3 inline"
                      aria-hidden="true"
                    />
                    <span data-testid={`best-date-${best.moduleId}`}>
                      {best.achievedAt
                        ? formatDistanceToNow(new Date(best.achievedAt), {
                            addSuffix: true,
                          })
                        : 'Unknown date'}
                    </span>
                  </div>
                </div>

                {/* Score */}
                <div className="text-right">
                  <div
                    className={cn(styles.score, getScoreColor(best.bestScore))}
                    data-testid={`best-score-${best.moduleId}`}
                    aria-label={`Personal best score: ${best.bestScore}%`}
                  >
                    {best.bestScore}%
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* "Show More" indicator if truncated */}
        {personalBests.length > maxDisplay && (
          <div
            className={cn(
              styles.date,
              'text-muted-foreground text-center mt-4 pt-4 border-t border-border'
            )}
            data-testid="show-more-indicator"
          >
            +{personalBests.length - maxDisplay} more personal best
            {personalBests.length - maxDisplay !== 1 ? 's' : ''}
          </div>
        )}
      </Card>
    );
  }
);
