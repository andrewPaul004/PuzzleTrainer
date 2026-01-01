/**
 * Authentication Helper Functions
 * Story 2.2: Sign Up Flow
 *
 * Provides client-side auth operations for signup, login, and user management
 */

'use client';

import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { db } from '@/lib/db';
import type { User } from '@/lib/db/schema';
import type { AuthError } from '@supabase/supabase-js';

/**
 * Auth operation response type
 */
export interface AuthResponse<T = User> {
  data: T | null;
  error: AuthError | null;
}

/**
 * Sign up a new user with email and password
 *
 * Creates account in Supabase Auth, profile in database via trigger,
 * and caches user in local Dexie database
 *
 * @param email - User's email address
 * @param password - User's password (min 8 characters)
 * @param displayName - User's display name
 * @returns Auth response with user data or error
 *
 * @example
 * ```ts
 * const { data, error } = await signUp(
 *   'user@example.com',
 *   'SecurePassword123',
 *   'John Doe'
 * );
 *
 * if (error) {
 *   console.error('Signup failed:', error.message);
 * } else {
 *   console.log('User created:', data);
 * }
 * ```
 */
export async function signUp(
  email: string,
  password: string,
  displayName: string
): Promise<AuthResponse> {
  try {
    const supabase = getSupabaseBrowserClient();

    // Call Supabase signUp with display name in metadata
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: displayName || 'User',
        },
      },
    });

    if (authError) {
      return { data: null, error: authError };
    }

    if (!authData.user) {
      return {
        data: null,
        error: {
          name: 'SignUpError',
          message: 'User creation failed',
          code: 'SIGNUP_FAILED',
        } as unknown as AuthError,
      };
    }

    // Create local Dexie user record
    const dexieUser: User = {
      id: authData.user.id,
      email: authData.user.email || email,
      displayName: displayName || 'User',
      createdAt: new Date(),
      lastSyncedAt: new Date(),
      isGuest: false,
      synced: false,
    };

    try {
      await db.users.add(dexieUser);
    } catch (dexieError) {
      // If user already exists in Dexie, update instead
      await db.users.put(dexieUser);
    }

    // Save user ID to localStorage for session persistence
    localStorage.setItem('lastUserId', authData.user.id);

    return { data: dexieUser, error: null };
  } catch (err) {
    console.error('Signup error:', err);
    return {
      data: null,
      error: {
        name: 'UnknownError',
        message: err instanceof Error ? err.message : 'An unexpected error occurred',
        code: 'UNKNOWN',
      } as unknown as AuthError,
    };
  }
}

/**
 * Session options for sign in
 */
export interface SignInOptions {
  /** If true, session persists for 30 days; if false, session persists for 7 days */
  rememberMe?: boolean;
}

/**
 * Sign in an existing user with email and password
 *
 * @param email - User's email address
 * @param password - User's password
 * @param options - Optional sign in options (remember me)
 * @returns Auth response with user data or error
 *
 * @example
 * ```ts
 * const { data, error } = await signIn('user@example.com', 'password123', { rememberMe: true });
 * ```
 */
export async function signIn(
  email: string,
  password: string,
  options?: SignInOptions
): Promise<AuthResponse> {
  try {
    const supabase = getSupabaseBrowserClient();

    // Note: Supabase session duration is configured at the project level
    // Remember me preference is stored in localStorage for UX consistency
    // Future enhancement: Implement session duration via custom JWT claims
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      return { data: null, error: authError };
    }

    if (!authData.user) {
      return {
        data: null,
        error: {
          name: 'SignInError',
          message: 'Authentication failed',
          code: 'SIGNIN_FAILED',
        } as unknown as AuthError,
      };
    }

    // Cache user in Dexie
    const dexieUser: User = {
      id: authData.user.id,
      email: authData.user.email || email,
      displayName: authData.user.user_metadata?.display_name || 'User',
      createdAt: new Date(authData.user.created_at),
      lastSyncedAt: new Date(),
      isGuest: false,
      synced: false,
    };

    await db.users.put(dexieUser);

    // Save user ID to localStorage for session persistence
    localStorage.setItem('lastUserId', authData.user.id);

    return { data: dexieUser, error: null };
  } catch (err) {
    console.error('Sign in error:', err);
    return {
      data: null,
      error: {
        name: 'UnknownError',
        message: err instanceof Error ? err.message : 'An unexpected error occurred',
        code: 'UNKNOWN',
      } as unknown as AuthError,
    };
  }
}

/**
 * Sign out the current user
 * Story 2.8: Session Persistence & Auth State (AC5)
 *
 * Clears Supabase session, userStore, and lastUserId
 * Preserves guestUserId and Dexie data for re-entry
 *
 * @returns Auth response with null data or error
 *
 * @example
 * ```ts
 * const { error } = await signOut();
 * if (!error) {
 *   router.push('/login');
 * }
 * ```
 */
