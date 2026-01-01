/**
 * SessionTimer Component
 * Story 3.2: Training Session Container & Flow
 * Displays countdown timer with state-based styling (normal/warning/critical)
 */

'use client';

import { useEffect } from 'react';
import { useTimer } from '@/hooks/use-timer';
import { cn } from '@/lib/utils';

export interface SessionTimerProps {
  /** Initial time in seconds */
  initialSeconds: number;
  /** Callback when timer reaches 0 */
  onComplete: () => void;
  /** Is timer paused? */
  isPaused?: boolean;
}

export function SessionTimer({
  initialSeconds,
  onComplete,
  isPaused = false,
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

  return (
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
  );
}
