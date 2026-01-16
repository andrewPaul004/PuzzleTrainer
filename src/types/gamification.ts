/**
 * Gamification Types
 * Story 7.4: Achievement Definitions (extended from Story 7.3)
 * TypeScript interfaces for achievement system
 */

/**
 * Achievement Category
 * Organizes achievements into logical groups
 */
export type AchievementCategory = 'training' | 'streak' | 'skill' | 'performance' | 'level';

/**
 * Achievement Rarity
 * Indicates difficulty and value of achievements
 */
export type AchievementRarity = 'common' | 'rare' | 'epic' | 'legendary';

/**
 * AchievementDefinition (Static)
 * Defines the structure of an achievement definition
 * These are static constants that define what achievements exist
 */
export interface AchievementDefinition {
  /** Unique identifier for the achievement (e.g., 'first-steps') */
  id: string;
  /** Display name (e.g., 'First Steps') */
  name: string;
  /** Short description of what unlocks this achievement */
  description: string;
  /** Category of achievement (training, streak, skill, performance, level) */
  category: AchievementCategory;
  /** Icon identifier (lucide-react icon name or emoji) */
  iconName: string;
  /** Achievement criteria */
  criteria: {
    /** Type of criteria to check */
    type: 'session_count' | 'streak' | 'level' | 'skill_level' | 'perfect_score' | 'custom';
    /** Target value (e.g., 10 for '10 sessions') */
    target?: number;
    /** Custom condition string for complex criteria */
    condition?: string;
    /** Skill ID for skill-specific achievements */
    skillId?: string;
  };
  /** Rarity tier of the achievement */
  rarity: AchievementRarity;
  /** Secret achievements are hidden until earned */
  hidden: boolean;
}

/**
 * Achievement (User-earned record)
 * This interface is defined in src/lib/db/schema.ts
 * Documented here for reference:
 *
 * interface Achievement {
 *   id: string;           // UUID
 *   userId: string;       // Current user ID
 *   achievementId: string; // References AchievementDefinition.id
 *   earnedAt: Date;       // ISO 8601 timestamp
 *   synced: boolean;      // false initially, true after Supabase sync
 * }
 */

/**
 * AchievementCheckContext
 * Context data passed to achievement checker
 * Contains relevant user stats for criteria evaluation
 */
export interface AchievementCheckContext {
  /** Total number of training sessions completed */
  sessionCount?: number;
  /** Score from the just-completed session (0-100) */
  score?: number;
  /** Average response time in ms from the just-completed session */
  responseTime?: number;
  /** Current consecutive training days streak */
  currentStreak?: number;
  /** Longest streak ever achieved */
  longestStreak?: number;
  /** Current overall level */
  currentLevel?: number;
  /** Skill-specific levels (skillId -> level) */
  skillLevels?: Record<string, number>;
}
