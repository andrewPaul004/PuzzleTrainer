/**
 * User Store
 * Story 1.5: Zustand Stores Setup
 * Manages user authentication state and session
 */

'use client';

import { create } from 'zustand';
import type { User } from '@/lib/db/schema';

/**
 * UserState Interface
 * Defines authentication and user session state
 */
interface UserState {
  /** Current authenticated user (null if not authenticated) */
  currentUser: User | null;
  /** Authentication status (computed from currentUser) */
  isAuthenticated: boolean;
  /** Guest user status (computed from user ID pattern) */
  isGuest: boolean;
  /** Supabase session object (future use) */
  session: any;

  // Actions
  /** Set the current user and update authentication status */
  setUser: (user: User | null) => void;
  /** Set the Supabase session */
  setSession: (session: any) => void;
  /** Clear user and session (logout) */
  clearUser: () => void;
}

/**
 * User Store
 * Zustand store for managing authentication state
 * No persist middleware - session state is managed server-side via Supabase
 *
 * @example
 * ```tsx
 * import { useUserStore } from '@/lib/stores/user-store';
 *
 * function UserProfile() {
 *   const { currentUser, isAuthenticated, isGuest } = useUserStore();
 *
 *   if (!isAuthenticated) return <LoginPrompt />;
 *   if (isGuest) return <GuestBanner />;
 *
 *   return <div>Welcome, {currentUser?.displayName}!</div>;
 * }
 * ```
 */
export const useUserStore = create<UserState>()((set, get) => ({
  // Initial state
  currentUser: null,
  session: null,
  isAuthenticated: false,
  isGuest: true,

  // Actions
  setUser: (user: User | null) => {
    const isAuthenticated = user !== null;
    const isGuest = !user || user.id.startsWith('guest-');

    set({
      currentUser: user,
      isAuthenticated,
      isGuest,
    });
  },

  setSession: (session: any) => set({ session }),

  clearUser: () =>
    set({
      currentUser: null,
      session: null,
      isAuthenticated: false,
      isGuest: true,
    }),
}));
