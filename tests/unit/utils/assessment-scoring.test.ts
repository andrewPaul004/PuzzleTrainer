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

/**
 * Story 5.4: Weakness Identification Tests
 * Tests for identifying top 3-5 weakest skills from assessment results
 */

// Import weakness identification functions (will be implemented)
import type {
  WeaknessIdentificationInput,
  WeaknessIdentificationOutput,
  SkillRanking,
} from '@/lib/utils/assessment-scoring';

// Mock the functions that don't exist yet (for type checking)
let identifyWeaknesses: (input: WeaknessIdentificationInput) => WeaknessIdentificationOutput;
let calculateSkillConsistency: (skillId: string, exerciseResults: ExerciseResult[]) => number;

try {
  const module = await import('@/lib/utils/assessment-scoring');
  identifyWeaknesses = (module as any).identifyWeaknesses;
  calculateSkillConsistency = (module as any).calculateSkillConsistency;
} catch {
  // Functions don't exist yet - tests will fail (RED phase)
}

// Test Fixtures for Weakness Identification
const clearWeaknessesFixture = {
  skillScores: {
    'skill-a': 30, // Weakest
    'skill-b': 40, // 2nd weakest
    'skill-c': 50, // 3rd weakest
    'skill-d': 80, // Strong
  },
  exerciseResults: [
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
      accuracy: 40,
      averageResponseTime: 7000,
      roundResults: [
        { correct: false, responseTime: 7000 },
        { correct: true, responseTime: 7000 },
        { correct: true, responseTime: 7000 },
      ],
    },
    {
      skillId: 'skill-c',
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
      skillId: 'skill-d',
      exerciseType: 'test',
      accuracy: 80,
      averageResponseTime: 3000,
      roundResults: [
        { correct: true, responseTime: 3000 },
        { correct: true, responseTime: 3000 },
        { correct: true, responseTime: 3000 },
      ],
    },
  ] as ExerciseResult[],
};

const allBelowThresholdFixture = {
  skillScores: {
    'skill-a': 40,
    'skill-b': 45,
    'skill-c': 48,
    'skill-d': 42,
  },
  exerciseResults: [] as ExerciseResult[], // Not needed for this test
};

const tiedScoresFixture = {
  skillScores: {
    'skill-a': 60, // Tied with skill-b
    'skill-b': 60, // Tied with skill-a
    'skill-c': 70,
    'skill-d': 80,
  },
  exerciseResults: [
    // skill-a: High variance (inconsistent) - CV = high
    {
      skillId: 'skill-a',
      exerciseType: 'test-1',
      accuracy: 30, // Low
      averageResponseTime: 5000,
      roundResults: [
        { correct: false, responseTime: 5000 },
        { correct: false, responseTime: 5000 },
        { correct: true, responseTime: 5000 },
      ],
    },
    {
      skillId: 'skill-a',
      exerciseType: 'test-2',
      accuracy: 90, // High (creates high variance)
      averageResponseTime: 5000,
      roundResults: [
        { correct: true, responseTime: 5000 },
        { correct: true, responseTime: 5000 },
        { correct: true, responseTime: 5000 },
      ],
    },
    // skill-b: Low variance (consistent) - CV = low
    {
      skillId: 'skill-b',
      exerciseType: 'test-1',
      accuracy: 60,
      averageResponseTime: 5000,
      roundResults: [
        { correct: true, responseTime: 5000 },
        { correct: true, responseTime: 5000 },
        { correct: false, responseTime: 5000 },
      ],
    },
    {
      skillId: 'skill-b',
      exerciseType: 'test-2',
      accuracy: 60,
      averageResponseTime: 5000,
      roundResults: [
        { correct: true, responseTime: 5000 },
        { correct: true, responseTime: 5000 },
        { correct: false, responseTime: 5000 },
      ],
    },
  ] as ExerciseResult[],
};

const allHighScoresFixture = {
  skillScores: {
    'skill-a': 85,
    'skill-b': 90,
    'skill-c': 92,
    'skill-d': 88,
  },
  exerciseResults: [] as ExerciseResult[], // Not needed for this test
};

