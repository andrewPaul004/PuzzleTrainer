/**
 * Data Export Utility
 * Story 6.7: Data Export
 * Exports all user training data as structured JSON for backup and analysis
 */

import { db } from '@/lib/db';
import type {
  User,
  Session,
  Assessment,
  SkillProgress,
  Achievement,
} from '@/lib/db/schema';
import { useGamificationStore } from '@/lib/stores/gamification-store';
import { useSettingsStore } from '@/lib/stores/settings-store';

/**
 * UserDataExport Interface
 * Complete export schema (v1.0) for all user training data
 * Follows tech spec from tech-spec-epic-6.md:177-198
 */
export interface UserDataExport {
  /** Export schema version for future migrations */
  exportVersion: string; // "1.0"
  /** ISO 8601 timestamp of when export was created */
  exportDate: string;
  /** Record counts for data completeness verification */
  recordCounts: {
    sessions: number;
    assessments: number;
    skillProgress: number;
    achievements: number;
  };
  /** User profile information */
  user: {
    id: string;
    email: string | null;
    displayName: string | null;
    createdAt: string; // ISO 8601
  };
  /** Gamification state (XP, level, streaks) */
  gamification: {
    xp: number;
    level: number;
    currentStreak: number;
    longestStreak: number;
    lastTrainingDate: string | null; // ISO 8601
  };
  /** All training sessions with round-by-round results */
  sessions: Session[];
  /** Per-skill progression tracking */
  skillProgress: SkillProgress[];
  /** Skill assessments and results */
  assessments: Assessment[];
  /** Earned achievements */
  achievements: Achievement[];
  /** User preference settings */
  settings: {
    soundEnabled: boolean;
    defaultDifficulty: string;
    theme: string;
    colorBlindMode: string;
  };
}

/**
 * Export all user training data from local Dexie database
 *
 * Offline-first: Queries Dexie exclusively, no network calls.
 * All Date objects converted to ISO 8601 strings for JSON serialization.
 *
 * @param userId - User ID to export data for
 * @returns Promise<UserDataExport> - Complete user data export object
 * @throws Error if user not found or database query fails
 *
 * @example
 * ```ts
 * try {
 *   const exportData = await exportUserData('user-abc123');
 *   console.log(exportData.recordCounts); // { sessions: 42, assessments: 3, ... }
 * } catch (error) {
 *   console.error('Export failed:', error);
 * }
 * ```
 */
export async function exportUserData(userId: string): Promise<UserDataExport> {
  try {
    // 1. Query user profile from Dexie
    const user = await db.users.get(userId);
    if (!user) {
      throw new Error(`User not found: ${userId}`);
    }

    // 2. Get gamification state from store
    const gamificationState = useGamificationStore.getState();

    // 3. Query all user data from Dexie tables
    const sessions = await db.sessions.where('userId').equals(userId).toArray();
    const skillProgress = await db.progress.where('userId').equals(userId).toArray();
    const assessments = await db.assessments.where('userId').equals(userId).toArray();
    const achievements = await db.achievements.where('userId').equals(userId).toArray();

    // 4. Get settings from store
    const settingsState = useSettingsStore.getState();

    // 5. Build UserDataExport object with metadata
    const exportData: UserDataExport = {
      exportVersion: '1.0',
      exportDate: new Date().toISOString(),
      recordCounts: {
        sessions: sessions.length,
        assessments: assessments.length,
        skillProgress: skillProgress.length,
        achievements: achievements.length,
      },
      user: {
        id: user.id,
        email: user.email ?? null,
        displayName: user.displayName ?? null,
        createdAt: user.createdAt.toISOString(),
      },
      gamification: {
        xp: gamificationState.xp,
        level: gamificationState.level,
        currentStreak: gamificationState.currentStreak,
        longestStreak: gamificationState.longestStreak,
        lastTrainingDate: gamificationState.lastTrainingDate
          ? gamificationState.lastTrainingDate.toISOString()
          : null,
      },
      sessions: serializeSessions(sessions),
      skillProgress: serializeSkillProgress(skillProgress),
      assessments: serializeAssessments(assessments),
      achievements: serializeAchievements(achievements),
      settings: {
        soundEnabled: settingsState.soundEnabled,
        defaultDifficulty: settingsState.defaultDifficulty,
        theme: settingsState.theme,
        colorBlindMode: settingsState.colorBlindMode,
      },
    };

    return exportData;
  } catch (error) {
    // Re-throw with descriptive error message
    if (error instanceof Error) {
      throw new Error(`Data export failed: ${error.message}`);
    }
    throw new Error('Data export failed: Unknown error');
  }
}

/**
 * Serialize Session objects (convert Date fields to ISO 8601 strings)
 * @internal
 */
function serializeSessions(sessions: Session[]): Session[] {
  return sessions.map((session) => ({
    ...session,
    startedAt: session.startedAt.toISOString() as any,
    completedAt: session.completedAt?.toISOString() as any,
    rounds: session.rounds.map((round) => ({
      ...round,
      timestamp: round.timestamp.toISOString() as any,
    })),
  }));
}

/**
 * Serialize SkillProgress objects (convert Date fields to ISO 8601 strings)
 * @internal
 */
function serializeSkillProgress(progress: SkillProgress[]): SkillProgress[] {
  return progress.map((p) => ({
    ...p,
    lastTrainedAt: p.lastTrainedAt.toISOString() as any,
    recordedAt: p.recordedAt.toISOString() as any,
  }));
}

/**
 * Serialize Assessment objects (convert Date fields to ISO 8601 strings)
 * @internal
 */
function serializeAssessments(assessments: Assessment[]): Assessment[] {
  return assessments.map((assessment) => ({
    ...assessment,
    startedAt: assessment.startedAt.toISOString() as any,
    completedAt: assessment.completedAt?.toISOString() as any,
  }));
}

/**
 * Serialize Achievement objects (convert Date fields to ISO 8601 strings)
 * @internal
 */
function serializeAchievements(achievements: Achievement[]): Achievement[] {
  return achievements.map((achievement) => ({
    ...achievement,
    earnedAt: achievement.earnedAt.toISOString() as any,
  }));
}
