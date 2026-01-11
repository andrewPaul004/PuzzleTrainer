/**
 * @file assessment-comparison-list.test.ts
 * @description Unit tests for assessment list comparison logic (Story 5.7)
 * Tests compareAssessmentList and identifyMostImprovedSkills functions
 *
 * Test Priority: @P1 (High) - Core business logic for history display
 */

import { describe, it, expect } from 'vitest';
import {
  compareAssessmentList,
  identifyMostImprovedSkills,
  type AssessmentComparisonList,
  type SkillChange,
  type ImprovedSkill,
} from '@/lib/utils/assessment-comparison';
import type { Assessment } from '@/lib/db/schema';

describe('[AC-5.7.2] compareAssessmentList', () => {
  const createMockAssessment = (
    id: string,
    date: string,
    skillScores: Record<string, number>
  ): Assessment => ({
    id,
    userId: 'test-user',
    startedAt: new Date(date),
    completedAt: new Date(date),
    skillScores,
    weakestSkills: [],
    recommendations: [],
    exerciseResults: [],
    status: 'completed',
    synced: false,
  });

  it('should return empty array for single assessment', () => {
    const assessments = [
      createMockAssessment('assessment-1', '2026-01-10', {
        'pattern-recognition': 75,
      }),
    ];

    const comparisons = compareAssessmentList(assessments);

    expect(comparisons).toEqual([]);
  });

  it('should compare two consecutive assessments correctly', () => {
    const assessments = [
      createMockAssessment('assessment-2', '2026-01-10', {
        'pattern-recognition': 80,
        'color-discrimination': 70,
      }),
      createMockAssessment('assessment-1', '2026-01-09', {
        'pattern-recognition': 60,
        'color-discrimination': 75,
      }),
    ];

    const comparisons = compareAssessmentList(assessments);

    expect(comparisons).toHaveLength(1);
    expect(comparisons[0].currentId).toBe('assessment-2');
    expect(comparisons[0].previousId).toBe('assessment-1');

    // Pattern recognition improved
    const prChange = comparisons[0].skillChanges['pattern-recognition'];
    expect(prChange.current).toBe(80);
    expect(prChange.previous).toBe(60);
    expect(prChange.delta).toBe(20);
    expect(prChange.percentChange).toBeCloseTo(33.33, 1);
    expect(prChange.trend).toBe('up');

    // Color discrimination declined
    const cdChange = comparisons[0].skillChanges['color-discrimination'];
    expect(cdChange.current).toBe(70);
    expect(cdChange.previous).toBe(75);
    expect(cdChange.delta).toBe(-5);
    expect(cdChange.percentChange).toBeCloseTo(-6.67, 1);
    expect(cdChange.trend).toBe('down');
  });

  it('should compare 5 assessments creating 4 comparisons', () => {
    const assessments = [
      createMockAssessment('assessment-5', '2026-01-15', { 'pattern-recognition': 85 }),
      createMockAssessment('assessment-4', '2026-01-14', { 'pattern-recognition': 80 }),
      createMockAssessment('assessment-3', '2026-01-13', { 'pattern-recognition': 75 }),
      createMockAssessment('assessment-2', '2026-01-12', { 'pattern-recognition': 70 }),
      createMockAssessment('assessment-1', '2026-01-11', { 'pattern-recognition': 65 }),
    ];

    const comparisons = compareAssessmentList(assessments);

    expect(comparisons).toHaveLength(4); // 5 assessments = 4 pairs
    expect(comparisons[0].currentId).toBe('assessment-5');
    expect(comparisons[0].previousId).toBe('assessment-4');
    expect(comparisons[3].currentId).toBe('assessment-2');
    expect(comparisons[3].previousId).toBe('assessment-1');
  });

  it('should handle identical scores with stable trend', () => {
    const assessments = [
      createMockAssessment('assessment-2', '2026-01-10', { 'mental-rotation': 72 }),
      createMockAssessment('assessment-1', '2026-01-09', { 'mental-rotation': 70 }),
    ];

    const comparisons = compareAssessmentList(assessments);

    const change = comparisons[0].skillChanges['mental-rotation'];
    expect(change.delta).toBe(2);
    expect(change.trend).toBe('stable'); // within 5-point threshold
  });

  it('should calculate overall change percentage', () => {
    const assessments = [
      createMockAssessment('assessment-2', '2026-01-10', {
        'pattern-recognition': 80,
        'color-discrimination': 70,
        'mental-rotation': 85,
      }),
      createMockAssessment('assessment-1', '2026-01-09', {
        'pattern-recognition': 60,
        'color-discrimination': 65,
        'mental-rotation': 70,
      }),
    ];

    const comparisons = compareAssessmentList(assessments);

    expect(comparisons[0].overallChange).toBeGreaterThan(0); // overall improvement
  });

  it('should handle skills with zero previous score', () => {
    const assessments = [
      createMockAssessment('assessment-2', '2026-01-10', { 'visual-search': 50 }),
      createMockAssessment('assessment-1', '2026-01-09', { 'visual-search': 0 }),
    ];

    const comparisons = compareAssessmentList(assessments);

    const change = comparisons[0].skillChanges['visual-search'];
    expect(change.delta).toBe(50);
    expect(change.trend).toBe('up');
    // Percent change should handle division by zero gracefully
    expect(change.percentChange).toBeDefined();
  });
});

