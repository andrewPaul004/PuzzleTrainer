/**
 * Session History List Skeleton
 *
 * Loading skeleton for session history list that matches the final layout.
 * Shows 10 skeleton rows on desktop (table) and 10 skeleton cards on mobile.
 *
 * @module session-history-list-skeleton
 */

'use client';

import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

/**
 * Desktop Table Skeleton
 */
function DesktopTableSkeleton() {
  return (
    <div className="hidden md:block" data-testid="session-history-table-skeleton">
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
          {Array.from({ length: 10 }).map((_, i) => (
            <TableRow key={i}>
              <TableCell>
                <Skeleton className="h-4 w-[180px]" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-[140px]" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-[50px]" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-[60px]" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-6 w-[60px] rounded-full" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

/**
 * Mobile Card List Skeleton
 */
function MobileCardListSkeleton() {
  return (
    <div className="block md:hidden space-y-4" data-testid="session-history-cards-skeleton">
      {Array.from({ length: 10 }).map((_, i) => (
        <Card key={i} className="p-4">
          <div className="flex justify-between items-start mb-2">
            <div className="space-y-2">
              <Skeleton className="h-5 w-[160px]" />
              <Skeleton className="h-4 w-[140px]" />
            </div>
            <Skeleton className="h-6 w-[60px] rounded-full" />
          </div>
          <div className="flex justify-between mt-3">
            <Skeleton className="h-4 w-[60px]" />
            <Skeleton className="h-4 w-[50px]" />
          </div>
        </Card>
      ))}
    </div>
  );
}

/**
 * Session History List Skeleton Component
 *
 * Displays loading skeleton matching the layout of SessionHistoryList.
 * Shows table skeleton on desktop, card skeleton on mobile.
 *
 * @example
 * ```tsx
 * {!historyData ? (
 *   <SessionHistoryListSkeleton />
 * ) : (
 *   <SessionHistoryList sessions={historyData.sessions} ... />
 * )}
 * ```
 */
export function SessionHistoryListSkeleton() {
  return (
    <div className="space-y-6" data-testid="session-history-list-skeleton">
      {/* Desktop table skeleton */}
      <DesktopTableSkeleton />

      {/* Mobile card list skeleton */}
      <MobileCardListSkeleton />

      {/* Pagination skeleton */}
      <div className="flex flex-col items-center gap-4 md:flex-row md:justify-between">
        <Skeleton className="h-5 w-[200px]" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-[90px]" /> {/* Previous button */}
          <Skeleton className="h-9 w-[40px]" /> {/* Page 1 */}
          <Skeleton className="h-9 w-[40px]" /> {/* Page 2 */}
          <Skeleton className="h-9 w-[40px]" /> {/* Page 3 */}
          <Skeleton className="h-9 w-[90px]" /> {/* Next button */}
        </div>
      </div>
    </div>
  );
}
