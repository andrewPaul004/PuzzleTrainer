/**
 * Unit Tests - Story 2.4: Password Reset Flow
 *
 * Tests the resetPassword and updatePassword helper functions:
 * - resetPassword() - Sends password reset email via Supabase
 * - updatePassword() - Updates user password with valid token
 *
 * @see docs/tests/atdd-checklist-2-4-password-reset-flow.md
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock Supabase client
const mockResetPasswordForEmail = vi.fn();
const mockUpdateUser = vi.fn();

vi.mock('@/lib/supabase/client', () => ({
  getSupabaseBrowserClient: vi.fn(() => ({
    auth: {
      resetPasswordForEmail: mockResetPasswordForEmail,
      updateUser: mockUpdateUser,
    },
  })),
}));

// Mock Dexie database
vi.mock('@/lib/db', () => ({
  db: {
    users: {
      put: vi.fn(),
      get: vi.fn(),
    },
  },
}));

import { resetPassword, updatePassword } from '@/lib/auth/helpers';
import { db } from '@/lib/db';

describe('resetPassword helper', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /**
   * [P1] AC1: resetPassword sends email via Supabase
   *
   * Given: Valid email provided
   * When: resetPassword() called
   * Then: Supabase resetPasswordForEmail called with correct params
   */
  it('should call Supabase resetPasswordForEmail with valid email', async () => {
    // Given: Mock successful response
    const mockEmail = 'user@example.com';
    mockResetPasswordForEmail.mockResolvedValue({
      data: {},
      error: null,
    });

    // When: resetPassword called
    const result = await resetPassword(mockEmail);

    // Then: Supabase method called with correct parameters
    expect(mockResetPasswordForEmail).toHaveBeenCalledWith(mockEmail, {
      redirectTo: expect.stringContaining('/reset-password'),
    });

    // And: Success response returned
    expect(result.error).toBeNull();
    expect(result.data).toEqual({});
  });

  /**
   * [P1] AC1: resetPassword handles invalid email error
   *
   * Given: Invalid email provided
   * When: resetPassword() called
   * Then: Error returned with appropriate message
   */
  it('should return error for invalid email', async () => {
    // Given: Mock error response
    const mockEmail = 'invalid-email';
    const mockError = {
      message: 'Invalid email address',
      status: 400,
    };
    mockResetPasswordForEmail.mockResolvedValue({
      data: {},
      error: mockError as any,
    });

    // When: resetPassword called
    const result = await resetPassword(mockEmail);

    // Then: Error returned
    expect(result.error).toBeTruthy();
    expect(result.error?.message).toContain('Invalid email');
    expect(result.data).toBeNull();
  });

  /**
   * [P1] resetPassword handles network errors
   *
   * Given: Network failure occurs
   * When: resetPassword() called
   * Then: Generic error message returned
   */
  it('should handle network errors gracefully', async () => {
    // Given: Mock network error
    const mockEmail = 'user@example.com';
    mockResetPasswordForEmail.mockRejectedValue(
      new Error('Network error')
    );

    // When: resetPassword called
    const result = await resetPassword(mockEmail);

    // Then: Error returned
    expect(result.error).toBeTruthy();
    expect(result.error?.message).toMatch(/failed to send reset email/i);
    expect(result.data).toBeNull();
  });

  /**
   * [P2] resetPassword includes redirectTo URL
   *
   * Given: Valid email
   * When: resetPassword() called
   * Then: redirectTo parameter includes correct URL
   */
  it('should include redirectTo URL in reset request', async () => {
    // Given: Mock successful response
    const mockEmail = 'user@example.com';
    mockResetPasswordForEmail.mockResolvedValue({
      data: {},
      error: null,
    });

    // When: resetPassword called
    await resetPassword(mockEmail);

    // Then: redirectTo parameter included
    expect(mockResetPasswordForEmail).toHaveBeenCalledWith(
      mockEmail,
      expect.objectContaining({
        redirectTo: expect.stringMatching(/reset-password/),
      })
    );
  });
});

