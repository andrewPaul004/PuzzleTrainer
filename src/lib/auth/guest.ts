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
