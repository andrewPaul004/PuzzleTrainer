'use client';

/**
 * ImprovementMetricsCard Component
 * Story 6.6: Improvement Metrics
 *
 * Displays percentage improvement for score and response time, comparing
 * current performance (last 5 sessions) to baseline (first 5 sessions).
 *
 * @see docs/sprint-artifacts/6-6-improvement-metrics.md - AC-6.6.1, AC-6.6.4
 */

import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Clock, Target } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ImprovementMetrics } from '@/lib/utils/improvement-metrics';

/**
 * ImprovementMetricsCard Props
 */
export interface ImprovementMetricsCardProps {
  /** Improvement metrics data for a specific skill */
  metrics: ImprovementMetrics | null;

  /** Loading state */
  isLoading?: boolean;

  /** Size variant */
  size?: 'sm' | 'md' | 'lg';

  /** Test ID for E2E tests */
  testId?: string;
}

/**
 * ImprovementMetricsCard Component
 *
 * Displays improvement metrics with visual indicators:
 * - Green with "+" prefix for positive improvements
 * - Red with "-" prefix for negative changes
 * - "Not enough data" message if less than 5 sessions
 *
 * @example
 * ```tsx
 * <ImprovementMetricsCard
 *   metrics={improvementMetrics}
 *   size="md"
 *   testId="improvement-metrics"
 * />
 * ```
 */
