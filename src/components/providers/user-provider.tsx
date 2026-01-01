'use client';

import { useEffect } from 'react';
import { useUserStore } from '@/lib/stores/user-store';
import { db } from '@/lib/db';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { triggerSync } from '@/lib/db/sync';
import { toast } from 'sonner';

/**
 * UserProvider - Initializes user state from local storage/Dexie
 * Story 2.8: Session Persistence & Auth State
 *
 * This component:
 * - Loads user from Dexie cache on mount (< 100ms)
 * - Validates Supabase session and refreshes if < 60 min remaining
 * - Triggers background sync for authenticated users
 * - Handles session expiration gracefully with toast + redirect
 */
export function UserProvider({ children }: { children: React.ReactNode }) {
  const setUser = useUserStore((state) => state.setUser);

  useEffect(() => {
    async function loadUser() {
      try {
        // Step 1: Load user from Dexie cache immediately (AC2: < 100ms)
        const guestUserId = localStorage.getItem('guestUserId');
        const lastUserId = localStorage.getItem('lastUserId') || guestUserId;

        if (!lastUserId) {
          // No user logged in
          setUser(null);
          return;
        }

        // Load user from Dexie
        const user = await db.users.get(lastUserId);

        if (user) {
          setUser(user);
        } else {
          // User ID in storage but not in Dexie - clear storage
          localStorage.removeItem('lastUserId');
          localStorage.removeItem('guestUserId');
          setUser(null);
          return;
        }

        // Step 2: Check and refresh Supabase session (authenticated users only)
        if (user && !user.isGuest) {
          await checkAndRefreshSession();

          // Step 3: Trigger background sync (AC3)
          try {
            await triggerSync();
          } catch (error) {
            console.error('Background sync failed:', error);
            // Don't block UI - sync failures are logged but not shown to user
          }
        }
      } catch (error) {
        console.error('Failed to load user:', error);
        setUser(null);
      }
    }

    loadUser();
  }, [setUser]);

  return <>{children}</>;
}

/**
 * Check session expiration and refresh if needed
 * Story 2.8: AC4 - Session Refresh
 *
 * Refreshes session if < 60 min remaining on expiration.
 * Redirects to /login with toast if session expired.
 */
async function checkAndRefreshSession() {
  const supabase = getSupabaseBrowserClient();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return; // No session to refresh
  }

  // Check if token expires in < 60 minutes
  const expiresAt = session.expires_at;
  const now = Math.floor(Date.now() / 1000);
  const timeUntilExpiry = expiresAt! - now;
  const sixtyMinutes = 60 * 60;

  if (timeUntilExpiry < sixtyMinutes) {
    // Refresh session
    const { data, error } = await supabase.auth.refreshSession();

    if (error || !data.session) {
      // Session expired and couldn't refresh - redirect to login
      useUserStore.getState().setUser(null);
      toast.error('Your session has expired. Please log in again.');
      window.location.href = '/login';
    }
  }
}
