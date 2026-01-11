/**
 * Unit Tests: Assessment Helper Functions
 * Story 5.1: Assessment Hub & Introduction
 *
 * Tests for checkAssessmentStatus() and getNextAssessmentSkill()
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { checkAssessmentStatus, getNextAssessmentSkill, ASSESSMENT_SKILL_ORDER } from '@/lib/utils/assessment-helpers';
import { db } from '@/lib/db';
import type { Assessment } from '@/lib/db';

// Setup fake-indexeddb for testing
import 'fake-indexeddb/auto';

describe('checkAssessmentStatus', () => {
  const testUserId = 'test-user-123';

  beforeEach(async () => {
    // Clear all tables before each test
    await db.assessments.clear();
    await db.users.clear();
  });

  afterEach(async () => {
    // Cleanup after each test
    await db.assessments.clear();
    await db.users.clear();
  });

  it('should return status "none" when no assessments exist', async () => {
    const result = await checkAssessmentStatus(testUserId);

    expect(result).toEqual({
      status: 'none',
    });
  });

  it('should return status "completed" with lastDate when assessment is complete', async () => {
    const startedDate = new Date('2026-01-08T09:30:00Z');
    const completedDate = new Date('2026-01-08T10:00:00Z');
    const assessment: Assessment = {
      id: 'assessment-1',
      userId: testUserId,
      startedAt: startedDate,
      completedAt: completedDate,
      skillScores: {
        'pattern-recognition': 75,
        'color-discrimination': 68,
        'mental-rotation': 82,
        'visual-search': 71,
      },
      weakestSkills: ['color-discrimination'],
      // recommendations field optional (Story 5.6)
      synced: false,
    };

    await db.assessments.add(assessment);

    const result = await checkAssessmentStatus(testUserId);

    expect(result.status).toBe('completed');
    expect(result.lastDate).toEqual(completedDate);
    expect(result.skillsCompleted).toBeUndefined();
  });

  it('should return status "incomplete" with skillsCompleted when assessment not finished', async () => {
    const assessment: Assessment = {
      id: 'assessment-2',
      userId: testUserId,
      startedAt: new Date('2026-01-08T09:00:00Z'),
      completedAt: undefined as any, // Assessment not complete
      skillScores: {
        'pattern-recognition': 75,
        'color-discrimination': 68,
      },
      weakestSkills: [],
      // recommendations field optional (Story 5.6)
      synced: false,
    };

    await db.assessments.add(assessment);

    const result = await checkAssessmentStatus(testUserId);

    expect(result.status).toBe('incomplete');
    expect(result.skillsCompleted).toEqual(['pattern-recognition', 'color-discrimination']);
    expect(result.lastDate).toBeUndefined();
  });

  it('should return the most recent assessment when multiple exist', async () => {
    const olderDate = new Date('2026-01-01T10:00:00Z');
    const newerDate = new Date('2026-01-08T10:00:00Z');

    const olderAssessment: Assessment = {
      id: 'assessment-old',
      userId: testUserId,
      startedAt: new Date('2026-01-01T09:30:00Z'),
      completedAt: olderDate,
      skillScores: { 'pattern-recognition': 50 },
      weakestSkills: [],
      // recommendations field optional (Story 5.6)
      synced: true,
    };

    const newerAssessment: Assessment = {
      id: 'assessment-new',
      userId: testUserId,
      startedAt: new Date('2026-01-08T09:30:00Z'),
      completedAt: newerDate,
      skillScores: { 'pattern-recognition': 80 },
      weakestSkills: [],
      // recommendations field optional (Story 5.6)
      synced: false,
    };

    await db.assessments.add(olderAssessment);
    await db.assessments.add(newerAssessment);

    const result = await checkAssessmentStatus(testUserId);

    expect(result.status).toBe('completed');
    expect(result.lastDate).toEqual(newerDate);
  });

  it('should handle empty skillScores object for incomplete assessment', async () => {
    const assessment: Assessment = {
      id: 'assessment-empty',
      userId: testUserId,
      startedAt: new Date('2026-01-08T09:00:00Z'),
      completedAt: undefined as any,
      skillScores: {},
      weakestSkills: [],
      // recommendations field optional (Story 5.6)
      synced: false,
    };

    await db.assessments.add(assessment);

    const result = await checkAssessmentStatus(testUserId);

    expect(result.status).toBe('incomplete');
    expect(result.skillsCompleted).toEqual([]);
  });
});

describe('getNextAssessmentSkill', () => {
  it('should return first skill when no skills completed', () => {
    const result = getNextAssessmentSkill([]);

    expect(result).toBe('pattern-recognition');
  });

  it('should return next skill in sequence when some completed', () => {
    const result = getNextAssessmentSkill(['pattern-recognition']);

    expect(result).toBe('color-discrimination');
  });

  it('should skip completed skills and return next uncompleted', () => {
    const result = getNextAssessmentSkill(['pattern-recognition', 'color-discrimination']);

    expect(result).toBe('mental-rotation');
  });

  it('should return last skill when only last remains', () => {
    const result = getNextAssessmentSkill([
      'pattern-recognition',
      'color-discrimination',
      'mental-rotation',
    ]);

    expect(result).toBe('visual-search');
  });

  it('should return null when all skills completed', () => {
    const result = getNextAssessmentSkill([
      'pattern-recognition',
      'color-discrimination',
      'mental-rotation',
      'visual-search',
    ]);

    expect(result).toBeNull();
  });

  it('should handle skills in different order in completed array', () => {
    const result = getNextAssessmentSkill(['color-discrimination', 'pattern-recognition']);

    expect(result).toBe('mental-rotation');
  });

  it('should handle duplicate skills in completed array', () => {
    const result = getNextAssessmentSkill([
      'pattern-recognition',
      'pattern-recognition',
      'color-discrimination',
    ]);

    expect(result).toBe('mental-rotation');
  });
});

describe('ASSESSMENT_SKILL_ORDER', () => {
  it('should contain exactly 4 skills', () => {
    expect(ASSESSMENT_SKILL_ORDER).toHaveLength(4);
  });

  it('should contain the correct MVP skills in order', () => {
    expect(ASSESSMENT_SKILL_ORDER).toEqual([
      'pattern-recognition',
      'color-discrimination',
      'mental-rotation',
      'visual-search',
    ]);
  });
});
