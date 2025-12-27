/**
 * Unit Tests - Auth Helpers
 *
 * Tests the signUp helper function in isolation.
 * Uses mocked Supabase client to avoid external dependencies.
 *
 * @see src/lib/auth/helpers.ts (to be created)
 * @see docs/tests/atdd-checklist-2-2-sign-up-flow.md
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { signUp } from '@/lib/auth/helpers';

// Mock Supabase client
const mockSignUp = vi.fn();
const mockSignInWithPassword = vi.fn();
const mockSignOut = vi.fn();
const mockGetSession = vi.fn();

vi.mock('@/lib/supabase/client', () => ({
  getSupabaseBrowserClient: vi.fn(() => ({
    auth: {
      signUp: mockSignUp,
      signInWithPassword: mockSignInWithPassword,
      signOut: mockSignOut,
      getSession: mockGetSession,
    },
  })),
}));

describe('signUp helper', () => {
  beforeEach(() => {
    // Reset mocks before each test
    vi.clearAllMocks();
  });

  /**
   * [P1] signUp calls Supabase auth.signUp with correct params
   */
  it('should call Supabase auth.signUp with email, password, and displayName in metadata', async () => {
    // Given: Valid signup data
    const email = 'test@example.com';
    const password = 'SecurePass123!';
    const displayName = 'Test User';

    // Mock successful response
    mockSignUp.mockResolvedValueOnce({
      data: {
        user: { id: '123', email },
        session: { access_token: 'token' },
      },
      error: null,
    });

    // When: signUp is called
    await signUp(email, password, displayName);

    // Then: Supabase signUp called with correct params
    expect(mockSignUp).toHaveBeenCalledWith({
      email,
      password,
      options: {
        data: {
          display_name: displayName,
        },
      },
    });
  });

  /**
   * [P1] signUp returns user data on success
   */
  it('should return user data on successful signup', async () => {
    // Given: Valid signup data
    const email = 'test@example.com';
    const password = 'SecurePass123!';
    const displayName = 'Test User';

    const mockUserData = {
      user: { id: '123', email },
      session: { access_token: 'token' },
    };

    // Mock successful response
    mockSignUp.mockResolvedValueOnce({
      data: mockUserData,
      error: null,
    });

    // When: signUp is called
    const result = await signUp(email, password, displayName);

    // Then: Returns success response with user data (from Dexie format)
    expect(result.data).toBeDefined();
    expect(result.data?.email).toBe(email);
    expect(result.data?.displayName).toBe(displayName);
    expect(result.error).toBeNull();
  });

  /**
   * [P1] signUp returns error on Supabase failure
   */
  it('should return error object when Supabase returns error', async () => {
    // Given: Supabase will return an error
    const email = 'test@example.com';
    const password = 'SecurePass123!';
    const displayName = 'Test User';

    const mockError = {
      message: 'User already registered',
      status: 400,
    };

    mockSignUp.mockResolvedValueOnce({
      data: null,
      error: mockError,
    });

    // When: signUp is called
    const result = await signUp(email, password, displayName);

    // Then: Returns error response
    expect(result.data).toBeNull();
    expect(result.error).toEqual(mockError);
  });

  /**
   * [P1] signUp handles "user already exists" error
   */
  it('should return error when email already exists', async () => {
    // Given: Email already registered
    const email = 'existing@example.com';
    const password = 'SecurePass123!';
    const displayName = 'Test User';

    const mockError = {
      message: 'User already registered',
      status: 400,
      code: 'user_already_exists',
    };

    mockSignUp.mockResolvedValueOnce({
      data: null,
      error: mockError,
    });

    // When: signUp is called
    const result = await signUp(email, password, displayName);

    // Then: Returns error with user_already_exists code
    expect(result.error?.code).toBe('user_already_exists');
    expect(result.data).toBeNull();
  });

  /**
   * [P2] signUp handles weak password error
   */
  it('should return error for weak password', async () => {
    // Given: Weak password
    const email = 'test@example.com';
    const password = 'weak';
    const displayName = 'Test User';

    const mockError = {
      message: 'Password should be at least 8 characters',
      status: 400,
      code: 'weak_password',
    };

    mockSignUp.mockResolvedValueOnce({
      data: null,
      error: mockError,
    });

    // When: signUp is called
    const result = await signUp(email, password, displayName);

    // Then: Returns weak_password error
    expect(result.error?.code).toBe('weak_password');
    expect(result.data).toBeNull();
  });

  /**
   * [P2] signUp handles invalid email error
   */
  it('should return error for invalid email format', async () => {
    // Given: Invalid email
    const email = 'not-an-email';
    const password = 'SecurePass123!';
    const displayName = 'Test User';

    const mockError = {
      message: 'Invalid email format',
      status: 400,
      code: 'invalid_email',
    };

    mockSignUp.mockResolvedValueOnce({
      data: null,
      error: mockError,
    });

    // When: signUp is called
    const result = await signUp(email, password, displayName);

    // Then: Returns invalid_email error
    expect(result.error?.code).toBe('invalid_email');
    expect(result.data).toBeNull();
  });

  /**
   * [P2] signUp defaults display name to "User" if not provided
   */
  it('should default displayName to "User" when not provided', async () => {
    // Given: Empty display name provided
    const email = 'test@example.com';
    const password = 'SecurePass123!';

    // Mock successful response
    mockSignUp.mockResolvedValueOnce({
      data: {
        user: { id: '123', email },
        session: { access_token: 'token' },
      },
      error: null,
    });

    // When: signUp called with empty displayName
    await signUp(email, password, '');

    // Then: Supabase signUp called with "User" as default
    expect(mockSignUp).toHaveBeenCalledWith({
      email,
      password,
      options: {
        data: {
          display_name: 'User',
        },
      },
    });
  });

  /**
   * [P2] signUp handles network errors gracefully
   */
  it('should handle network errors and return generic error', async () => {
    // Given: Network error will occur
    const email = 'test@example.com';
    const password = 'SecurePass123!';
    const displayName = 'Test User';

    mockSignUp.mockRejectedValueOnce(
      new Error('Network error')
    );

    // When: signUp is called
    const result = await signUp(email, password, displayName);

    // Then: Returns generic error (with the error message from the caught exception)
    expect(result.data).toBeNull();
    expect(result.error).toMatchObject({
      code: 'UNKNOWN',
      message: 'Network error', // The actual error message from the mock
    });
  });
});
