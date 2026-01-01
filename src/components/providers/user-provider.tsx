'use client';

import { useEffect } from 'react';
import { useUserStore } from '@/lib/stores/user-store';
import { db } from '@/lib/db';

/**
 * UserProvider - Initializes user state from local storage/Dexie
 *
 * This component loads the current user from Dexie on mount and updates
 * the userStore. This ensures the user remains logged in across page reloads.
 */
export function UserProvider({ children }: { children: React.ReactNode }) {
  const setUser = useUserStore((state) => state.setUser);

  useEffect(() => {
    async function loadUser() {
      try {
        // Check localStorage for current user ID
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
