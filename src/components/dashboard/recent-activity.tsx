/**
 * RecentActivity Component
 * Story 6.1: Dashboard Layout & Overview
 * Displays list of recent training sessions
 */

'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { useRouter } from 'next/navigation';
import React from 'react';

/**
 * Recent Activity Session Interface
 */
export interface RecentActivitySession {
  /** Session ID */
  id: string;
  /** Module ID */
  moduleId: string;
  /** Module display name */
  moduleName: string;
  /** Session score (0-100) */
  score: number;
  /** Completion timestamp */
  completedAt: Date;
  /** XP earned */
  xpEarned: number;
}

/**
 * RecentActivity Props Interface
 */
export interface RecentActivityProps {
  /** Array of recent sessions (last 3) */
  sessions: RecentActivitySession[];
  /** Test ID for E2E tests */
  testId?: string;
}

/**
 * RecentActivity Component
 * Shows last 3 training sessions or empty state
 *
 * @example
 * ```tsx
 * <RecentActivity
 *   sessions={[
 *     {
 *       id: '1',
 *       moduleId: 'pattern-recognition',
 *       moduleName: 'Pattern Recognition',
 *       score: 85,
 *       completedAt: new Date(),
 *       xpEarned: 45,
 *     },
 *   ]}
 * />
 * ```
 */
export function RecentActivity({ sessions, testId = 'recent-activity' }: RecentActivityProps) {
  const router = useRouter();

  // Empty state
  if (!sessions || sessions.length === 0) {
    return (
      <Card data-testid={testId} className="p-6 text-center">
        <h3 className="font-semibold mb-2">Recent Activity</h3>
        <p data-testid="recent-activity-empty" className="text-muted-foreground mb-4">
          No activity yet - Start training!
        </p>
        <Button onClick={() => router.push('/train')}>Start Training</Button>
      </Card>
    );
  }

  return (
    <Card data-testid={testId} className="p-4">
      <h3 className="font-semibold mb-4">Recent Activity</h3>
      <div className="space-y-3">
        {sessions.map((session) => (
          <div
            key={session.id}
            data-testid="recent-activity-session"
            className="flex justify-between items-center p-2 rounded hover:bg-accent cursor-pointer transition-colors"
            onClick={() => {
              // Future: Navigate to session detail page
              console.log('Session detail:', session.id);
            }}
          >
            <div>
              <p className="font-medium">{session.moduleName}</p>
              <p className="text-sm text-muted-foreground">
                {formatDistanceToNow(new Date(session.completedAt), { addSuffix: true })}
              </p>
            </div>
            <div className="text-right">
              <p className="font-medium">{session.score}%</p>
              <p className="text-sm text-green-500">+{session.xpEarned} XP</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
