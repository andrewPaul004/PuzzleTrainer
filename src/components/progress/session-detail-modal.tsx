/**
 * Session Detail Modal Component
 *
 * Modal dialog showing detailed breakdown of a training session, including
 * metadata, overall results, and round-by-round performance table.
 *
 * @module session-detail-modal
 */

'use client';

import React from 'react';
import type { Session } from '@/lib/db/schema';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format, formatDistanceToNow } from 'date-fns';
import { X, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Props for SessionDetailModal component
 */
export interface SessionDetailModalProps {
  /** Session to display (null if no session selected) */
  session: Session | null;
  /** Whether modal is open */
  isOpen: boolean;
  /** Callback when modal closes */
  onClose: () => void;
}

/**
 * Format duration in milliseconds as human-readable string
 * @example 125000 -> "2m 5s"
 */
function formatDuration(durationMs: number): string {
  const totalSeconds = Math.floor(durationMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}

/**
 * Get module name from module ID
 */
function getModuleName(moduleId: string): string {
  const moduleNames: Record<string, string> = {
    'pattern-recognition': 'Pattern Recognition',
    'color-discrimination': 'Color Discrimination',
    'mental-rotation': 'Mental Rotation',
    'visual-search': 'Visual Search',
  };
  return moduleNames[moduleId] || moduleId;
}

/**
 * Get difficulty badge color
 */
function getDifficultyColor(difficulty: string): string {
  const colors: Record<string, string> = {
    easy: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    hard: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
  };
  return colors[difficulty] || 'bg-gray-100 text-gray-800';
}

/**
 * Session Detail Modal Component
 *
 * Displays comprehensive session details in a modal dialog:
 * - Session metadata (date, module, difficulty, duration)
 * - Overall results (score, XP, accuracy breakdown)
 * - Round-by-round results table
 *
 * Modal is keyboard accessible (ESC to close, Tab navigation, focus trap).
 *
 * @example
 * ```tsx
 * <SessionDetailModal
 *   session={selectedSession}
 *   isOpen={modalOpen}
 *   onClose={() => setModalOpen(false)}
 * />
 * ```
 */
export const SessionDetailModal = React.memo(function SessionDetailModalComponent({
  session,
  isOpen,
  onClose,
}: SessionDetailModalProps) {
  if (!session) {
    return null;
  }

  // Calculate accuracy breakdown
  const totalRounds = session.rounds.length;
  const correctRounds = session.rounds.filter((r) => r.correct).length;
  const incorrectRounds = session.rounds.filter((r) => !r.correct).length;

  // Calculate average response time
  const totalResponseTime = session.rounds.reduce((sum, round) => sum + round.responseTimeMs, 0);
  const avgResponseTime = totalRounds > 0 ? Math.round(totalResponseTime / totalRounds) : 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="max-w-3xl max-h-[90vh] overflow-y-auto"
        data-testid="session-detail-modal"
      >
        <DialogHeader>
          <DialogTitle>Session Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Session Metadata */}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div>
              <p className="text-sm text-muted-foreground">Date</p>
              {session.completedAt ? (
                <>
                  <p className="font-medium">{format(new Date(session.completedAt), 'MMM d, yyyy')}</p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(session.completedAt), 'h:mm a')}
                  </p>
                </>
              ) : (
                <p className="font-medium">In Progress</p>
              )}
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Module</p>
              <p className="font-medium">{getModuleName(session.moduleId)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Difficulty</p>
              <Badge className={getDifficultyColor(session.difficulty)}>
                {session.difficulty.charAt(0).toUpperCase() + session.difficulty.slice(1)}
              </Badge>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Duration</p>
              <p className="font-medium">{formatDuration(session.durationMs)}</p>
            </div>
          </div>

          {/* Overall Results */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold">Overall Results</h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Score */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-muted-foreground">Score</p>
                  <p className="text-2xl font-bold">{session.score}%</p>
                </div>
                <Progress value={session.score} className="h-2" />
              </div>

              {/* XP Earned */}
              <div>
                <p className="text-sm text-muted-foreground mb-2">XP Earned</p>
                <Badge variant="secondary" className="text-lg px-3 py-1">
                  {session.xpEarned} XP
                </Badge>
              </div>
            </div>

            {/* Accuracy Breakdown */}
            <div className="grid grid-cols-3 gap-4 p-4 bg-muted rounded-lg">
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {correctRounds}
                </p>
                <p className="text-sm text-muted-foreground">Correct</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                  {incorrectRounds}
                </p>
                <p className="text-sm text-muted-foreground">Incorrect</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">{avgResponseTime}ms</p>
                <p className="text-sm text-muted-foreground">Avg Response</p>
              </div>
            </div>
          </div>

          {/* Round-by-Round Results */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold">Round-by-Round Breakdown</h3>
            <div className="border rounded-lg overflow-hidden">
              <div className="max-h-[300px] overflow-y-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-muted">
                    <TableRow>
                      <TableHead className="w-[80px]">Round</TableHead>
                      <TableHead className="w-[100px]">Result</TableHead>
                      <TableHead className="w-[120px]">Response Time</TableHead>
                      <TableHead>Timestamp</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {session.rounds.map((round, index) => (
                      <TableRow key={index} className="even:bg-muted/50">
                        <TableCell className="font-medium">#{round.roundNumber}</TableCell>
                        <TableCell>
                          {round.correct ? (
                            <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
                              <Check className="h-4 w-4" />
                              <span className="font-medium">Correct</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 text-red-600 dark:text-red-400">
                              <X className="h-4 w-4" />
                              <span className="font-medium">Incorrect</span>
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              round.responseTimeMs < avgResponseTime && 'text-green-600 dark:text-green-400',
                              round.responseTimeMs > avgResponseTime && 'text-yellow-600 dark:text-yellow-400'
                            )}
                          >
                            {round.responseTimeMs}ms
                          </span>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDistanceToNow(new Date(round.timestamp), { addSuffix: true })}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button onClick={onClose} data-testid="close-modal-button">
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
});

SessionDetailModal.displayName = 'SessionDetailModal';
