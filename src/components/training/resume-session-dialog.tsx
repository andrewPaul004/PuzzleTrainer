/**
 * Resume Session Dialog Component
 * Story 3.8: Training Session Persistence (AC3)
 * Displays prompt to resume or discard incomplete session
 */

'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { Session } from '@/lib/db/schema';
import { formatDistanceToNow } from 'date-fns';

export interface ResumeSessionDialogProps {
  /** The incomplete session to resume or discard */
  session: Session | null;
  /** Callback when user chooses to resume */
  onResume: (sessionId: string) => void;
  /** Callback when user chooses to discard */
  onDiscard: (sessionId: string) => void;
  /** Callback when user cancels (closes dialog) */
  onCancel: () => void;
  /** Controls dialog visibility */
  open: boolean;
}

/**
 * ResumeSessionDialog
 * Shows incomplete session details and prompts user to resume or discard
 *
 * @example
 * ```tsx
 * <ResumeSessionDialog
 *   session={incompleteSession}
 *   onResume={(id) => resumeSession(id)}
 *   onDiscard={(id) => discardSession(id)}
 *   onCancel={() => setDialogOpen(false)}
 *   open={dialogOpen}
 * />
 * ```
 */
export function ResumeSessionDialog({
  session,
  onResume,
  onDiscard,
  onCancel,
  open
}: ResumeSessionDialogProps) {
  if (!session) return null;

  const startedAt = session.startedAt instanceof Date ? session.startedAt : new Date(session.startedAt);
  const timeAgo = formatDistanceToNow(startedAt, { addSuffix: true });

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onCancel()}>
      <DialogContent data-testid="resume-session-dialog" className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Resume Training Session?</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            You have an incomplete <strong>{session.moduleId}</strong> session from{' '}
            <strong>{timeAgo}</strong>. Resume or start fresh?
          </p>

          <div className="rounded-md bg-muted p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium">Progress:</span>
              <span className="text-muted-foreground">
                {session.rounds.length}/10 rounds completed
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="font-medium">Score:</span>
              <span className="text-muted-foreground">{session.score}%</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="font-medium">Difficulty:</span>
              <span className="text-muted-foreground capitalize">{session.difficulty}</span>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button
            variant="ghost"
            onClick={onCancel}
            data-testid="cancel-resume"
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            variant="outline"
            onClick={() => onDiscard(session.id)}
            data-testid="discard-session"
            className="w-full sm:w-auto"
          >
            Discard
          </Button>
          <Button
            onClick={() => onResume(session.id)}
            data-testid="resume-session"
            className="w-full sm:w-auto"
          >
            Resume Session
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
