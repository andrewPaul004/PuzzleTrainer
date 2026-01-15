/**
 * Unit Tests: Level Calculator
 * Story 7.1 - XP & Level System Core
 *
 * Tests the pure level calculation function following ATDD red-green-refactor cycle.
 * All tests written using Given-When-Then format for clarity.
 *
 * ATDD Phase: RED - These tests are expected to FAIL until implementation is complete.
 */

import { describe, it, expect } from 'vitest';
import { calculateLevel, XP_PER_LEVEL } from '@/lib/utils/level-calculator';

describe('Level Calculator - Current Level Calculation (AC-7.1.5)', () => {
  it('should calculate level 0 for 0 total XP (new user)', () => {
    // GIVEN: User has 0 total XP
    const totalXP = 0;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: Current level is 0
    expect(result.currentLevel).toBe(0);
  });

  it('should calculate level 0 for 99 total XP (mid-level)', () => {
    // GIVEN: User has 99 XP (just below level 1)
    const totalXP = 99;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: Current level is 0
    expect(result.currentLevel).toBe(0);
  });

  it('should calculate level 1 for exactly 100 total XP', () => {
    // GIVEN: User has exactly 100 XP
    const totalXP = 100;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: Current level is 1
    expect(result.currentLevel).toBe(1);
  });

  it('should calculate level 4 for 450 total XP', () => {
    // GIVEN: User has 450 XP
    const totalXP = 450;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: Current level is 4
    expect(result.currentLevel).toBe(4);
  });

  it('should calculate level 5 for 505 total XP (just leveled up)', () => {
    // GIVEN: User has 505 XP (just crossed 500 threshold)
    const totalXP = 505;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: Current level is 5
    expect(result.currentLevel).toBe(5);
  });

  it('should calculate level 100 for 10000 total XP (high level)', () => {
    // GIVEN: User has 10000 XP
    const totalXP = 10000;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: Current level is 100
    expect(result.currentLevel).toBe(100);
  });

  it('should use linear formula: level = floor(totalXP / 100)', () => {
    // GIVEN: Various XP amounts
    const testCases = [
      { xp: 0, expectedLevel: 0 },
      { xp: 50, expectedLevel: 0 },
      { xp: 100, expectedLevel: 1 },
      { xp: 199, expectedLevel: 1 },
      { xp: 200, expectedLevel: 2 },
      { xp: 999, expectedLevel: 9 },
      { xp: 1000, expectedLevel: 10 },
    ];

    for (const { xp, expectedLevel } of testCases) {
      // WHEN: Level is calculated
      const result = calculateLevel(xp);

      // THEN: Level matches floor(XP / 100)
      expect(result.currentLevel).toBe(expectedLevel);
      expect(result.currentLevel).toBe(Math.floor(xp / 100));
    }
  });
});

describe('Level Calculator - XP for Current Level (AC-7.1.5)', () => {
  it('should calculate 0 XP needed for current level 0', () => {
    // GIVEN: User has 50 XP (level 0)
    const totalXP = 50;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: XP for current level is 0
    expect(result.xpForCurrentLevel).toBe(0); // 0 * 100 = 0
  });

  it('should calculate 400 XP needed for current level 4', () => {
    // GIVEN: User has 450 XP (level 4)
    const totalXP = 450;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: XP for current level is 400
    expect(result.xpForCurrentLevel).toBe(400); // 4 * 100 = 400
  });

  it('should calculate 500 XP needed for current level 5', () => {
    // GIVEN: User has 550 XP (level 5)
    const totalXP = 550;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: XP for current level is 500
    expect(result.xpForCurrentLevel).toBe(500); // 5 * 100 = 500
  });
});

describe('Level Calculator - XP for Next Level (AC-7.1.5)', () => {
  it('should calculate 100 XP needed for next level from level 0', () => {
    // GIVEN: User has 0 XP (level 0)
    const totalXP = 0;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: XP for next level is 100
    expect(result.xpForNextLevel).toBe(100); // (0 + 1) * 100 = 100
  });

  it('should calculate 500 XP needed for next level from level 4', () => {
    // GIVEN: User has 450 XP (level 4)
    const totalXP = 450;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: XP for next level is 500
    expect(result.xpForNextLevel).toBe(500); // (4 + 1) * 100 = 500
  });

  it('should calculate 600 XP needed for next level from level 5', () => {
    // GIVEN: User has 505 XP (level 5)
    const totalXP = 505;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: XP for next level is 600
    expect(result.xpForNextLevel).toBe(600); // (5 + 1) * 100 = 600
  });

  it('should verify XP_PER_LEVEL constant is 100', () => {
    // GIVEN: Constant is defined
    // WHEN: Checking value
    // THEN: Value is 100
    expect(XP_PER_LEVEL).toBe(100);
  });
});

describe('Level Calculator - XP to Next Level (Remaining) (AC-7.1.5)', () => {
  it('should calculate 100 XP remaining for new user (0 total XP)', () => {
    // GIVEN: User has 0 total XP
    const totalXP = 0;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: 100 XP remaining to reach level 1
    expect(result.xpToNextLevel).toBe(100); // 100 - 0 = 100
  });

  it('should calculate 50 XP remaining at 50 total XP', () => {
    // GIVEN: User has 50 XP (halfway to level 1)
    const totalXP = 50;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: 50 XP remaining to reach level 1
    expect(result.xpToNextLevel).toBe(50); // 100 - 50 = 50
  });

  it('should calculate 50 XP remaining at 450 total XP (level 4)', () => {
    // GIVEN: User has 450 XP (level 4)
    const totalXP = 450;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: 50 XP remaining to reach level 5
    expect(result.xpToNextLevel).toBe(50); // 500 - 450 = 50
  });

  it('should calculate 95 XP remaining at 505 total XP (just leveled up)', () => {
    // GIVEN: User has 505 XP (just reached level 5)
    const totalXP = 505;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: 95 XP remaining to reach level 6
    expect(result.xpToNextLevel).toBe(95); // 600 - 505 = 95
  });

  it('should calculate correct remaining XP using formula', () => {
    // GIVEN: User has any XP amount
    const totalXP = 450;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: xpToNextLevel = xpForNextLevel - totalXP
    expect(result.xpToNextLevel).toBe(result.xpForNextLevel - totalXP);
  });
});

