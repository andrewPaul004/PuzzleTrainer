/**
 * Sync Service
 * Story 2.3: Login Flow
 *
 * Handles offline-first synchronization between local Dexie database and Supabase cloud
 * Implements sync queue pattern for reliable data synchronization
 */

'use client';

import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { db } from '@/lib/db';
import { useUserStore } from '@/lib/stores/user-store';
import type { User } from '@/lib/db/schema';

/**
 * Sync result type
 */
export interface SyncResult {
  success: boolean;
  syncedCount: number;
  errors: string[];
}

/**
 * Trigger synchronization of local Dexie data to Supabase cloud
 *
 * Called after successful login to pull cloud data and sync local changes
 * Implements last-write-wins conflict resolution for MVP
 *
 * @returns Sync result with success status and sync count
 *
 * @example
 * ```ts
 * const result = await triggerSync();
 * if (result.success) {
 *   console.log('Synced', result.syncedCount, 'items');
 * }
 * ```
 */
export async function triggerSync(): Promise<SyncResult> {
  try {
    // Skip sync for guest users (Story 2.5: Guest Mode AC3)
    const currentUser = useUserStore.getState().currentUser;
    if (currentUser?.isGuest) {
      return {
        success: true,
        syncedCount: 0,
        errors: [], // Not an error - guests don't sync by design
      };
    }

    const supabase = getSupabaseBrowserClient();

    // Get current session to verify authentication
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      return {
        success: false,
        syncedCount: 0,
        errors: ['No active session - sync requires authentication'],
      };
    }

    const errors: string[] = [];
    let syncedCount = 0;

    // Sync user profile from Supabase to local Dexie
    try {
      type ProfileRow = {
        id: string;
        display_name: string;
        created_at: string;
        updated_at: string;
      };

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, display_name, created_at, updated_at')
        .eq('id', session.user.id)
        .single<ProfileRow>();

      if (profileError) {
        errors.push(`Profile sync failed: ${profileError.message}`);
      } else if (profile) {
        // Update local Dexie user record with cloud data
        const localUser: User = {
          id: profile.id,
          email: session.user.email || '',
          displayName: profile.display_name,
          createdAt: new Date(profile.created_at),
          lastSyncedAt: new Date(),
          isGuest: false,
          synced: true,
        };

        await db.users.put(localUser);
        syncedCount++;
      }
    } catch (err) {
      errors.push(`Profile sync error: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }

    // Future: Sync sessions, progress, achievements
    // For MVP, we only sync user profile after login
    // Additional data syncing will be implemented in later stories

    return {
      success: errors.length === 0,
      syncedCount,
      errors,
    };
  } catch (err) {
    console.error('Sync error:', err);
    return {
      success: false,
      syncedCount: 0,
      errors: [err instanceof Error ? err.message : 'Unknown sync error'],
    };
  }
}

/**
 * Check if sync is needed for user data
 *
 * @param userId - User ID to check
 * @returns True if last sync was more than 5 minutes ago or never synced
 */
export async function shouldSync(userId: string): Promise<boolean> {
  try {
    const user = await db.users.get(userId);

    if (!user) {
      return false; // No user to sync
    }

    // Guest users never sync (Story 2.5: Guest Mode AC3)
    if (user.isGuest) {
      return false;
    }

    if (!user.synced || !user.lastSyncedAt) {
      return true; // Never synced
    }

    // Sync if last sync was more than 5 minutes ago
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    return user.lastSyncedAt < fiveMinutesAgo;
  } catch (err) {
    console.error('Should sync check error:', err);
    return false;
  }
}

/**
 * @deprecated Use triggerSync() instead
 * @see triggerSync
 */
export const syncToCloud = triggerSync;
