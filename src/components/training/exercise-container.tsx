/**
 * ExerciseContainer Component
 * Story 3.2: Training Session Container & Flow
 * Full-screen container for training exercises with timer, round counter, and exit button
 */

'use client';

import { useState } from 'react';
import { X, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { SessionTimer } from './session-timer';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { COLOR_BLINDNESS_CONFIGS } from '@/lib/accessibility/color-blindness';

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
  /** Assessment mode - disables feedback and changes exit message */
  assessmentMode?: boolean;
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
  assessmentMode = false,
}: ExerciseContainerProps) {
  const [showExitDialog, setShowExitDialog] = useState(false);

  // Story 8.4: Get color blindness mode for indicator (AC-8.4.6)
  const colorBlindMode = useSettingsStore((state) => state.colorBlindMode);
  const showModeIndicator = colorBlindMode !== 'none' && moduleId.includes('color-discrimination');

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
          data-testid={assessmentMode ? 'exit-assessment-button' : 'exit-button'}
          aria-label={assessmentMode ? 'Exit assessment' : 'Exit training session'}
        >
          <X className="w-5 h-5 mr-2" />
          Exit
        </Button>

        {/* Round counter (top-center) */}
        <div className="flex flex-col items-center gap-2">
          <div
            className="text-xl font-semibold"
            data-testid="round-counter"
            aria-live="polite"
          >
            Round {currentRound} of {totalRounds}
          </div>

          {/* Color Blindness Mode Indicator - Story 8.4: AC-8.4.6 */}
          {showModeIndicator && (
            <Badge
              variant="secondary"
              className="text-xs flex items-center gap-1"
              data-testid="exercise-color-blind-mode-indicator"
            >
              <Eye className="w-3 h-3" aria-hidden="true" />
              <span>
                {COLOR_BLINDNESS_CONFIGS[colorBlindMode].mode.charAt(0).toUpperCase() +
                  COLOR_BLINDNESS_CONFIGS[colorBlindMode].mode.slice(1)}{' '}
                Mode
              </span>
            </Badge>
          )}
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
            <DialogTitle>
              {assessmentMode ? 'Exit Assessment?' : 'Exit Training Session?'}
            </DialogTitle>
            <DialogDescription>
              {assessmentMode
                ? 'Your progress will be saved.'
                : "Your progress will be saved, but you won't earn XP for incomplete sessions."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setShowExitDialog(false)}
              data-testid="cancel-exit"
            >
              {assessmentMode ? 'Continue Assessment' : 'Cancel'}
            </Button>
            <Button
              variant="destructive"
              onClick={handleExitConfirm}
              data-testid="confirm-exit"
            >
              {assessmentMode ? 'Exit' : 'Exit Session'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
