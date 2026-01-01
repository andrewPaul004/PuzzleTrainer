/**
 * UserProvider Unit Tests
 * Story 2.8: Session Persistence & Auth State
 *
 * Tests session refresh, background sync trigger, and session expiration handling
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { UserProvider } from '@/components/providers/user-provider';
import { useUserStore } from '@/lib/stores/user-store';
import { db } from '@/lib/db';
import { triggerSync } from '@/lib/db/sync';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import type { User } from '@/lib/db/schema';

// Mock dependencies
vi.mock('@/lib/db');
vi.mock('@/lib/db/sync');
vi.mock('@/lib/supabase/client');
vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

describe('UserProvider - Session Persistence', () => {
  const mockUser: User = {
    id: 'user-123',
    email: 'test@example.com',
    displayName: 'Test User',
    createdAt: new Date(),
    lastSyncedAt: new Date(),
    isGuest: false,
    synced: true,
  };

  const mockGuestUser: User = {
    id: 'guest-123',
    email: '',
    displayName: 'Guest',
    createdAt: new Date(),
    lastSyncedAt: new Date(),
    isGuest: true,
    synced: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    useUserStore.setState({ currentUser: null, isAuthenticated: false, isGuest: true });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Session Loading', () => {
    it('should load user from Dexie cache on mount', async () => {
      localStorage.setItem('lastUserId', 'user-123');
      vi.mocked(db.users.get).mockResolvedValue(mockUser);

      // Mock Supabase session
      const mockGetSession = vi.fn().mockResolvedValue({
        data: {
          session: {
            user: { id: 'user-123' },
            expires_at: Math.floor(Date.now() / 1000) + 7200, // 2 hours
          },
        },
      });

      vi.mocked(getSupabaseBrowserClient).mockReturnValue({
        auth: { getSession: mockGetSession, refreshSession: vi.fn() },
      } as any);

      vi.mocked(triggerSync).mockResolvedValue({ success: true, syncedCount: 1, errors: [] });

      render(
        <UserProvider>
          <div>Test</div>
        </UserProvider>
      );

      await waitFor(() => {
        const state = useUserStore.getState();
        expect(state.currentUser).toEqual(mockUser);
        expect(state.isAuthenticated).toBe(true);
      });
    });

    it('should load guest user from Dexie when no lastUserId', async () => {
      localStorage.setItem('guestUserId', 'guest-123');
      vi.mocked(db.users.get).mockResolvedValue(mockGuestUser);

      render(
        <UserProvider>
          <div>Test</div>
        </UserProvider>
      );

      await waitFor(() => {
        const state = useUserStore.getState();
        expect(state.currentUser).toEqual(mockGuestUser);
        expect(state.isGuest).toBe(true);
      });
    });

    it('should set user to null if no user ID in storage', async () => {
      render(
        <UserProvider>
          <div>Test</div>
        </UserProvider>
      );

      await waitFor(() => {
        const state = useUserStore.getState();
        expect(state.currentUser).toBeNull();
      });
    });
  });

  describe('Session Refresh', () => {
    it('should refresh session when < 60 min remaining', async () => {
      localStorage.setItem('lastUserId', 'user-123');
      vi.mocked(db.users.get).mockResolvedValue(mockUser);

      const mockGetSession = vi.fn().mockResolvedValue({
        data: {
          session: {
            user: { id: 'user-123', email: 'test@example.com' },
            expires_at: Math.floor(Date.now() / 1000) + 3000, // 50 minutes from now
          },
        },
      });

      const mockRefreshSession = vi.fn().mockResolvedValue({
        data: {
          session: {
            user: { id: 'user-123', email: 'test@example.com' },
            expires_at: Math.floor(Date.now() / 1000) + 7200, // 2 hours from now
          },
        },
        error: null,
      });

      vi.mocked(getSupabaseBrowserClient).mockReturnValue({
        auth: {
          getSession: mockGetSession,
          refreshSession: mockRefreshSession,
        },
      } as any);

      render(
        <UserProvider>
          <div>Test</div>
        </UserProvider>
      );

      await waitFor(() => {
        expect(mockRefreshSession).toHaveBeenCalled();
      });
    });

    it('should NOT refresh session when > 60 min remaining', async () => {
      localStorage.setItem('lastUserId', 'user-123');
      vi.mocked(db.users.get).mockResolvedValue(mockUser);

      const mockGetSession = vi.fn().mockResolvedValue({
        data: {
          session: {
            user: { id: 'user-123' },
            expires_at: Math.floor(Date.now() / 1000) + 7200, // 2 hours from now
          },
        },
      });

      const mockRefreshSession = vi.fn();

      vi.mocked(getSupabaseBrowserClient).mockReturnValue({
        auth: {
          getSession: mockGetSession,
          refreshSession: mockRefreshSession,
        },
      } as any);

      render(
        <UserProvider>
          <div>Test</div>
        </UserProvider>
      );

      await waitFor(() => {
        expect(mockGetSession).toHaveBeenCalled();
      });

      // Wait a bit more to ensure refresh is not called
      await new Promise((resolve) => setTimeout(resolve, 100));
      expect(mockRefreshSession).not.toHaveBeenCalled();
    });

    it('should redirect to login with toast when session refresh fails', async () => {
      localStorage.setItem('lastUserId', 'user-123');
      vi.mocked(db.users.get).mockResolvedValue(mockUser);

      const mockGetSession = vi.fn().mockResolvedValue({
        data: {
          session: {
            user: { id: 'user-123' },
            expires_at: Math.floor(Date.now() / 1000) + 3000, // 50 minutes
          },
        },
      });

      const mockRefreshSession = vi.fn().mockResolvedValue({
        data: { session: null },
        error: { message: 'Session expired' },
      });

      vi.mocked(getSupabaseBrowserClient).mockReturnValue({
        auth: {
          getSession: mockGetSession,
          refreshSession: mockRefreshSession,
        },
      } as any);

      // Mock window.location
      delete (window as any).location;
      (window as any).location = { href: '' };

      const { toast } = await import('sonner');

      render(
        <UserProvider>
          <div>Test</div>
        </UserProvider>
      );

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Your session has expired. Please log in again.');
        expect(window.location.href).toBe('/login');
      });
    });
  });

  describe('Background Sync', () => {
    it('should trigger sync after loading authenticated user', async () => {
      localStorage.setItem('lastUserId', 'user-123');
      vi.mocked(db.users.get).mockResolvedValue(mockUser);
      vi.mocked(triggerSync).mockResolvedValue({ success: true, syncedCount: 1, errors: [] });

      const mockGetSession = vi.fn().mockResolvedValue({
        data: {
          session: {
            user: { id: 'user-123' },
            expires_at: Math.floor(Date.now() / 1000) + 7200,
          },
        },
      });

      vi.mocked(getSupabaseBrowserClient).mockReturnValue({
        auth: { getSession: mockGetSession, refreshSession: vi.fn() },
      } as any);

      render(
        <UserProvider>
          <div>Test</div>
        </UserProvider>
      );

      await waitFor(() => {
        expect(triggerSync).toHaveBeenCalled();
      });
    });

    it('should NOT trigger sync for guest users', async () => {
      localStorage.setItem('guestUserId', 'guest-123');
      vi.mocked(db.users.get).mockResolvedValue(mockGuestUser);
      vi.mocked(triggerSync).mockResolvedValue({ success: true, syncedCount: 0, errors: [] });

      render(
        <UserProvider>
          <div>Test</div>
        </UserProvider>
      );

      await waitFor(() => {
        const state = useUserStore.getState();
        expect(state.currentUser).toEqual(mockGuestUser);
      });

      // Wait to ensure sync is not called
      await new Promise((resolve) => setTimeout(resolve, 100));
      expect(triggerSync).not.toHaveBeenCalled();
    });

    it('should handle sync errors gracefully without blocking UI', async () => {
      localStorage.setItem('lastUserId', 'user-123');
      vi.mocked(db.users.get).mockResolvedValue(mockUser);
      vi.mocked(triggerSync).mockRejectedValue(new Error('Network error'));

      const mockGetSession = vi.fn().mockResolvedValue({
        data: {
          session: {
            user: { id: 'user-123' },
            expires_at: Math.floor(Date.now() / 1000) + 7200,
          },
        },
      });

      vi.mocked(getSupabaseBrowserClient).mockReturnValue({
        auth: { getSession: mockGetSession, refreshSession: vi.fn() },
      } as any);

      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

      render(
        <UserProvider>
          <div>Test</div>
        </UserProvider>
      );

      await waitFor(() => {
        const state = useUserStore.getState();
        expect(state.currentUser).toEqual(mockUser);
      });

      expect(consoleError).toHaveBeenCalledWith(
        'Background sync failed:',
        expect.any(Error)
      );
    });
  });
});
