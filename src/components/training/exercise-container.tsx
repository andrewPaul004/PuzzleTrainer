/**
 * ExerciseContainer Component
 * Story 3.2: Training Session Container & Flow
 * Full-screen container for training exercises with timer, round counter, and exit button
 */

'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { SessionTimer } from './session-timer';

export interface ExerciseContainerProps {
  /** Training module ID */
  moduleId: string;
  /** Difficulty level */
  difficulty: 'easy' | 'medium' | 'hard';
  /** Current round number (1-indexed) */
  currentRound: number;
  /** Total number of rounds */
  totalRounds: number;
  /** Timer duration in seconds */
  timerSeconds: number;
  /** Callback when timer completes */
  onTimerComplete: () => void;
  /** Callback when user exits */
  onExit: () => void;
  /** Exercise content */
  children: React.ReactNode;
  /** Is timer paused? */
  isPaused?: boolean;
}

export function ExerciseContainer({
  moduleId,
  difficulty,
  currentRound,
  totalRounds,
  timerSeconds,
  onTimerComplete,
  onExit,
  children,
  isPaused = false,
}: ExerciseContainerProps) {
  const [showExitDialog, setShowExitDialog] = useState(false);

  const handleExitConfirm = () => {
    setShowExitDialog(false);
    onExit();
  };

  return (
    <div
      className="fixed inset-0 bg-background z-50 flex flex-col"
      data-testid="exercise-container"
    >
      {/* Top bar with controls */}
      <div className="flex items-center justify-between p-4 bg-card border-b border-border">
        {/* Exit button (top-left) */}
        <Button
          variant="ghost"
          onClick={() => setShowExitDialog(true)}
          data-testid="exit-button"
          aria-label="Exit training session"
        >
          <X className="w-5 h-5 mr-2" />
          Exit
        </Button>

        {/* Round counter (top-center) */}
        <div
          className="text-xl font-semibold"
          data-testid="round-counter"
          aria-live="polite"
        >
          Round {currentRound} of {totalRounds}
        </div>

        {/* Timer (top-right) */}
        <div data-testid="timer-container">
          <SessionTimer
            initialSeconds={timerSeconds}
            onComplete={onTimerComplete}
            isPaused={isPaused}
            difficulty={difficulty}
          />
        </div>
      </div>

      {/* Exercise content area (center) */}
      <div className="flex-1 flex items-center justify-center p-8 overflow-auto">
        <div className="w-full max-w-4xl">{children}</div>
      </div>

      {/* Exit confirmation dialog */}
      <Dialog open={showExitDialog} onOpenChange={setShowExitDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Exit Training Session?</DialogTitle>
            <DialogDescription>
              Your progress will be saved, but you won&apos;t earn XP for
              incomplete sessions.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setShowExitDialog(false)}
              data-testid="cancel-exit"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleExitConfirm}
              data-testid="confirm-exit"
            >
              Exit Session
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
