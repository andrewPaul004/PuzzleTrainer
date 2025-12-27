/**
 * Integration Tests - Signup Flow
 *
 * Tests the complete signup integration including:
 * - Supabase Auth user creation
 * - Database profile auto-creation via trigger
 * - Dexie local user record creation
 * - Error handling for duplicate emails, weak passwords, etc.
 *
 * Uses real Supabase test project and in-memory Dexie (fake-indexeddb).
 *
 * @see src/lib/auth/helpers.ts (to be created)
 * @see docs/tests/atdd-checklist-2-2-sign-up-flow.md
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import 'fake-indexeddb/auto';
import { signUp } from '@/lib/auth/helpers';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { db } from '@/lib/db';
import type { Database } from '@/lib/supabase/types';

const supabase = getSupabaseBrowserClient();

describe('Signup Flow Integration', () => {
  // Test user cleanup
  const testUsers: string[] = [];

  beforeEach(async () => {
    // Reset Dexie database
    await db.delete();
    await db.open();
  });

  afterEach(async () => {
    // Cleanup test users from Supabase
    for (const userId of testUsers) {
      try {
        // Note: In real implementation, would use service role client
        // to delete test users from auth.users table
        // For now, this is a placeholder
      } catch (error) {
        console.error('Failed to cleanup test user:', userId, error);
      }
    }
    testUsers.length = 0;

    // Close Dexie
    await db.delete();
  });

  /**
   * [P1] AC1: Supabase user created with signUp helper
   *
   * Given: Valid email and password
   * When: signUp() called
   * Then: Supabase auth.signUp() creates user, returns user data
   */
  it('should create Supabase user with valid credentials', async () => {
    // Given: Valid signup data
    const email = `test-user-${Date.now()}@example.com`;
    const password = 'SecurePass123!';
    const displayName = 'Test User';

    // When: signUp is called
    const result = await signUp(email, password, displayName);

    // Then: User created successfully
    expect(result.error).toBeNull();
    expect(result.data).toBeDefined();
    expect(result.data?.email).toBe(email);
    expect(result.data?.id).toBeDefined();
    expect(result.data?.displayName).toBe(displayName);

    // Track for cleanup
    if (result.data?.id) {
      testUsers.push(result.data.id);
    }
  });

  /**
   * [P1] AC2: Profile auto-created via handle_new_user() trigger
   *
   * Given: User signs up
   * When: Supabase user created
   * Then: Profile automatically created in profiles table
   *
   * This test verifies the Story 2.1 action item: test handle_new_user() trigger end-to-end
   */
  it('should auto-create profile via database trigger', async () => {
    // Given: Valid signup data
    const email = `test-user-${Date.now()}@example.com`;
    const password = 'SecurePass123!';
    const displayName = 'Trigger Test User';

    // When: User signs up
    const result = await signUp(email, password, displayName);
    expect(result.error).toBeNull();
    expect(result.data?.id).toBeDefined();

    const userId = result.data!.id;
    testUsers.push(userId);

    // Wait for trigger to execute (small delay)
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Then: Profile exists in profiles table
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select<'*', Database['public']['Tables']['profiles']['Row']>('*')
      .eq('id', userId)
      .single();

    // Verify profile created (fixes Story 2.1 tech debt: proper Database type usage)
    expect(profileError).toBeNull();
    expect(profile).toBeDefined();
    expect(profile?.id).toBe(userId);
    expect(profile?.display_name).toBe(displayName);
  });

  /**
   * [P1] AC3: Dexie user record created after signup
   *
   * Given: Supabase user created
   * When: signUp() completes
   * Then: User record in Dexie users table
   */
  it('should create Dexie user record after successful signup', async () => {
    // Given: Valid signup data
    const email = `test-user-${Date.now()}@example.com`;
    const password = 'SecurePass123!';
    const displayName = 'Dexie Test User';

    // When: User signs up
    const result = await signUp(email, password, displayName);
    expect(result.error).toBeNull();
    expect(result.data?.id).toBeDefined();

    const userId = result.data!.id;
    testUsers.push(userId);

    // Then: Dexie user record exists
    const dexieUser = await db.users.get(userId);

    expect(dexieUser).toBeDefined();
    expect(dexieUser?.id).toBe(userId);
    expect(dexieUser?.email).toBe(email);
    expect(dexieUser?.displayName).toBe(displayName);
    expect(dexieUser?.isGuest).toBe(false);
    expect(dexieUser?.synced).toBe(false);
    expect(dexieUser?.createdAt).toBeDefined();
  });

  /**
   * [P1] AC6: Email already exists returns error
   *
   * Given: Email already registered
   * When: signUp() called with existing email
   * Then: Error returned with code 'user_already_exists'
   */
  it('should return error when email already exists', async () => {
    // Given: Create a user first
    const email = `existing-user-${Date.now()}@example.com`;
    const password = 'SecurePass123!';
    const displayName = 'Existing User';

    const firstSignup = await signUp(email, password, displayName);
    expect(firstSignup.error).toBeNull();
    if (firstSignup.data?.id) {
      testUsers.push(firstSignup.data.id);
    }

    // When: Try to sign up with same email
    const secondSignup = await signUp(email, password, 'Another User');

    // Then: Error returned
    expect(secondSignup.data).toBeNull();
    expect(secondSignup.error).toBeDefined();
    // Note: Exact error code depends on Supabase response
    // May be 'user_already_exists' or similar
  });

  /**
   * [P2] Weak password returns error from Supabase
   *
   * Given: Password less than 8 characters
   * When: signUp() called
   * Then: Error returned with code 'weak_password'
   */
  it('should return error for weak password', async () => {
    // Given: Weak password
    const email = `test-user-${Date.now()}@example.com`;
    const password = 'weak'; // Less than 8 characters
    const displayName = 'Test User';

    // When: signUp is called
    const result = await signUp(email, password, displayName);

    // Then: Error returned for weak password
    expect(result.data).toBeNull();
    expect(result.error).toBeDefined();
    // Supabase may return 'weak_password' or similar error code
  });

  /**
   * [P2] Invalid email format returns error from Supabase
   *
   * Given: Invalid email format
   * When: signUp() called
   * Then: Error returned with code 'invalid_email'
   */
  it('should return error for invalid email format', async () => {
    // Given: Invalid email
    const email = 'not-an-email';
    const password = 'SecurePass123!';
    const displayName = 'Test User';

    // When: signUp is called
    const result = await signUp(email, password, displayName);

    // Then: Error returned for invalid email
    expect(result.data).toBeNull();
    expect(result.error).toBeDefined();
  });

  /**
   * [P2] User metadata includes display_name
   *
   * Given: Display name provided
   * When: signUp() called
   * Then: Supabase user.user_metadata.display_name set
   */
  it('should set display_name in user metadata', async () => {
    // Given: Valid signup data with display name
    const email = `test-user-${Date.now()}@example.com`;
    const password = 'SecurePass123!';
    const displayName = 'Metadata Test User';

    // When: signUp is called
    const result = await signUp(email, password, displayName);

    expect(result.error).toBeNull();
    expect(result.data?.id).toBeDefined();

    if (result.data?.id) {
      testUsers.push(result.data.id);
    }

    // Then: User displayName is set correctly (from Dexie User object)
    expect(result.data?.displayName).toBeDefined();
    expect(result.data?.displayName).toBe(displayName);
  });

  /**
   * [P2] Database type properly applied in queries
   *
   * This test addresses Story 2.1 tech debt: TypeScript type errors in integration tests
   *
   * Given: Profile query
   * When: Using Supabase client
   * Then: TypeScript Database type correctly applied
   */
  it('should use proper TypeScript Database types in queries', async () => {
    // Given: Valid signup
    const email = `test-user-${Date.now()}@example.com`;
    const password = 'SecurePass123!';
    const displayName = 'Type Test User';

    const result = await signUp(email, password, displayName);
    expect(result.error).toBeNull();

    const userId = result.data!.id;
    testUsers.push(userId);

    // Wait for trigger
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // When: Query with proper Database type (fixes Story 2.1 tech debt)
    const { data, error } = await supabase
      .from('profiles')
      .select<'*', Database['public']['Tables']['profiles']['Row']>('*')
      .eq('id', userId)
      .single();

    // Then: No TypeScript errors, query returns correctly typed data
    expect(error).toBeNull();
    expect(data).toBeDefined();

    // Type assertion to verify TypeScript knows the shape
    if (data) {
      const profile: Database['public']['Tables']['profiles']['Row'] = data;
      expect(profile.id).toBe(userId);
      expect(profile.display_name).toBe(displayName);
    }
  });
});
