'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatDuration } from '@/lib/utils/scoring';

export interface SessionCompleteProps {
  score: number;
  xpEarned: number;
  durationMs: number;
  accuracy: {
    correct: number;
    incorrect: number;
    timedOut: number;
  };
  personalBest: boolean;
  onTrainAgain: () => void;
  onBackToModules: () => void;
}

export function SessionComplete({
  score,
  xpEarned,
  durationMs,
  accuracy,
  personalBest,
  onTrainAgain,
  onBackToModules,
}: SessionCompleteProps) {
  const isHighScore = score > 80;
  const formattedTime = formatDuration(durationMs);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-background">
      {isHighScore && (
        <div data-testid="confetti" className="absolute inset-0 pointer-events-none" />
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-md w-full space-y-6"
      >
        <h1 className="text-3xl font-bold text-center text-foreground">Session Complete!</h1>

        <div className="text-center space-y-2">
          <div className="text-6xl font-bold text-primary">{score}%</div>
          <div className="text-sm text-muted-foreground">Score</div>
          {personalBest && (
            <Badge variant="default" className="mt-2">
              Personal Best!
            </Badge>
          )}
        </div>

        <div className="text-center">
          <div className="text-2xl font-semibold text-foreground">
            +{xpEarned} XP Earned
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 p-4 bg-card rounded-lg border border-border">
          <div>
            <div className="text-sm text-muted-foreground">Time</div>
            <div className="text-lg font-semibold text-foreground">{formattedTime}</div>
          </div>
          <div>
            <div className="text-sm text-muted-foreground">Accuracy</div>
            <div className="text-sm text-foreground">
              <div>Correct: {accuracy.correct}</div>
              <div>Incorrect: {accuracy.incorrect}</div>
              {accuracy.timedOut > 0 && <div>Timed Out: {accuracy.timedOut}</div>}
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <Button onClick={onTrainAgain} variant="default" className="flex-1">
            Train Again
          </Button>
          <Button onClick={onBackToModules} variant="outline" className="flex-1">
            Back to Modules
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
