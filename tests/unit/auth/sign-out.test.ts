/**
 * Sign Out Tests
 * Story 2.8: Session Persistence & Auth State
 *
 * Tests logout session cleanup (AC5)
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { signOut } from '@/lib/auth/helpers';
import { useUserStore } from '@/lib/stores/user-store';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

// Mock dependencies
vi.mock('@/lib/supabase/client');

describe('signOut - Session Cleanup', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    useUserStore.setState({ currentUser: null, isAuthenticated: false, isGuest: true });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should clear Supabase session', async () => {
    const mockSignOut = vi.fn().mockResolvedValue({ error: null });

    vi.mocked(getSupabaseBrowserClient).mockReturnValue({
      auth: { signOut: mockSignOut },
    } as any);

    await signOut();

    expect(mockSignOut).toHaveBeenCalled();
  });

  it('should clear userStore', async () => {
    vi.mocked(getSupabaseBrowserClient).mockReturnValue({
      auth: { signOut: vi.fn().mockResolvedValue({ error: null }) },
    } as any);

    // Set user in store
    useUserStore.setState({
      currentUser: { id: 'user-123', email: 'test@example.com' } as any,
      isAuthenticated: true,
      isGuest: false,
    });

    await signOut();

    const state = useUserStore.getState();
    expect(state.currentUser).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  it('should clear lastUserId from localStorage', async () => {
    vi.mocked(getSupabaseBrowserClient).mockReturnValue({
      auth: { signOut: vi.fn().mockResolvedValue({ error: null }) },
    } as any);

    localStorage.setItem('lastUserId', 'user-123');

    await signOut();

    expect(localStorage.getItem('lastUserId')).toBeNull();
  });

  it('should preserve guestUserId in localStorage', async () => {
    vi.mocked(getSupabaseBrowserClient).mockReturnValue({
      auth: { signOut: vi.fn().mockResolvedValue({ error: null }) },
    } as any);

    localStorage.setItem('guestUserId', 'guest-12345');
    localStorage.setItem('lastUserId', 'user-123');

    await signOut();

    expect(localStorage.getItem('guestUserId')).toBe('guest-12345');
    expect(localStorage.getItem('lastUserId')).toBeNull();
  });

  it('should return error when Supabase signOut fails', async () => {
    const mockError = { message: 'Sign out failed', code: 'SIGNOUT_ERROR' };
    vi.mocked(getSupabaseBrowserClient).mockReturnValue({
      auth: { signOut: vi.fn().mockResolvedValue({ error: mockError }) },
    } as any);

    const { error } = await signOut();

    expect(error).toEqual(mockError);
  });

  it('should work offline (clear local state even if Supabase fails)', async () => {
    const networkError = new Error('Network unavailable');
    vi.mocked(getSupabaseBrowserClient).mockReturnValue({
      auth: {
        signOut: vi.fn().mockRejectedValue(networkError),
      },
    } as any);

    localStorage.setItem('lastUserId', 'user-123');
    useUserStore.setState({
      currentUser: { id: 'user-123', email: 'test@example.com' } as any,
      isAuthenticated: true,
    });

    const { error } = await signOut();

    // Should still clear local state
    expect(localStorage.getItem('lastUserId')).toBeNull();
    expect(useUserStore.getState().currentUser).toBeNull();

    // But should return error for handling
    expect(error).toBeTruthy();
  });
});
