/**
 * Achievement Factory
 *
 * Factory functions for generating test achievement data using faker.
 * Supports creating single achievements, bulk achievements, and achievements
 * for specific scenarios (session count, streak, level, performance).
 *
 * Story 7.3 - Test Data Infrastructure
 */

import { faker } from '@faker-js/faker';

/**
 * Achievement interface for test data
 */
export interface Achievement {
  id: string;
  userId: string;
  achievementId: string;
  earnedAt: Date;
  synced: boolean;
}

/**
 * Achievement Definition interface
 */
export interface AchievementDefinition {
  id: string;
  name: string;
  description: string;
  iconName: string;
  criteria: {
    type: 'session_count' | 'streak' | 'level' | 'skill_level' | 'perfect_score' | 'custom';
    target?: number;
    condition?: string;
  };
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  hidden: boolean;
}

/**
 * Create a single achievement with optional overrides
 *
 * @param overrides - Partial achievement object to override defaults
 * @returns Achievement object
 *
 * @example
 * ```typescript
 * const achievement = createAchievement({ achievementId: 'first-steps' });
 * const syncedAchievement = createAchievement({ synced: true });
 * ```
 */
export const createAchievement = (overrides: Partial<Achievement> = {}): Achievement => ({
  id: faker.string.uuid(),
  userId: faker.string.uuid(),
  achievementId: faker.helpers.arrayElement([
    'first-steps',
    'dedicated-trainer',
    'training-veteran',
    'training-master',
    'week-warrior',
    'monthly-dedication',
    'unstoppable',
    'rising-star',
    'intermediate',
    'advanced',
    'expert',
    'master',
    'perfect-session',
    'speed-demon',
    'consistency-king',
    'pattern-pro',
    'color-connoisseur',
    'rotation-ruler',
    'search-specialist',
    'well-rounded',
  ]),
  earnedAt: faker.date.recent({ days: 30 }),
  synced: faker.datatype.boolean(),
  ...overrides,
});

/**
 * Create multiple achievements
 *
 * @param count - Number of achievements to create
 * @param overrides - Partial achievement object applied to all
 * @returns Array of Achievement objects
 *
 * @example
 * ```typescript
 * const achievements = createAchievements(5);
 * const userAchievements = createAchievements(10, { userId: 'user-123' });
 * ```
 */
export const createAchievements = (
  count: number,
  overrides: Partial<Achievement> = {}
): Achievement[] => Array.from({ length: count }, () => createAchievement(overrides));

/**
 * Create achievement earned recently (within last 24 hours)
 *
 * @param overrides - Partial achievement object to override defaults
 * @returns Recent Achievement object
 *
 * @example
 * ```typescript
 * const recentAchievement = createRecentAchievement({ achievementId: 'first-steps' });
 * ```
 */
export const createRecentAchievement = (overrides: Partial<Achievement> = {}): Achievement =>
  createAchievement({
    earnedAt: faker.date.recent({ days: 1 }),
    synced: false, // Recently earned, not yet synced
    ...overrides,
  });

/**
 * Create achievement earned long ago (30-90 days)
 *
 * @param overrides - Partial achievement object to override defaults
 * @returns Old Achievement object
 *
 * @example
 * ```typescript
 * const oldAchievement = createOldAchievement({ achievementId: 'dedicated-trainer' });
 * ```
 */
export const createOldAchievement = (overrides: Partial<Achievement> = {}): Achievement =>
  createAchievement({
    earnedAt: faker.date.past({ years: 0.2 }), // ~2-3 months
    synced: true, // Old achievements should be synced
    ...overrides,
  });

/**
 * Create unsynced achievement (for offline testing)
 *
 * @param overrides - Partial achievement object to override defaults
 * @returns Unsynced Achievement object
 *
 * @example
 * ```typescript
 * const unsyncedAchievement = createUnsyncedAchievement({ userId: 'offline-user' });
 * ```
 */
export const createUnsyncedAchievement = (overrides: Partial<Achievement> = {}): Achievement =>
  createAchievement({
    synced: false,
    ...overrides,
  });

/**
 * Create synced achievement (already uploaded to cloud)
 *
 * @param overrides - Partial achievement object to override defaults
 * @returns Synced Achievement object
 *
 * @example
 * ```typescript
 * const syncedAchievement = createSyncedAchievement({ achievementId: 'week-warrior' });
 * ```
 */
export const createSyncedAchievement = (overrides: Partial<Achievement> = {}): Achievement =>
  createAchievement({
    synced: true,
    ...overrides,
  });

/**
 * Create achievement for specific milestone type
 *
 * @param type - Type of achievement ('session' | 'streak' | 'level' | 'performance' | 'skill')
 * @param overrides - Partial achievement object to override defaults
 * @returns Achievement object for specific milestone
 *
 * @example
 * ```typescript
 * const sessionAchievement = createAchievementForType('session'); // first-steps, dedicated-trainer, etc.
 * const streakAchievement = createAchievementForType('streak'); // week-warrior, monthly-dedication, etc.
 * ```
 */
export const createAchievementForType = (
  type: 'session' | 'streak' | 'level' | 'performance' | 'skill',
  overrides: Partial<Achievement> = {}
): Achievement => {
  const achievementsByType = {
    session: ['first-steps', 'dedicated-trainer', 'training-veteran', 'training-master'],
    streak: ['week-warrior', 'monthly-dedication', 'unstoppable'],
    level: ['rising-star', 'intermediate', 'advanced', 'expert', 'master'],
    performance: ['perfect-session', 'speed-demon', 'consistency-king'],
    skill: [
      'pattern-pro',
      'color-connoisseur',
      'rotation-ruler',
      'search-specialist',
      'well-rounded',
    ],
  };

  return createAchievement({
    achievementId: faker.helpers.arrayElement(achievementsByType[type]),
    ...overrides,
  });
};

