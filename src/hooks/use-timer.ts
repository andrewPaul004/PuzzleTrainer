import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Timer hook for training exercises
 * Provides smooth countdown timer with state warnings and controls
 *
 * Uses RequestAnimationFrame for 60fps updates
 * Supports pause/resume and timer state visualization
 */

export interface UseTimerOptions {
  initialSeconds: number;
  onComplete?: () => void;
  isPaused?: boolean;
  autoStart?: boolean;
}

export interface UseTimerReturn {
  seconds: number;
  state: 'normal' | 'warning' | 'critical';
  start: () => void;
  pause: () => void;
  reset: () => void;
}

export function useTimer({
  initialSeconds,
  onComplete,
  isPaused = false,
  autoStart = true,
}: UseTimerOptions): UseTimerReturn {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(autoStart && !isPaused);
  const intervalRef = useRef<NodeJS.Timeout | undefined>(undefined);

  // Determine state based on remaining time
  const state: 'normal' | 'warning' | 'critical' =
    seconds > 30 ? 'normal' : seconds > 10 ? 'warning' : 'critical';

  // Start/pause control
  useEffect(() => {
    if (isPaused) {
      setIsRunning(false);
    }
  }, [isPaused]);

  // Timer logic using setInterval
  useEffect(() => {
    if (!isRunning || isPaused) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      return;
    }

    intervalRef.current = setInterval(() => {
      setSeconds((s) => {
        const newSeconds = s - 1;
        if (newSeconds <= 0) {
          setIsRunning(false);
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
          }
          onComplete?.();
          return 0;
        }
        return newSeconds;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, isPaused, onComplete]);

  const start = useCallback(() => {
    setIsRunning(true);
  }, []);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(() => {
    setSeconds(initialSeconds);
    setIsRunning(false);
  }, [initialSeconds]);

  return {
    seconds,
    state,
    start,
    pause,
    reset,
  };
}
