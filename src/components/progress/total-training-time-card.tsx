'use client';

/**
 * TotalTrainingTimeCard Component
 * Story 6.6: Improvement Metrics
 *
 * Displays total training time across all sessions with formatted display.
 * Time sourced from sum of Session.durationMs with reactive updates via useLiveQuery.
 *
 * @see docs/sprint-artifacts/6-6-improvement-metrics.md - AC-6.6.5
 */

import React from 'react';
import { Card } from '@/components/ui/card';
import { Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { formatTrainingTime } from '@/lib/utils/training-time';

/**
 * TotalTrainingTimeCard Props
 */
export interface TotalTrainingTimeCardProps {
  /** User ID to calculate total training time for */
  userId: string;

  /** Size variant */
  size?: 'sm' | 'md' | 'lg';

  /** Test ID for E2E tests */
  testId?: string;
}

/**
 * TotalTrainingTimeCard Component
 *
 * Displays formatted total training time:
 * - "Xh Ym" format (e.g., "12h 34m")
 * - Reactive updates via useLiveQuery
 * - Shows loading state while calculating
 *
 * @example
 * ```tsx
 * <TotalTrainingTimeCard
 *   userId="user-123"
 *   size="md"
 * />
 * ```
 */
export const TotalTrainingTimeCard = React.memo<TotalTrainingTimeCardProps>(
  function TotalTrainingTimeCard({
    userId,
    size = 'md',
    testId = 'total-training-time-card',
  }) {
    // CRITICAL: ALL hooks must be called before ANY conditional returns
    // Reactively query total training time from Dexie
    const totalTimeMs = useLiveQuery(async () => {
      const sessions = await db.sessions
        .where('userId')
        .equals(userId)
        .toArray();

      return sessions.reduce((sum: number, session) => sum + (session.durationMs || 0), 0);
    }, [userId]);

    // Calculate session count for additional context
    const sessionCount = useLiveQuery(async () => {
      const count = await db.sessions
        .where('userId')
        .equals(userId)
        .count();
      return count;
    }, [userId]);

    // Size variants
    const sizeStyles = {
      sm: {
        title: 'text-sm font-medium',
        time: 'text-2xl font-bold',
        label: 'text-xs',
        icon: 'w-5 h-5',
        gap: 'gap-2',
        padding: 'p-3',
      },
      md: {
        title: 'text-base font-semibold',
        time: 'text-3xl font-bold',
        label: 'text-sm',
        icon: 'w-6 h-6',
        gap: 'gap-3',
        padding: 'p-4',
      },
      lg: {
        title: 'text-lg font-bold',
        time: 'text-4xl font-bold',
        label: 'text-base',
        icon: 'w-8 h-8',
        gap: 'gap-4',
        padding: 'p-6',
      },
    };

    const styles = sizeStyles[size];

    // Loading state - check BOTH queries before rendering
    if (totalTimeMs === undefined || sessionCount === undefined) {
      return (
        <Card
          className={styles.padding}
          data-testid={`${testId}-loading`}
          role="status"
          aria-label="Loading training time"
        >
          <div className="animate-pulse space-y-3">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 bg-muted rounded" />
              <div className="h-5 bg-muted rounded w-1/2" />
            </div>
            <div className="h-10 bg-muted rounded w-3/4" />
          </div>
        </Card>
      );
    }

    // Format time
    const formattedTime = formatTrainingTime(totalTimeMs);

    return (
      <Card
        className={styles.padding}
        data-testid={testId}
        role="region"
        aria-label={`Total training time: ${formattedTime}`}
      >
        {/* Header with Icon */}
        <div className={`flex items-center ${styles.gap} mb-3`}>
          <Clock
            className={cn(styles.icon, 'text-primary')}
            aria-hidden="true"
          />
          <h3 className={styles.title} data-testid="total-time-title">
            Total Training Time
          </h3>
        </div>

        {/* Main Time Display */}
        <div
          className={cn(
            styles.time,
            'text-primary mb-2',
            totalTimeMs === 0 && 'text-muted-foreground'
          )}
          data-testid="total-time-value"
          aria-label={`Total training time: ${formattedTime}`}
        >
          {totalTimeMs === 0 ? '0m' : formattedTime}
        </div>

        {/* Session Count and Motivational Text */}
        <div className={cn(styles.label, 'text-muted-foreground')}>
          {totalTimeMs === 0 ? (
            <span data-testid="no-training-message">
              Start training to track your time!
            </span>
          ) : (
            <span data-testid="training-stats">
              Across {sessionCount ?? 0} training session
              {sessionCount !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* Milestone Messages */}
        {totalTimeMs > 0 && (
          <div className={cn(styles.label, 'mt-3 pt-3 border-t border-border')}>
            {totalTimeMs >= 36000000 && ( // 10 hours
              <p className="text-success font-medium" data-testid="milestone-message">
                Outstanding dedication! 🎯
              </p>
            )}
            {totalTimeMs >= 3600000 && totalTimeMs < 36000000 && ( // 1-10 hours
              <p className="text-primary font-medium" data-testid="milestone-message">
                Great progress! Keep it up! 🚀
              </p>
            )}
            {totalTimeMs >= 600000 && totalTimeMs < 3600000 && ( // 10 min - 1 hour
              <p className="text-muted-foreground" data-testid="milestone-message">
                Nice start! 👍
              </p>
            )}
          </div>
        )}
      </Card>
    );
  }
);
