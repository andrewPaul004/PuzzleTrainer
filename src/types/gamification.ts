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

/**
 * Challenge Type
 * Story 7.6: Daily Challenges
 * Four types of daily challenges with different objectives
 */
export type ChallengeType =
  | 'complete_sessions'  // Complete X training sessions today
  | 'score_threshold'    // Score Y% or higher on a session
  | 'train_skill'        // Complete a specific module session
  | 'streak_maintain';   // Maintain your training streak (any session)

/**
 * Difficulty Tier
 * Story 7.6: Daily Challenges
 * Three tiers based on user level and average score
 */
export type DifficultyTier = 'beginner' | 'intermediate' | 'advanced';

/**
 * DailyChallenge
 * Story 7.6: Daily Challenges
 * Represents a daily challenge for a specific user and date
 * Stored in Dexie dailyChallenges table
 */
export interface DailyChallenge {
  /** Unique identifier (generated from date + userId hash) */
  id: string;
  /** Challenge date in YYYY-MM-DD format (user's local timezone) */
  date: string;
  /** User ID this challenge belongs to */
  userId: string;
  /** Type of challenge */
  type: ChallengeType;
  /** Challenge target (varies by type) */
  target: {
    /** For train_skill: module to train */
    moduleId?: string;
    /** For complete_sessions: number of sessions to complete */
    count?: number;
    /** For score_threshold: minimum score percentage (70-90) */
    scorePercent?: number;
  };
  /** Bonus XP awarded on completion (25-50 based on difficulty) */
  bonusXP: number;
  /** Whether challenge has been completed */
  completed: boolean;
  /** Current progress (0-target for count-based, 0/100 for others) */
  progress: number;
  /** Timestamp when challenge was completed */
  completedAt?: Date;
  /** Synced to Supabase */
  synced?: boolean;
}
