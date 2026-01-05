/**
 * Incomplete Session Provider
 * Story 3.8: Training Session Persistence (AC3)
 * BLOCKER #1 FIX: App-level incomplete session detection
 *
 * Detects incomplete sessions on ANY page load (not just training pages)
 * Shows resume dialog globally, navigates to correct module when resumed
 *
 * Review Finding: Previous implementation was page-scoped, causing dialog
 * to never appear when user reloads at root/train instead of /train/[moduleId]
 */

'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { ResumeSessionDialog } from '@/components/training/resume-session-dialog';
import { useIncompleteSessions } from '@/hooks/use-incomplete-sessions';
import { useTrainingStore } from '@/lib/stores/training-store';
import { db } from '@/lib/db';
import { toast } from 'sonner';

/**
 * IncompleteSessionProvider
 * Global provider that detects incomplete sessions on app load
 * Shows resume dialog on ANY page, not just training pages
 *
 * Architecture: App-level placement ensures crash recovery works regardless
 * of which page user reloads on (/, /train, /progress, etc.)
 */
export function IncompleteSessionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { incompleteSessions, loading } = useIncompleteSessions();
  const { resumeSessionById } = useTrainingStore();
  const [showDialog, setShowDialog] = useState(false);
  const [currentIncompleteSession, setCurrentIncompleteSession] = useState<typeof incompleteSessions[0] | null>(null);
  const [dialogDismissed, setDialogDismissed] = useState(false);

  // Show dialog when incomplete sessions detected
  // Using useEffect equivalent but with direct state updates
  // Don't show if user already dismissed it or if we're actively navigating
  if (!loading && incompleteSessions.length > 0 && !showDialog && !currentIncompleteSession && !dialogDismissed) {
    // Get the most recent incomplete session
    const mostRecent = incompleteSessions[0];
    setCurrentIncompleteSession(mostRecent);
    setShowDialog(true);
  }

  // Handle resume: load session state and navigate to module
  const handleResume = useCallback(async (sessionId: string) => {
    if (!currentIncompleteSession) return;

    // Store moduleId before clearing state
    const moduleId = currentIncompleteSession.moduleId;

    // BLOCKER #3 FIX: Close dialog, dismiss permanently, and clear state BEFORE resuming
    // This prevents dialog overlay from blocking clicks on the training page
    setShowDialog(false);
    setDialogDismissed(true); // Prevent dialog from re-appearing during navigation
    setCurrentIncompleteSession(null);

    // Wait for dialog animation to complete (shadcn dialog has 200ms animation)
    await new Promise(resolve => setTimeout(resolve, 300));

    const success = await resumeSessionById(sessionId);

    if (success) {
      toast.success('Session resumed');
      // Navigate to the correct module page to continue training
      router.push(`/train/${moduleId}`);
    } else {
      toast.error('Failed to resume session');
    }
  }, [resumeSessionById, currentIncompleteSession, router]);

  // Handle discard: mark session as abandoned
  const handleDiscard = useCallback(async (sessionId: string) => {
    setShowDialog(false);
    setDialogDismissed(true);

    try {
      await db.sessions.update(sessionId, {
        status: 'abandoned',
        synced: false,
      });

      toast.success('Session discarded');
    } catch (error) {
      console.error('Failed to discard session:', error);
      toast.error('Failed to discard session');
    }

    setCurrentIncompleteSession(null);
  }, []);

  // Handle cancel: just close dialog, keep session in database
  const handleCancel = useCallback(() => {
    setShowDialog(false);
    setDialogDismissed(true);
    setCurrentIncompleteSession(null);
  }, []);

  return (
    <>
      {children}

      {/* Global resume dialog - appears on ANY page when incomplete sessions exist */}
      <ResumeSessionDialog
        session={currentIncompleteSession}
        onResume={handleResume}
        onDiscard={handleDiscard}
        onCancel={handleCancel}
        open={showDialog}
      />
    </>
  );
}