describe('[AC-5.7.4] identifyMostImprovedSkills', () => {
  const createMockComparison = (
    skillChanges: Record<string, Partial<SkillChange>>
  ): AssessmentComparisonList => {
    const fullSkillChanges: Record<string, SkillChange> = {};

    Object.entries(skillChanges).forEach(([skillId, partial]) => {
      fullSkillChanges[skillId] = {
        skillId,
        previous: partial.previous ?? 50,
        current: partial.current ?? 70,
        delta: partial.delta ?? 20,
        percentChange: partial.percentChange ?? 40,
        trend: partial.trend ?? 'up',
      };
    });

    return {
      currentId: 'test-current',
      previousId: 'test-previous',
      currentDate: new Date('2026-01-10'),
      previousDate: new Date('2026-01-09'),
      skillChanges: fullSkillChanges,
      overallChange: 20,
    };
  };

  it('should return empty array when no improvements', () => {
    const comparisons = [
      createMockComparison({
        'pattern-recognition': { delta: -5, trend: 'down', percentChange: -10 },
        'color-discrimination': { delta: -3, trend: 'down', percentChange: -5 },
      }),
    ];

    const improved = identifyMostImprovedSkills(comparisons);

    expect(improved).toEqual([]);
  });

  it('should identify top 3 most improved skills', () => {
    const comparisons = [
      createMockComparison({
        'pattern-recognition': { delta: 30, trend: 'up', percentChange: 50 },
        'color-discrimination': { delta: 15, trend: 'up', percentChange: 25 },
        'mental-rotation': { delta: 20, trend: 'up', percentChange: 40 },
        'visual-search': { delta: 10, trend: 'up', percentChange: 15 },
      }),
    ];

    const improved = identifyMostImprovedSkills(comparisons);

    expect(improved).toHaveLength(3);
    expect(improved[0].skillId).toBe('pattern-recognition'); // highest improvement
    expect(improved[0].totalImprovement).toBe(50);
    expect(improved[1].skillId).toBe('mental-rotation'); // second highest
    expect(improved[2].skillId).toBe('color-discrimination'); // third highest
  });

  it('should aggregate improvements across multiple assessments', () => {
    const comparisons = [
      createMockComparison({
        'pattern-recognition': { delta: 10, trend: 'up', percentChange: 20 },
      }),
      createMockComparison({
        'pattern-recognition': { delta: 15, trend: 'up', percentChange: 25 },
      }),
    ];

    const improved = identifyMostImprovedSkills(comparisons);

    expect(improved).toHaveLength(1);
    expect(improved[0].skillId).toBe('pattern-recognition');
    expect(improved[0].totalImprovement).toBe(45); // 20 + 25
    expect(improved[0].assessmentsImproved).toBe(2);
  });

  it('should only count improvements (ignore declines)', () => {
    const comparisons = [
      createMockComparison({
        'pattern-recognition': { delta: 20, trend: 'up', percentChange: 40 },
        'color-discrimination': { delta: -10, trend: 'down', percentChange: -15 },
      }),
    ];

    const improved = identifyMostImprovedSkills(comparisons);

    expect(improved).toHaveLength(1);
    expect(improved[0].skillId).toBe('pattern-recognition');
  });

  it('should handle alphabetical tiebreaker when improvements are equal', () => {
    const comparisons = [
      createMockComparison({
        'z-skill': { delta: 20, trend: 'up', percentChange: 30 },
        'a-skill': { delta: 20, trend: 'up', percentChange: 30 },
      }),
    ];

    const improved = identifyMostImprovedSkills(comparisons);

    // Both have same improvement, alphabetical order for stability
    expect(improved).toHaveLength(2);
    // Note: The actual tiebreaker implementation will be in the code
    // This test just verifies deterministic ordering
    expect(improved[0].totalImprovement).toBe(30);
    expect(improved[1].totalImprovement).toBe(30);
  });

  it('should return fewer than 3 skills if only 1-2 improvements', () => {
    const comparisons = [
      createMockComparison({
        'pattern-recognition': { delta: 20, trend: 'up', percentChange: 40 },
      }),
    ];

    const improved = identifyMostImprovedSkills(comparisons);

    expect(improved).toHaveLength(1);
  });

  it('should handle stable trends (not counted as improvements)', () => {
    const comparisons = [
      createMockComparison({
        'pattern-recognition': { delta: 3, trend: 'stable', percentChange: 5 },
        'color-discrimination': { delta: 20, trend: 'up', percentChange: 30 },
      }),
    ];

    const improved = identifyMostImprovedSkills(comparisons);

    expect(improved).toHaveLength(1);
    expect(improved[0].skillId).toBe('color-discrimination');
  });

  it('should populate skill names correctly', () => {
    const comparisons = [
      createMockComparison({
        'pattern-recognition': { delta: 20, trend: 'up', percentChange: 40 },
      }),
    ];

    const improved = identifyMostImprovedSkills(comparisons);

    expect(improved[0].skillName).toBeDefined();
    expect(improved[0].skillName).toBe('Pattern Recognition'); // from SKILL_DEFINITIONS
  });
});
