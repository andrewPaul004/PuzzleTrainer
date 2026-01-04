/**
 * SessionTimer Component
 * Story 3.2: Training Session Container & Flow
 * Displays countdown timer with state-based styling (normal/warning/critical)
 */

'use client';

import { useEffect } from 'react';
import { useTimer } from '@/hooks/use-timer';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export interface SessionTimerProps {
  /** Initial time in seconds */
  initialSeconds: number;
  /** Callback when timer reaches 0 */
  onComplete: () => void;
  /** Is timer paused? */
  isPaused?: boolean;
  /** Difficulty level to display */
  difficulty?: DifficultyLevel;
}

export function SessionTimer({
  initialSeconds,
  onComplete,
  isPaused = false,
  difficulty,
}: SessionTimerProps) {
  const { seconds, state } = useTimer({
    initialSeconds,
    onComplete,
    isPaused,
  });

  // Format time as MM:SS
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const timeString = `${minutes.toString().padStart(2, '0')}:${secs
    .toString()
    .padStart(2, '0')}`;

  // Difficulty badge variant mapping
  const getDifficultyVariant = (diff: DifficultyLevel): 'default' | 'secondary' | 'destructive' => {
    switch (diff) {
      case 'easy':
        return 'secondary'; // Green-ish
      case 'medium':
        return 'default'; // Yellow-ish/violet
      case 'hard':
        return 'destructive'; // Red
    }
  };

  return (
    <div className="flex items-center gap-3" data-testid="session-timer-container">
      <div
        className={cn(
          'font-mono text-3xl font-bold transition-colors',
          state === 'normal' && 'text-white',
          state === 'warning' && 'text-warning animate-pulse',
          state === 'critical' && 'text-error animate-pulse'
        )}
        data-testid="session-timer"
        data-state={state}
      >
        {timeString}
      </div>
      {difficulty && (
        <Badge
          variant={getDifficultyVariant(difficulty)}
          className="text-xs font-semibold uppercase"
          data-testid="difficulty-badge"
          aria-label={`Training difficulty: ${difficulty}`}
        >
          {difficulty}
        </Badge>
      )}
    </div>
  );
}
