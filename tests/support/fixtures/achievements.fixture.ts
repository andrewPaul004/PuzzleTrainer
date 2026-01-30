/**
 * Achievements Fixtures - Story 7.5: Achievements Gallery
 *
 * Provides seeded achievement data for E2E tests with auto-cleanup.
 * Follows fixture-architecture pattern: pure function → fixture → mergeTests.
 *
 * @see docs/sprint-artifacts/7-5-achievements-gallery.md
 * @see .bmad/bmm/testarch/knowledge/fixture-architecture.md
 */

import { test as base } from '@playwright/test';
import { createUserAchievementSet, createAchievement } from '../factories/achievement.factory';

/**
 * Seeded achievements fixture type
 */
interface SeededAchievementsFixture {
  userId: string;
  earnedCount: number;
  lockedCount: number;
  achievements: any[];
}

/**
 * Extended test with seeded achievements
 */
export const test = base.extend<{ seededAchievements: SeededAchievementsFixture }>({
  /**
   * Seeds Dexie achievements table with earned achievements
   * Automatically cleans up after test completes
   *
   * Usage:
   * ```typescript
   * test('displays earned achievements', async ({ page, seededAchievements }) => {
   *   const { earnedCount, achievements } = seededAchievements;
   *   await page.goto('/achievements');
   *   // Verify earned achievements display
   * });
   * ```
   */
  seededAchievements: async ({ page }, use) => {
    // Setup: Seed achievements via IndexedDB
    const userId = 'test-user-' + Date.now();
    const earnedAchievements = createUserAchievementSet(userId, 5);

    // Inject achievements into IndexedDB
    await page.goto('/'); // Load app to initialize Dexie
    await page.evaluate(
      async ({ achievements }) => {
        const { db } = await import('@/lib/db');
        await db.achievements.bulkAdd(achievements);
      },
      { achievements: earnedAchievements }
    );

    const fixtureData: SeededAchievementsFixture = {
      userId,
      earnedCount: earnedAchievements.length,
      lockedCount: 20 - earnedAchievements.length, // Total 20 achievements
      achievements: earnedAchievements,
    };

    // Provide to test
    await use(fixtureData);

    // Cleanup: Delete seeded achievements
    await page.evaluate(
      async ({ userId }) => {
        const { db } = await import('@/lib/db');
        await db.achievements.where({ userId }).delete();
      },
      { userId }
    );
  },
});

/**
 * Extended test with mixed earned/locked achievements
 */
export const testWithMixedAchievements = base.extend<{
  mixedAchievements: SeededAchievementsFixture;
}>({
  /**
   * Seeds mix of earned and locked achievements across all categories
   */
  mixedAchievements: async ({ page }, use) => {
    const userId = 'test-user-' + Date.now();

    // Create specific earned achievements for testing
    const earnedAchievements = [
      // Training: 2 earned
      createAchievement({
        userId,
        achievementId: 'first-steps',
        earnedAt: new Date(Date.now() - 86400000 * 10),
      }),
      createAchievement({
        userId,
        achievementId: 'dedicated-trainer',
        earnedAt: new Date(Date.now() - 86400000 * 5),
      }),
      // Streaks: 1 earned
      createAchievement({
        userId,
        achievementId: 'week-warrior',
        earnedAt: new Date(Date.now() - 86400000 * 3),
      }),
      // Levels: 2 earned
      createAchievement({
        userId,
        achievementId: 'rising-star',
        earnedAt: new Date(Date.now() - 86400000 * 7),
      }),
      createAchievement({
        userId,
        achievementId: 'intermediate',
        earnedAt: new Date(Date.now() - 86400000 * 2),
      }),
      // Performance: 1 earned
      createAchievement({
        userId,
        achievementId: 'perfect-session',
        earnedAt: new Date(Date.now() - 86400000 * 1),
      }),
      // Skills: 1 earned
      createAchievement({
        userId,
        achievementId: 'pattern-pro',
        earnedAt: new Date(Date.now() - 86400000 * 4),
      }),
    ];

    await page.goto('/');
    await page.evaluate(
      async ({ achievements }) => {
        const { db } = await import('@/lib/db');
        await db.achievements.bulkAdd(achievements);
      },
      { achievements: earnedAchievements }
    );

    const fixtureData: SeededAchievementsFixture = {
      userId,
      earnedCount: earnedAchievements.length,
      lockedCount: 20 - earnedAchievements.length,
      achievements: earnedAchievements,
    };

    await use(fixtureData);

    // Cleanup
    await page.evaluate(
      async ({ userId }) => {
        const { db } = await import('@/lib/db');
        await db.achievements.where({ userId }).delete();
      },
      { userId }
    );
  },
});

/**
 * Extended test with hidden achievement earned
 */
export const testWithHiddenAchievements = base.extend<{
  hiddenAchievements: SeededAchievementsFixture;
}>({
  /**
   * Seeds data including earned hidden achievements
   */
  hiddenAchievements: async ({ page }, use) => {
    const userId = 'test-user-' + Date.now();

    const achievements = [
      // Earned hidden achievement (should reveal details)
      createAchievement({
        userId,
        achievementId: 'training-master',
        earnedAt: new Date(Date.now() - 86400000 * 2),
      }),
      // Regular earned achievements
      createAchievement({
        userId,
        achievementId: 'first-steps',
        earnedAt: new Date(Date.now() - 86400000 * 5),
      }),
    ];

    await page.goto('/');
    await page.evaluate(
      async ({ achievements }) => {
        const { db } = await import('@/lib/db');
        await db.achievements.bulkAdd(achievements);
      },
      { achievements }
    );

    const fixtureData: SeededAchievementsFixture = {
      userId,
      earnedCount: achievements.length,
      lockedCount: 20 - achievements.length,
      achievements,
    };

    await use(fixtureData);

    // Cleanup
    await page.evaluate(
      async ({ userId }) => {
        const { db } = await import('@/lib/db');
        await db.achievements.where({ userId }).delete();
      },
      { userId }
    );
  },
});

/**
 * Extended test with empty achievements (new user)
 */
export const testWithNoAchievements = base.extend<{
  emptyAchievements: SeededAchievementsFixture;
}>({
  /**
   * Seeds empty achievement state for testing empty states
   */
  emptyAchievements: async ({ page }, use) => {
    const userId = 'test-user-' + Date.now();

    // No achievements seeded
    await page.goto('/');

    const fixtureData: SeededAchievementsFixture = {
      userId,
      earnedCount: 0,
      lockedCount: 20,
      achievements: [],
    };

    await use(fixtureData);

    // No cleanup needed (no data seeded)
  },
});

export { expect } from '@playwright/test';