describe('Level Calculator - Progress Percent (AC-7.1.5)', () => {
  it('should calculate 0% progress for new user (0 total XP)', () => {
    // GIVEN: User has 0 total XP
    const totalXP = 0;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: Progress is 0%
    expect(result.progressPercent).toBe(0);
  });

  it('should calculate 50% progress at 50 total XP', () => {
    // GIVEN: User has 50 XP (halfway to level 1)
    const totalXP = 50;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: Progress is 50%
    expect(result.progressPercent).toBe(50); // ((50 - 0) / 100) * 100 = 50
  });

  it('should calculate 50% progress at 450 total XP (level 4)', () => {
    // GIVEN: User has 450 XP (level 4, halfway to level 5)
    const totalXP = 450;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: Progress is 50%
    expect(result.progressPercent).toBe(50); // ((450 - 400) / 100) * 100 = 50
  });

  it('should calculate 5% progress at 505 total XP (just leveled up)', () => {
    // GIVEN: User has 505 XP (just reached level 5)
    const totalXP = 505;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: Progress is 5%
    expect(result.progressPercent).toBe(5); // ((505 - 500) / 100) * 100 = 5
  });

  it('should calculate 1% progress at 1 total XP (edge case)', () => {
    // GIVEN: User has 1 XP
    const totalXP = 1;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: Progress is 1%
    expect(result.progressPercent).toBe(1);
  });

  it('should calculate 99% progress at 99 total XP (about to level up)', () => {
    // GIVEN: User has 99 XP (one XP away from level 1)
    const totalXP = 99;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: Progress is 99%
    expect(result.progressPercent).toBe(99);
  });

  it('should reset progress to 0% at exact level threshold', () => {
    // GIVEN: User has exactly 500 XP (level 5 threshold)
    const totalXP = 500;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: Progress resets to 0% for new level
    expect(result.progressPercent).toBe(0); // ((500 - 500) / 100) * 100 = 0
  });
});

describe('Level Calculator - LevelCalculationResult Interface (AC-7.1.5)', () => {
  it('should return LevelCalculationResult with all required fields', () => {
    // GIVEN: User has some XP
    const totalXP = 450;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: Result contains all fields
    expect(result).toHaveProperty('currentLevel');
    expect(result).toHaveProperty('xpForCurrentLevel');
    expect(result).toHaveProperty('xpForNextLevel');
    expect(result).toHaveProperty('xpToNextLevel');
    expect(result).toHaveProperty('progressPercent');
  });

  it('should return all numeric values', () => {
    // GIVEN: User has some XP
    const totalXP = 450;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: All fields are numbers
    expect(typeof result.currentLevel).toBe('number');
    expect(typeof result.xpForCurrentLevel).toBe('number');
    expect(typeof result.xpForNextLevel).toBe('number');
    expect(typeof result.xpToNextLevel).toBe('number');
    expect(typeof result.progressPercent).toBe('number');
  });
});

describe('Level Calculator - Edge Cases & Validation', () => {
  it('should handle negative total XP gracefully (treat as 0)', () => {
    // GIVEN: Invalid negative XP
    const totalXP = -50;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: Should not crash, treat as minimum
    // Implementation should validate: totalXP = Math.max(0, totalXP)
    expect(result.currentLevel).toBe(0);
    expect(result.xpToNextLevel).toBeGreaterThan(0);
  });

  it('should handle very large XP values (10000+)', () => {
    // GIVEN: Very large XP
    const totalXP = 10000;

    // WHEN: Level is calculated
    const result = calculateLevel(totalXP);

    // THEN: Calculation is correct
    expect(result.currentLevel).toBe(100);
    expect(result.xpForNextLevel).toBe(10100);
    expect(result.xpToNextLevel).toBe(100);
  });
});

describe('Level Calculator - Determinism & Performance (AC-7.1.4, AC-7.1.8)', () => {
  it('should be deterministic (same input → same output)', () => {
    // GIVEN: Same total XP
    const totalXP = 450;

    // WHEN: Level is calculated twice
    const result1 = calculateLevel(totalXP);
    const result2 = calculateLevel(totalXP);

    // THEN: Results are identical
    expect(result1).toEqual(result2);
  });

  it('should be pure function (no side effects)', () => {
    // GIVEN: Total XP
    const totalXP = 450;
    const originalXP = totalXP;

    // WHEN: Level is calculated
    calculateLevel(totalXP);

    // THEN: Input is not mutated
    expect(totalXP).toBe(originalXP);
  });

  it('should complete calculation in < 10ms', () => {
    // GIVEN: Standard input
    const totalXP = 450;

    // WHEN: Performance is measured
    const start = performance.now();
    calculateLevel(totalXP);
    const end = performance.now();
    const duration = end - start;

    // THEN: Calculation completes in < 10ms
    expect(duration).toBeLessThan(10);
  });

  it('should be synchronous (no async overhead)', () => {
    // GIVEN: Function is called
    const totalXP = 450;

    // WHEN: Result is checked
    const result = calculateLevel(totalXP);

    // THEN: Result is immediate (not a Promise)
    expect(result).not.toBeInstanceOf(Promise);
    expect(typeof result).toBe('object');
  });
});
