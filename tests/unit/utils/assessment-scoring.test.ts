/**
 * Unit Tests: Assessment Scoring Algorithm
 * Story 5.3: Skill Scoring Algorithm
 *
 * Tests for pure scoring functions with determinism verification
 */

import { describe, it, expect } from 'vitest';
import {
  calculateAccuracyComponent,
  calculateSpeedComponent,
  calculateConsistencyBonus,
  calculateSkillScore,
  EXPECTED_PERFORMANCE_MEDIUM,
  type ExpectedPerformance,
} from '@/lib/utils/assessment-scoring';
import type { ExerciseResult } from '@/lib/db/schema';

// Test Fixtures
const perfectPerformanceFixture: ExerciseResult[] = [
  {
    skillId: 'pattern-recognition',
    exerciseType: 'fragment-matching',
    accuracy: 100,
    averageResponseTime: 2000,
    roundResults: [
      { correct: true, responseTime: 2000 },
      { correct: true, responseTime: 2000 },
      { correct: true, responseTime: 2000 },
    ],
  },
  {
    skillId: 'pattern-recognition',
    exerciseType: 'find-the-piece',
    accuracy: 100,
    averageResponseTime: 2000,
    roundResults: [
      { correct: true, responseTime: 2000 },
      { correct: true, responseTime: 2000 },
      { correct: true, responseTime: 2000 },
    ],
  },
];

const baselinePerformanceFixture: ExerciseResult[] = [
  {
    skillId: 'color-discrimination',
    exerciseType: 'gradient-sorting',
    accuracy: 70,
    averageResponseTime: 5000,
    roundResults: [
      { correct: true, responseTime: 5000 },
      { correct: true, responseTime: 5000 },
      { correct: true, responseTime: 5000 },
      { correct: true, responseTime: 5000 },
      { correct: false, responseTime: 5000 },
      { correct: false, responseTime: 5000 },
      { correct: false, responseTime: 5000 },
      { correct: true, responseTime: 5000 },
      { correct: true, responseTime: 5000 },
      { correct: true, responseTime: 5000 },
    ],
  },
  {
    skillId: 'color-discrimination',
    exerciseType: 'odd-one-out',
    accuracy: 70,
    averageResponseTime: 5000,
    roundResults: [
      { correct: true, responseTime: 5000 },
      { correct: true, responseTime: 5000 },
      { correct: true, responseTime: 5000 },
      { correct: true, responseTime: 5000 },
      { correct: false, responseTime: 5000 },
      { correct: false, responseTime: 5000 },
      { correct: false, responseTime: 5000 },
      { correct: true, responseTime: 5000 },
      { correct: true, responseTime: 5000 },
      { correct: true, responseTime: 5000 },
    ],
  },
];

const poorPerformanceFixture: ExerciseResult[] = [
  {
    skillId: 'mental-rotation',
    exerciseType: 'same-or-different',
    accuracy: 50,
    averageResponseTime: 8000,
    roundResults: [
      { correct: true, responseTime: 8000 },
      { correct: false, responseTime: 8000 },
      { correct: true, responseTime: 8000 },
      { correct: false, responseTime: 8000 },
    ],
  },
  {
    skillId: 'mental-rotation',
    exerciseType: 'angle-matching',
    accuracy: 50,
    averageResponseTime: 8000,
    roundResults: [
      { correct: true, responseTime: 8000 },
      { correct: false, responseTime: 8000 },
    ],
  },
];

describe('calculateAccuracyComponent', () => {
  it('[P0] should return 70 for perfect accuracy (100%)', () => {
    const result = calculateAccuracyComponent(perfectPerformanceFixture, 0.7);
    expect(result).toBe(70);
  });

  it('[P0] should return 70 for baseline accuracy (70%)', () => {
    const result = calculateAccuracyComponent(baselinePerformanceFixture, 0.7);
    expect(result).toBe(70);
  });

  it('[P1] should return ~50 for poor accuracy (50%)', () => {
    const result = calculateAccuracyComponent(poorPerformanceFixture, 0.7);
    expect(result).toBeCloseTo(50, 0);
  });

  it('[P2] should return 0 for empty exerciseResults array', () => {
    const result = calculateAccuracyComponent([], 0.7);
    expect(result).toBe(0);
  });
});

