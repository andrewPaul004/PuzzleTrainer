/**
 * Achievement Definitions
 * Story 7.4: Achievement Definitions (validated & extended from Story 7.3)
 *
 * Comprehensive achievement catalog with 20 achievements across 5 categories:
 * - Training: Session milestone achievements (4)
 * - Streaks: Consecutive training day achievements (3)
 * - Skills: Module mastery achievements (5)
 * - Performance: Exceptional result achievements (3)
 * - Levels: XP progression achievements (5)
 *
 * Distribution:
 * - Common: 3 achievements (15%)
 * - Rare: 6 achievements (30%)
 * - Epic: 8 achievements (40%)
 * - Legendary: 3 achievements (15%)
 * - Hidden: 3 achievements (secret)
 *
 * @see AC-7.4.1 through AC-7.4.8
 */

import type {
  AchievementDefinition,
  AchievementCategory,
  AchievementRarity,
} from '@/types/gamification';

// Re-export types for convenience
export type {
  AchievementDefinition,
  AchievementCategory,
  AchievementRarity,
} from '@/types/gamification';

/**
 * Training Achievements (AC-7.4.1)
 * Based on total training sessions completed
 * Rarity scales with difficulty: common → rare → epic → legendary
 */
export const TRAINING_ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first-steps',
    name: 'First Steps',
    description: 'Complete your first training session',
    category: 'training',
    iconName: 'Footprints',
    criteria: {
      type: 'session_count',
      target: 1,
    },
    rarity: 'common',
    hidden: false,
  },
  {
    id: 'dedicated-trainer',
    name: 'Dedicated Trainer',
    description: 'Complete 10 training sessions',
    category: 'training',
    iconName: 'Dumbbell',
    criteria: {
      type: 'session_count',
      target: 10,
    },
    rarity: 'rare',
    hidden: false,
  },
  {
    id: 'training-veteran',
    name: 'Training Veteran',
    description: 'Complete 50 training sessions',
    category: 'training',
    iconName: 'Medal',
    criteria: {
      type: 'session_count',
      target: 50,
    },
    rarity: 'epic',
    hidden: false,
  },
  {
    id: 'training-master',
    name: 'Training Master',
    description: 'Complete 100 training sessions',
    category: 'training',
    iconName: 'Crown',
    criteria: {
      type: 'session_count',
      target: 100,
    },
    rarity: 'legendary',
    hidden: true, // Secret: 100 sessions is a distant aspirational goal that feels like a major milestone when discovered. Kept hidden to create surprise and delight when earned, reinforcing long-term engagement.
  },
];

/**
 * Streak Achievements (AC-7.4.2)
 * Based on consecutive training days
 * Rarity scales with streak length: common (7) → epic (30) → legendary (100)
 */
export const STREAK_ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'week-warrior',
    name: 'Week Warrior',
    description: 'Maintain a 7-day training streak',
    category: 'streak',
    iconName: 'Flame',
    criteria: {
      type: 'streak',
      target: 7,
    },
    rarity: 'common',
    hidden: false,
  },
  {
    id: 'monthly-dedication',
    name: 'Monthly Dedication',
    description: 'Maintain a 30-day training streak',
    category: 'streak',
    iconName: 'Flame',
    criteria: {
      type: 'streak',
      target: 30,
    },
    rarity: 'epic', // Fixed: was 'rare', should be 'epic' per AC-7.4.2
    hidden: false,
  },
  {
    id: 'unstoppable',
    name: 'Unstoppable',
    description: 'Maintain a 100-day training streak',
    category: 'streak',
    iconName: 'Flame',
    criteria: {
      type: 'streak',
      target: 100,
    },
    rarity: 'legendary', // Fixed: was 'epic', should be 'legendary' per AC-7.4.2
    hidden: true, // Secret: 100-day streak is an extraordinary achievement that few will reach. Hidden to create a legendary "wow" moment when unlocked, rewarding exceptional dedication without creating pressure.
  },
];

