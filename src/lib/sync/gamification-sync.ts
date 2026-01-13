/**
 * Gamification Sync Module
 * Story 6.5: Streak Tracking System
 * Background sync of gamification state (XP, level, streaks) to Supabase
 */

import { db } from '@/lib/db';
import { createBrowserClient } from '@supabase/ssr';

// Debounce timer for batching sync operations
let syncTimeout: NodeJS.Timeout | null = null;
const SYNC_DEBOUNCE_MS = 5000; // 5 seconds

/**
 * Get Supabase client for browser environment
 * @returns Supabase client or null if env vars not configured
 */
function getSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('[Gamification Sync] Supabase not configured, skipping sync');
    }
    return null;
  }

  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}

/**
 * Sync gamification state to Supabase
 * Debounced to avoid excessive network calls (5s delay)
 *
 * @param userId - User ID
 * @returns Promise that resolves when sync completes
 *
 * @example
 * ```ts
 * // Call after streak update - will be debounced
 * await syncGamificationToSupabase('user-123');
 * ```
 */
export async function syncGamificationToSupabase(userId: string): Promise<void> {
  // Debounce: Clear previous timeout and set new one
  if (syncTimeout) {
    clearTimeout(syncTimeout);
  }

  return new Promise((resolve) => {
    syncTimeout = setTimeout(async () => {
      try {
        await performSync(userId);
        resolve();
      } catch (error) {
        console.error('[Gamification Sync] Sync failed:', error);
        // Resolve anyway - non-blocking error
        resolve();
      }
    }, SYNC_DEBOUNCE_MS);
  });
}

/**
 * Perform immediate sync (internal function)
 * @param userId - User ID
 */
async function performSync(userId: string): Promise<void> {
  const supabase = getSupabaseClient();

  if (!supabase) {
    // Supabase not configured, skip sync
    return;
  }

  try {
    // Get user gamification state from Dexie
    const user = await db.users.get(userId);

    if (!user) {
      console.warn(`[Gamification Sync] User ${userId} not found in Dexie`);
      return;
    }

    // Prepare data for Supabase (snake_case convention)
    const gamificationData = {
      user_id: userId,
      xp: user.xp || 0,
      level: user.level || 0,
      current_streak: user.currentStreak || 0,
      longest_streak: user.longestStreak || 0,
      last_training_date: user.lastTrainingDate?.toISOString() || null,
      updated_at: new Date().toISOString(),
    };

    // Upsert to Supabase gamification table
    const { error } = await supabase
      .from('gamification')
      .upsert(gamificationData, {
        onConflict: 'user_id',
      });

    if (error) {
      throw error;
    }

    // Mark as synced in Dexie
    await db.users.update(userId, {
      lastSyncedAt: new Date(),
    });

    if (process.env.NODE_ENV === 'development') {
      console.log('[Gamification Sync] Successfully synced to Supabase:', {
        userId,
        currentStreak: user.currentStreak,
        longestStreak: user.longestStreak,
      });
    }
  } catch (error) {
    console.error('[Gamification Sync] Sync error:', error);
    // Don't throw - sync failures are non-blocking
    // Will retry on next app load or session completion
  }
}

/**
 * Force immediate sync (bypass debounce)
 * Use for critical operations like user logout
 *
 * @param userId - User ID
 */
export async function forceSyncGamificationToSupabase(userId: string): Promise<void> {
  // Clear debounce timer
  if (syncTimeout) {
    clearTimeout(syncTimeout);
    syncTimeout = null;
  }

  await performSync(userId);
}

/**
 * Sync gamification state on online event
 * Useful for offline-first scenarios
 *
 * @param userId - User ID
 */
export function setupOnlineSyncListener(userId: string): () => void {
  const handleOnline = () => {
    if (process.env.NODE_ENV === 'development') {
      console.log('[Gamification Sync] Back online, triggering sync');
    }
    forceSyncGamificationToSupabase(userId).catch((error) => {
      console.error('[Gamification Sync] Online sync failed:', error);
    });
  };

  window.addEventListener('online', handleOnline);

  // Return cleanup function
  return () => {
    window.removeEventListener('online', handleOnline);
  };
}
