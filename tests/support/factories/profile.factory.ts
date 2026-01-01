/**
 * Profile Settings Test Data Factories
 *
 * Generates test data for profile and settings management.
 * Follows BMad best practices: pure functions with timestamp-based uniqueness.
 *
 * @see docs/tests/atdd-checklist-2-7-user-profile-settings-page.md
 */

export interface ProfileUpdateData {
  displayName: string;
}

export interface PasswordChangeData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface DeleteAccountConfirmation {
  confirmationText: string;
}

export interface ExportedUserData {
  metadata: {
    exportDate: string;
    appName: string;
    version: string;
  };
  profile: {
    email: string;
    displayName: string;
    createdAt: string;
  };
  sessions: any[];
  progress: any[];
  achievements: any[];
  settings: Record<string, any>;
}

/**
 * Creates profile update data with new display name
 *
 * @param overrides - Partial profile data to override defaults
 * @returns Profile update data
 */
export const createProfileUpdate = (
  overrides?: Partial<ProfileUpdateData>
): ProfileUpdateData => ({
  displayName: `Updated User ${Date.now()}`,
  ...overrides,
});

/**
 * Creates valid password change data with strong passwords
 *
 * @param currentPassword - Current user password
 * @param overrides - Partial password change data to override defaults
 * @returns Password change data with matching new/confirm passwords
 */
export const createPasswordChangeData = (
  currentPassword: string,
  overrides?: Partial<Omit<PasswordChangeData, 'currentPassword'>>
): PasswordChangeData => ({
  currentPassword,
  newPassword: `NewSecure${Date.now()}!`,
  confirmPassword: `NewSecure${Date.now()}!`,
  ...overrides,
});

/**
 * Creates password change data with mismatched confirmation
 *
 * @param currentPassword - Current user password
 * @returns Password change data with non-matching passwords
 */
export const createMismatchedPasswordChangeData = (
  currentPassword: string
): PasswordChangeData => ({
  currentPassword,
  newPassword: 'NewPassword123!',
  confirmPassword: 'DifferentPassword456!',
});

/**
 * Creates password change data with weak new password
 *
 * @param currentPassword - Current user password
 * @returns Password change data with weak password (< 8 chars)
 */
export const createWeakPasswordChangeData = (
  currentPassword: string
): PasswordChangeData => ({
  currentPassword,
  newPassword: 'weak',
  confirmPassword: 'weak',
});

/**
 * Creates password change data with wrong current password
 *
 * @returns Password change data with incorrect current password
 */
export const createWrongCurrentPasswordData = (): PasswordChangeData => ({
  currentPassword: 'WrongPassword123!',
  newPassword: 'NewSecure123!',
  confirmPassword: 'NewSecure123!',
});

/**
 * Creates correct delete account confirmation ("DELETE")
 *
 * @returns Confirmation data with correct text
 */
export const createValidDeleteConfirmation = (): DeleteAccountConfirmation => ({
  confirmationText: 'DELETE',
});

/**
 * Creates incorrect delete account confirmation
 *
 * @returns Confirmation data with incorrect text
 */
export const createInvalidDeleteConfirmation = (): DeleteAccountConfirmation => ({
  confirmationText: 'DELETE ME',
});

/**
 * Creates empty delete account confirmation
 *
 * @returns Confirmation data with empty text
 */
export const createEmptyDeleteConfirmation = (): DeleteAccountConfirmation => ({
  confirmationText: '',
});

/**
 * Creates mock exported user data structure
 *
 * @param email - User email
 * @param displayName - User display name
 * @returns Complete exported data structure as it would appear in JSON
 */
export const createExportedUserData = (
  email: string,
  displayName: string
): ExportedUserData => ({
  metadata: {
    exportDate: new Date().toISOString(),
    appName: 'PuzzleTrainer',
    version: '1.0.0',
  },
  profile: {
    email,
    displayName,
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days ago
  },
  sessions: [
    {
      id: `session-1-${Date.now()}`,
      exerciseType: 'memory',
      score: 85,
      completedAt: new Date().toISOString(),
      synced: true,
    },
    {
      id: `session-2-${Date.now()}`,
      exerciseType: 'pattern',
      score: 92,
      completedAt: new Date().toISOString(),
      synced: true,
    },
  ],
  progress: [
    {
      id: `progress-${Date.now()}`,
      level: 5,
      xp: 750,
      streak: 10,
      synced: true,
    },
  ],
  achievements: [
    {
      id: `achievement-1-${Date.now()}`,
      achievementType: 'first-session',
      unlockedAt: new Date().toISOString(),
      synced: true,
    },
    {
      id: `achievement-2-${Date.now()}`,
      achievementType: '10-day-streak',
      unlockedAt: new Date().toISOString(),
      synced: true,
    },
  ],
  settings: {
    soundEnabled: true,
    difficulty: 'medium',
    theme: 'dark',
  },
});

/**
 * Creates mock exported data for guest user (no email, no cloud sync)
 *
 * @param guestId - Guest user UUID
 * @returns Exported data structure for guest user
 */
export const createGuestExportedData = (guestId: string): ExportedUserData => ({
  metadata: {
    exportDate: new Date().toISOString(),
    appName: 'PuzzleTrainer',
    version: '1.0.0',
  },
  profile: {
    email: '', // Guest has no email
    displayName: 'Guest User',
    createdAt: new Date().toISOString(),
  },
  sessions: [
    {
      id: `session-1-${Date.now()}`,
      userId: guestId,
      exerciseType: 'memory',
      score: 78,
      completedAt: new Date().toISOString(),
      synced: false, // Guest data not synced
    },
  ],
  progress: [
    {
      id: `progress-${Date.now()}`,
      userId: guestId,
      level: 2,
      xp: 150,
      streak: 3,
      synced: false,
    },
  ],
  achievements: [
    {
      id: `achievement-1-${Date.now()}`,
      userId: guestId,
      achievementType: 'first-session',
      unlockedAt: new Date().toISOString(),
      synced: false,
    },
  ],
  settings: {
    soundEnabled: true,
    difficulty: 'easy',
    theme: 'dark',
  },
});

/**
 * Creates profile data with long display name (edge case)
 *
 * @returns Profile update with very long display name
 */
export const createLongDisplayNameUpdate = (): ProfileUpdateData => ({
  displayName: 'A'.repeat(100), // 100 character display name
});

/**
 * Creates profile data with special characters in display name
 *
 * @returns Profile update with special characters
 */
export const createSpecialCharDisplayNameUpdate = (): ProfileUpdateData => ({
  displayName: 'User™ 🎮 Test@123',
});

/**
 * Creates profile data with empty display name (edge case)
 *
 * @returns Profile update with empty display name
 */
export const createEmptyDisplayNameUpdate = (): ProfileUpdateData => ({
  displayName: '',
});
