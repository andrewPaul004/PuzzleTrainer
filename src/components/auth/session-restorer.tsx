/**
 * Session Restorer - Story 2.5: Guest Mode
 *
 * Client component that restores guest sessions on app initialization.
 * Runs once on mount to check localStorage for guestUserId and restore
 * the guest user from Dexie if it exists.
 *
 * @see docs/sprint-artifacts/2-5-guest-mode.md
 */

'use client';

import { useEffect } from 'react';
import { restoreGuestSession } from '@/lib/auth/guest';

export function SessionRestorer() {
  useEffect(() => {
    // Restore guest session if it exists
    restoreGuestSession().catch((error) => {
      console.error('Failed to restore guest session:', error);
    });
  }, []);

  // This component doesn't render anything
  return null;
}