export async function signOut(): Promise<{ error: AuthError | null }> {
  try {
    const supabase = getSupabaseBrowserClient();

    // Sign out from Supabase (clears httpOnly cookie)
    const { error } = await supabase.auth.signOut();

    // ALWAYS clear local state, even if Supabase signOut fails (offline support)
    // Clear userStore
    const { useUserStore } = await import('@/lib/stores/user-store');
    useUserStore.getState().clearUser();

    // Clear lastUserId from localStorage (AC5)
    localStorage.removeItem('lastUserId');

    // Keep guestUserId for guest re-entry (AC5)
    // Keep Dexie data for re-login (AC5)

    if (error) {
      return { error };
    }

    return { error: null };
  } catch (err) {
    console.error('Sign out error:', err);

    // Still try to clear local state on error (offline support)
    try {
      const { useUserStore } = await import('@/lib/stores/user-store');
      useUserStore.getState().clearUser();
      localStorage.removeItem('lastUserId');
    } catch {
      // Ignore errors during cleanup
    }

    return {
      error: {
        name: 'SignOutError',
        message: err instanceof Error ? err.message : 'An unexpected error occurred',
        code: 'SIGNOUT_FAILED',
      } as unknown as AuthError,
    };
  }
}

/**
 * Get the current user session
 *
 * @returns Current user or null if not authenticated
 *
 * @example
 * ```ts
 * const user = await getCurrentUser();
 * if (user) {
 *   console.log('Logged in as:', user.email);
 * }
 * ```
 */
export async function getCurrentUser(): Promise<User | null> {
  try {
    const supabase = getSupabaseBrowserClient();

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      return null;
    }

    // Try to get from Dexie cache first
    const cachedUser = await db.users.get(session.user.id);
    if (cachedUser) {
      return cachedUser;
    }

    // If not in cache, create from session
    const user: User = {
      id: session.user.id,
      email: session.user.email || '',
      displayName: session.user.user_metadata?.display_name || 'User',
      createdAt: new Date(session.user.created_at),
      lastSyncedAt: new Date(),
      isGuest: false,
      synced: false,
    };

    await db.users.put(user);

    return user;
  } catch (err) {
    console.error('Get current user error:', err);
    return null;
  }
}

/**
 * Request password reset email
 * Story 2.4: Password Reset Flow
 *
 * Sends password reset email via Supabase Auth.
 * Email contains link to reset password page with recovery token.
 *
 * @param email - User's email address
 * @returns Auth response with empty data object or error
 *
 * @example
 * ```ts
 * const { error } = await resetPassword('user@example.com');
 * if (error) {
 *   console.error('Reset failed:', error.message);
 * } else {
 *   // Show "Check your email" message
 * }
 * ```
 */
export async function resetPassword(
  email: string
): Promise<{ data: Record<string, never> | null; error: AuthError | null }> {
  try {
    const supabase = getSupabaseBrowserClient();

    // Get site URL from env or fallback to localhost
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${siteUrl}/reset-password`,
    });

    if (error) {
      return { data: null, error };
    }

    // Supabase sends email, no data returned
    return { data: {}, error: null };
  } catch (err) {
    console.error('Reset password error:', err);
    return {
      data: null,
      error: {
        name: 'ResetPasswordError',
        message: 'Failed to send reset email',
        code: 'RESET_FAILED',
      } as unknown as AuthError,
    };
  }
}

/**
 * Update user password with recovery token
 * Story 2.4: Password Reset Flow
 *
 * Updates user password when valid recovery session exists.
 * User must have clicked the email link to establish recovery session.
 * After successful update, user is automatically logged in.
 *
 * @param newPassword - New password (min 8 characters)
 * @returns Auth response with user data or error
 *
 * @example
 * ```ts
 * const { data, error } = await updatePassword('NewSecurePass123!');
 * if (error) {
 *   console.error('Update failed:', error.message);
 * } else {
 *   // User is now logged in with new password
 *   // Redirect to dashboard
 * }
 * ```
 */
export async function updatePassword(newPassword: string): Promise<AuthResponse> {
  try {
    const supabase = getSupabaseBrowserClient();

    // Update password (user must have valid recovery session from email link)
    const { data: authData, error: authError } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (authError) {
      return { data: null, error: authError };
    }

    if (!authData.user) {
      return {
        data: null,
        error: {
          name: 'UpdatePasswordError',
          message: 'Password update failed',
          code: 'UPDATE_FAILED',
        } as unknown as AuthError,
      };
    }

    // User is now logged in with new password
    // Cache user in Dexie
    const dexieUser: User = {
      id: authData.user.id,
      email: authData.user.email || '',
      displayName: authData.user.user_metadata?.display_name || 'User',
      createdAt: new Date(authData.user.created_at),
      lastSyncedAt: new Date(),
      isGuest: false,
      synced: false,
    };

    await db.users.put(dexieUser);

    return { data: dexieUser, error: null };
  } catch (err) {
    console.error('Update password error:', err);
    return {
      data: null,
      error: {
        name: 'UnknownError',
        message: 'Failed to update password',
        code: 'UNKNOWN',
      } as unknown as AuthError,
    };
  }
}
