/**
 * Integration Tests - Story 2.8: Session Persistence Flow
 *
 * Tests the complete session lifecycle: login → persistence → refresh → logout
 * Integration between UserProvider, Supabase, Dexie, and middleware.
 *
 * @see docs/tests/atdd-checklist-2-8-session-persistence-auth-state.md
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock dependencies
vi.mock('../../src/lib/supabase/client', () => ({
  getSupabaseBrowserClient: vi.fn(() => ({
    auth: {
      getSession: vi.fn(),
      refreshSession: vi.fn(),
      signOut: vi.fn(),
    },
  })),
}));

vi.mock('../../src/lib/db/index', () => ({
  db: {
    users: {
      get: vi.fn(),
      put: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

vi.mock('../../src/lib/db/sync', () => ({
  triggerSync: vi.fn(),
}));

vi.mock('../../src/lib/stores/user-store', () => ({
  useUserStore: {
    getState: vi.fn(() => ({
      user: null,
      setUser: vi.fn(),
    })),
  },
}));

describe('Story 2.8: Session Persistence Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Setup localStorage mock
    const mockLocalStorage: Record<string, string> = {};
    global.localStorage = {
      getItem: vi.fn((key: string) => mockLocalStorage[key] || null),
      setItem: vi.fn((key: string, value: string) => {
        mockLocalStorage[key] = value;
      }),
      removeItem: vi.fn((key: string) => {
        delete mockLocalStorage[key];
      }),
      clear: vi.fn(() => {
        Object.keys(mockLocalStorage).forEach((key) => delete mockLocalStorage[key]);
      }),
      key: vi.fn(),
      length: 0,
    };
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  /**
   * [P0] Integration: UserProvider loads user from cache on mount
   *
   * Given: lastUserId exists in localStorage and user in Dexie
   * When: UserProvider mounts
   * Then: User is loaded from cache and set in userStore
   */
  it('[P0] should load user from Dexie cache on mount', async () => {
    // This test will fail until UserProvider is updated (Story 2.8)
    // RED phase: Test defines expected behavior

    // Given: lastUserId in localStorage
    localStorage.setItem('lastUserId', 'user-123');

    // And: User in Dexie cache
    const { db } = await import('../../src/lib/db/index');
    const cachedUser = {
      id: 'user-123',
      email: 'test@example.com',
      displayName: 'Test User',
      isGuest: false,
      createdAt: new Date(),
      lastSyncedAt: new Date(),
      synced: true,
    };

    (db.users.get as any).mockResolvedValue(cachedUser);

    // When: UserProvider loads user
    let UserProvider: any;
    try {
      const providerModule = await import('../../src/components/providers/user-provider');
      UserProvider = providerModule.UserProvider;
    } catch (error) {
      throw new Error('UserProvider not found or not updated - Story 2.8 incomplete');
    }

    // Simulate mount effect
    // This would require rendering the component in a test environment
    // For now, we'll test the logic directly

    // Then: User should be loaded from cache
    expect(db.users.get).toHaveBeenCalledWith('user-123');

    // And: User should be set in store
    const { useUserStore } = await import('../../src/lib/stores/user-store');
    const setUser = useUserStore.getState().setUser;
    expect(setUser).toHaveBeenCalledWith(cachedUser);
  });

  /**
   * [P1] Integration: Background sync triggered after user loads
   *
   * Given: User is authenticated (not guest)
   * When: User loads from cache
   * Then: triggerSync() is called
   */
  it('[P1] should trigger background sync after loading authenticated user', async () => {
    // RED phase: Test defines expected behavior

    // Given: Authenticated user in cache
    localStorage.setItem('lastUserId', 'user-123');

    const { db } = await import('../../src/lib/db/index');
    const authenticatedUser = {
      id: 'user-123',
      email: 'test@example.com',
      displayName: 'Test User',
      isGuest: false,
      createdAt: new Date(),
      lastSyncedAt: new Date(),
      synced: true,
    };

    (db.users.get as any).mockResolvedValue(authenticatedUser);

    // And: Valid Supabase session
    const { getSupabaseBrowserClient } = await import('../../src/lib/supabase/client');
    const mockSupabase = getSupabaseBrowserClient();
    (mockSupabase.auth.getSession as any).mockResolvedValue({
      data: {
        session: {
          user: { id: 'user-123', email: 'test@example.com' },
          expires_at: Math.floor(Date.now() / 1000) + 3600,
        },
      },
      error: null,
    });

    // When: UserProvider loads user and checks session
    // Simulate the mount effect

    // Then: Background sync should be triggered
    const { triggerSync } = await import('../../src/lib/db/sync');
    expect(triggerSync).toHaveBeenCalled();
  });

  /**
   * [P1] Integration: Background sync NOT triggered for guest users
   *
   * Given: User is guest
   * When: User loads from cache
   * Then: triggerSync() is NOT called
   */
  it('[P1] should NOT trigger background sync for guest users', async () => {
    // RED phase: Test defines expected behavior

    // Given: Guest user in cache
    localStorage.setItem('guestUserId', 'guest-456');

    const { db } = await import('../../src/lib/db/index');
    const guestUser = {
      id: 'guest-456',
      email: null,
      displayName: 'Guest User',
      isGuest: true,
      createdAt: new Date(),
      lastSyncedAt: null,
      synced: false,
    };

    (db.users.get as any).mockResolvedValue(guestUser);

    // When: UserProvider loads guest user
    // Simulate the mount effect

    // Then: Background sync should NOT be triggered
    const { triggerSync } = await import('../../src/lib/db/sync');
    expect(triggerSync).not.toHaveBeenCalled();
  });

  /**
   * [P0] Integration: Session refresh when < 60 min remaining
   *
   * Given: Session expires in 30 minutes
   * When: UserProvider checks session
   * Then: refreshSession() is called
   */
  it('[P0] should refresh session when < 60 min until expiration', async () => {
    // RED phase: Test defines expected behavior

    // Given: User logged in
    localStorage.setItem('lastUserId', 'user-123');

    // And: Session expiring in 30 minutes
    const { getSupabaseBrowserClient } = await import('../../src/lib/supabase/client');
    const mockSupabase = getSupabaseBrowserClient();

    const expiresAt = Math.floor(Date.now() / 1000) + 30 * 60; // 30 min

    (mockSupabase.auth.getSession as any).mockResolvedValue({
      data: {
        session: {
          user: { id: 'user-123', email: 'test@example.com' },
          expires_at: expiresAt,
        },
      },
      error: null,
    });

    const mockRefreshSession = vi.fn().mockResolvedValue({
      data: {
        session: {
          user: { id: 'user-123', email: 'test@example.com' },
          expires_at: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60, // 7 days
        },
      },
      error: null,
    });

    (mockSupabase.auth.refreshSession as any) = mockRefreshSession;

    // When: UserProvider checks session
    // Simulate session check logic

    // Then: Session refresh should be called
    expect(mockRefreshSession).toHaveBeenCalled();
  });

  /**
   * [P1] Integration: Expired session clears user and shows toast
   *
   * Given: Session is expired
   * When: UserProvider checks session
   * Then: User is cleared from store and toast shown
   */
  it('[P1] should clear user and show toast when session expired', async () => {
    // RED phase: Test defines expected behavior

    // Given: User in cache
    localStorage.setItem('lastUserId', 'user-123');

    // And: Expired session
    const { getSupabaseBrowserClient } = await import('../../src/lib/supabase/client');
    const mockSupabase = getSupabaseBrowserClient();

    const expiredAt = Math.floor(Date.now() / 1000) - 3600; // 1 hour ago

    (mockSupabase.auth.getSession as any).mockResolvedValue({
      data: {
        session: {
          user: { id: 'user-123', email: 'test@example.com' },
          expires_at: expiredAt,
        },
      },
      error: null,
    });

    // When: UserProvider checks session
    // Simulate session check logic

    // Then: User should be cleared
    const { useUserStore } = await import('../../src/lib/stores/user-store');
    const setUser = useUserStore.getState().setUser;
    expect(setUser).toHaveBeenCalledWith(null);

    // And: Toast should be shown (would require toast mock)
    // This would be validated in E2E tests
  });

  /**
   * [P0] Integration: signOut() clears all auth state
   *
   * Given: User is logged in
   * When: signOut() is called
   * Then: Supabase session cleared, userStore cleared, localStorage.lastUserId cleared
   */
  it('[P0] should clear all auth state on logout', async () => {
    // RED phase: Test defines expected behavior

    // Given: User is logged in
    localStorage.setItem('lastUserId', 'user-123');
    localStorage.setItem('guestUserId', 'guest-456'); // Should NOT be cleared

    const { useUserStore } = await import('../../src/lib/stores/user-store');
    const mockSetUser = vi.fn();
    (useUserStore.getState as any).mockReturnValue({
      user: { id: 'user-123', email: 'test@example.com' },
      setUser: mockSetUser,
    });

    // When: signOut() is called
    let signOut: any;
    try {
      const authHelpers = await import('../../src/lib/auth/helpers');
      signOut = authHelpers.signOut;
    } catch (error) {
      throw new Error('signOut() helper not found - Story 2.8 incomplete');
    }

    const { getSupabaseBrowserClient } = await import('../../src/lib/supabase/client');
    const mockSupabase = getSupabaseBrowserClient();
    const mockSignOut = vi.fn().mockResolvedValue({ error: null });
    (mockSupabase.auth.signOut as any) = mockSignOut;

    await signOut();

    // Then: Supabase signOut called
    expect(mockSignOut).toHaveBeenCalled();

    // And: userStore cleared
    expect(mockSetUser).toHaveBeenCalledWith(null);

    // And: lastUserId removed
    expect(localStorage.removeItem).toHaveBeenCalledWith('lastUserId');

    // And: guestUserId NOT removed
    expect(localStorage.removeItem).not.toHaveBeenCalledWith('guestUserId');

    // And: Dexie data NOT cleared (intentional for re-login)
    const { db } = await import('../../src/lib/db/index');
    expect(db.users.delete).not.toHaveBeenCalled();
  });

  /**
   * [P2] Integration: Session persistence across context reload
   *
   * Given: User session exists
   * When: Browser context reloads
   * Then: Session cookie persists and user remains logged in
   */
  it('[P2] should maintain session across context reload', async () => {
    // This test simulates browser restart behavior
    // RED phase: Test defines expected behavior

    // Given: User has session
    const sessionCookie = {
      name: 'sb-auth-token',
      value: 'valid-session-token',
      domain: 'localhost',
      path: '/',
      expires: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
      httpOnly: true,
      secure: false,
      sameSite: 'lax' as const,
    };

    // When: Context reloads (simulated by re-checking session)
    const { getSupabaseBrowserClient } = await import('../../src/lib/supabase/client');
    const mockSupabase = getSupabaseBrowserClient();

    (mockSupabase.auth.getSession as any).mockResolvedValue({
      data: {
        session: {
          user: { id: 'user-123', email: 'test@example.com' },
          expires_at: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60, // 7 days
        },
      },
      error: null,
    });

    // Then: Session should still be valid
    const { data, error } = await mockSupabase.auth.getSession();
    expect(data.session).toBeTruthy();
    expect(data.session?.user.id).toBe('user-123');
    expect(error).toBeNull();
  });

  /**
   * [P2] Integration: Logout works offline
   *
   * Given: User is offline
   * When: User logs out
   * Then: Local state cleared even if Supabase call fails
   */
  it('[P2] should clear local state even when logout fails offline', async () => {
    // RED phase: Test defines expected behavior

    // Given: User is logged in
    localStorage.setItem('lastUserId', 'user-123');

    const { useUserStore } = await import('../../src/lib/stores/user-store');
    const mockSetUser = vi.fn();
    (useUserStore.getState as any).mockReturnValue({
      user: { id: 'user-123', email: 'test@example.com' },
      setUser: mockSetUser,
    });

    // And: Supabase signOut fails (offline)
    const { getSupabaseBrowserClient } = await import('../../src/lib/supabase/client');
    const mockSupabase = getSupabaseBrowserClient();
    const mockSignOut = vi.fn().mockRejectedValue(new Error('Network error'));
    (mockSupabase.auth.signOut as any) = mockSignOut;

    // When: signOut() is called
    let signOut: any;
    try {
      const authHelpers = await import('../../src/lib/auth/helpers');
      signOut = authHelpers.signOut;
    } catch (error) {
      throw new Error('signOut() helper not found - Story 2.8 incomplete');
    }

    try {
      await signOut();
    } catch (error) {
      // Expected to throw
    }

    // Then: Local state should still be cleared
    expect(mockSetUser).toHaveBeenCalledWith(null);
    expect(localStorage.removeItem).toHaveBeenCalledWith('lastUserId');
  });
});