/**
 * Skill Achievements (AC-7.4.3)
 * Based on skill-specific level milestones
 * Each of the 4 MVP skills has a level 25 mastery achievement (rare)
 * Plus Well-Rounded for achieving level 10 in all skills (epic)
 */
export const SKILL_ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'pattern-pro',
    name: 'Pattern Pro',
    description: 'Reach level 25 in Pattern Recognition',
    category: 'skill',
    iconName: 'Puzzle',
    criteria: {
      type: 'skill_level',
      target: 25,
      skillId: 'pattern-recognition',
    },
    rarity: 'rare',
    hidden: false,
  },
  {
    id: 'color-connoisseur',
    name: 'Color Connoisseur',
    description: 'Reach level 25 in Color Discrimination',
    category: 'skill',
    iconName: 'Palette',
    criteria: {
      type: 'skill_level',
      target: 25,
      skillId: 'color-discrimination',
    },
    rarity: 'rare',
    hidden: false,
  },
  {
    id: 'rotation-ruler',
    name: 'Rotation Ruler',
    description: 'Reach level 25 in Mental Rotation',
    category: 'skill',
    iconName: 'RotateCw',
    criteria: {
      type: 'skill_level',
      target: 25,
      skillId: 'mental-rotation',
    },
    rarity: 'rare',
    hidden: false,
  },
  {
    id: 'search-specialist',
    name: 'Search Specialist',
    description: 'Reach level 25 in Visual Search',
    category: 'skill',
    iconName: 'Search',
    criteria: {
      type: 'skill_level',
      target: 25,
      skillId: 'visual-search',
    },
    rarity: 'rare',
    hidden: false,
  },
  {
    id: 'well-rounded',
    name: 'Well-Rounded',
    description: 'Reach level 10 in all 4 skills',
    category: 'skill',
    iconName: 'Target',
    criteria: {
      type: 'custom',
      condition: 'all_skills_level_10',
    },
    rarity: 'epic',
    hidden: false,
  },
];

/**
 * Performance Achievements (AC-7.4.4)
 * Based on session performance metrics
 * These are challenging achievements requiring exceptional play
 * All are epic rarity or higher
 */
export const PERFORMANCE_ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'perfect-session',
    name: 'Perfect Session',
    description: 'Achieve 100% score on a training session',
    category: 'performance',
    iconName: 'Star',
    criteria: {
      type: 'perfect_score',
      target: 100,
    },
    rarity: 'epic', // Fixed: was 'rare', should be 'epic' per AC-7.4.4
    hidden: false,
  },
  {
    id: 'speed-demon',
    name: 'Speed Demon',
    description: 'Average response time under 1 second',
    category: 'performance',
    iconName: 'Zap',
    criteria: {
      type: 'custom',
      condition: 'response_time_under_1000ms',
    },
    rarity: 'epic',
    hidden: true, // Secret: Average response time <1s is rare and happens organically for naturally fast players. Hidden to create a pleasant surprise rather than a target to chase, since rushing can hurt accuracy.
  },
  {
    id: 'consistency-king',
    name: 'Consistency King',
    description: 'Score 80% or higher on 5 sessions in a row',
    category: 'performance',
    iconName: 'TrendingUp',
    criteria: {
      type: 'custom',
      condition: '5_consecutive_sessions_80_percent',
    },
    rarity: 'epic',
    hidden: false,
  },
];

/**
 * Level Achievements (AC-7.4.5)
 * Based on overall XP level milestones
 * Rarity increases with level: common (5) → rare (10) → epic (25, 50) → legendary (100)
 */
