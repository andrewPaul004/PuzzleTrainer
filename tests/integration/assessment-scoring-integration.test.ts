/**
 * Integration Tests: Assessment Scoring with Dexie
 * Story 5.3: Skill Scoring Algorithm
 * Story 5.4: Weakness Identification
 *
 * Tests the integration of scoring and weakness identification with Dexie persistence:
 * - Scoring results saved to Assessment entity
 * - skillScores field persisted correctly
 * - weakestSkills field persisted correctly
 * - Data retrieval verification
 * - Determinism across browser sessions
 *
 * RED Phase: These tests MUST fail before implementation exists
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { db } from '@/lib/db';
import {
  calculateSkillScore,
  EXPECTED_PERFORMANCE_MEDIUM,
  identifyWeaknesses,
} from '@/lib/utils/assessment-scoring';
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

/**
 * Story 5.4: Weakness Identification Integration Tests
 * ========================================================
 */

describe('Weakness Identification Integration with Dexie', () => {
  // AC-5.4.4: Results stored in Assessment entity

  it('[P1] should save weakestSkills to Dexie Assessment entity', async () => {
    // GIVEN: Assessment with clear weaknesses (color-discrimination lowest, visual-search second)
    const userId = crypto.randomUUID();
    const assessmentId = crypto.randomUUID();

    const exerciseResults: ExerciseResult[] = [
      // Pattern Recognition - High score (80%)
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
      // Color Discrimination - Lowest score (40%)
      {
        skillId: 'color-discrimination',
        exerciseType: 'gradient-sorting',
        accuracy: 40,
        averageResponseTime: 7000,
        roundResults: [
          { correct: false, responseTime: 7000 },
          { correct: true, responseTime: 7000 },
          { correct: false, responseTime: 7000 },
          { correct: true, responseTime: 7000 },
          { correct: false, responseTime: 7000 },
        ],
      },
      // Mental Rotation - Medium score (65%)
      {
        skillId: 'mental-rotation',
        exerciseType: 'same-or-different',
        accuracy: 65,
        averageResponseTime: 5500,
        roundResults: [
          { correct: true, responseTime: 5500 },
          { correct: true, responseTime: 5500 },
          { correct: false, responseTime: 5500 },
          { correct: false, responseTime: 5500 },
        ],
      },
      // Visual Search - Second lowest (45%)
      {
        skillId: 'visual-search',
        exerciseType: 'target-finding',
        accuracy: 45,
        averageResponseTime: 6500,
        roundResults: [
          { correct: true, responseTime: 6500 },
          { correct: false, responseTime: 6500 },
          { correct: false, responseTime: 6500 },
          { correct: true, responseTime: 6500 },
        ],
      },
    ];

    // WHEN: Calculate scores and identify weaknesses
    const skillScores: Record<string, number> = {};
    for (const skill of ['pattern-recognition', 'color-discrimination', 'mental-rotation', 'visual-search']) {
      const skillResults = exerciseResults.filter((r) => r.skillId === skill);
      if (skillResults.length > 0) {
        skillScores[skill] = Math.round(
          calculateSkillScore(skillResults, EXPECTED_PERFORMANCE_MEDIUM).score
        );
      }
    }

    const weaknessOutput = identifyWeaknesses({
      skillScores,
      exerciseResults,
      threshold: 50,
    });

    const assessment: Assessment = {
      id: assessmentId,
      userId,
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores,
      exerciseResults,
      status: 'completed',
      synced: false,
      weakestSkills: weaknessOutput.weakestSkills,
      recommendations: [],
    };

    await db.assessments.add(assessment);

    // THEN: weakestSkills should be saved and retrievable
    const savedAssessment = await db.assessments.get(assessmentId);
    expect(savedAssessment).toBeDefined();
    expect(savedAssessment?.weakestSkills).toBeDefined();
    expect(Array.isArray(savedAssessment?.weakestSkills)).toBe(true);
    expect(savedAssessment?.weakestSkills?.length).toBeGreaterThanOrEqual(3);
    expect(savedAssessment?.weakestSkills?.length).toBeLessThanOrEqual(5);

    // Should include color-discrimination (lowest) and visual-search (second lowest)
    expect(savedAssessment?.weakestSkills).toContain('color-discrimination');
    expect(savedAssessment?.weakestSkills).toContain('visual-search');
  });

  it('[P1] should persist weakestSkills across browser sessions', async () => {
    // GIVEN: Assessment saved with weakestSkills
    const userId = crypto.randomUUID();
    const assessmentId = crypto.randomUUID();

    const exerciseResults: ExerciseResult[] = [
      {
        skillId: 'color-discrimination',
        exerciseType: 'gradient-sorting',
        accuracy: 40,
        averageResponseTime: 7000,
        roundResults: [
          { correct: false, responseTime: 7000 },
          { correct: true, responseTime: 7000 },
          { correct: false, responseTime: 7000 },
          { correct: true, responseTime: 7000 },
        ],
      },
      {
        skillId: 'mental-rotation',
        exerciseType: 'same-or-different',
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
      'color-discrimination': Math.round(
        calculateSkillScore(
          exerciseResults.filter((r) => r.skillId === 'color-discrimination'),
          EXPECTED_PERFORMANCE_MEDIUM
        ).score
      ),
      'mental-rotation': Math.round(
        calculateSkillScore(
          exerciseResults.filter((r) => r.skillId === 'mental-rotation'),
          EXPECTED_PERFORMANCE_MEDIUM
        ).score
      ),
    };

    const weaknessOutput = identifyWeaknesses({
      skillScores,
      exerciseResults,
      threshold: 50,
    });

    const assessment: Assessment = {
      id: assessmentId,
      userId,
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores,
      exerciseResults,
      status: 'completed',
      synced: false,
      weakestSkills: weaknessOutput.weakestSkills,
      recommendations: [],
    };

    await db.assessments.add(assessment);
    const originalWeakestSkills = assessment.weakestSkills;

    // WHEN: Simulate new session (clear and re-open database)
    await db.close();
    await db.open();

    // THEN: weakestSkills should still be available and match
    const retrievedAssessment = await db.assessments.get(assessmentId);
    expect(retrievedAssessment?.weakestSkills).toBeDefined();
    expect(retrievedAssessment?.weakestSkills).toEqual(originalWeakestSkills);
  });

  it('[P2] should maintain weakness identification determinism when recalculating from saved results', async () => {
    // GIVEN: Assessment with exercise results saved to Dexie
    const userId = crypto.randomUUID();
    const assessmentId = crypto.randomUUID();

    const exerciseResults: ExerciseResult[] = [
      {
        skillId: 'skill-a',
        exerciseType: 'test',
        accuracy: 30,
        averageResponseTime: 8000,
        roundResults: [
          { correct: false, responseTime: 8000 },
          { correct: false, responseTime: 8000 },
          { correct: true, responseTime: 8000 },
        ],
      },
      {
        skillId: 'skill-b',
        exerciseType: 'test',
        accuracy: 50,
        averageResponseTime: 6000,
        roundResults: [
          { correct: true, responseTime: 6000 },
          { correct: true, responseTime: 6000 },
          { correct: false, responseTime: 6000 },
        ],
      },
      {
        skillId: 'skill-c',
        exerciseType: 'test',
        accuracy: 80,
        averageResponseTime: 4000,
        roundResults: [
          { correct: true, responseTime: 4000 },
          { correct: true, responseTime: 4000 },
          { correct: true, responseTime: 4000 },
        ],
      },
    ];

    const skillScores: Record<string, number> = {
      'skill-a': Math.round(
        calculateSkillScore(
          exerciseResults.filter((r) => r.skillId === 'skill-a'),
          EXPECTED_PERFORMANCE_MEDIUM
        ).score
      ),
      'skill-b': Math.round(
        calculateSkillScore(
          exerciseResults.filter((r) => r.skillId === 'skill-b'),
          EXPECTED_PERFORMANCE_MEDIUM
        ).score
      ),
      'skill-c': Math.round(
        calculateSkillScore(
          exerciseResults.filter((r) => r.skillId === 'skill-c'),
          EXPECTED_PERFORMANCE_MEDIUM
        ).score
      ),
    };

    const originalWeaknesses = identifyWeaknesses({
      skillScores,
      exerciseResults,
      threshold: 50,
    });

    const assessment: Assessment = {
      id: assessmentId,
      userId,
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores,
      exerciseResults,
      status: 'completed',
      synced: false,
      weakestSkills: originalWeaknesses.weakestSkills,
      recommendations: [],
    };

    await db.assessments.add(assessment);

    // WHEN: Retrieve assessment and recalculate weaknesses
    const retrievedAssessment = await db.assessments.get(assessmentId);

    const recalculatedSkillScores: Record<string, number> = {
      'skill-a': Math.round(
        calculateSkillScore(
          retrievedAssessment!.exerciseResults!.filter((r) => r.skillId === 'skill-a'),
          EXPECTED_PERFORMANCE_MEDIUM
        ).score
      ),
      'skill-b': Math.round(
        calculateSkillScore(
          retrievedAssessment!.exerciseResults!.filter((r) => r.skillId === 'skill-b'),
          EXPECTED_PERFORMANCE_MEDIUM
        ).score
      ),
      'skill-c': Math.round(
        calculateSkillScore(
          retrievedAssessment!.exerciseResults!.filter((r) => r.skillId === 'skill-c'),
          EXPECTED_PERFORMANCE_MEDIUM
        ).score
      ),
    };

    const recalculatedWeaknesses = identifyWeaknesses({
      skillScores: recalculatedSkillScores,
      exerciseResults: retrievedAssessment!.exerciseResults || [],
      threshold: 50,
    });

    // THEN: Weaknesses should match exactly
    expect(recalculatedWeaknesses.weakestSkills).toEqual(originalWeaknesses.weakestSkills);
    expect(retrievedAssessment?.weakestSkills).toEqual(originalWeaknesses.weakestSkills);
  });
});
