/**
 * StatsCard Component
 * Story 6.1: Dashboard Layout & Overview
 * Reusable card component for displaying dashboard statistics
 */

'use client';

import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import React from 'react';

/**
 * StatsCard Props Interface
 */
export interface StatsCardProps {
  /** Card title (e.g., "Sessions This Week") */
  title: string;
  /** Main value to display (number or formatted string) */
  value: string | number;
  /** Optional icon to display in top-right */
  icon?: React.ReactNode;
  /** Optional trend indicator */
  trend?: {
    direction: 'up' | 'down' | 'neutral';
    value: string;
  };
  /** Optional onClick handler (makes card clickable) */
  onClick?: () => void;
  /** Test ID for E2E tests */
  testId?: string;
  /** Additional CSS classes */
  className?: string;
}

/**
 * StatsCard Component
 * Displays a statistic with optional icon, trend, and click behavior
 *
 * @example
 * ```tsx
 * <StatsCard
 *   title="Sessions This Week"
 *   value={5}
 *   testId="stat-sessions-week"
 * />
 * ```
 */
export function StatsCard({
  title,
  value,
  icon,
  trend,
  onClick,
  testId,
  className,
}: StatsCardProps) {
  return (
    <Card
      data-testid={testId}
      className={cn(
        'p-4',
        onClick && 'cursor-pointer hover:bg-accent transition-colors',
        className
      )}
      onClick={onClick}
    >
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <p className="text-sm text-muted-foreground mb-1">{title}</p>
          <p className="text-2xl font-bold">{value}</p>
          {trend && (
            <p
              className={cn(
                'text-sm mt-1',
                trend.direction === 'up' && 'text-green-500',
                trend.direction === 'down' && 'text-red-500',
                trend.direction === 'neutral' && 'text-muted-foreground'
              )}
            >
              {trend.direction === 'up' && '↑'}
              {trend.direction === 'down' && '↓'}
              {trend.direction === 'neutral' && '→'} {trend.value}
            </p>
          )}
        </div>
        {icon && <div className="text-muted-foreground ml-2">{icon}</div>}
      </div>
    </Card>
  );
}
