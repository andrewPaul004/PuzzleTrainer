/**
 * Training fixtures for E2E tests
 * Story 3.1: Training Module Browser
 *
 * Provides fixtures for:
 * - Seeding skill progress data
 * - Seeding assessments with recommendations
 * - Auto-cleanup of training data
 */

import { test as base } from '@playwright/test';
import {
  createSkillProgress,
  createAssessment,
  createSkillProgressForUser,
  createAssessmentWithWeakSkills,
  SkillProgressData,
  AssessmentData,
} from '../factories/training.factory';

type TrainingFixtures = {
  /**
   * Seeds skill progress for a user
   * Auto-cleanup: Removes progress data after test
   */
  seedSkillProgress: (
    userId: string,
    skillIds: string[],
    overrides?: Partial<SkillProgressData>
  ) => Promise<SkillProgressData[]>;

  /**
   * Seeds assessment with recommendations
   * Auto-cleanup: Removes assessment after test
   */
  seedAssessment: (
    userId: string,
    weakSkillIds: string[]
  ) => Promise<AssessmentData>;

  /**
   * Seeds complete training environment (progress + assessment)
   * Auto-cleanup: Removes all data after test
   */
  trainingEnvironment: {
    userId: string;
    progress: SkillProgressData[];
    assessment: AssessmentData;
  };
};

export const test = base.extend<TrainingFixtures>({
  seedSkillProgress: async ({ page }, use) => {
    const createdProgressIds: string[] = [];

    const seedSkillProgress = async (
      userId: string,
      skillIds: string[],
      overrides: Partial<SkillProgressData> = {}
    ): Promise<SkillProgressData[]> => {
      const progressRecords = createSkillProgressForUser(userId, skillIds, overrides);

      // Seed data via Dexie (IndexedDB)
      // This will execute in browser context
      const seeded = await page.evaluate(
        async ({ records }) => {
          const { db } = await import('@/lib/db');
          const results = [];

          for (const record of records) {
            const id = await db.progress.add(record);
            results.push({ ...record, id: String(id) });
          }

          return results;
        },
        { records: progressRecords }
      );

      // Track IDs for cleanup
      seeded.forEach((record) => createdProgressIds.push(record.id));

      return seeded as SkillProgressData[];
    };

    await use(seedSkillProgress);

    // Auto-cleanup: Delete all progress records created during test
    if (createdProgressIds.length > 0) {
      await page.evaluate(async ({ ids }) => {
        const { db } = await import('@/lib/db');
        await db.progress.bulkDelete(ids);
      }, { ids: createdProgressIds });
    }
  },

  seedAssessment: async ({ page }, use) => {
    const createdAssessmentIds: string[] = [];

    const seedAssessment = async (
      userId: string,
      weakSkillIds: string[]
    ): Promise<AssessmentData> => {
      const assessment = createAssessmentWithWeakSkills(userId, weakSkillIds);

      // Seed assessment via Dexie
      const seeded = await page.evaluate(
        async ({ record }) => {
          const { db } = await import('@/lib/db');
          const id = await db.assessments.add(record);
          return { ...record, id: String(id) };
        },
        { record: assessment }
      );

      // Track ID for cleanup
      createdAssessmentIds.push(seeded.id);

      return seeded as AssessmentData;
    };

    await use(seedAssessment);

    // Auto-cleanup: Delete all assessments created during test
    if (createdAssessmentIds.length > 0) {
      await page.evaluate(async ({ ids }) => {
        const { db } = await import('@/lib/db');
        await db.assessments.bulkDelete(ids);
      }, { ids: createdAssessmentIds });
    }
  },

  trainingEnvironment: async ({ page, seedSkillProgress, seedAssessment }, use) => {
    // Create complete training environment with progress and assessment
    const userId = 'test-user-' + Date.now();

    // Seed progress for MVP skills
    const mvpSkills = [
      'pattern-recognition',
      'color-discrimination',
      'mental-rotation',
      'visual-search',
    ];
    const progress = await seedSkillProgress(userId, mvpSkills);

    // Seed assessment with weak skills (for recommendation testing)
    const weakSkills = ['pattern-recognition', 'mental-rotation'];
    const assessment = await seedAssessment(userId, weakSkills);

    // Provide environment to test
    await use({
      userId,
      progress,
      assessment,
    });

    // Cleanup handled by individual fixtures
  },
});

export { expect } from '@playwright/test';