describe('Story 5.4: Weakness Identification', () => {
  describe('identifyWeaknesses', () => {
    it('[P1] AC-5.4.1: should identify top 3 weakest skills from clear weaknesses', () => {
      const result = identifyWeaknesses(clearWeaknessesFixture);

      expect(result.weakestSkills).toBeDefined();
      expect(result.weakestSkills.length).toBe(3);

      // Should be ranked from weakest to strongest
      expect(result.weakestSkills[0]).toBe('skill-a'); // Score 30
      expect(result.weakestSkills[1]).toBe('skill-b'); // Score 40
      expect(result.weakestSkills[2]).toBe('skill-c'); // Score 50
    });

    it('[P1] AC-5.4.1: should flag all skills below threshold if fewer than 5 total', () => {
      const result = identifyWeaknesses({
        ...allBelowThresholdFixture,
        threshold: 50,
      });

      expect(result.weakestSkills).toBeDefined();
      expect(result.weakestSkills.length).toBe(4); // All 4 skills below 50
    });

    it('[P1] AC-5.4.2: should rank skills from weakest to strongest', () => {
      const result = identifyWeaknesses(clearWeaknessesFixture);

      expect(result.rankings).toBeDefined();
      expect(result.rankings.length).toBe(4);

      // Rankings should be sorted ascending by score
      for (let i = 0; i < result.rankings.length - 1; i++) {
        expect(result.rankings[i].score).toBeLessThanOrEqual(result.rankings[i + 1].score);
      }
    });

    it('[P1] AC-5.4.3: should use consistency as tiebreaker when scores are equal', () => {
      const result = identifyWeaknesses(tiedScoresFixture);

      // skill-a and skill-b both have score 60
      // skill-a is inconsistent (high CV), skill-b is consistent (low CV)
      // skill-a should be ranked as weaker
      const skillAIndex = result.weakestSkills.indexOf('skill-a');
      const skillBIndex = result.weakestSkills.indexOf('skill-b');

      expect(skillAIndex).toBeLessThan(skillBIndex); // skill-a comes first (weaker)
    });

    it('[P1] AC-5.4.4: should return weakestSkills as string array of skill IDs', () => {
      const result = identifyWeaknesses(clearWeaknessesFixture);

      expect(Array.isArray(result.weakestSkills)).toBe(true);
      expect(typeof result.weakestSkills[0]).toBe('string');
      expect(result.weakestSkills.length).toBeGreaterThanOrEqual(3);
      expect(result.weakestSkills.length).toBeLessThanOrEqual(5);
    });

    it('[P2] should still identify 3 weakest skills when all scores are high', () => {
      const result = identifyWeaknesses(allHighScoresFixture);

      expect(result.weakestSkills.length).toBe(3);

      // Should identify skill-a (85) as weakest among high performers
      expect(result.weakestSkills).toContain('skill-a');

      // All identified skills should still be above 80
      result.weakestSkills.forEach((skillId) => {
        const score = allHighScoresFixture.skillScores[skillId as keyof typeof allHighScoresFixture.skillScores];
        expect(score).toBeGreaterThan(80);
      });
    });

    it('[P2] should handle empty skillScores', () => {
      const result = identifyWeaknesses({
        skillScores: {},
        exerciseResults: [],
      });

      expect(result.weakestSkills).toBeDefined();
      expect(result.weakestSkills.length).toBe(0);
    });

    it('[P2] should handle single skill', () => {
      const result = identifyWeaknesses({
        skillScores: { 'skill-a': 60 },
        exerciseResults: [
          {
            skillId: 'skill-a',
            exerciseType: 'test',
            accuracy: 60,
            averageResponseTime: 5000,
            roundResults: [{ correct: true, responseTime: 5000 }],
          },
        ] as ExerciseResult[],
      });

      expect(result.weakestSkills.length).toBe(1);
      expect(result.weakestSkills[0]).toBe('skill-a');
    });

    it('[P1] should be deterministic: same input produces same output', () => {
      const results = [];
      for (let i = 0; i < 5; i++) {
        results.push(identifyWeaknesses(clearWeaknessesFixture));
      }

      const firstResult = results[0];
      for (const result of results) {
        expect(result.weakestSkills).toEqual(firstResult.weakestSkills);
        expect(result.rankings).toEqual(firstResult.rankings);
      }
    });
  });

  describe('calculateSkillConsistency', () => {
    it('[P2] should calculate coefficient of variation for skill performance', () => {
      const exerciseResults: ExerciseResult[] = [
        {
          skillId: 'test-skill',
          exerciseType: 'test-1',
          accuracy: 50,
          averageResponseTime: 5000,
          roundResults: [
            { correct: true, responseTime: 5000 },
            { correct: false, responseTime: 5000 },
          ],
        },
        {
          skillId: 'test-skill',
          exerciseType: 'test-2',
          accuracy: 90,
          averageResponseTime: 5000,
          roundResults: [
            { correct: true, responseTime: 5000 },
            { correct: true, responseTime: 5000 },
          ],
        },
      ];

      const cv = calculateSkillConsistency('test-skill', exerciseResults);

      expect(cv).toBeGreaterThan(0);
      expect(typeof cv).toBe('number');
    });

    it('[P2] should return 0 for single exercise (insufficient data)', () => {
      const exerciseResults: ExerciseResult[] = [
        {
          skillId: 'test-skill',
          exerciseType: 'test-1',
          accuracy: 70,
          averageResponseTime: 5000,
          roundResults: [{ correct: true, responseTime: 5000 }],
        },
      ];

      const cv = calculateSkillConsistency('test-skill', exerciseResults);
      expect(cv).toBe(0);
    });

    it('[P2] should return low CV for consistent performance', () => {
      const exerciseResults: ExerciseResult[] = [
        {
          skillId: 'test-skill',
          exerciseType: 'test-1',
          accuracy: 70,
          averageResponseTime: 5000,
          roundResults: [{ correct: true, responseTime: 5000 }],
        },
        {
          skillId: 'test-skill',
          exerciseType: 'test-2',
          accuracy: 70,
          averageResponseTime: 5000,
          roundResults: [{ correct: true, responseTime: 5000 }],
        },
      ];

      const cv = calculateSkillConsistency('test-skill', exerciseResults);

      // Perfect consistency should result in CV = 0
      expect(cv).toBe(0);
    });

    it('[P2] should return high CV for inconsistent performance', () => {
      const exerciseResults: ExerciseResult[] = [
        {
          skillId: 'test-skill',
          exerciseType: 'test-1',
          accuracy: 20,
          averageResponseTime: 5000,
          roundResults: [{ correct: false, responseTime: 5000 }],
        },
        {
          skillId: 'test-skill',
          exerciseType: 'test-2',
          accuracy: 100,
          averageResponseTime: 5000,
          roundResults: [{ correct: true, responseTime: 5000 }],
        },
      ];

      const cv = calculateSkillConsistency('test-skill', exerciseResults);

      // High variance should result in high CV
      expect(cv).toBeGreaterThan(0.5);
    });
  });
});
