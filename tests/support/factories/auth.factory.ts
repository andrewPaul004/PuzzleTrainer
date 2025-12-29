/**
 * Auth Test Data Factories
 *
 * Generates consistent, deterministic test data for authentication flows.
 * Follows BMad best practices: pure functions, no randomness (except unique IDs).
 *
 * @see docs/tests/atdd-checklist-2-2-sign-up-flow.md
 * @see docs/tests/atdd-checklist-2-3-login-flow.md
 * @see docs/tests/atdd-checklist-2-4-password-reset-flow.md
 */

export interface TestUser {
  email: string;
  password: string;
  displayName: string;
}

export interface SignupData {
  email: string;
  password: string;
  displayName: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

/**
 * Creates a test user with unique email based on timestamp
 *
 * @param overrides - Partial user data to override defaults
 * @returns Test user object
 */
export const createTestUser = (overrides?: Partial<TestUser>): TestUser => ({
  email: `test-user-${Date.now()}@example.com`,
  password: 'Test1234!@#$', // Strong password by default
  displayName: 'Test User',
  ...overrides,
});

/**
 * Creates a test user with a weak password (for validation testing)
 *
 * @returns Test user with weak password
 */
export const createWeakPasswordUser = (): TestUser =>
  createTestUser({ password: 'weak' });

/**
 * Creates a test user with an existing email (for duplicate email testing)
 *
 * @returns Test user with known existing email
 */
export const createExistingEmailUser = (): TestUser =>
  createTestUser({ email: 'existing-user@example.com' });

/**
 * Creates valid signup data with strong password and unique email
 *
 * @returns Valid signup data object
 */
export const createValidSignupData = (): SignupData => ({
  email: `new-user-${Date.now()}@example.com`,
  password: 'SecurePass123!',
  displayName: 'New User',
});

/**
 * Creates signup data with invalid email format
 *
 * @returns Signup data with invalid email
 */
export const createInvalidEmailSignupData = (): SignupData => ({
  email: 'not-an-email',
  password: 'SecurePass123!',
  displayName: 'Test User',
});

/**
 * Creates signup data with weak password
 *
 * @returns Signup data with weak password
 */
export const createWeakPasswordSignupData = (): SignupData => ({
  email: `test-${Date.now()}@example.com`,
  password: 'weak',
  displayName: 'Test User',
});

/**
 * Creates signup data with medium strength password
 *
 * @returns Signup data with medium password
 */
export const createMediumPasswordSignupData = (): SignupData => ({
  email: `test-${Date.now()}@example.com`,
  password: 'Medium12', // 8-11 chars
  displayName: 'Test User',
});

/**
 * Creates signup data with strong password
 *
 * @returns Signup data with strong password
 */
export const createStrongPasswordSignupData = (): SignupData => ({
  email: `test-${Date.now()}@example.com`,
  password: 'Strong123!@#', // 12+ chars with complexity
  displayName: 'Test User',
});

/**
 * Creates signup data without display name (tests optional field)
 *
 * @returns Signup data with empty display name
 */
export const createSignupDataWithoutDisplayName = (): Omit<SignupData, 'displayName'> & { displayName: '' } => ({
  email: `test-${Date.now()}@example.com`,
  password: 'SecurePass123!',
  displayName: '',
});

// ============================================================================
// Login Flow Factories (Story 2.3)
// ============================================================================

/**
 * Creates valid login credentials for existing test user
 *
 * @returns Login credentials object
 */
export const createValidLoginCredentials = (): LoginCredentials => ({
  email: `existing-user-${Date.now()}@example.com`,
  password: 'Test1234!@#$',
});

/**
 * Creates invalid login credentials (wrong password)
 *
 * @returns Invalid login credentials
 */
export const createInvalidLoginCredentials = (): LoginCredentials => ({
  email: `user-${Date.now()}@example.com`,
  password: 'WrongPassword123!',
});

/**
 * Creates login credentials with non-existent email
 *
 * @returns Credentials with non-existent email
 */
export const createNonExistentEmailCredentials = (): LoginCredentials => ({
  email: `nonexistent-${Date.now()}@example.com`,
  password: 'SomePassword123!',
});

/**
 * Creates login credentials with invalid email format
 *
 * @returns Credentials with invalid email
 */
export const createInvalidEmailLoginCredentials = (): LoginCredentials => ({
  email: 'not-an-email',
  password: 'SomePassword123!',
});

// ============================================================================
// Password Reset Flow Factories (Story 2.4)
// ============================================================================

export interface PasswordResetRequestData {
  email: string;
}

export interface PasswordResetData {
  newPassword: string;
  confirmPassword: string;
}

/**
 * Creates valid password reset request data
 *
 * @returns Password reset request with valid email
 */
export const createPasswordResetRequest = (): PasswordResetRequestData => ({
  email: `reset-user-${Date.now()}@example.com`,
});

/**
 * Creates invalid password reset request data (invalid email format)
 *
 * @returns Password reset request with invalid email
 */
export const createInvalidEmailResetRequest = (): PasswordResetRequestData => ({
  email: 'not-an-email',
});

/**
 * Creates valid password reset data with matching passwords
 *
 * @returns Password reset data with strong matching passwords
 */
export const createPasswordResetData = (): PasswordResetData => ({
  newPassword: 'NewSecurePass123!',
  confirmPassword: 'NewSecurePass123!',
});

/**
 * Creates password reset data with mismatched passwords
 *
 * @returns Password reset data with non-matching passwords
 */
export const createMismatchedPasswordResetData = (): PasswordResetData => ({
  newPassword: 'NewSecurePass123!',
  confirmPassword: 'DifferentPassword456!',
});

/**
 * Creates password reset data with weak password
 *
 * @returns Password reset data with weak password (< 8 chars)
 */
export const createWeakPasswordResetData = (): PasswordResetData => ({
  newPassword: 'weak',
  confirmPassword: 'weak',
});

/**
 * Creates password reset data with strong password
 *
 * @returns Password reset data with strong matching passwords
 */
export const createStrongPasswordResetData = (): PasswordResetData => ({
  newPassword: 'VeryStrong123!@#$%',
  confirmPassword: 'VeryStrong123!@#$%',
});

// ============================================================================
// Guest Mode Factories (Story 2.5)
// ============================================================================

export interface GuestUser {
  id: string;
  email: null;
  displayName: string;
  isGuest: true;
  createdAt: Date;
  lastSyncedAt: null;
  synced: false;
}

/**
 * Creates a guest user with predictable UUID for testing
 *
 * @param overrides - Partial guest user data to override defaults
 * @returns Guest user object matching DexieUser interface
 */
export const createGuestUser = (overrides?: Partial<GuestUser>): GuestUser => ({
  id: `guest-${Date.now()}`,
  email: null,
  displayName: 'Guest User',
  isGuest: true,
  createdAt: new Date(),
  lastSyncedAt: null,
  synced: false,
  ...overrides,
});

/**
 * Creates a guest user with specific UUID (for persistence testing)
 *
 * @param uuid - Specific UUID to use
 * @returns Guest user with specified UUID
 */
export const createGuestUserWithUUID = (uuid: string): GuestUser =>
  createGuestUser({ id: uuid });

/**
 * Creates a mock authenticated user (for comparison with guest)
 *
 * @returns Authenticated user object (not guest)
 */
export const createAuthenticatedUser = () => ({
  id: `auth-user-${Date.now()}`,
  email: `user-${Date.now()}@example.com`,
  displayName: 'Authenticated User',
  isGuest: false,
  createdAt: new Date(),
  lastSyncedAt: new Date(),
  synced: true,
});
