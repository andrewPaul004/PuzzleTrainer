/**
 * Integration Tests: Assessment History Query
 * Story 5.7: Assessment History & Progress
 *
 * Tests the getAssessmentHistory() function with real Dexie database operations.
 * Covers query logic, sorting, limiting, and persistence scenarios.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { db } from '@/lib/db';
import { getAssessmentHistory } from '@/lib/db/assessment-queries';
import type { Assessment } from '@/lib/db/schema';

/**
 * Helper to create mock assessment with required fields
 */
function createMockAssessment(
  id: string,
  userId: string,
  completedAt: Date,
  skillScores: Record<string, number>
): Assessment {
  return {
    id,
    userId,
    startedAt: new Date(completedAt.getTime() - 5 * 60 * 1000), // 5 minutes before completion
    completedAt,
    skillScores,
    weakestSkills: [],
    recommendations: [],
    exerciseResults: [],
    synced: false,
    status: 'completed',
  };
}

describe('Assessment History Integration Tests', () => {
  const testUserId = 'test-user-history-123';

  beforeEach(async () => {
    // Clear assessments table before each test
    await db.assessments.clear();
  });

  afterEach(async () => {
    // Clean up after tests
    await db.assessments.clear();
  });

  it('[AC-5.7.1] should return empty array when no assessments exist', async () => {
    const history = await getAssessmentHistory(testUserId);

    expect(history).toEqual([]);
  });

  it('[AC-5.7.1] should return single assessment when only one exists', async () => {
    const assessment = createMockAssessment(
      'assessment-1',
      testUserId,
      new Date('2026-01-10T10:00:00Z'),
      {
        'pattern-recognition': 75,
        'color-discrimination': 68,
        'mental-rotation': 82,
        'visual-search': 71,
      }
    );

    await db.assessments.add(assessment);
    const history = await getAssessmentHistory(testUserId);

    expect(history).toHaveLength(1);
    expect(history[0].id).toBe('assessment-1');
    expect(history[0].userId).toBe(testUserId);
  });

  it('[AC-5.7.1] should return assessments sorted by date (newest first)', async () => {
    const assessments: Assessment[] = [
      createMockAssessment('assessment-1', testUserId, new Date('2026-01-08T10:00:00Z'), { 'pattern-recognition': 70 }),
      createMockAssessment('assessment-2', testUserId, new Date('2026-01-10T10:00:00Z'), { 'pattern-recognition': 75 }),
      createMockAssessment('assessment-3', testUserId, new Date('2026-01-09T10:00:00Z'), { 'pattern-recognition': 72 }),
    ];

    await db.assessments.bulkAdd(assessments);
    const history = await getAssessmentHistory(testUserId);

    expect(history).toHaveLength(3);
    expect(history[0].id).toBe('assessment-2'); // newest first
    expect(history[1].id).toBe('assessment-3'); // middle
    expect(history[2].id).toBe('assessment-1'); // oldest last
  });

  it('[AC-5.7.1] should respect limit parameter', async () => {
    const assessments: Assessment[] = [];
    for (let i = 1; i <= 10; i++) {
      assessments.push(
        createMockAssessment(
          `assessment-${i}`,
          testUserId,
          new Date(`2026-01-${String(i).padStart(2, '0')}T10:00:00Z`),
          { 'pattern-recognition': 70 + i }
        )
      );
    }

    await db.assessments.bulkAdd(assessments);
    const history = await getAssessmentHistory(testUserId, 5);

    expect(history).toHaveLength(5);
    expect(history[0].id).toBe('assessment-10'); // newest first
    expect(history[4].id).toBe('assessment-6'); // 5th newest
  });

  it('[AC-5.7.1] should only return assessments for specified user', async () => {
    const user1Assessments: Assessment[] = [
      createMockAssessment('user1-assessment-1', 'user-1', new Date('2026-01-10T10:00:00Z'), { 'pattern-recognition': 75 }),
    ];

    const user2Assessments: Assessment[] = [
      createMockAssessment('user2-assessment-1', 'user-2', new Date('2026-01-10T11:00:00Z'), { 'pattern-recognition': 80 }),
    ];

    await db.assessments.bulkAdd([...user1Assessments, ...user2Assessments]);
    const historyUser1 = await getAssessmentHistory('user-1');
    const historyUser2 = await getAssessmentHistory('user-2');

    expect(historyUser1).toHaveLength(1);
    expect(historyUser1[0].userId).toBe('user-1');

    expect(historyUser2).toHaveLength(1);
    expect(historyUser2[0].userId).toBe('user-2');
  });

  it('[AC-5.7.1] should persist assessments across simulated sessions', async () => {
    // Simulate saving assessments
    const assessment = createMockAssessment(
      'persistent-assessment-1',
      testUserId,
      new Date('2026-01-10T10:00:00Z'),
      {
        'pattern-recognition': 75,
        'color-discrimination': 68,
      }
    );

    await db.assessments.add(assessment);

    // Simulate new session: query again
    const history = await getAssessmentHistory(testUserId);

    expect(history).toHaveLength(1);
    expect(history[0].id).toBe('persistent-assessment-1');
    expect(history[0].skillScores['pattern-recognition']).toBe(75);
  });

  it('[AC-5.7.1] should handle default limit of 10 assessments', async () => {
    const assessments: Assessment[] = [];
    for (let i = 1; i <= 15; i++) {
      assessments.push(
        createMockAssessment(
          `assessment-${i}`,
          testUserId,
          new Date(`2026-01-${String(Math.min(i, 31)).padStart(2, '0')}T${String(i % 24).padStart(2, '0')}:00:00Z`),
          { 'pattern-recognition': 70 + i }
        )
      );
    }

    await db.assessments.bulkAdd(assessments);
    const history = await getAssessmentHistory(testUserId); // no limit specified

    expect(history).toHaveLength(10); // default limit
  });
});
