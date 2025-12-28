/**
 * Integration Tests - Story 2.3: Login Flow
 *
 * Tests integration between Supabase Auth, Dexie, and session management
 *
 * @see docs/tests/atdd-checklist-2-3-login-flow.md
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { signIn, signUp } from '@/lib/auth/helpers';
import { db } from '@/lib/db';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

describe('Story 2.3: Login Flow - Integration Tests', () => {
  let testEmail: string;
  const testPassword = 'Test1234!@#$';
  const testDisplayName = 'Integration Test User';
  let testUserId: string;

  // Create test user before all tests
  beforeAll(async () => {
    testEmail = `integration-test-${Date.now()}@example.com`;

    // Create user via signUp
    const { data, error } = await signUp(testEmail, testPassword, testDisplayName);

    if (error || !data) {
      throw new Error(`Failed to create test user: ${error?.message}`);
    }

    testUserId = data.id;
  });

  // Cleanup after all tests
  afterAll(async () => {
    // Delete user from Dexie
    await db.users.delete(testUserId);

    // Delete user from Supabase (admin operation)
    // Note: In real tests, use Supabase admin client to delete user
    // For now, rely on test database cleanup
  });

  /**
   * [P0] AC1: User is authenticated with Supabase when valid credentials submitted
   *
   * Given: User has valid email and password
   * When: signIn() is called
   * Then: Supabase authenticates user and returns session
   */
  it('[P0] should authenticate user with valid credentials', async () => {
    // Given: Valid credentials from beforeAll

    // When: User signs in
    const { data, error } = await signIn(testEmail, testPassword);

    // Then: No error returned
    expect(error).toBeNull();

    // And: User data returned
    expect(data).not.toBeNull();
    expect(data?.email).toBe(testEmail);
    expect(data?.displayName).toBe(testDisplayName);
  });

  /**
   * [P0] AC2: Session is established with Supabase
   *
   * Given: User successfully logs in
   * When: Session is checked
   * Then: Supabase session exists with valid JWT
   */
  it('[P0] should establish session after successful login', async () => {
    // Given: User signs in
    const { data, error } = await signIn(testEmail, testPassword);
    expect(error).toBeNull();
    expect(data).not.toBeNull();

    // When: Session is retrieved from Supabase
    const supabase = getSupabaseBrowserClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    // Then: Session exists
    expect(session).not.toBeNull();

    // And: Session has access token
    expect(session?.access_token).toBeDefined();
    expect(session?.access_token).not.toBe('');

    // And: Session user matches logged in user
    expect(session?.user.email).toBe(testEmail);
  });

  /**
   * [P1] AC3: Local Dexie is updated with user data after login
   *
   * Given: User successfully logs in
   * When: Dexie is queried
   * Then: User record exists in local database with correct data
   */
  it('[P1] should create/update Dexie user record after login', async () => {
    // Given: User signs in
    const { data, error } = await signIn(testEmail, testPassword);
    expect(error).toBeNull();

    // When: Dexie user record is retrieved
    const dexieUser = await db.users.get(testUserId);

    // Then: User exists in Dexie
    expect(dexieUser).not.toBeUndefined();

    // And: User data is correct
    expect(dexieUser?.email).toBe(testEmail);
    expect(dexieUser?.displayName).toBe(testDisplayName);
    expect(dexieUser?.isGuest).toBe(false);
    expect(dexieUser?.synced).toBe(false);

    // And: lastSyncedAt is updated
    expect(dexieUser?.lastSyncedAt).toBeInstanceOf(Date);
  });

  /**
   * [P1] AC6: Invalid credentials return error
   *
   * Given: User enters wrong password
   * When: signIn() is called
   * Then: Error returned with "invalid_credentials" code
   */
  it('[P1] should return error for invalid credentials', async () => {
    // Given: Valid email but wrong password
    const wrongPassword = 'WrongPassword123!';

    // When: User tries to sign in with wrong password
    const { data, error } = await signIn(testEmail, wrongPassword);

    // Then: Error returned
    expect(error).not.toBeNull();
    expect(error?.message).toContain('Invalid');

    // And: No user data returned
    expect(data).toBeNull();
  });

  /**
   * [P1] AC8: Remember me parameter is passed to Supabase
   *
   * Given: User checks "Remember me" checkbox
   * When: signIn() is called with rememberMe=true
   * Then: Session persists with proper options
   *
   * Note: This test verifies the parameter is accepted
   * Full session duration testing requires time-based testing or Supabase project configuration
   */
  it('[P1] should accept rememberMe parameter in signIn', async () => {
    // Given: Valid credentials and rememberMe option
    const rememberMe = true;

    // When: User signs in with rememberMe
    const { data, error } = await signIn(testEmail, testPassword, { rememberMe });

    // Then: No error
    expect(error).toBeNull();
    expect(data).not.toBeNull();

    // And: User is authenticated
    expect(data?.email).toBe(testEmail);

    // Note: Session duration is configured at Supabase project level
    // Future enhancement: Verify session expiration time via custom JWT claims
  });

  /**
   * [P1] AC8: Remember me defaults to false when not specified
   *
   * Given: User does not check "Remember me"
   * When: signIn() is called without rememberMe option
   * Then: signIn still works with default session duration
   */
  it('[P1] should work without rememberMe parameter (default)', async () => {
    // Given: Valid credentials, no rememberMe option
    // When: User signs in without options
    const { data, error } = await signIn(testEmail, testPassword);

    // Then: No error
    expect(error).toBeNull();
    expect(data).not.toBeNull();

    // And: User is authenticated
    expect(data?.email).toBe(testEmail);
  });
});