/**
 * Create achievement definition (static metadata)
 *
 * @param overrides - Partial definition to override defaults
 * @returns AchievementDefinition object
 *
 * @example
 * ```typescript
 * const definition = createAchievementDefinition({
 *   id: 'first-steps',
 *   name: 'First Steps',
 *   criteria: { type: 'session_count', target: 1 }
 * });
 * ```
 */
export const createAchievementDefinition = (
  overrides: Partial<AchievementDefinition> = {}
): AchievementDefinition => ({
  id: faker.lorem.slug(),
  name: faker.commerce.productName(),
  description: faker.lorem.sentence(),
  iconName: faker.helpers.arrayElement([
    'trophy',
    'star',
    'medal',
    'award',
    'crown',
    'target',
    'zap',
    'flame',
  ]),
  criteria: {
    type: faker.helpers.arrayElement([
      'session_count',
      'streak',
      'level',
      'skill_level',
      'perfect_score',
      'custom',
    ]),
    target: faker.number.int({ min: 1, max: 100 }),
  },
  rarity: faker.helpers.arrayElement(['common', 'rare', 'epic', 'legendary']),
  hidden: faker.datatype.boolean({ probability: 0.1 }), // 10% hidden
  ...overrides,
});

/**
 * Create complete user achievement set (for dashboard tests)
 *
 * @param userId - User ID for all achievements
 * @param count - Number of achievements (default: random 3-10)
 * @returns Array of Achievement objects for the user
 *
 * @example
 * ```typescript
 * const userAchievements = createUserAchievementSet('user-123');
 * const specificSet = createUserAchievementSet('user-456', 5);
 * ```
 */
export const createUserAchievementSet = (
  userId: string,
  count: number = faker.number.int({ min: 3, max: 10 })
): Achievement[] => {
  const achievements: Achievement[] = [];
  const usedIds = new Set<string>();

  for (let i = 0; i < count; i++) {
    let achievementId: string;
    do {
      achievementId = faker.helpers.arrayElement([
        'first-steps',
        'dedicated-trainer',
        'week-warrior',
        'rising-star',
        'perfect-session',
        'pattern-pro',
        'color-connoisseur',
        'speed-demon',
        'intermediate',
        'training-veteran',
      ]);
    } while (usedIds.has(achievementId));

    usedIds.add(achievementId);

    achievements.push(
      createAchievement({
        userId,
        achievementId,
        earnedAt: faker.date.recent({ days: 60 - i * 5 }), // Spread over time
        synced: i < count - 2, // Last 2 unsynced for testing
      })
    );
  }

  return achievements.sort((a, b) => b.earnedAt.getTime() - a.earnedAt.getTime());
};

/**
 * Create achievement progression for testing milestone thresholds
 *
 * @param userId - User ID for achievements
 * @returns Object with achievements at each milestone
 *
 * @example
 * ```typescript
 * const progression = createAchievementProgression('user-789');
 * // progression.session = [first-steps, dedicated-trainer, training-veteran, training-master]
 * // progression.streak = [week-warrior, monthly-dedication, unstoppable]
 * // progression.level = [rising-star, intermediate, advanced, expert, master]
 * ```
 */
export const createAchievementProgression = (userId: string) => ({
  session: [
    createAchievement({
      userId,
      achievementId: 'first-steps',
      earnedAt: new Date(Date.now() - 86400000 * 90),
    }),
    createAchievement({
      userId,
      achievementId: 'dedicated-trainer',
      earnedAt: new Date(Date.now() - 86400000 * 80),
    }),
    createAchievement({
      userId,
      achievementId: 'training-veteran',
      earnedAt: new Date(Date.now() - 86400000 * 40),
    }),
    createAchievement({
      userId,
      achievementId: 'training-master',
      earnedAt: new Date(Date.now() - 86400000 * 10),
    }),
  ],
  streak: [
    createAchievement({
      userId,
      achievementId: 'week-warrior',
      earnedAt: new Date(Date.now() - 86400000 * 60),
    }),
    createAchievement({
      userId,
      achievementId: 'monthly-dedication',
      earnedAt: new Date(Date.now() - 86400000 * 30),
    }),
    createAchievement({
      userId,
      achievementId: 'unstoppable',
      earnedAt: new Date(Date.now() - 86400000 * 5),
    }),
  ],
  level: [
    createAchievement({
      userId,
      achievementId: 'rising-star',
      earnedAt: new Date(Date.now() - 86400000 * 70),
    }),
    createAchievement({
      userId,
      achievementId: 'intermediate',
      earnedAt: new Date(Date.now() - 86400000 * 50),
    }),
    createAchievement({
      userId,
      achievementId: 'advanced',
      earnedAt: new Date(Date.now() - 86400000 * 25),
    }),
    createAchievement({
      userId,
      achievementId: 'expert',
      earnedAt: new Date(Date.now() - 86400000 * 10),
    }),
    createAchievement({
      userId,
      achievementId: 'master',
      earnedAt: new Date(Date.now() - 86400000 * 2),
    }),
  ],
});
