/**
 * Unit Tests: User Store
 * Story 1.5: Zustand Stores Setup
 * Tests userStore for authentication state
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { useUserStore } from '@/lib/stores/user-store';
import type { User } from '@/lib/db/schema';

describe('userStore', () => {
  const mockUser: User = {
    id: 'user-123',
    email: 'test@example.com',
    displayName: 'Test User',
    createdAt: new Date('2025-01-01'),
    lastSyncedAt: new Date('2025-01-01'),
  };

  const mockGuestUser: User = {
    id: 'guest-456',
    email: 'guest@puzzletrainer.local',
    displayName: 'Guest User',
    createdAt: new Date('2025-01-01'),
    lastSyncedAt: new Date('2025-01-01'),
  };

  beforeEach(() => {
    // Reset store to initial state
    useUserStore.setState({
      currentUser: null,
      session: null,
      isAuthenticated: false,
      isGuest: true,
    });
  });

  describe('AC3: TypeScript type definitions', () => {
    it('[P0] should have proper TypeScript types with no implicit any', () => {
      const store = useUserStore.getState();

      const currentUser: User | null = store.currentUser;
      const isAuthenticated: boolean = store.isAuthenticated;
      const isGuest: boolean = store.isGuest;
      const session: any = store.session;

      expect(currentUser).toBeNull();
      expect(isAuthenticated).toBeDefined();
      expect(isGuest).toBeDefined();
      expect(session).toBeNull();
    });
  });

  describe('AC6: User state fields', () => {
    it('[P0] should have currentUser default to null', () => {
      const { currentUser } = useUserStore.getState();
      expect(currentUser).toBeNull();
    });

    it('[P0] should have isAuthenticated computed from currentUser', () => {
      const { isAuthenticated } = useUserStore.getState();
      expect(isAuthenticated).toBe(false);

      useUserStore.getState().setUser(mockUser);
      expect(useUserStore.getState().isAuthenticated).toBe(true);
    });

    it('[P0] should have session default to null', () => {
      const { session } = useUserStore.getState();
      expect(session).toBeNull();
    });

    it('[P1] should have isGuest computed from user ID pattern', () => {
      const { isGuest } = useUserStore.getState();
      expect(isGuest).toBe(true); // No user = guest

      useUserStore.getState().setUser(mockGuestUser);
      expect(useUserStore.getState().isGuest).toBe(true); // ID starts with "guest-"

      useUserStore.getState().setUser(mockUser);
      expect(useUserStore.getState().isGuest).toBe(false); // Regular user
    });
  });

  describe('AC6: Setter functions', () => {
    it('[P1] should update currentUser when setUser is called', () => {
      const { setUser } = useUserStore.getState();

      setUser(mockUser);
      expect(useUserStore.getState().currentUser).toEqual(mockUser);
      expect(useUserStore.getState().isAuthenticated).toBe(true);
    });

    it('[P1] should update session when setSession is called', () => {
      const { setSession } = useUserStore.getState();
      const mockSession = { access_token: 'token-123', user: mockUser };

      setSession(mockSession);
      expect(useUserStore.getState().session).toEqual(mockSession);
    });

    it('[P1] should clear user and session when clearUser is called', () => {
      const { setUser, setSession, clearUser } = useUserStore.getState();

      // Set user and session
      setUser(mockUser);
      setSession({ access_token: 'token-123' });

      expect(useUserStore.getState().currentUser).not.toBeNull();
      expect(useUserStore.getState().session).not.toBeNull();

      // Clear
      clearUser();

      expect(useUserStore.getState().currentUser).toBeNull();
      expect(useUserStore.getState().session).toBeNull();
      expect(useUserStore.getState().isAuthenticated).toBe(false);
    });
  });

  describe('AC4: Accessible without providers', () => {
    it('[P0] should be accessible via useUserStore hook directly', () => {
      const store = useUserStore.getState();

      expect(store).toBeDefined();
      expect(typeof store.setUser).toBe('function');
      expect(typeof store.setSession).toBe('function');
      expect(typeof store.clearUser).toBe('function');
    });

    it('[P2] should allow multiple concurrent accesses without conflicts', () => {
      const instance1 = useUserStore.getState();

      // Both instances should reference the same store
      instance1.setUser(mockUser);

      // Get fresh state after update
      const instance2 = useUserStore.getState();
      expect(instance2.currentUser).toEqual(mockUser);
      expect(instance2.isAuthenticated).toBe(true);
    });
  });

  describe('AC1: Store initialization', () => {
    it('[P0] should initialize without errors', () => {
      expect(() => {
        const store = useUserStore.getState();
        expect(store).toBeDefined();
      }).not.toThrow();
    });

    it('[P0] should have all required fields initialized', () => {
      const store = useUserStore.getState();

      expect(store.currentUser).toBeDefined();
      expect(store.isAuthenticated).toBeDefined();
      expect(store.session).toBeDefined();
      expect(store.isGuest).toBeDefined();
      expect(store.setUser).toBeDefined();
      expect(store.setSession).toBeDefined();
      expect(store.clearUser).toBeDefined();
    });
  });

  describe('Edge cases', () => {
    it('[P2] should handle null user transitions correctly', () => {
      const { setUser, clearUser } = useUserStore.getState();

      // Start with user
      setUser(mockUser);
      expect(useUserStore.getState().isAuthenticated).toBe(true);

      // Clear to null
      clearUser();
      expect(useUserStore.getState().currentUser).toBeNull();
      expect(useUserStore.getState().isAuthenticated).toBe(false);

      // Set again
      setUser(mockUser);
      expect(useUserStore.getState().isAuthenticated).toBe(true);
    });

    it('[P2] should handle guest to authenticated user transition', () => {
      const { setUser } = useUserStore.getState();

      // Start as guest
      setUser(mockGuestUser);
      expect(useUserStore.getState().isGuest).toBe(true);
      expect(useUserStore.getState().isAuthenticated).toBe(true);

      // Convert to full user
      setUser(mockUser);
      expect(useUserStore.getState().isGuest).toBe(false);
      expect(useUserStore.getState().isAuthenticated).toBe(true);
    });
  });
});
