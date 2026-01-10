/**
 * Integration Tests: Assessment Scoring with Dexie
 * Story 5.3: Skill Scoring Algorithm
 *
 * Tests the integration of scoring with Dexie persistence:
 * - Scoring results saved to Assessment entity
 * - skillScores field persisted correctly
 * - Data retrieval verification
 * - Determinism across browser sessions
 *
 * RED Phase: These tests MUST fail before implementation exists
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { db } from '@/lib/db';
import { calculateSkillScore, EXPECTED_PERFORMANCE_MEDIUM } from '@/lib/utils/assessment-scoring';
import type { Assessment, ExerciseResult } from '@/lib/db/schema';

// Mock IndexedDB
beforeEach(() => {
  // @ts-ignore - Override global indexedDB for testing
  global.indexedDB = new IDBFactory();
});

afterEach(async () => {
  // Clean up database
  await db.delete();
});

describe('Assessment Scoring Integration with Dexie', () => {
  // AC-5.3.5: Scores stored per skill in Assessment record

  it('should save skillScores to Dexie Assessment entity', async () => {
    // GIVEN: Assessment with exercise results for all 4 skills
    const userId = crypto.randomUUID();
    const assessmentId = crypto.randomUUID();

    const exerciseResults: ExerciseResult[] = [
      // Pattern Recognition
      {
        skillId: 'pattern-recognition',
        exerciseType: 'fragment-matching',
        accuracy: 80,
        averageResponseTime: 4000,
        roundResults: [
          { correct: true, responseTime: 4000 },
          { correct: true, responseTime: 4000 },
          { correct: false, responseTime: 4000 },
          { correct: true, responseTime: 4000 },
          { correct: true, responseTime: 4000 },
        ],
      },
      {
        skillId: 'pattern-recognition',
        exerciseType: 'find-the-piece',
        accuracy: 75,
        averageResponseTime: 4500,
        roundResults: [
          { correct: true, responseTime: 4500 },
          { correct: true, responseTime: 4500 },
          { correct: false, responseTime: 4500 },
          { correct: true, responseTime: 4500 },
        ],
      },
      // Color Discrimination
      {
        skillId: 'color-discrimination',
        exerciseType: 'gradient-sorting',
        accuracy: 70,
        averageResponseTime: 5000,
        roundResults: [
          { correct: true, responseTime: 5000 },
          { correct: false, responseTime: 5000 },
          { correct: true, responseTime: 5000 },
          { correct: true, responseTime: 5000 },
        ],
      },
      // Mental Rotation
      {
        skillId: 'mental-rotation',
        exerciseType: 'same-or-different',
        accuracy: 90,
        averageResponseTime: 3500,
        roundResults: [
          { correct: true, responseTime: 3500 },
          { correct: true, responseTime: 3500 },
          { correct: true, responseTime: 3500 },
          { correct: false, responseTime: 3500 },
        ],
      },
      // Visual Search
      {
        skillId: 'visual-search',
        exerciseType: 'target-finding',
        accuracy: 85,
        averageResponseTime: 4000,
        roundResults: [
          { correct: true, responseTime: 4000 },
          { correct: true, responseTime: 4000 },
          { correct: true, responseTime: 4000 },
          { correct: false, responseTime: 4000 },
        ],
      },
    ];

    // WHEN: Calculate scores for each skill and save to Dexie
    const skillScores: Record<string, number> = {
      'pattern-recognition': calculateSkillScore(
        exerciseResults.filter((r) => r.skillId === 'pattern-recognition'),
        EXPECTED_PERFORMANCE_MEDIUM
      ).score,
      'color-discrimination': calculateSkillScore(
        exerciseResults.filter((r) => r.skillId === 'color-discrimination'),
        EXPECTED_PERFORMANCE_MEDIUM
      ).score,
      'mental-rotation': calculateSkillScore(
        exerciseResults.filter((r) => r.skillId === 'mental-rotation'),
        EXPECTED_PERFORMANCE_MEDIUM
      ).score,
      'visual-search': calculateSkillScore(
        exerciseResults.filter((r) => r.skillId === 'visual-search'),
        EXPECTED_PERFORMANCE_MEDIUM
      ).score,
    };

    const assessment: Assessment = {
      id: assessmentId,
      userId,
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores,
      exerciseResults,
      status: 'completed',
      synced: false,
      weakestSkills: [],
      recommendations: [],
    };

    await db.assessments.add(assessment);

    // THEN: Assessment should be saved with skillScores populated
    const savedAssessment = await db.assessments.get(assessmentId);
    expect(savedAssessment).toBeDefined();
    expect(savedAssessment?.skillScores).toBeDefined();
    expect(Object.keys(savedAssessment!.skillScores!)).toHaveLength(4);
    expect(savedAssessment?.skillScores!['pattern-recognition']).toBeGreaterThan(0);
    expect(savedAssessment?.skillScores!['color-discrimination']).toBeGreaterThan(0);
    expect(savedAssessment?.skillScores!['mental-rotation']).toBeGreaterThan(0);
    expect(savedAssessment?.skillScores!['visual-search']).toBeGreaterThan(0);
  });

  it('should persist skillScores across browser sessions', async () => {
    // GIVEN: Assessment saved with skillScores
    const userId = crypto.randomUUID();
    const assessmentId = crypto.randomUUID();

    const exerciseResults: ExerciseResult[] = [
      {
        skillId: 'pattern-recognition',
        exerciseType: 'fragment-matching',
        accuracy: 75,
        averageResponseTime: 4500,
        roundResults: [
          { correct: true, responseTime: 4500 },
          { correct: true, responseTime: 4500 },
          { correct: false, responseTime: 4500 },
          { correct: true, responseTime: 4500 },
        ],
      },
    ];

    const skillScores: Record<string, number> = {
      'pattern-recognition': calculateSkillScore(
        exerciseResults,
        EXPECTED_PERFORMANCE_MEDIUM
      ).score,
    };

    const assessment: Assessment = {
      id: assessmentId,
      userId,
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores,
      exerciseResults,
      status: 'completed',
      synced: false,
      weakestSkills: [],
      recommendations: [],
    };

    await db.assessments.add(assessment);
    const originalScore = skillScores['pattern-recognition'];

    // WHEN: Simulate new session (clear and re-open database)
    await db.close();
    await db.open();

    // THEN: skillScores should still be available
    const retrievedAssessment = await db.assessments.get(assessmentId);
    expect(retrievedAssessment?.skillScores).toBeDefined();
    expect(retrievedAssessment?.skillScores!['pattern-recognition']).toBe(
      originalScore
    );
  });

  it('should maintain score determinism when recalculating from saved results', async () => {
    // GIVEN: Assessment with exercise results saved to Dexie
    const userId = crypto.randomUUID();
    const assessmentId = crypto.randomUUID();

    const exerciseResults: ExerciseResult[] = [
      {
        skillId: 'pattern-recognition',
        exerciseType: 'fragment-matching',
        accuracy: 80,
        averageResponseTime: 4000,
        roundResults: [
          { correct: true, responseTime: 4000 },
          { correct: true, responseTime: 4000 },
          { correct: false, responseTime: 4000 },
          { correct: true, responseTime: 4000 },
          { correct: true, responseTime: 4000 },
        ],
      },
    ];

    const originalScore = calculateSkillScore(
      exerciseResults,
      EXPECTED_PERFORMANCE_MEDIUM
    ).score;

    const assessment: Assessment = {
      id: assessmentId,
      userId,
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores: {
        'pattern-recognition': originalScore,
      },
      exerciseResults,
      status: 'completed',
      synced: false,
      weakestSkills: [],
      recommendations: [],
    };

    await db.assessments.add(assessment);

    // WHEN: Retrieve assessment and recalculate score
    const retrievedAssessment = await db.assessments.get(assessmentId);
    const recalculatedScore = calculateSkillScore(
      retrievedAssessment!.exerciseResults || [],
      EXPECTED_PERFORMANCE_MEDIUM
    ).score;

    // THEN: Scores should match exactly
    expect(recalculatedScore).toBe(originalScore);
    expect(retrievedAssessment?.skillScores!['pattern-recognition']).toBe(
      recalculatedScore
    );
  });
});
