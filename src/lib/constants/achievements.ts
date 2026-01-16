/**
 * Achievement Definitions
 * Story 7.3: Achievement System Core
 * Defines all static achievement definitions across categories
 */

import type { AchievementDefinition } from '@/types/gamification';

// Re-export AchievementDefinition for convenience
export type { AchievementDefinition } from '@/types/gamification';

/**
 * Training Achievements
 * Based on total training sessions completed
 */
export const TRAINING_ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first-steps',
    name: 'First Steps',
    description: 'Complete your first training session',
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
    iconName: 'Crown',
    criteria: {
      type: 'session_count',
      target: 100,
    },
    rarity: 'legendary',
    hidden: false,
  },
];

/**
 * Streak Achievements
 * Based on consecutive training days
 */
export const STREAK_ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'week-warrior',
    name: 'Week Warrior',
    description: 'Maintain a 7-day training streak',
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
    iconName: 'Flame',
    criteria: {
      type: 'streak',
      target: 30,
    },
    rarity: 'rare',
    hidden: false,
  },
  {
    id: 'unstoppable',
    name: 'Unstoppable',
    description: 'Maintain a 100-day training streak',
    iconName: 'Flame',
    criteria: {
      type: 'streak',
      target: 100,
    },
    rarity: 'epic',
    hidden: false,
  },
];

/**
 * Skill Achievements
 * Based on skill-specific level milestones
 */
export const SKILL_ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'pattern-pro',
    name: 'Pattern Pro',
    description: 'Reach level 25 in Pattern Recognition',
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
 * Performance Achievements
 * Based on session performance metrics
 */
export const PERFORMANCE_ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'perfect-session',
    name: 'Perfect Session',
    description: 'Achieve 100% score on a training session',
    iconName: 'Star',
    criteria: {
      type: 'perfect_score',
      target: 100,
    },
    rarity: 'rare',
    hidden: false,
  },
  {
    id: 'speed-demon',
    name: 'Speed Demon',
    description: 'Average response time under 1 second',
    iconName: 'Zap',
    criteria: {
      type: 'custom',
      condition: 'response_time_under_1000ms',
    },
    rarity: 'epic',
    hidden: false,
  },
  {
    id: 'consistency-king',
    name: 'Consistency King',
    description: 'Score 80% or higher on 5 sessions in a row',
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
 * Level Achievements
 * Based on overall XP level milestones
 */
export const LEVEL_ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'rising-star',
    name: 'Rising Star',
    description: 'Reach level 5',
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
 * Get achievement definition by ID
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
