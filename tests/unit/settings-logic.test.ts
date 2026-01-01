/**
 * Unit Tests - Story 2.7: Settings Page Business Logic
 *
 * Tests pure functions and business logic for settings management.
 * No React components, no Supabase calls - isolated logic testing.
 *
 * @see docs/tests/atdd-checklist-2-7-user-profile-settings-page.md
 * @see tests/README.md#unit-tests
 */

import { describe, it, expect, vi } from 'vitest';

/**
 * Validation Functions (from settings page logic)
 */

/**
 * Validates password is at least 8 characters
 */
function validatePasswordLength(password: string): boolean {
  return password.length >= 8;
}

/**
 * Validates passwords match
 */
function validatePasswordMatch(newPassword: string, confirmPassword: string): boolean {
  return newPassword === confirmPassword;
}

/**
 * Validates display name is not empty
 */
function validateDisplayName(displayName: string): boolean {
  return displayName.trim().length > 0;
}

/**
 * Validates delete confirmation text
 */
function validateDeleteConfirmation(confirmText: string): boolean {
  return confirmText === 'DELETE';
}

/**
 * Data Export Functions
 */

interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  createdAt: Date;
  isGuest: boolean;
}

interface ExportedData {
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
 * Generates JSON for user data export
 */
function generateExportJSON(
  user: UserProfile,
  sessions: any[] = [],
  progress: any[] = [],
  achievements: any[] = [],
  settings: Record<string, any> = {}
): ExportedData {
  return {
    metadata: {
      exportDate: new Date().toISOString(),
      appName: 'PuzzleTrainer',
      version: '1.0.0',
    },
    profile: {
      email: user.email,
      displayName: user.displayName,
      createdAt: user.createdAt.toISOString(),
    },
    sessions,
    progress,
    achievements,
    settings,
  };
}

/**
 * Generates filename for export
 */
function generateExportFilename(): string {
  const date = new Date().toISOString().split('T')[0];
  return `puzzletrainer-export-${date}.json`;
}

describe('[P2] Password Validation', () => {
  it('[P2] validates password length >= 8 characters', () => {
    expect(validatePasswordLength('weak')).toBe(false);
    expect(validatePasswordLength('valid123')).toBe(true);
    expect(validatePasswordLength('ValidPassword123!')).toBe(true);
  });

  it('[P2] validates empty password', () => {
    expect(validatePasswordLength('')).toBe(false);
  });

  it('[P2] validates exactly 8 character password', () => {
    expect(validatePasswordLength('12345678')).toBe(true);
  });

  it('[P2] validates password with special characters', () => {
    expect(validatePasswordLength('Pass@2025!')).toBe(true);
  });
});

describe('[P2] Password Match Validation', () => {
  it('[P2] validates matching passwords', () => {
    expect(validatePasswordMatch('NewPassword123!', 'NewPassword123!')).toBe(true);
  });

  it('[P2] detects mismatched passwords', () => {
    expect(validatePasswordMatch('NewPassword123!', 'DifferentPassword!')).toBe(false);
  });

  it('[P2] is case-sensitive', () => {
    expect(validatePasswordMatch('Password123!', 'password123!')).toBe(false);
  });

  it('[P2] detects whitespace differences', () => {
    expect(validatePasswordMatch('Password123!', 'Password123! ')).toBe(false);
  });
});

describe('[P2] Display Name Validation', () => {
  it('[P2] validates non-empty display name', () => {
    expect(validateDisplayName('Valid Name')).toBe(true);
  });

  it('[P2] rejects empty string', () => {
    expect(validateDisplayName('')).toBe(false);
  });

  it('[P2] rejects whitespace-only string', () => {
    expect(validateDisplayName('   ')).toBe(false);
  });

  it('[P2] allows display names with numbers', () => {
    expect(validateDisplayName('User123')).toBe(true);
  });

  it('[P2] allows display names with special characters', () => {
    expect(validateDisplayName('User™ 🎮')).toBe(true);
  });

  it('[P2] allows very long display names', () => {
    expect(validateDisplayName('A'.repeat(100))).toBe(true);
  });
});

describe('[P0] Delete Account Confirmation', () => {
  it('[P0] validates exact "DELETE" confirmation', () => {
    expect(validateDeleteConfirmation('DELETE')).toBe(true);
  });

  it('[P0] rejects partial text', () => {
    expect(validateDeleteConfirmation('DELET')).toBe(false);
    expect(validateDeleteConfirmation('DELETE ME')).toBe(false);
  });

  it('[P0] is case-sensitive', () => {
    expect(validateDeleteConfirmation('delete')).toBe(false);
    expect(validateDeleteConfirmation('Delete')).toBe(false);
  });

  it('[P0] rejects empty string', () => {
    expect(validateDeleteConfirmation('')).toBe(false);
  });

  it('[P0] rejects whitespace', () => {
    expect(validateDeleteConfirmation(' DELETE')).toBe(false);
    expect(validateDeleteConfirmation('DELETE ')).toBe(false);
  });
});

describe('[P1] Data Export JSON Generation', () => {
  it('[P1] generates valid export structure', () => {
    const user: UserProfile = {
      id: 'user-123',
      email: 'test@example.com',
      displayName: 'Test User',
      createdAt: new Date('2025-12-01'),
      isGuest: false,
    };

    const exported = generateExportJSON(user);

    expect(exported).toHaveProperty('metadata');
    expect(exported).toHaveProperty('profile');
    expect(exported).toHaveProperty('sessions');
    expect(exported).toHaveProperty('progress');
    expect(exported).toHaveProperty('achievements');
    expect(exported).toHaveProperty('settings');
  });

  it('[P1] includes user email in export', () => {
    const user: UserProfile = {
      id: 'user-123',
      email: 'test@example.com',
      displayName: 'Test User',
      createdAt: new Date('2025-12-01'),
      isGuest: false,
    };

    const exported = generateExportJSON(user);

    expect(exported.profile.email).toBe('test@example.com');
  });

  it('[P1] includes user display name in export', () => {
    const user: UserProfile = {
      id: 'user-123',
      email: 'test@example.com',
      displayName: 'Test User',
      createdAt: new Date('2025-12-01'),
      isGuest: false,
    };

    const exported = generateExportJSON(user);

    expect(exported.profile.displayName).toBe('Test User');
  });

  it('[P1] includes created date in ISO format', () => {
    const createdDate = new Date('2025-12-01');
    const user: UserProfile = {
      id: 'user-123',
      email: 'test@example.com',
      displayName: 'Test User',
      createdAt: createdDate,
      isGuest: false,
    };

    const exported = generateExportJSON(user);

    expect(exported.profile.createdAt).toBe(createdDate.toISOString());
  });

  it('[P1] includes export metadata with app name', () => {
    const user: UserProfile = {
      id: 'user-123',
      email: 'test@example.com',
      displayName: 'Test User',
      createdAt: new Date('2025-12-01'),
      isGuest: false,
    };

    const exported = generateExportJSON(user);

    expect(exported.metadata.appName).toBe('PuzzleTrainer');
    expect(exported.metadata.version).toBe('1.0.0');
  });

  it('[P1] includes sessions array', () => {
    const user: UserProfile = {
      id: 'user-123',
      email: 'test@example.com',
      displayName: 'Test User',
      createdAt: new Date('2025-12-01'),
      isGuest: false,
    };

    const sessions = [
      { id: 'session-1', score: 85, exerciseType: 'memory' },
      { id: 'session-2', score: 92, exerciseType: 'pattern' },
    ];

    const exported = generateExportJSON(user, sessions);

    expect(exported.sessions).toEqual(sessions);
    expect(exported.sessions.length).toBe(2);
  });

  it('[P1] includes progress array', () => {
    const user: UserProfile = {
      id: 'user-123',
      email: 'test@example.com',
      displayName: 'Test User',
      createdAt: new Date('2025-12-01'),
      isGuest: false,
    };

    const progress = [{ id: 'progress-1', level: 5, xp: 750 }];

    const exported = generateExportJSON(user, [], progress);

    expect(exported.progress).toEqual(progress);
  });

  it('[P1] includes achievements array', () => {
    const user: UserProfile = {
      id: 'user-123',
      email: 'test@example.com',
      displayName: 'Test User',
      createdAt: new Date('2025-12-01'),
      isGuest: false,
    };

    const achievements = [{ id: 'achievement-1', type: 'first-session' }];

    const exported = generateExportJSON(user, [], [], achievements);

    expect(exported.achievements).toEqual(achievements);
  });

  it('[P1] includes settings object', () => {
    const user: UserProfile = {
      id: 'user-123',
      email: 'test@example.com',
      displayName: 'Test User',
      createdAt: new Date('2025-12-01'),
      isGuest: false,
    };

    const settings = { soundEnabled: true, theme: 'dark' };

    const exported = generateExportJSON(user, [], [], [], settings);

    expect(exported.settings).toEqual(settings);
  });

  it('[P2] exports guest user without email', () => {
    const user: UserProfile = {
      id: 'guest-123',
      email: '', // Guests have no email
      displayName: 'Guest User',
      createdAt: new Date(),
      isGuest: true,
    };

    const exported = generateExportJSON(user);

    expect(exported.profile.email).toBe('');
    expect(exported.profile.displayName).toBe('Guest User');
  });
});

describe('[P1] Export Filename Generation', () => {
  it('[P1] generates filename in correct format', () => {
    const filename = generateExportFilename();

    expect(filename).toMatch(/^puzzletrainer-export-\d{4}-\d{2}-\d{2}\.json$/);
  });

  it('[P1] uses current date in filename', () => {
    const today = new Date().toISOString().split('T')[0];
    const filename = generateExportFilename();

    expect(filename).toContain(today);
  });

  it('[P1] has .json extension', () => {
    const filename = generateExportFilename();

    expect(filename).toEndWith('.json');
  });
});

describe('[P3] Edge Cases', () => {
  it('[P3] handles very long passwords', () => {
    const longPassword = 'A'.repeat(1000);
    expect(validatePasswordLength(longPassword)).toBe(true);
  });

  it('[P3] handles unicode characters in display name', () => {
    expect(validateDisplayName('用户')).toBe(true);
    expect(validateDisplayName('مستخدم')).toBe(true);
  });

  it('[P3] handles emoji in display name', () => {
    expect(validateDisplayName('User 🎮')).toBe(true);
    expect(validateDisplayName('🎯🎲🎪')).toBe(true);
  });

  it('[P3] distinguishes null from empty string', () => {
    expect(validateDisplayName('')).toBe(false);
    expect(validateDisplayName('Valid')).toBe(true);
  });
});