export const LEVEL_ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'rising-star',
    name: 'Rising Star',
    description: 'Reach level 5',
    category: 'level',
    iconName: 'Sparkles',
    criteria: {
      type: 'level',
      target: 5,
    },
    rarity: 'common',
    hidden: false,
  },
  {
    id: 'intermediate',
    name: 'Intermediate',
    description: 'Reach level 10',
    category: 'level',
    iconName: 'Award',
    criteria: {
      type: 'level',
      target: 10,
    },
    rarity: 'rare',
    hidden: false,
  },
  {
    id: 'advanced',
    name: 'Advanced',
    description: 'Reach level 25',
    category: 'level',
    iconName: 'Trophy',
    criteria: {
      type: 'level',
      target: 25,
    },
    rarity: 'epic',
    hidden: false,
  },
  {
    id: 'expert',
    name: 'Expert',
    description: 'Reach level 50',
    category: 'level',
    iconName: 'Gem',
    criteria: {
      type: 'level',
      target: 50,
    },
    rarity: 'epic',
    hidden: false,
  },
  {
    id: 'master',
    name: 'Master',
    description: 'Reach level 100',
    category: 'level',
    iconName: 'Crown',
    criteria: {
      type: 'level',
      target: 100,
    },
    rarity: 'legendary',
    hidden: false,
  },
];

/**
 * All Achievement Definitions
 * Combined array of all achievements (20 total)
 */
export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  ...TRAINING_ACHIEVEMENTS,
  ...STREAK_ACHIEVEMENTS,
  ...SKILL_ACHIEVEMENTS,
  ...PERFORMANCE_ACHIEVEMENTS,
  ...LEVEL_ACHIEVEMENTS,
];

/**
 * Get achievement definition by ID (Story 7.3)
 *
 * @param id - Achievement ID (e.g., 'first-steps')
 * @returns Achievement definition or undefined if not found
 *
 * @example
 * ```ts
 * const achievement = getAchievementDefinition('first-steps');
 * console.log(achievement?.name); // 'First Steps'
 * ```
 */
export function getAchievementDefinition(id: string): AchievementDefinition | undefined {
  return ACHIEVEMENT_DEFINITIONS.find((a) => a.id === id);
}

/**
 * Get all achievements in a specific category (Story 7.4, AC-7.4.6)
 *
 * @param category - Achievement category ('training', 'streak', 'skill', 'performance', 'level')
 * @returns Array of achievement definitions in that category
 *
 * @example
 * ```ts
 * const trainingAchievements = getAchievementsByCategory('training');
 * console.log(trainingAchievements.length); // 4
 * trainingAchievements.forEach(a => console.log(a.name));
 * // First Steps, Dedicated Trainer, Training Veteran, Training Master
 * ```
 */
export function getAchievementsByCategory(category: AchievementCategory): AchievementDefinition[] {
  return ACHIEVEMENT_DEFINITIONS.filter((a) => a.category === category);
}

/**
 * Get all achievements with a specific rarity (Story 7.4, AC-7.4.6)
 *
 * @param rarity - Achievement rarity ('common', 'rare', 'epic', 'legendary')
 * @returns Array of achievement definitions with that rarity
 *
 * @example
 * ```ts
 * const legendaryAchievements = getAchievementsByRarity('legendary');
 * console.log(legendaryAchievements.length); // 3
 * legendaryAchievements.forEach(a => console.log(a.name));
 * // Training Master, Unstoppable, Master
 * ```
 */
export function getAchievementsByRarity(rarity: AchievementRarity): AchievementDefinition[] {
  return ACHIEVEMENT_DEFINITIONS.filter((a) => a.rarity === rarity);
}

/**
 * Get all visible (non-hidden) achievements (Story 7.4, AC-7.4.8)
 *
 * Hidden achievements are secret achievements that should not be displayed
 * in achievement galleries or lists until they are earned.
 *
 * @returns Array of visible achievement definitions (hidden: false)
 *
 * @example
 * ```ts
 * const visibleAchievements = getVisibleAchievements();
 * // Returns all achievements except hidden ones
 * // Hidden: Training Master, Unstoppable, Speed Demon
 * console.log(visibleAchievements.length); // 17 (out of 20 total)
 * ```
 */
export function getVisibleAchievements(): AchievementDefinition[] {
  return ACHIEVEMENT_DEFINITIONS.filter((a) => !a.hidden);
}
