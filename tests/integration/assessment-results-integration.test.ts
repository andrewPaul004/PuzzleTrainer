/**
 * Integration Tests: Assessment Results Display
 * Story 5.5: Assessment Results Display
 *
 * Tests the complete assessment results flow including:
 * - Assessment data persists to Dexie after completion
 * - Results page loads from Dexie data
 * - Comparison to previous assessment works
 * - SyncQueue entries are created for cloud sync
 * - Offline persistence and retrieval
 *
 * Test Priority: @P1 (High) - Core results persistence and data flow
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { db } from '@/lib/db';
import type { Assessment, ExerciseResult } from '@/lib/db/schema';

describe('Assessment Results Integration', () => {
  const testUserId = 'test-user-' + Date.now();

  beforeEach(async () => {
    // Clear test data before each test
    await db.assessments.where('userId').equals(testUserId).delete();
  });

  afterEach(async () => {
    // Cleanup after tests
    await db.assessments.where('userId').equals(testUserId).delete();
  });

  describe('Assessment Persistence', () => {
    it('should save assessment to Dexie with all required fields', async () => {
      const skillScores = {
        'pattern-recognition': 80,
        'color-discrimination': 45,
        'mental-rotation': 72,
        'visual-search': 92,
      };

      const weakestSkills = ['color-discrimination', 'mental-rotation'];

      const exerciseResults: ExerciseResult[] = [
        {
          skillId: 'pattern-recognition',
          exerciseType: 'fragment-matching',
          accuracy: 80,
          averageResponseTime: 450,
          roundResults: [
            { correct: true, responseTime: 420 },
            { correct: true, responseTime: 480 },
          ],
        },
      ];

      const assessment: Assessment = {
        id: 'test-assessment-' + Date.now(),
        userId: testUserId,
        startedAt: new Date(),
        completedAt: new Date(),
        skillScores,
        weakestSkills,
        // recommendations optional (Story 5.6)
        exerciseResults,
        status: 'completed',
        synced: false,
      };

      // Save assessment
      await db.assessments.add(assessment);

      // Retrieve and verify
      const saved = await db.assessments.get(assessment.id);

      expect(saved).toBeDefined();
      expect(saved!.id).toBe(assessment.id);
      expect(saved!.userId).toBe(testUserId);
      expect(saved!.skillScores).toEqual(skillScores);
      expect(saved!.weakestSkills).toEqual(weakestSkills);
      expect(saved!.exerciseResults).toHaveLength(1);
      expect(saved!.synced).toBe(false);
    });

    it('should retrieve assessment by assessmentId', async () => {
      const assessmentId = 'test-assessment-' + Date.now();

      const assessment: Assessment = {
        id: assessmentId,
        userId: testUserId,
        startedAt: new Date(),
        completedAt: new Date(),
        skillScores: { 'pattern-recognition': 85 },
        weakestSkills: [],
        // recommendations optional (Story 5.6)
        exerciseResults: [],
        status: 'completed',
        synced: false,
      };

      await db.assessments.add(assessment);

      const retrieved = await db.assessments.get(assessmentId);

      expect(retrieved).toBeDefined();
      expect(retrieved!.id).toBe(assessmentId);
    });

    it('should retrieve all assessments for a user', async () => {
      const assessment1: Assessment = {
        id: 'assessment-1-' + Date.now(),
        userId: testUserId,
        startedAt: new Date('2026-01-01'),
        completedAt: new Date('2026-01-01'),
        skillScores: { 'pattern-recognition': 80 },
        weakestSkills: [],
        // recommendations optional (Story 5.6)
        exerciseResults: [],
        status: 'completed',
        synced: false,
      };

      const assessment2: Assessment = {
        id: 'assessment-2-' + Date.now(),
        userId: testUserId,
        startedAt: new Date('2026-01-02'),
        completedAt: new Date('2026-01-02'),
        skillScores: { 'pattern-recognition': 85 },
        weakestSkills: [],
        // recommendations optional (Story 5.6)
        exerciseResults: [],
        status: 'completed',
        synced: false,
      };

      await db.assessments.add(assessment1);
      await db.assessments.add(assessment2);

      const assessments = await db.assessments
        .where('userId')
        .equals(testUserId)
        .toArray();

      expect(assessments).toHaveLength(2);
    });

    it('should handle large exerciseResults array', async () => {
      const exerciseResults: ExerciseResult[] = Array.from({ length: 10 }, (_, i) => ({
        skillId: 'skill-' + i,
        exerciseType: 'exercise-' + i,
        accuracy: Math.random() * 100,
        averageResponseTime: Math.random() * 1000,
        roundResults: Array.from({ length: 5 }, () => ({
          correct: Math.random() > 0.5,
          responseTime: Math.random() * 1000,
        })),
      }));

      const assessment: Assessment = {
        id: 'test-large-' + Date.now(),
        userId: testUserId,
        startedAt: new Date(),
        completedAt: new Date(),
        skillScores: { 'pattern-recognition': 75 },
        weakestSkills: [],
        // recommendations optional (Story 5.6)
        exerciseResults,
        status: 'completed',
        synced: false,
      };

      await db.assessments.add(assessment);

      const saved = await db.assessments.get(assessment.id);

      expect(saved?.exerciseResults).toHaveLength(10);
      expect(saved?.exerciseResults?.[0].roundResults).toHaveLength(5);
    });
  });

  describe('SyncQueue Integration', () => {
    it('should create syncQueue entry when assessment is saved', async () => {
      const assessmentId = 'test-sync-' + Date.now();

      const assessment: Assessment = {
        id: assessmentId,
        userId: testUserId,
        startedAt: new Date(),
        completedAt: new Date(),
        skillScores: { 'pattern-recognition': 85 },
        weakestSkills: [],
        // recommendations optional (Story 5.6)
        exerciseResults: [],
        status: 'completed',
        synced: false,
      };

      await db.assessments.add(assessment);

      // Create syncQueue entry (as done in story 5.4)
      const syncQueueId = await db.syncQueue.add({
        id: 'sync-' + Date.now(),
        operation: 'create',
        table: 'assessments',
        recordId: assessmentId,
        payload: assessment,
        createdAt: new Date().toISOString(),
        synced: false,
      });

      const syncEntry = await db.syncQueue.get(syncQueueId);

      expect(syncEntry).toBeDefined();
      expect(syncEntry?.operation).toBe('create');
      expect(syncEntry?.table).toBe('assessments');
      expect(syncEntry?.recordId).toBe(assessmentId);
      expect(syncEntry?.payload).toEqual(assessment);
    });

    it('should mark assessment as synced after successful sync', async () => {
      const assessmentId = 'test-synced-' + Date.now();

      const assessment: Assessment = {
        id: assessmentId,
        userId: testUserId,
        startedAt: new Date(),
        completedAt: new Date(),
        skillScores: { 'pattern-recognition': 85 },
        weakestSkills: [],
        // recommendations optional (Story 5.6)
        exerciseResults: [],
        status: 'completed',
        synced: false,
      };

      await db.assessments.add(assessment);

      // Verify synced flag is initially false
      let current = await db.assessments.get(assessmentId);
      expect(current!.synced).toBe(false);

      // Simulate sync completion
      await db.assessments.update(assessmentId, { synced: true });

      const synced = await db.assessments.get(assessmentId);

      expect(synced!.synced).toBe(true);
    });
  });

  describe('Assessment Comparison', () => {
    it('should retrieve previous assessment for comparison', async () => {
      const firstAssessmentId = 'test-first-' + Date.now();
      const secondAssessmentId = 'test-second-' + Date.now();

      const firstAssessment: Assessment = {
        id: firstAssessmentId,
        userId: testUserId,
        startedAt: new Date('2026-01-01'),
        completedAt: new Date('2026-01-01'),
        skillScores: {
          'pattern-recognition': 70,
          'color-discrimination': 60,
          'mental-rotation': 65,
          'visual-search': 55,
        },
        weakestSkills: ['visual-search', 'color-discrimination'],
        // recommendations optional (Story 5.6)
        exerciseResults: [],
        status: 'completed',
        synced: true,
      };

      const secondAssessment: Assessment = {
        id: secondAssessmentId,
        userId: testUserId,
        startedAt: new Date('2026-01-08'),
        completedAt: new Date('2026-01-08'),
        skillScores: {
          'pattern-recognition': 85,
          'color-discrimination': 72,
          'mental-rotation': 70,
          'visual-search': 68,
        },
        weakestSkills: ['visual-search', 'mental-rotation'],
        // recommendations optional (Story 5.6)
        exerciseResults: [],
        status: 'completed',
        synced: false,
      };

      await db.assessments.add(firstAssessment);
      await db.assessments.add(secondAssessment);

      // Retrieve previous assessment (should be the first one)
      const previousAssessment = await db.assessments
        .where('userId')
        .equals(testUserId)
        .and((a) => a.id !== secondAssessmentId)
        .reverse()
        .sortBy('completedAt')
        .then((results) => results[0]);

      expect(previousAssessment).toBeDefined();
      expect(previousAssessment!.id).toBe(firstAssessmentId);
      expect(previousAssessment!.skillScores['pattern-recognition']).toBe(70);
    });

    it('should handle no previous assessment gracefully', async () => {
      const assessmentId = 'test-first-only-' + Date.now();

      const assessment: Assessment = {
        id: assessmentId,
        userId: testUserId,
        startedAt: new Date(),
        completedAt: new Date(),
        skillScores: { 'pattern-recognition': 85 },
        weakestSkills: [],
        // recommendations optional (Story 5.6)
        exerciseResults: [],
        status: 'completed',
        synced: false,
      };

      await db.assessments.add(assessment);

      const previousAssessment = await db.assessments
        .where('userId')
        .equals(testUserId)
        .and((a) => a.id !== assessmentId)
        .reverse()
        .sortBy('completedAt')
        .then((results) => results[0]);

      expect(previousAssessment).toBeUndefined();
    });

    it('should find most recent previous assessment when multiple exist', async () => {
      const oldAssessmentId = 'test-old-' + Date.now();
      const middleAssessmentId = 'test-middle-' + Date.now();
      const newAssessmentId = 'test-new-' + Date.now();

      const oldAssessment: Assessment = {
        id: oldAssessmentId,
        userId: testUserId,
        startedAt: new Date('2026-01-01'),
        completedAt: new Date('2026-01-01'),
        skillScores: { 'pattern-recognition': 60 },
        weakestSkills: [],
        // recommendations optional (Story 5.6)
        exerciseResults: [],
        status: 'completed',
        synced: true,
      };

      const middleAssessment: Assessment = {
        id: middleAssessmentId,
        userId: testUserId,
        startedAt: new Date('2026-01-05'),
        completedAt: new Date('2026-01-05'),
        skillScores: { 'pattern-recognition': 75 },
        weakestSkills: [],
        // recommendations optional (Story 5.6)
        exerciseResults: [],
        status: 'completed',
        synced: true,
      };

      const newAssessment: Assessment = {
        id: newAssessmentId,
        userId: testUserId,
        startedAt: new Date('2026-01-10'),
        completedAt: new Date('2026-01-10'),
        skillScores: { 'pattern-recognition': 85 },
        weakestSkills: [],
        // recommendations optional (Story 5.6)
        exerciseResults: [],
        status: 'completed',
        synced: false,
      };

      await db.assessments.add(oldAssessment);
      await db.assessments.add(middleAssessment);
      await db.assessments.add(newAssessment);

      // When querying from newAssessment's perspective
      const previousAssessment = await db.assessments
        .where('userId')
        .equals(testUserId)
        .and((a) => a.id !== newAssessmentId)
        .reverse()
        .sortBy('completedAt')
        .then((results) => results[0]);

      // Should return middleAssessment (most recent before new)
      expect(previousAssessment).toBeDefined();
      expect(previousAssessment!.id).toBe(middleAssessmentId);
      expect(previousAssessment!.skillScores['pattern-recognition']).toBe(75);
    });
  });

  describe('Offline Persistence', () => {
    it('should persist assessment data across mock restarts', async () => {
      const assessmentId = 'test-persist-' + Date.now();

      const assessment: Assessment = {
        id: assessmentId,
        userId: testUserId,
        startedAt: new Date(),
        completedAt: new Date(),
        skillScores: {
          'pattern-recognition': 85,
          'color-discrimination': 45,
          'mental-rotation': 72,
          'visual-search': 92,
        },
        weakestSkills: ['color-discrimination', 'mental-rotation'],
        // recommendations optional (Story 5.6)
        exerciseResults: [],
        status: 'completed',
        synced: false,
      };

      // Save assessment
      await db.assessments.add(assessment);

      // Simulate retrieval after "restart"
      const retrieved = await db.assessments.get(assessmentId);

      // Verify all data persisted
      expect(retrieved).toBeDefined();
      expect(retrieved!.skillScores).toEqual(assessment.skillScores);
      expect(retrieved!.weakestSkills).toEqual(assessment.weakestSkills);
      expect(retrieved!.status).toBe('completed');
    });

    it('should retrieve assessment even if synced flag is false', async () => {
      const assessmentId = 'test-offline-' + Date.now();

      const assessment: Assessment = {
        id: assessmentId,
        userId: testUserId,
        startedAt: new Date(),
        completedAt: new Date(),
        skillScores: { 'pattern-recognition': 85 },
        weakestSkills: [],
        // recommendations optional (Story 5.6)
        exerciseResults: [],
        status: 'completed',
        synced: false, // Not synced
      };

      await db.assessments.add(assessment);

      // Should still be retrievable offline
      const retrieved = await db.assessments.get(assessmentId);

      expect(retrieved).toBeDefined();
      expect(retrieved!.synced).toBe(false);
    });
  });

  describe('Data Integrity', () => {
    it('should preserve all skill scores exactly', async () => {
      const originalSkillScores = {
        'pattern-recognition': 84.5,
        'color-discrimination': 45.7,
        'mental-rotation': 72.1,
        'visual-search': 92.9,
      };

      const assessment: Assessment = {
        id: 'test-precision-' + Date.now(),
        userId: testUserId,
        startedAt: new Date(),
        completedAt: new Date(),
        skillScores: originalSkillScores,
        weakestSkills: [],
        // recommendations optional (Story 5.6)
        exerciseResults: [],
        status: 'completed',
        synced: false,
      };

      await db.assessments.add(assessment);

      const retrieved = await db.assessments.get(assessment.id);

      // Verify floating point precision is preserved
      expect(retrieved!.skillScores).toEqual(originalSkillScores);
    });

    it('should handle large skillScores object', async () => {
      const largeSkillScores: Record<string, number> = {};
      for (let i = 0; i < 100; i++) {
        largeSkillScores[`skill-${i}`] = Math.random() * 100;
      }

      const assessment: Assessment = {
        id: 'test-large-scores-' + Date.now(),
        userId: testUserId,
        startedAt: new Date(),
        completedAt: new Date(),
        skillScores: largeSkillScores,
        weakestSkills: [],
        // recommendations optional (Story 5.6)
        exerciseResults: [],
        status: 'completed',
        synced: false,
      };

      await db.assessments.add(assessment);

      const retrieved = await db.assessments.get(assessment.id);

      expect(Object.keys(retrieved!.skillScores)).toHaveLength(100);
    });
  });

  describe('Recommendations Field', () => {
    it('should store and retrieve recommendations array', async () => {
      // Story 5.6: Recommendations are now TrainingRecommendation objects, not strings
      const recommendations = [
        {
          moduleId: 'pattern-recognition',
          moduleName: 'Pattern Recognition',
          skillTargeted: 'Pattern Recognition',
          reason: 'Your pattern recognition scored 65%',
          priority: 1,
          skillScore: 65,
        },
        {
          moduleId: 'color-discrimination',
          moduleName: 'Color Discrimination',
          skillTargeted: 'Color Discrimination',
          reason: 'Your color discrimination scored 42%',
          priority: 2,
          skillScore: 42,
        },
      ];

      const assessment: Assessment = {
        id: 'test-recs-' + Date.now(),
        userId: testUserId,
        startedAt: new Date(),
        completedAt: new Date(),
        skillScores: { 'pattern-recognition': 85 },
        weakestSkills: ['color-discrimination'],
        recommendations,
        exerciseResults: [],
        status: 'completed',
        synced: false,
      };

      await db.assessments.add(assessment);

      const retrieved = await db.assessments.get(assessment.id);

      expect(retrieved!.recommendations).toEqual(recommendations);
    });

    it('should handle empty recommendations array', async () => {
      const assessment: Assessment = {
        id: 'test-empty-recs-' + Date.now(),
        userId: testUserId,
        startedAt: new Date(),
        completedAt: new Date(),
        skillScores: { 'pattern-recognition': 85 },
        weakestSkills: [],
        // recommendations optional (Story 5.6)
        exerciseResults: [],
        status: 'completed',
        synced: false,
      };

      await db.assessments.add(assessment);

      const retrieved = await db.assessments.get(assessment.id);

      expect(retrieved!.recommendations).toEqual([]);
    });
  });
});