export const ImprovementMetricsCard = React.memo<ImprovementMetricsCardProps>(
  function ImprovementMetricsCard({
    metrics,
    isLoading = false,
    size = 'md',
    testId = 'improvement-metrics-card',
  }) {
    // Size variants
    const sizeStyles = {
      sm: {
        title: 'text-base font-semibold',
        metric: 'text-lg font-bold',
        label: 'text-xs',
        icon: 'w-4 h-4',
        gap: 'gap-3',
        padding: 'p-3',
      },
      md: {
        title: 'text-lg font-semibold',
        metric: 'text-2xl font-bold',
        label: 'text-sm',
        icon: 'w-5 h-5',
        gap: 'gap-4',
        padding: 'p-4',
      },
      lg: {
        title: 'text-xl font-bold',
        metric: 'text-3xl font-bold',
        label: 'text-base',
        icon: 'w-6 h-6',
        gap: 'gap-6',
        padding: 'p-6',
      },
    };

    const styles = sizeStyles[size];

    // Loading state
    if (isLoading) {
      return (
        <Card className={styles.padding} data-testid={`${testId}-loading`}>
          <div className="animate-pulse space-y-3">
            <div className="h-6 bg-muted rounded w-1/2" />
            <div className="h-8 bg-muted rounded w-3/4" />
            <div className="h-4 bg-muted rounded w-full" />
          </div>
        </Card>
      );
    }

    // Not enough data state
    if (!metrics || !metrics.hasEnoughData) {
      return (
        <Card
          className={styles.padding}
          data-testid={`${testId}-no-data`}
          role="status"
          aria-label="Not enough data for improvement metrics"
        >
          <h3 className={cn(styles.title, 'mb-2')}>Improvement Metrics</h3>
          <p className={cn(styles.label, 'text-muted-foreground')}>
            Not enough data. Complete at least 5 training sessions to see your
            improvement metrics.
          </p>
          {metrics && (
            <p className={cn(styles.label, 'text-muted-foreground mt-2')}>
              Sessions completed: {metrics.sessionCount} / 5
            </p>
          )}
        </Card>
      );
    }

    // Format percentage with + or - prefix
    const formatPercentage = (value: number): string => {
      const prefix = value > 0 ? '+' : '';
      return `${prefix}${value.toFixed(1)}%`;
    };

    // Get color class for improvement value
    const getImprovementColor = (value: number): string => {
      if (value > 0) return 'text-success';
      if (value < 0) return 'text-error';
      return 'text-muted-foreground';
    };

    // Get icon for improvement value
    const getImprovementIcon = (value: number) => {
      if (value > 0) return TrendingUp;
      if (value < 0) return TrendingDown;
      return null;
    };

    const scoreIcon = getImprovementIcon(metrics.percentageImprovement);
    const responseIcon = getImprovementIcon(metrics.responseTimeImprovement);

    return (
      <Card
        className={styles.padding}
        data-testid={testId}
        role="region"
        aria-label={`Improvement metrics for ${metrics.skillName}`}
      >
        {/* Header */}
        <div className="mb-4">
          <h3 className={cn(styles.title)} data-testid="metrics-title">
            {metrics.skillName}
          </h3>
          <p className={cn(styles.label, 'text-muted-foreground')}>
            Improvement Metrics
          </p>
        </div>

        {/* Score Improvement Section */}
        <div className={`${styles.gap} mb-4`}>
          <div className="flex items-start gap-3">
            <Target
              className={cn(styles.icon, 'text-primary mt-1')}
              aria-hidden="true"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className={cn(styles.label, 'text-muted-foreground')}>
                  Score Improvement
                </span>
                {scoreIcon && (
                  <Badge
                    variant="outline"
                    className={cn(
                      'text-xs',
                      getImprovementColor(metrics.percentageImprovement)
                    )}
                    data-testid="score-improvement-badge"
                  >
                    {scoreIcon && React.createElement(scoreIcon, {
                      className: 'w-3 h-3 inline mr-1',
                      'aria-hidden': 'true',
                    })}
                    {metrics.percentageImprovement > 0 ? 'Improving' : 'Declining'}
                  </Badge>
                )}
              </div>
              <div
                className={cn(
                  styles.metric,
                  getImprovementColor(metrics.percentageImprovement)
                )}
                data-testid="score-improvement-value"
                aria-label={`Score improvement: ${formatPercentage(metrics.percentageImprovement)}`}
              >
                {formatPercentage(metrics.percentageImprovement)}
              </div>
              <div className={cn(styles.label, 'text-muted-foreground mt-1')}>
                <span data-testid="baseline-average">
                  Baseline: {metrics.baselineAverage.toFixed(1)}%
                </span>
                {' → '}
                <span data-testid="current-average">
                  Current: {metrics.currentAverage.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Response Time Improvement Section */}
        <div className={styles.gap}>
          <div className="flex items-start gap-3">
            <Clock
              className={cn(styles.icon, 'text-primary mt-1')}
              aria-hidden="true"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className={cn(styles.label, 'text-muted-foreground')}>
                  Response Time
                </span>
                {responseIcon && (
                  <Badge
                    variant="outline"
                    className={cn(
                      'text-xs',
                      getImprovementColor(metrics.responseTimeImprovement)
                    )}
                    data-testid="response-time-badge"
                  >
                    {responseIcon && React.createElement(responseIcon, {
                      className: 'w-3 h-3 inline mr-1',
                      'aria-hidden': 'true',
                    })}
                    {metrics.responseTimeImprovement > 0 ? 'Faster' : 'Slower'}
                  </Badge>
                )}
              </div>
              <div
                className={cn(
                  styles.metric,
                  getImprovementColor(metrics.responseTimeImprovement)
                )}
                data-testid="response-time-improvement-value"
                aria-label={`Response time improvement: ${formatPercentage(metrics.responseTimeImprovement)}`}
              >
                {formatPercentage(metrics.responseTimeImprovement)}
              </div>
              <div className={cn(styles.label, 'text-muted-foreground mt-1')}>
                <span data-testid="current-response-time">
                  Avg: {(metrics.averageResponseTimeMs / 1000).toFixed(2)}s
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Session Count Footer */}
        <div
          className={cn(
            styles.label,
            'text-muted-foreground mt-4 pt-4 border-t border-border'
          )}
          data-testid="session-count"
        >
          Based on {metrics.sessionCount} training sessions
        </div>
      </Card>
    );
  }
);
