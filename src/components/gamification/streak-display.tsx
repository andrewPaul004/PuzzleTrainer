/**
 * StreakDisplay Component
 * Story 6.1: Dashboard Layout & Overview
 * Displays current training streak with flame icon
 *
 * NOTE: This is a placeholder implementation for Story 6.1.
 * Full StreakDisplay with milestone celebrations will be implemented in Epic 7 Story 7.7.
 */

'use client';

import React from 'react';

/**
 * StreakDisplay Props Interface
 */
export interface StreakDisplayProps {
  /** Current consecutive training days streak */
  currentStreak: number;
  /** Test ID for E2E tests */
  testId?: string;
}

/**
 * StreakDisplay Component
 * Shows training streak with flame icon intensity based on milestones
 *
 * Milestones:
 * - 1-6 days: Single flame 🔥
 * - 7-13 days: Double flame 🔥🔥
 * - 14-29 days: Triple flame 🔥🔥🔥
 * - 30+ days: Quad flame 🔥🔥🔥🔥
 *
 * @example
 * ```tsx
 * <StreakDisplay currentStreak={7} />
 * // Displays: 🔥🔥 | "7 days" | "Current Streak"
 * ```
 */
export function StreakDisplay({ currentStreak, testId = 'streak-display' }: StreakDisplayProps) {
  // Determine flame emoji intensity based on milestone
  const getFlameEmoji = (streak: number): string => {
    if (streak >= 30) return '🔥🔥🔥🔥';
    if (streak >= 14) return '🔥🔥🔥';
    if (streak >= 7) return '🔥🔥';
    return '🔥';
  };

  const flameEmoji = getFlameEmoji(currentStreak);

  return (
    <div data-testid={testId} className="flex items-center gap-2">
      <span className="text-2xl" role="img" aria-label="Flame icon">
        {flameEmoji}
      </span>
      <div>
        <div className="font-bold text-lg">
          {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
        </div>
        <div className="text-sm text-muted-foreground">Current Streak</div>
      </div>
    </div>
  );
}
