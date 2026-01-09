/**
 * Guest User Management - Story 2.5: Guest Mode
 *
 * Handles guest user creation, session persistence, and cleanup.
 * Guest users can try the app without creating an account.
 * All data is stored locally in Dexie and localStorage (never synced to cloud).
 *
 * @see docs/sprint-artifacts/2-5-guest-mode.md
 */

import { db } from '@/lib/db';
import { User } from '@/lib/db/schema';
import { useUserStore } from '@/lib/stores/user-store';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { triggerSync } from '@/lib/db/sync';

const GUEST_USER_ID_KEY = 'guestUserId';

/**
 * Create a new guest user session
 *
 * Generates a UUID-based guest user, saves to Dexie and localStorage,
 * and updates the user store. Guest users have full feature access but
 * their data never syncs to Supabase.
 *
 * @returns Promise resolving to { data: User, error: null }
 * @throws Error if Dexie operation fails (should be caught by caller)
 */
export async function createGuest(): Promise<{ data: User; error: null }> {
  // Generate unique guest ID using crypto API
  const guestId = crypto.randomUUID();

  // Create guest user object
  const guestUser: User = {
    id: guestId,
    email: null as any, // Guest users don't have email
    displayName: 'Guest User',
    isGuest: true,
    createdAt: new Date(),
    lastSyncedAt: null as any,
    synced: false,
  };

  // Save to Dexie (local IndexedDB)
  await db.users.put(guestUser);

  // Save guestUserId to localStorage for persistence
  localStorage.setItem(GUEST_USER_ID_KEY, guestId);

  // Update user store with guest user
  useUserStore.getState().setUser(guestUser);

  // Return standardized response format
  return { data: guestUser, error: null };
}

/**
 * Restore guest session from localStorage
 *
 * Called on app initialization to restore a guest user session if one exists.
 * Loads the guestUserId from localStorage, retrieves user from Dexie,
 * and updates the user store.
 *
 * If guestUserId exists but user data is missing from Dexie, clears localStorage.
 *
 * @returns Promise that resolves when restoration is complete
 */
export async function restoreGuestSession(): Promise<void> {
  const guestId = localStorage.getItem(GUEST_USER_ID_KEY);

  if (!guestId) {
    // No guest session to restore
    return;
  }

  try {
    // Load guest user from Dexie
    const guestUser = await db.users.get(guestId);

    if (guestUser) {
      // Restore user to store
      useUserStore.getState().setUser(guestUser);
    } else {
      // Guest data missing from Dexie, clear localStorage
      localStorage.removeItem(GUEST_USER_ID_KEY);
    }
  } catch (error) {
    // Handle Dexie errors gracefully
    console.error('Failed to restore guest session:', error);
    localStorage.removeItem(GUEST_USER_ID_KEY);
  }
}

/**
 * Clear guest session
 *
 * Removes guest user from Dexie, localStorage, and user store.
 * Called when guest converts to full account or manually clears session.
 *
 * @returns Promise that resolves when cleanup is complete
 */
export async function clearGuestSession(): Promise<void> {
  const guestId = localStorage.getItem(GUEST_USER_ID_KEY);

  if (guestId) {
    try {
      // Remove from Dexie
      await db.users.delete(guestId);
    } catch (error) {
      // Ignore errors (guest may not exist)
      console.error('Failed to delete guest user from Dexie:', error);
    }
  }

  // Clear localStorage
  localStorage.removeItem(GUEST_USER_ID_KEY);

  // Clear user store
  useUserStore.getState().clearUser();
}

/**
 * Migrate all guest data to new authenticated user ID
 *
 * Story 2.6: Guest to Account Conversion - AC2
 * Updates userId field on all Dexie records using atomic transaction
 * Marks all records as unsynced to trigger cloud upload
 *
 * @param guestId - Current guest user ID
 * @param newUserId - New authenticated user ID from Supabase
 * @returns Promise that resolves when migration completes
 * @throws Error if transaction fails (automatic rollback)
 */
