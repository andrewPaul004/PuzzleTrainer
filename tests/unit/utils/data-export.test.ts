/**
 * Unit Tests for Data Export Utility
 * Story 6.7: Data Export - AC #2, #3, #4, #6
 * ATDD RED Phase - Tests written to FAIL until implementation
 *
 * Tests the exportUserData function that queries Dexie and builds UserDataExport object
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { exportUserData } from '@/lib/utils/data-export';
import type { User, Session, Assessment, Achievement, SkillProgress } from '@/lib/db/schema';

// Mock Dexie database
vi.mock('@/lib/db', () => ({
  db: {
    users: {
      get: vi.fn(),
    },
    sessions: {
      where: vi.fn(() => ({
        equals: vi.fn(() => ({
          toArray: vi.fn(),
        })),
      })),
    },
    assessments: {
      where: vi.fn(() => ({
        equals: vi.fn(() => ({
          toArray: vi.fn(),
        })),
      })),
    },
    progress: {
      where: vi.fn(() => ({
        equals: vi.fn(() => ({
          toArray: vi.fn(),
        })),
      })),
    },
    achievements: {
      where: vi.fn(() => ({
        equals: vi.fn(() => ({
          toArray: vi.fn(),
        })),
      })),
    },
  },
}));

// Mock Zustand stores
vi.mock('@/lib/stores/gamification-store', () => ({
  useGamificationStore: {
    getState: vi.fn(() => ({
      xp: 450,
      level: 12,
      currentStreak: 7,
      longestStreak: 14,
      lastTrainingDate: new Date('2026-01-13T18:30:00.000Z'),
    })),
  },
}));

vi.mock('@/lib/stores/settings-store', () => ({
  useSettingsStore: {
    getState: vi.fn(() => ({
      soundEnabled: true,
      defaultDifficulty: 'medium',
      theme: 'dark',
      colorBlindMode: 'none',
    })),
  },
}));

describe('exportUserData', () => {
  const mockUserId = 'user-abc123';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  /**
   * AC-6.7.2: Export structure matches UserDataExport interface
   */
  it('should export data matching UserDataExport interface structure', async () => {
    // GIVEN: User with basic profile
    const mockUser: User = {
      id: mockUserId,
      email: 'andrew@example.com',
      displayName: 'Andrew',
      createdAt: new Date('2025-11-28T10:00:00.000Z'),
      lastSyncedAt: new Date('2026-01-14T10:00:00.000Z'),
    };

    const { db } = await import('@/lib/db');
    vi.mocked(db.users.get).mockResolvedValue(mockUser);
    vi.mocked(db.sessions.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.assessments.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.progress.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.achievements.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);

    // WHEN: Exporting user data
    const exportData = await exportUserData(mockUserId);

    // THEN: Should match UserDataExport interface
    expect(exportData).toHaveProperty('exportVersion');
    expect(exportData).toHaveProperty('exportDate');
    expect(exportData).toHaveProperty('recordCounts');
    expect(exportData).toHaveProperty('user');
    expect(exportData).toHaveProperty('gamification');
    expect(exportData).toHaveProperty('sessions');
    expect(exportData).toHaveProperty('skillProgress');
    expect(exportData).toHaveProperty('assessments');
    expect(exportData).toHaveProperty('achievements');
    expect(exportData).toHaveProperty('settings');
  });

  /**
   * AC-6.7.6: exportVersion should be "1.0"
   */
  it('should set exportVersion to "1.0"', async () => {
    // GIVEN: User data
    const mockUser: User = {
      id: mockUserId,
      email: 'test@example.com',
      displayName: 'Test User',
      createdAt: new Date(),
      lastSyncedAt: null,
    };

    const { db } = await import('@/lib/db');
    vi.mocked(db.users.get).mockResolvedValue(mockUser);
    vi.mocked(db.sessions.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.assessments.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.progress.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.achievements.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);

    // WHEN: Exporting data
    const exportData = await exportUserData(mockUserId);

    // THEN: exportVersion should be "1.0"
    expect(exportData.exportVersion).toBe('1.0');
  });

  /**
   * AC-6.7.6: exportDate should be valid ISO 8601
   */
  it('should set exportDate to valid ISO 8601 timestamp', async () => {
    // GIVEN: User data
    const mockUser: User = {
      id: mockUserId,
      email: 'test@example.com',
      displayName: 'Test User',
      createdAt: new Date(),
      lastSyncedAt: null,
    };

    const { db } = await import('@/lib/db');
    vi.mocked(db.users.get).mockResolvedValue(mockUser);
    vi.mocked(db.sessions.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.assessments.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.progress.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.achievements.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);

    // WHEN: Exporting data
    const exportData = await exportUserData(mockUserId);

    // THEN: exportDate should be valid ISO 8601
    expect(exportData.exportDate).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);

    // AND: Should be recent (within last minute)
    const exportDate = new Date(exportData.exportDate);
    const now = new Date();
    const timeDiff = now.getTime() - exportDate.getTime();
    expect(timeDiff).toBeLessThan(60000);
  });

  /**
   * AC-6.7.6: recordCounts should match actual data
   */
  it('should calculate recordCounts correctly', async () => {
    // GIVEN: User with 10 sessions, 2 assessments, 8 progress records, 5 achievements
    const mockUser: User = {
      id: mockUserId,
      email: 'test@example.com',
      displayName: 'Test User',
      createdAt: new Date(),
      lastSyncedAt: null,
    };

    const mockSessions: Session[] = Array.from({ length: 10 }, (_, i) => ({
      id: `session-${i}`,
      userId: mockUserId,
      moduleId: 'test-module',
      skillId: 'test-skill',
      difficulty: 'medium' as const,
      startedAt: new Date(),
      completedAt: new Date(),
      status: 'completed' as const,
      durationMs: 60000,
      score: 75,
      rounds: [],
      xpEarned: 35,
      synced: false,
    }));

    const mockAssessments: Assessment[] = Array.from({ length: 2 }, (_, i) => ({
      id: `assessment-${i}`,
      userId: mockUserId,
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores: { 'pattern-recognition': 85 },
      weakestSkills: [],
      synced: false,
    }));

    const mockProgress: SkillProgress[] = Array.from({ length: 8 }, (_, i) => ({
      id: `progress-${i}`,
      userId: mockUserId,
      skillId: `skill-${i}`,
      level: 5,
      sessionsCompleted: 10,
      lastTrainedAt: new Date(),
      recordedAt: new Date(),
      synced: false,
    }));

    const mockAchievements: Achievement[] = Array.from({ length: 5 }, (_, i) => ({
      id: `achievement-${i}`,
      userId: mockUserId,
      achievementId: `ach-${i}`,
      earnedAt: new Date(),
      synced: false,
    }));

    const { db } = await import('@/lib/db');
    vi.mocked(db.users.get).mockResolvedValue(mockUser);
    vi.mocked(db.sessions.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue(mockSessions),
      }),
    } as any);
    vi.mocked(db.assessments.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue(mockAssessments),
      }),
    } as any);
    vi.mocked(db.progress.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue(mockProgress),
      }),
    } as any);
    vi.mocked(db.achievements.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue(mockAchievements),
      }),
    } as any);

    // WHEN: Exporting data
    const exportData = await exportUserData(mockUserId);

    // THEN: recordCounts should match array lengths
    expect(exportData.recordCounts.sessions).toBe(10);
    expect(exportData.recordCounts.assessments).toBe(2);
    expect(exportData.recordCounts.skillProgress).toBe(8);
    expect(exportData.recordCounts.achievements).toBe(5);
  });

  /**
   * AC-6.7.4: All dates converted to ISO 8601 strings
   */
  it('should convert all Date objects to ISO 8601 strings', async () => {
    // GIVEN: User with date fields
    const mockUser: User = {
      id: mockUserId,
      email: 'test@example.com',
      displayName: 'Test User',
      createdAt: new Date('2025-11-28T10:00:00.000Z'),
      lastSyncedAt: new Date('2026-01-14T10:00:00.000Z'),
    };

    const { db } = await import('@/lib/db');
    vi.mocked(db.users.get).mockResolvedValue(mockUser);
    vi.mocked(db.sessions.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.assessments.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.progress.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.achievements.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);

    // WHEN: Exporting data
    const exportData = await exportUserData(mockUserId);

    // THEN: user.createdAt should be ISO 8601 string, not Date object
    expect(typeof exportData.user.createdAt).toBe('string');
    expect(exportData.user.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);

    // AND: gamification.lastTrainingDate should be ISO 8601 string
    expect(typeof exportData.gamification.lastTrainingDate).toBe('string');
  });

  /**
   * AC-6.7.2: Handle empty data (new user)
   */
  it('should handle export with no training data', async () => {
    // GIVEN: New user with no sessions, assessments, achievements
    const mockUser: User = {
      id: mockUserId,
      email: 'newuser@example.com',
      displayName: 'New User',
      createdAt: new Date(),
      lastSyncedAt: null,
    };

    const { db } = await import('@/lib/db');
    vi.mocked(db.users.get).mockResolvedValue(mockUser);
    vi.mocked(db.sessions.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.assessments.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.progress.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.achievements.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);

    // WHEN: Exporting data
    const exportData = await exportUserData(mockUserId);

    // THEN: Export should succeed
    expect(exportData.exportVersion).toBe('1.0');

    // AND: Arrays should be empty
    expect(exportData.sessions).toEqual([]);
    expect(exportData.assessments).toEqual([]);
    expect(exportData.skillProgress).toEqual([]);
    expect(exportData.achievements).toEqual([]);

    // AND: recordCounts should be 0
    expect(exportData.recordCounts.sessions).toBe(0);
    expect(exportData.recordCounts.assessments).toBe(0);
    expect(exportData.recordCounts.skillProgress).toBe(0);
    expect(exportData.recordCounts.achievements).toBe(0);
  });

  /**
   * AC-6.7.2: Handle null user profile fields
   */
  it('should handle null email and displayName', async () => {
    // GIVEN: User with null email and displayName (guest user scenario)
    const mockUser: User = {
      id: mockUserId,
      email: null as any,
      displayName: null as any,
      createdAt: new Date(),
      lastSyncedAt: null,
      isGuest: true,
    };

    const { db } = await import('@/lib/db');
    vi.mocked(db.users.get).mockResolvedValue(mockUser);
    vi.mocked(db.sessions.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.assessments.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.progress.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.achievements.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);

    // WHEN: Exporting data
    const exportData = await exportUserData(mockUserId);

    // THEN: Export should succeed
    expect(exportData.exportVersion).toBe('1.0');

    // AND: Null values should be preserved
    expect(exportData.user.email).toBeNull();
    expect(exportData.user.displayName).toBeNull();
  });

  /**
   * Error handling: Dexie query failure
   */
  it('should throw descriptive error if Dexie query fails', async () => {
    // GIVEN: Dexie query throws error
    const { db } = await import('@/lib/db');
    vi.mocked(db.users.get).mockRejectedValue(new Error('Database connection failed'));

    // WHEN: Exporting data
    // THEN: Should throw with descriptive error
    await expect(exportUserData(mockUserId)).rejects.toThrow(/Database connection failed/);
  });

  /**
   * Error handling: User not found
   */
  it('should throw error if user not found', async () => {
    // GIVEN: User does not exist
    const { db } = await import('@/lib/db');
    vi.mocked(db.users.get).mockResolvedValue(undefined);

    // WHEN: Exporting data
    // THEN: Should throw error
    await expect(exportUserData(mockUserId)).rejects.toThrow(/User not found/i);
  });

  /**
   * AC-6.7.2: Include gamification state from store
   */
  it('should include gamification state from useGamificationStore', async () => {
    // GIVEN: User with gamification data in store
    const mockUser: User = {
      id: mockUserId,
      email: 'test@example.com',
      displayName: 'Test User',
      createdAt: new Date(),
      lastSyncedAt: null,
    };

    const { db } = await import('@/lib/db');
    vi.mocked(db.users.get).mockResolvedValue(mockUser);
    vi.mocked(db.sessions.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.assessments.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.progress.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.achievements.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);

    // WHEN: Exporting data
    const exportData = await exportUserData(mockUserId);

    // THEN: Gamification data should match store state
    expect(exportData.gamification.xp).toBe(450);
    expect(exportData.gamification.level).toBe(12);
    expect(exportData.gamification.currentStreak).toBe(7);
    expect(exportData.gamification.longestStreak).toBe(14);
  });

  /**
   * AC-6.7.2: Include settings from store
   */
  it('should include settings from useSettingsStore', async () => {
    // GIVEN: User with settings in store
    const mockUser: User = {
      id: mockUserId,
      email: 'test@example.com',
      displayName: 'Test User',
      createdAt: new Date(),
      lastSyncedAt: null,
    };

    const { db } = await import('@/lib/db');
    vi.mocked(db.users.get).mockResolvedValue(mockUser);
    vi.mocked(db.sessions.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.assessments.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.progress.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);
    vi.mocked(db.achievements.where).mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue([]),
      }),
    } as any);

    // WHEN: Exporting data
    const exportData = await exportUserData(mockUserId);

    // THEN: Settings should match store state
    expect(exportData.settings.soundEnabled).toBe(true);
    expect(exportData.settings.defaultDifficulty).toBe('medium');
    expect(exportData.settings.theme).toBe('dark');
    expect(exportData.settings.colorBlindMode).toBe('none');
  });
});
