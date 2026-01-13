/**
 * Session History List Component
 *
 * Displays training session history as a table (desktop) or card list (mobile).
 * Supports pagination, loading states, and empty states.
 *
 * @module session-history-list
 */

'use client';

import React from 'react';
import type { Session } from '@/lib/db/schema';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Pagination } from '@/components/shared/pagination';
import { format } from 'date-fns';
import Link from 'next/link';
import { FilterX, History } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Props for SessionHistoryList component
 */
export interface SessionHistoryListProps {
  /** Sessions to display (for current page) */
  sessions: Session[];
  /** Total number of sessions across all pages */
  total: number;
  /** Current page number (1-indexed) */
  page: number;
  /** Total number of pages */
  totalPages: number;
  /** Callback when page changes */
  onPageChange: (page: number) => void;
  /** Callback when session is clicked */
  onSessionClick: (session: Session) => void;
  /** Whether data is loading */
  isLoading?: boolean;
  /** Whether any filters are active */
  hasActiveFilters?: boolean;
  /** Callback to clear all filters */
  onClearFilters?: () => void;
}

/**
 * Format duration in milliseconds as human-readable string
 * @example 125000 -> "2m 5s"
 */
function formatDuration(durationMs: number): string {
  const totalSeconds = Math.floor(durationMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}

/**
 * Get color class for score based on percentage
 * - Green (>80%): Excellent
 * - Yellow (60-80%): Moderate
 * - Red (<60%): Needs work
 */
function getScoreColorClass(score: number): string {
  if (score > 80) {
    return 'text-green-600 dark:text-green-400';
  } else if (score >= 60) {
    return 'text-yellow-600 dark:text-yellow-400';
  } else {
    return 'text-red-600 dark:text-red-400';
  }
}

/**
 * Get module name from module ID
 */
function getModuleName(moduleId: string): string {
  const moduleNames: Record<string, string> = {
    'pattern-recognition': 'Pattern Recognition',
    'color-discrimination': 'Color Discrimination',
    'mental-rotation': 'Mental Rotation',
    'visual-search': 'Visual Search',
  };
  return moduleNames[moduleId] || moduleId;
}

/**
 * Empty State Component
 */
function EmptyState({
  hasActiveFilters,
  onClearFilters,
}: {
  hasActiveFilters: boolean;
  onClearFilters?: () => void;
}) {
  if (hasActiveFilters) {
    return (
      <Card className="p-8 text-center" data-testid="empty-state-no-matches">
        <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
          <FilterX className="w-6 h-6 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold mb-2">No sessions found</h3>
        <p className="text-sm text-muted-foreground mb-4">
          No training sessions match your current filters.
        </p>
        {onClearFilters && (
          <Button onClick={onClearFilters} variant="outline">
            Clear Filters
          </Button>
        )}
      </Card>
    );
  }

  return (
    <Card className="p-8 text-center" data-testid="empty-state-no-sessions">
      <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
        <History className="w-6 h-6 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2">No training sessions yet</h3>
      <p className="text-sm text-muted-foreground mb-4">
        Complete your first training session to see it here.
      </p>
      <Button asChild>
        <Link href="/train">Start Training</Link>
      </Button>
    </Card>
  );
}

/**
 * Desktop Table Layout
 */
function DesktopTable({
  sessions,
  onSessionClick,
}: {
  sessions: Session[];
  onSessionClick: (session: Session) => void;
}) {
  return (
    <div className="hidden md:block" data-testid="session-history-table">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date/Time</TableHead>
            <TableHead>Module</TableHead>
            <TableHead>Score</TableHead>
            <TableHead>Duration</TableHead>
            <TableHead>XP</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sessions.map((session) => (
            <TableRow
              key={session.id}
              onClick={() => onSessionClick(session)}
              className="cursor-pointer hover:bg-accent transition-colors"
              tabIndex={0}
              role="button"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSessionClick(session);
                }
              }}
              data-testid={`session-row-${session.id}`}
            >
              <TableCell className="font-medium">
                {session.completedAt && format(new Date(session.completedAt), 'MMM d, yyyy h:mm a')}
              </TableCell>
              <TableCell>{getModuleName(session.moduleId)}</TableCell>
              <TableCell>
                <span className={cn('font-semibold', getScoreColorClass(session.score))}>
                  {session.score}%
                </span>
              </TableCell>
              <TableCell>{formatDuration(session.durationMs)}</TableCell>
              <TableCell>
                <Badge variant="secondary">{session.xpEarned} XP</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

/**
 * Mobile Card Layout
 */
function MobileCardList({
  sessions,
  onSessionClick,
}: {
  sessions: Session[];
  onSessionClick: (session: Session) => void;
}) {
  return (
    <div className="block md:hidden space-y-4" data-testid="session-history-cards">
      {sessions.map((session) => (
        <Card
          key={session.id}
          onClick={() => onSessionClick(session)}
          className="p-4 cursor-pointer hover:bg-accent transition-colors min-h-[44px]"
          tabIndex={0}
          role="button"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSessionClick(session);
            }
          }}
          data-testid={`session-card-${session.id}`}
        >
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="font-medium">{getModuleName(session.moduleId)}</p>
              <p className="text-sm text-muted-foreground">
                {session.completedAt && format(new Date(session.completedAt), 'MMM d, yyyy h:mm a')}
              </p>
            </div>
            <Badge
              variant="secondary"
              className={cn('font-semibold', getScoreColorClass(session.score))}
            >
              {session.score}%
            </Badge>
          </div>
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>{formatDuration(session.durationMs)}</span>
            <span>{session.xpEarned} XP</span>
          </div>
        </Card>
      ))}
    </div>
  );
}

/**
 * Session History List Component
 *
 * Displays training session history with pagination. Shows table on desktop,
 * card list on mobile. Handles loading and empty states.
 *
 * @example
 * ```tsx
 * <SessionHistoryList
 *   sessions={sessions}
 *   total={100}
 *   page={1}
 *   totalPages={2}
 *   onPageChange={(page) => setPage(page)}
 *   onSessionClick={(session) => openModal(session)}
 * />
 * ```
 */
export const SessionHistoryList = React.memo(function SessionHistoryListComponent({
  sessions,
  total,
  page,
  totalPages,
  onPageChange,
  onSessionClick,
  isLoading = false,
  hasActiveFilters = false,
  onClearFilters,
}: SessionHistoryListProps) {
  // Loading state
  if (isLoading) {
    return (
      <div data-testid="session-history-loading">
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  // Empty state
  if (sessions.length === 0) {
    return <EmptyState hasActiveFilters={hasActiveFilters} onClearFilters={onClearFilters} />;
  }

  return (
    <div
      className="space-y-6"
      aria-label="Training session history"
      data-testid="session-history-list"
    >
      {/* Desktop table */}
      <DesktopTable sessions={sessions} onSessionClick={onSessionClick} />

      {/* Mobile cards */}
      <MobileCardList sessions={sessions} onSessionClick={onSessionClick} />

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={onPageChange}
          total={total}
          pageSize={50}
        />
      )}
    </div>
  );
});

SessionHistoryList.displayName = 'SessionHistoryList';