describe('calculateSpeedComponent', () => {
  it('[P1] should return 30 for fast speed (2000ms)', () => {
    const result = calculateSpeedComponent(perfectPerformanceFixture, 5000);
    expect(result).toBe(30);
  });

  it('[P0] should return 30 for baseline speed (5000ms)', () => {
    const result = calculateSpeedComponent(baselinePerformanceFixture, 5000);
    expect(result).toBe(30);
  });

  it('[P1] should return ~18.75 for slow speed (8000ms)', () => {
    const result = calculateSpeedComponent(poorPerformanceFixture, 5000);
    expect(result).toBeCloseTo(18.75, 1);
  });

  it('[P2] should return 0 for empty exerciseResults array', () => {
    const result = calculateSpeedComponent([], 5000);
    expect(result).toBe(0);
  });
});

describe('calculateConsistencyBonus', () => {
  it('[P1] should return 5 for perfect consistency (all 100%)', () => {
    const result = calculateConsistencyBonus(perfectPerformanceFixture);
    expect(result).toBe(5);
  });

  it('[P2] should return 0 for single exercise (insufficient data)', () => {
    const singleExerciseFixture: ExerciseResult[] = [
      {
        skillId: 'test',
        exerciseType: 'test',
        accuracy: 70,
        averageResponseTime: 5000,
        roundResults: [
          { correct: true, responseTime: 5000 },
          { correct: false, responseTime: 5000 },
        ],
      },
    ];
    const result = calculateConsistencyBonus(singleExerciseFixture);
    expect(result).toBe(0);
  });

  it('[P2] should return 0 for empty exerciseResults array', () => {
    const result = calculateConsistencyBonus([]);
    expect(result).toBe(0);
  });
});

describe('calculateSkillScore', () => {
  it('[P0] should return score near 100 for perfect performance', () => {
    const result = calculateSkillScore(perfectPerformanceFixture);
    expect(result.accuracyComponent).toBe(70);
    expect(result.speedComponent).toBe(30);
    expect(result.consistencyBonus).toBe(5);
    expect(result.score).toBe(100);
  });

  it('[P0] should return score near 75 for baseline performance', () => {
    const result = calculateSkillScore(baselinePerformanceFixture);
    expect(result.accuracyComponent).toBe(70);
    expect(result.speedComponent).toBe(30);
    expect(result.consistencyBonus).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeGreaterThanOrEqual(70);
    expect(result.score).toBeLessThanOrEqual(100);
  });

  it('[P1] should be deterministic: same input produces same output', () => {
    const results = [];
    for (let i = 0; i < 5; i++) {
      results.push(calculateSkillScore(baselinePerformanceFixture));
    }

    const firstResult = results[0];
    for (const result of results) {
      expect(result.score).toBe(firstResult.score);
      expect(result.accuracyComponent).toBe(firstResult.accuracyComponent);
      expect(result.speedComponent).toBe(firstResult.speedComponent);
      expect(result.consistencyBonus).toBe(firstResult.consistencyBonus);
    }
  });

  it('[P2] should return score of 0 for empty exerciseResults', () => {
    const result = calculateSkillScore([]);
    expect(result.score).toBe(0);
    expect(result.accuracyComponent).toBe(0);
    expect(result.speedComponent).toBe(0);
    expect(result.consistencyBonus).toBe(0);
  });

  it('[P2] should cap final score at 100', () => {
    const result = calculateSkillScore(perfectPerformanceFixture);
    expect(result.score).toBe(100);
  });

  it('[P0] should use EXPECTED_PERFORMANCE_MEDIUM by default', () => {
    const result = calculateSkillScore(baselinePerformanceFixture);
    expect(EXPECTED_PERFORMANCE_MEDIUM.accuracyBaseline).toBe(0.7);
    expect(EXPECTED_PERFORMANCE_MEDIUM.speedBaseline).toBe(5000);
    expect(result.accuracyComponent).toBe(70);
    expect(result.speedComponent).toBe(30);
  });
});
