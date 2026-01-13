/**
 * Session Restorer
 * Story 2.5: Guest Mode - Guest session restoration
 * Story 6.5: Streak Tracking - Streak recalculation on app load
 *
 * Client component that initializes app state on mount:
 * 1. Restores guest sessions from localStorage/Dexie
 * 2. Recalculates streak state to detect broken streaks
 * 3. Shows empathetic message if streak was broken
 *
 * @see docs/sprint-artifacts/2-5-guest-mode.md
 * @see docs/sprint-artifacts/6-5-streak-tracking-system.md
 */

'use client';

import { useEffect } from 'react';
import { restoreGuestSession } from '@/lib/auth/guest';
import { useGamificationStore } from '@/lib/stores/gamification-store';
import { useUserStore } from '@/lib/stores/user-store';
import { recalculateStreakOnLoad } from '@/lib/utils/streak-calculator';
import { toast } from 'sonner';

export function SessionRestorer() {
  useEffect(() => {
    async function initializeApp() {
      try {
        // 1. Restore guest session if it exists
        await restoreGuestSession();

        // 2. Get current user
        const { currentUser } = useUserStore.getState();

        if (currentUser) {
          // 3. Load gamification state from Dexie
          const gamificationStore = useGamificationStore.getState();
          await gamificationStore.loadFromDexie(currentUser.id);

          // 4. Recalculate streak to detect if it's broken
          const currentStreakState = gamificationStore.getStreakState();
          const recalculatedState = recalculateStreakOnLoad(currentStreakState);

          // 5. If streak changed (was broken), update store and show message
          if (recalculatedState.currentStreak !== currentStreakState.currentStreak) {
            const previousStreak = currentStreakState.currentStreak;

            // Update store with recalculated state
            gamificationStore.updateStreak(recalculatedState);

            // Sync to Dexie
            await gamificationStore.syncToDexie(currentUser.id);

            // Show empathetic message if streak was broken
            if (previousStreak > 0 && recalculatedState.currentStreak === 0) {
              toast.info(`Your ${previousStreak} day streak has ended.`, {
                description: 'That\'s still progress! Start a new streak today.',
                duration: 5000,
              });
            }
          }
        }
      } catch (error) {
        console.error('Failed to initialize app:', error);
        // Non-blocking - app continues to work
      }
    }

    initializeApp();
  }, []);

  // This component doesn't render anything
  return null;
}
