/**
 * Integration Tests: Training Recommendations Persistence
 * Story 5.6: Training Recommendations Engine
 * Priority: @P1 (High - Data persistence critical)
 *
 * Tests the integration of recommendations with Dexie (IndexedDB):
 * - Recommendations saved with Assessment entity
 * - Recommendations persist across sessions
 * - Recommendations update when assessment is retaken
 * - Query latest assessment with recommendations
 *
 * RED Phase: These tests MUST fail before implementation exists
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { db } from '@/lib/db';
import { generateRecommendations } from '@/lib/utils/training-recommendations';
import type { Assessment } from '@/lib/db/schema';

describe('Training Recommendations Integration', () => {
  beforeEach(async () => {
    // Clear database before each test
    await db.assessments.clear();
  });

  afterEach(async () => {
    // Cleanup after each test
    await db.assessments.clear();
  });

  // AC-5.6.1: Recommendations stored in Assessment entity

  it('[P1] should save assessment with recommendations array to Dexie', async () => {
    // GIVEN: Assessment with generated recommendations
    const assessment: Assessment = {
      id: 'test-assessment-1',
      userId: 'user-1',
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores: {
        'pattern-recognition': 78,
        'color-discrimination': 42,
        'mental-rotation': 90,
        'visual-search': 60,
      },
      weakestSkills: ['color-discrimination', 'visual-search', 'pattern-recognition'],
      exerciseResults: [],
      synced: false,
    };

    const recommendations = generateRecommendations(assessment);
    const assessmentWithRecommendations = {
      ...assessment,
      recommendations,
    };

    // WHEN: Saving assessment to Dexie
    await db.assessments.add(assessmentWithRecommendations);

    // THEN: Assessment saved successfully
    const savedAssessment = await db.assessments.get('test-assessment-1');
    expect(savedAssessment).toBeTruthy();

    // AND: Recommendations array is present
    expect(savedAssessment?.recommendations).toBeTruthy();
    expect(savedAssessment?.recommendations).toHaveLength(3);

    // AND: Each recommendation has required fields
    savedAssessment?.recommendations?.forEach((rec) => {
      expect(rec).toHaveProperty('moduleId');
      expect(rec).toHaveProperty('moduleName');
      expect(rec).toHaveProperty('skillTargeted');
      expect(rec).toHaveProperty('reason');
      expect(rec).toHaveProperty('priority');
      expect(rec).toHaveProperty('skillScore');
    });
  });

  it('[P1] should handle assessment without recommendations (backwards compatibility)', async () => {
    // GIVEN: Assessment without recommendations field (old format)
    const assessment: Assessment = {
      id: 'test-assessment-2',
      userId: 'user-1',
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores: {
        'pattern-recognition': 78,
        'color-discrimination': 42,
        'mental-rotation': 90,
        'visual-search': 60,
      },
      weakestSkills: ['color-discrimination', 'visual-search'],
      exerciseResults: [],
      synced: false,
      // No recommendations field
    };

    // WHEN: Saving assessment to Dexie
    await db.assessments.add(assessment);

    // THEN: Assessment saved successfully
    const savedAssessment = await db.assessments.get('test-assessment-2');
    expect(savedAssessment).toBeTruthy();

    // AND: Recommendations field is undefined (not breaking)
    expect(savedAssessment?.recommendations).toBeUndefined();
  });

  // AC-5.6.5: Recommendations update when assessment is retaken

  it('[P1] should store separate recommendations for each assessment', async () => {
    // GIVEN: First assessment with color-discrimination as weakest
    const assessment1: Assessment = {
      id: 'test-assessment-3a',
      userId: 'user-1',
      startedAt: new Date(),
      completedAt: new Date('2025-01-01'),
      skillScores: {
        'pattern-recognition': 78,
        'color-discrimination': 42,
        'mental-rotation': 90,
        'visual-search': 60,
      },
      weakestSkills: ['color-discrimination', 'visual-search'],
      exerciseResults: [],
      synced: false,
    };

    const recommendations1 = generateRecommendations(assessment1);
    await db.assessments.add({ ...assessment1, recommendations: recommendations1 });

    // WHEN: Second assessment with different weakest skill
    const assessment2: Assessment = {
      id: 'test-assessment-3b',
      userId: 'user-1',
      startedAt: new Date(),
      completedAt: new Date('2025-01-02'),
      skillScores: {
        'pattern-recognition': 45,
        'color-discrimination': 85,
        'mental-rotation': 90,
        'visual-search': 88,
      },
      weakestSkills: ['pattern-recognition'],
      exerciseResults: [],
      synced: false,
    };

    const recommendations2 = generateRecommendations(assessment2);
    await db.assessments.add({ ...assessment2, recommendations: recommendations2 });

    // THEN: Both assessments stored with different recommendations
    const saved1 = await db.assessments.get('test-assessment-3a');
    const saved2 = await db.assessments.get('test-assessment-3b');

    expect(saved1?.recommendations).toHaveLength(2);
    expect(saved2?.recommendations).toHaveLength(1);

    // AND: First assessment still has color-discrimination as first recommendation
    expect(saved1?.recommendations?.[0].skillTargeted.toLowerCase()).toContain('color');

    // AND: Second assessment has pattern-recognition as first recommendation
    expect(saved2?.recommendations?.[0].skillTargeted.toLowerCase()).toContain('pattern');
  });

  it('[P1] should query latest assessment by completedAt date', async () => {
    // GIVEN: Multiple assessments for same user
    const userId = 'user-1';

    const assessment1: Assessment = {
      id: 'test-assessment-4a',
      userId,
      startedAt: new Date('2024-12-31'),
      completedAt: new Date('2025-01-01'),
      skillScores: { 'color-discrimination': 42 },
      weakestSkills: ['color-discrimination'],
      exerciseResults: [],
      synced: false,
    };

    const assessment2: Assessment = {
      id: 'test-assessment-4b',
      userId,
      startedAt: new Date('2025-01-04'),
      completedAt: new Date('2025-01-05'),
      skillScores: { 'visual-search': 50 },
      weakestSkills: ['visual-search'],
      exerciseResults: [],
      synced: false,
    };

    const assessment3: Assessment = {
      id: 'test-assessment-4c',
      userId,
      startedAt: new Date('2025-01-02'),
      completedAt: new Date('2025-01-03'),
      skillScores: { 'pattern-recognition': 55 },
      weakestSkills: ['pattern-recognition'],
      exerciseResults: [],
      synced: false,
    };

    await db.assessments.add({
      ...assessment1,
      recommendations: generateRecommendations(assessment1),
    });
    await db.assessments.add({
      ...assessment2,
      recommendations: generateRecommendations(assessment2),
    });
    await db.assessments.add({
      ...assessment3,
      recommendations: generateRecommendations(assessment3),
    });

    // WHEN: Querying latest assessment
    const latestAssessment = await db.assessments
      .where('userId')
      .equals(userId)
      .reverse()
      .sortBy('completedAt')
      .then((results) => results[0]);

    // THEN: Latest assessment is the one from 2025-01-05
    expect(latestAssessment?.id).toBe('test-assessment-4b');

    // AND: Latest assessment has visual-search recommendations
    expect(latestAssessment?.recommendations?.[0].skillTargeted.toLowerCase()).toContain(
      'visual'
    );
  });

  // AC-5.6.6: Recommendations persist across sessions

  it('[P1] should retrieve recommendations after simulated page reload', async () => {
    // GIVEN: Assessment saved with recommendations
    const assessment: Assessment = {
      id: 'test-assessment-5',
      userId: 'user-1',
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores: {
        'pattern-recognition': 78,
        'color-discrimination': 42,
        'mental-rotation': 90,
        'visual-search': 60,
      },
      weakestSkills: ['color-discrimination', 'visual-search'],
      exerciseResults: [],
      synced: false,
    };

    const recommendations = generateRecommendations(assessment);
    await db.assessments.add({ ...assessment, recommendations });

    // WHEN: Simulating page reload (close and reopen Dexie connection)
    // In real scenario, browser would persist IndexedDB
    // Here we just re-query from same session

    const retrievedAssessment = await db.assessments.get('test-assessment-5');

    // THEN: Recommendations are still present
    expect(retrievedAssessment?.recommendations).toBeTruthy();
    expect(retrievedAssessment?.recommendations).toHaveLength(2);

    // AND: Recommendation data is intact
    expect(retrievedAssessment?.recommendations?.[0]).toHaveProperty('moduleId');
    expect(retrievedAssessment?.recommendations?.[0]).toHaveProperty('priority');
  });

  it('[P1] should extract recommended module IDs for badge display', async () => {
    // GIVEN: Assessment with 3 recommendations
    const assessment: Assessment = {
      id: 'test-assessment-6',
      userId: 'user-1',
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores: {
        'pattern-recognition': 78,
        'color-discrimination': 42,
        'mental-rotation': 58,
        'visual-search': 60,
      },
      weakestSkills: ['color-discrimination', 'mental-rotation', 'visual-search'],
      exerciseResults: [],
      synced: false,
    };

    const recommendations = generateRecommendations(assessment);
    await db.assessments.add({ ...assessment, recommendations });

    // WHEN: Querying assessment and extracting module IDs
    const savedAssessment = await db.assessments.get('test-assessment-6');
    const recommendedModuleIds =
      savedAssessment?.recommendations?.map((r) => r.moduleId) || [];

    // THEN: Should have 3 module IDs
    expect(recommendedModuleIds).toHaveLength(3);

    // AND: Each module ID is a valid string
    recommendedModuleIds.forEach((id) => {
      expect(typeof id).toBe('string');
      expect(id.length).toBeGreaterThan(0);
    });
  });

  // Edge Cases

  it('[P2] should handle empty recommendations array', async () => {
    // GIVEN: Assessment with empty recommendations (no weak skills)
    const assessment: Assessment = {
      id: 'test-assessment-7',
      userId: 'user-1',
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores: {
        'pattern-recognition': 95,
        'color-discrimination': 92,
        'mental-rotation': 98,
        'visual-search': 93,
      },
      weakestSkills: [],
      exerciseResults: [],
      synced: false,
      recommendations: [],
    };

    // WHEN: Saving assessment
    await db.assessments.add(assessment);

    // THEN: Assessment saved successfully
    const savedAssessment = await db.assessments.get('test-assessment-7');
    expect(savedAssessment).toBeTruthy();

    // AND: Recommendations array is empty
    expect(savedAssessment?.recommendations).toEqual([]);
  });

  it('[P2] should handle large number of recommendations (all 4 skills)', async () => {
    // GIVEN: Assessment with all 4 skills as weakest
    const assessment: Assessment = {
      id: 'test-assessment-8',
      userId: 'user-1',
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores: {
        'pattern-recognition': 65,
        'color-discrimination': 42,
        'mental-rotation': 58,
        'visual-search': 51,
      },
      weakestSkills: [
        'color-discrimination',
        'visual-search',
        'mental-rotation',
        'pattern-recognition',
      ],
      exerciseResults: [],
      synced: false,
    };

    const recommendations = generateRecommendations(assessment);

    // WHEN: Saving assessment with 4 recommendations
    await db.assessments.add({ ...assessment, recommendations });

    // THEN: All 4 recommendations saved
    const savedAssessment = await db.assessments.get('test-assessment-8');
    expect(savedAssessment?.recommendations).toHaveLength(4);
  });

  it('[P2] should query top 3 recommendations for dashboard', async () => {
    // GIVEN: Assessment with 4 recommendations
    const assessment: Assessment = {
      id: 'test-assessment-9',
      userId: 'user-1',
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores: {
        'pattern-recognition': 65,
        'color-discrimination': 42,
        'mental-rotation': 58,
        'visual-search': 51,
      },
      weakestSkills: [
        'color-discrimination',
        'visual-search',
        'mental-rotation',
        'pattern-recognition',
      ],
      exerciseResults: [],
      synced: false,
    };

    const recommendations = generateRecommendations(assessment);
    await db.assessments.add({ ...assessment, recommendations });

    // WHEN: Querying and slicing top 3 recommendations
    const savedAssessment = await db.assessments.get('test-assessment-9');
    const top3Recommendations = savedAssessment?.recommendations?.slice(0, 3) || [];

    // THEN: Should have exactly 3 recommendations
    expect(top3Recommendations).toHaveLength(3);

    // AND: Should be the 3 weakest skills
    expect(top3Recommendations[0].priority).toBe(1);
    expect(top3Recommendations[1].priority).toBe(2);
    expect(top3Recommendations[2].priority).toBe(3);
  });
});