describe('updatePassword helper', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /**
   * [P0] AC4: updatePassword updates password in Supabase
   *
   * Given: Valid new password and recovery session
   * When: updatePassword() called
   * Then: Supabase updateUser called with new password
   */
  it('should call Supabase updateUser with new password', async () => {
    // Given: Mock successful response
    const newPassword = 'NewSecurePass123!';
    const mockUser = {
      id: 'user-123',
      email: 'user@example.com',
      created_at: new Date().toISOString(),
      user_metadata: { display_name: 'Test User' },
    };
    mockUpdateUser.mockResolvedValue({
      data: { user: mockUser },
      error: null,
    } as any);
    vi.mocked(db.users.put).mockResolvedValue('user-123');

    // When: updatePassword called
    const result = await updatePassword(newPassword);

    // Then: Supabase method called with new password
    expect(mockUpdateUser).toHaveBeenCalledWith({
      password: newPassword,
    });

    // And: Success response returned
    expect(result.error).toBeNull();
    expect(result.data).toBeTruthy();
  });

  /**
   * [P0] AC5: updatePassword caches user in Dexie
   *
   * Given: Password update succeeds
   * When: updatePassword() completes
   * Then: User data cached in Dexie
   */
  it('should cache user in Dexie after password update', async () => {
    // Given: Mock successful response
    const newPassword = 'NewSecurePass123!';
    const mockUser = {
      id: 'user-456',
      email: 'user@example.com',
      created_at: new Date().toISOString(),
      user_metadata: { display_name: 'Test User' },
    };
    mockUpdateUser.mockResolvedValue({
      data: { user: mockUser },
      error: null,
    } as any);
    vi.mocked(db.users.put).mockResolvedValue('user-456');

    // When: updatePassword called
    await updatePassword(newPassword);

    // Then: User cached in Dexie
    expect(db.users.put).toHaveBeenCalledWith(
      expect.objectContaining({
        id: mockUser.id,
        email: mockUser.email,
        displayName: 'Test User',
        isGuest: false,
      })
    );
  });

  /**
   * [P1] updatePassword handles weak password error
   *
   * Given: Weak password provided
   * When: updatePassword() called
   * Then: Error returned with validation message
   */
  it('should return error for weak password', async () => {
    // Given: Mock weak password error
    const weakPassword = 'weak';
    const mockError = {
      message: 'Password should be at least 8 characters',
      status: 400,
    };
    mockUpdateUser.mockResolvedValue({
      data: { user: null },
      error: mockError as any,
    });

    // When: updatePassword called
    const result = await updatePassword(weakPassword);

    // Then: Error returned
    expect(result.error).toBeTruthy();
    expect(result.error?.message).toMatch(/at least 8 characters/i);
    expect(result.data).toBeNull();
  });

  /**
   * [P1] updatePassword handles expired token error
   *
   * Given: Expired recovery token
   * When: updatePassword() called
   * Then: Error returned with token expired message
   */
  it('should return error for expired token', async () => {
    // Given: Mock expired token error
    const newPassword = 'NewSecurePass123!';
    const mockError = {
      message: 'Token has expired',
      status: 401,
    };
    mockUpdateUser.mockResolvedValue({
      data: { user: null },
      error: mockError as any,
    });

    // When: updatePassword called
    const result = await updatePassword(newPassword);

    // Then: Error returned
    expect(result.error).toBeTruthy();
    expect(result.error?.message).toContain('expired');
    expect(result.data).toBeNull();
  });

  /**
   * [P1] updatePassword handles network errors
   *
   * Given: Network failure occurs
   * When: updatePassword() called
   * Then: Generic error message returned
   */
  it('should handle network errors gracefully', async () => {
    // Given: Mock network error
    const newPassword = 'NewSecurePass123!';
    mockUpdateUser.mockRejectedValue(new Error('Network error'));

    // When: updatePassword called
    const result = await updatePassword(newPassword);

    // Then: Error returned
    expect(result.error).toBeTruthy();
    expect(result.error?.message).toMatch(/failed to update password/i);
    expect(result.data).toBeNull();
  });

  /**
   * [P2] updatePassword returns user data on success
   *
   * Given: Valid password and recovery session
   * When: updatePassword() succeeds
   * Then: User data returned
   */
  it('should return user data on successful password update', async () => {
    // Given: Mock successful response
    const newPassword = 'NewSecurePass123!';
    const mockUser = {
      id: 'user-789',
      email: 'user@example.com',
      created_at: new Date().toISOString(),
      user_metadata: { display_name: 'Test User' },
    };
    mockUpdateUser.mockResolvedValue({
      data: { user: mockUser },
      error: null,
    } as any);
    vi.mocked(db.users.put).mockResolvedValue('user-789');

    // When: updatePassword called
    const result = await updatePassword(newPassword);

    // Then: User data returned
    expect(result.data).toBeTruthy();
    expect(result.data?.id).toBe(mockUser.id);
    expect(result.data?.email).toBe(mockUser.email);
    expect(result.error).toBeNull();
  });
});
