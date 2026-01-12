/**
 * DailyChallenge Component
 * Story 6.1: Dashboard Layout & Overview
 * Displays daily challenge card with progress and rewards
 *
 * NOTE: This is a minimal placeholder implementation for Story 6.1.
 * Full daily challenge logic will be implemented in Epic 7 Story 7.6.
 */

'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { formatDistanceToNow } from 'date-fns';
import React from 'react';

/**
 * Daily Challenge Data Interface
 */
export interface DailyChallengeData {
  /** Challenge description */
  description: string;
  /** Current progress */
  progress: number;
  /** Goal to reach */
  goal: number;
  /** Bonus XP reward */
  bonusXP: number;
  /** Challenge expiration date */
  expiresAt: Date;
  /** Whether challenge is completed */
  completed?: boolean;
}

/**
 * DailyChallenge Props Interface
 */
export interface DailyChallengeProps {
  /** Daily challenge data (null if no challenge today) */
  challenge: DailyChallengeData | null;
  /** Test ID for E2E tests */
  testId?: string;
}

/**
 * DailyChallenge Component
 * Shows active daily challenge or returns null if no challenge
 *
 * @example
 * ```tsx
 * <DailyChallenge
 *   challenge={{
 *     description: "Complete 3 Pattern Recognition sessions",
 *     progress: 1,
 *     goal: 3,
 *     bonusXP: 50,
 *     expiresAt: new Date(),
 *   }}
 * />
 * ```
 */
export function DailyChallenge({ challenge, testId = 'daily-challenge' }: DailyChallengeProps) {
  // If no challenge, don't render anything
  if (!challenge) {
    return null;
  }

  const progressPercent = (challenge.progress / challenge.goal) * 100;
  const timeRemaining = formatDistanceToNow(challenge.expiresAt, { addSuffix: true });

  return (
    <Card data-testid={testId} className="p-4">
      <div className="space-y-3">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-semibold">Daily Challenge</h3>
            <p className="text-sm text-muted-foreground mt-1">{challenge.description}</p>
          </div>
          {challenge.completed && (
            <div className="text-green-500 font-semibold">
              ✓ Completed
            </div>
          )}
        </div>

        {!challenge.completed && (
          <>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-medium">
                  {challenge.progress} / {challenge.goal}
                </span>
              </div>
              <Progress value={progressPercent} className="h-2" />
            </div>

            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-primary">+{challenge.bonusXP} XP</p>
                <p className="text-xs text-muted-foreground">Resets {timeRemaining}</p>
              </div>
              <Button size="sm">Start Challenge</Button>
            </div>
          </>
        )}

        {challenge.completed && (
          <div className="text-center">
            <p className="text-sm text-success">
              Earned +{challenge.bonusXP} XP
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Next challenge {timeRemaining}
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}