export async function migrateGuestData(guestId: string, newUserId: string): Promise<void> {
  let sessionCount = 0;
  let progressCount = 0;
  let achievementCount = 0;

  await db.transaction('rw', [db.sessions, db.progress, db.achievements], async () => {
    // Update all sessions
    const sessions = await db.sessions.where('userId').equals(guestId).toArray();
    sessionCount = sessions.length;
    for (const session of sessions) {
      await db.sessions.update(session.id, { userId: newUserId, synced: false });
    }

    // Update all progress records
    const progressRecords = await db.progress.where('userId').equals(guestId).toArray();
    progressCount = progressRecords.length;
    for (const record of progressRecords) {
      await db.progress.update(record.id, { userId: newUserId, synced: false });
    }

    // Update all achievements
    const achievements = await db.achievements.where('userId').equals(guestId).toArray();
    achievementCount = achievements.length;
    for (const achievement of achievements) {
      await db.achievements.update(achievement.id, { userId: newUserId, synced: false });
    }
  });

  // Subtask 4.6: Log migration success with record counts
  console.log(`Guest data migration successful: ${sessionCount} sessions, ${progressCount} progress records, ${achievementCount} achievements migrated from guest ${guestId} to user ${newUserId}`);
}

/**
 * Queue guest data for sync to Supabase cloud
 *
 * Story 2.6: Guest to Account Conversion - AC3
 * Adds all migrated records to sync queue for upload
 *
 * @param userId - Authenticated user ID (after conversion)
 * @returns Promise that resolves when queue operations complete
 */
export async function queueGuestDataForSync(userId: string): Promise<void> {
  const sessions = await db.sessions.where('userId').equals(userId).toArray();
  const progressRecords = await db.progress.where('userId').equals(userId).toArray();
  const achievements = await db.achievements.where('userId').equals(userId).toArray();

  const syncOperations = [
    ...sessions.map((s) => ({
      id: crypto.randomUUID(),
      operation: 'create' as const,
      table: 'sessions',
      recordId: s.id,
      payload: s as unknown,
      createdAt: new Date().toISOString(),
      synced: false,
      attempts: 0,
    })),
    ...progressRecords.map((p) => ({
      id: crypto.randomUUID(),
      operation: 'create' as const,
      table: 'progress',
      recordId: p.id,
      payload: p as unknown,
      createdAt: new Date().toISOString(),
      synced: false,
      attempts: 0,
    })),
    ...achievements.map((a) => ({
      id: crypto.randomUUID(),
      operation: 'create' as const,
      table: 'achievements',
      recordId: a.id,
      payload: a as unknown,
      createdAt: new Date().toISOString(),
      synced: false,
      attempts: 0,
    })),
  ];

  await db.syncQueue.bulkAdd(syncOperations);
}

/**
 * Convert guest user to full authenticated account
 *
 * Story 2.6: Guest to Account Conversion
 * Creates Supabase account, migrates all local data, queues for sync
 *
 * Steps:
 * 1. Sign up for Supabase account
 * 2. Migrate all Dexie records (atomic transaction)
 * 3. Queue all records for sync
 * 4. Trigger sync to cloud
 * 5. Clean up guest session
 * 6. Update user store with new authenticated user
 *
 * @param guestUserId - Current guest user ID from localStorage
 * @param email - Email for new account
 * @param password - Password for new account (min 8 chars)
 * @param displayName - Display name for new account
 * @returns Promise resolving to { data: User | null, error: AuthError | null }
 *
 * @example
 * ```ts
 * const result = await convertGuestToAccount(guestId, 'user@example.com', 'password123', 'John Doe');
 * if (result.error) {
 *   // Handle error (email exists, network failure, etc.)
 * } else {
 *   // Conversion successful - user is now authenticated
 * }
 * ```
 */
export async function convertGuestToAccount(
  guestUserId: string,
  email: string,
  password: string,
  displayName: string
): Promise<{ data: User | null; error: any | null }> {
  try {
    const supabase = getSupabaseBrowserClient();

    // 1. Create Supabase account
    const { data: authData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { displayName },
      },
    });

    if (signUpError || !authData.user) {
      return { data: null, error: signUpError };
    }

    const newUserId = authData.user.id;

    // 2. Migrate all Dexie data (atomic transaction)
    await migrateGuestData(guestUserId, newUserId);

    // 3. Queue all records for sync
    await queueGuestDataForSync(newUserId);

    // 4. Trigger sync to cloud
    await triggerSync();

    // 5. Clean up guest session
    localStorage.removeItem(GUEST_USER_ID_KEY);

    // 6. Update user store with new authenticated user
    const newUser: User = {
      id: newUserId,
      email,
      displayName,
      isGuest: false,
      createdAt: new Date(),
      lastSyncedAt: new Date(),
      synced: true,
    };

    useUserStore.getState().setUser(newUser);

    return { data: newUser, error: null };
  } catch (err) {
    // Rollback handled by Dexie transaction automatically
    console.error('Guest conversion failed:', err);
    return { data: null, error: err as any };
  }
}
