/**
 * Unit Tests: XP Calculator
 * Story 7.1 - XP & Level System Core
 *
 * Tests the pure XP calculation function following ATDD red-green-refactor cycle.
 * All tests written using Given-When-Then format for clarity.
 *
 * ATDD Phase: RED - These tests are expected to FAIL until implementation is complete.
 */

import { describe, it, expect } from 'vitest';
import {
  calculateXP,
  BASE_XP,
  MAX_PERFORMANCE_BONUS,
  STREAK_THRESHOLD_MEDIUM,
  STREAK_THRESHOLD_HIGH,
} from '@/lib/utils/xp-calculator';

describe('XP Calculator - Base XP (AC-7.1.1)', () => {
  it('should award 10 base XP regardless of score (0% score)', () => {
    // GIVEN: User completes session with 0% score
    const params = { score: 0, currentStreak: 0 };

    // WHEN: XP is calculated
    const result = calculateXP(params);

    // THEN: Base XP is 10
    expect(result.baseXP).toBe(10);
    expect(BASE_XP).toBe(10); // Constant verification
  });

  it('should award 10 base XP regardless of score (100% score)', () => {
    // GIVEN: User completes session with 100% score
    const params = { score: 100, currentStreak: 0 };

    // WHEN: XP is calculated
    const result = calculateXP(params);

    // THEN: Base XP is 10
    expect(result.baseXP).toBe(10);
  });

  it('should include base XP in total XP', () => {
    // GIVEN: User completes session
    const params = { score: 0, currentStreak: 0 };

    // WHEN: XP is calculated
    const result = calculateXP(params);

    // THEN: Total XP includes base XP
    expect(result.totalXP).toBeGreaterThanOrEqual(result.baseXP);
  });
});

describe('XP Calculator - Performance Bonus (AC-7.1.2)', () => {
  it('should award 0 bonus for 0% score', () => {
    // GIVEN: User scores 0%
    const params = { score: 0, currentStreak: 0 };

    // WHEN: XP is calculated
    const result = calculateXP(params);

    // THEN: Performance bonus is 0
    expect(result.performanceBonus).toBe(0);
    expect(result.totalXP).toBe(10); // Base only
  });

  it('should award 20 bonus for 50% score', () => {
    // GIVEN: User scores 50%
    const params = { score: 50, currentStreak: 0 };

    // WHEN: XP is calculated
    const result = calculateXP(params);

    // THEN: Performance bonus is (50/100) * 40 = 20
    expect(result.performanceBonus).toBe(20);
    expect(result.totalXP).toBe(30); // 10 base + 20 bonus
  });

  it('should award 32 bonus for 80% score', () => {
    // GIVEN: User scores 80%
    const params = { score: 80, currentStreak: 0 };

    // WHEN: XP is calculated
    const result = calculateXP(params);

    // THEN: Performance bonus is (80/100) * 40 = 32
    expect(result.performanceBonus).toBe(32);
    expect(result.totalXP).toBe(42); // 10 base + 32 bonus
  });

  it('should award maximum 40 bonus for 100% score', () => {
    // GIVEN: User scores 100%
    const params = { score: 100, currentStreak: 0 };

    // WHEN: XP is calculated
    const result = calculateXP(params);

    // THEN: Performance bonus is capped at 40
    expect(result.performanceBonus).toBe(40);
    expect(result.totalXP).toBe(50); // 10 base + 40 bonus
    expect(MAX_PERFORMANCE_BONUS).toBe(40); // Constant verification
  });

  it('should round performance bonus to nearest integer', () => {
    // GIVEN: User scores 33% (would be 13.2 bonus)
    const params = { score: 33, currentStreak: 0 };

    // WHEN: XP is calculated
    const result = calculateXP(params);

    // THEN: Performance bonus is rounded
    expect(result.performanceBonus).toBe(13); // Math.round(13.2) = 13
    expect(Number.isInteger(result.performanceBonus)).toBe(true);
  });
});

describe('XP Calculator - Streak Bonus (AC-7.1.3)', () => {
  it('should award no streak bonus for 0-6 day streak', () => {
    // GIVEN: User has 6-day streak, scores 80%
    const params = { score: 80, currentStreak: 6 };

    // WHEN: XP is calculated
    const result = calculateXP(params);

    // THEN: No streak bonus applied
    expect(result.streakBonus).toBe(0);
    expect(result.totalXP).toBe(42); // 10 base + 32 performance + 0 streak
  });

  it('should award +10% streak bonus for 7-day streak', () => {
    // GIVEN: User has 7-day streak, scores 80%
    const params = { score: 80, currentStreak: 7 };

    // WHEN: XP is calculated
    const result = calculateXP(params);

    // THEN: Streak bonus is 10% of (base + performance)
    // (10 + 32) * 0.10 = 4.2 → rounds to 4
    expect(result.streakBonus).toBe(4);
    expect(result.totalXP).toBe(46); // 10 + 32 + 4
    expect(STREAK_THRESHOLD_MEDIUM).toBe(7); // Constant verification
  });

  it('should award +10% streak bonus for 29-day streak', () => {
    // GIVEN: User has 29-day streak (still in 7-29 range), scores 50%
    const params = { score: 50, currentStreak: 29 };

    // WHEN: XP is calculated
    const result = calculateXP(params);

    // THEN: Streak bonus is 10% of (base + performance)
    // (10 + 20) * 0.10 = 3
    expect(result.streakBonus).toBe(3);
    expect(result.totalXP).toBe(33); // 10 + 20 + 3
  });

  it('should award +25% streak bonus for 30-day streak', () => {
    // GIVEN: User has 30-day streak, scores 80%
    const params = { score: 80, currentStreak: 30 };

    // WHEN: XP is calculated
    const result = calculateXP(params);

    // THEN: Streak bonus is 25% of (base + performance)
    // (10 + 32) * 0.25 = 10.5 → rounds to 11
    expect(result.streakBonus).toBe(11);
    expect(result.totalXP).toBe(53); // 10 + 32 + 11
    expect(STREAK_THRESHOLD_HIGH).toBe(30); // Constant verification
  });

  it('should award +25% streak bonus for 100-day streak', () => {
    // GIVEN: User has 100-day streak, scores 100%
    const params = { score: 100, currentStreak: 100 };

    // WHEN: XP is calculated
    const result = calculateXP(params);

    // THEN: Streak bonus is 25% of (base + performance)
    // (10 + 40) * 0.25 = 12.5 → rounds to 13
    expect(result.streakBonus).toBe(13);
    expect(result.totalXP).toBe(63); // 10 + 40 + 13 (maximum possible XP)
  });

  it('should round streak bonus to nearest integer', () => {
    // GIVEN: User has 30-day streak, scores 0% (edge case)
    const params = { score: 0, currentStreak: 30 };

    // WHEN: XP is calculated
    const result = calculateXP(params);

    // THEN: Streak bonus is rounded
    // (10 + 0) * 0.25 = 2.5 → rounds to 3
    expect(result.streakBonus).toBe(3);
    expect(Number.isInteger(result.streakBonus)).toBe(true);
  });
});

describe('XP Calculator - Total XP Formula (AC-7.1.4)', () => {
  it('should calculate totalXP = base + performance + streak', () => {
    // GIVEN: User scores 80%, has 7-day streak
    const params = { score: 80, currentStreak: 7 };

    // WHEN: XP is calculated
    const result = calculateXP(params);

    // THEN: Total is sum of all components
    expect(result.totalXP).toBe(result.baseXP + result.performanceBonus + result.streakBonus);
    expect(result.totalXP).toBe(46); // 10 + 32 + 4
  });

  it('should be deterministic (same inputs → same outputs)', () => {
    // GIVEN: Same parameters
    const params = { score: 75, currentStreak: 15 };

    // WHEN: XP is calculated twice
    const result1 = calculateXP(params);
    const result2 = calculateXP(params);

    // THEN: Results are identical
    expect(result1).toEqual(result2);
  });

  it('should return XPCalculationResult with all fields', () => {
    // GIVEN: User completes session
    const params = { score: 60, currentStreak: 10 };

    // WHEN: XP is calculated
    const result = calculateXP(params);

    // THEN: Result includes all breakdown fields
    expect(result).toHaveProperty('baseXP');
    expect(result).toHaveProperty('performanceBonus');
    expect(result).toHaveProperty('streakBonus');
    expect(result).toHaveProperty('totalXP');
  });

  it('should return all XP values as integers (no decimals)', () => {
    // GIVEN: Scores that might produce decimal intermediate values
    const params = { score: 33, currentStreak: 30 };

    // WHEN: XP is calculated
    const result = calculateXP(params);

    // THEN: All values are integers
    expect(Number.isInteger(result.baseXP)).toBe(true);
    expect(Number.isInteger(result.performanceBonus)).toBe(true);
    expect(Number.isInteger(result.streakBonus)).toBe(true);
    expect(Number.isInteger(result.totalXP)).toBe(true);
  });
});

describe('XP Calculator - Edge Cases & Validation', () => {
  it('should calculate minimum XP (0% score, 0 streak)', () => {
    // GIVEN: Minimum inputs
    const params = { score: 0, currentStreak: 0 };

    // WHEN: XP is calculated
    const result = calculateXP(params);

    // THEN: Minimum XP is base only (10)
    expect(result.totalXP).toBe(10);
  });

  it('should calculate maximum XP (100% score, 30+ streak)', () => {
    // GIVEN: Maximum inputs
    const params = { score: 100, currentStreak: 30 };

    // WHEN: XP is calculated
    const result = calculateXP(params);

    // THEN: Maximum XP is 63
    // 10 base + 40 performance + 13 streak
    expect(result.totalXP).toBe(63);
  });

  it('should handle negative score gracefully (treat as 0)', () => {
    // GIVEN: Invalid negative score
    const params = { score: -10, currentStreak: 0 };

    // WHEN: XP is calculated
    const result = calculateXP(params);

    // THEN: Should not crash, treat as minimum
    // Implementation should validate: score = Math.max(0, score)
    expect(result.performanceBonus).toBe(0);
    expect(result.totalXP).toBeGreaterThanOrEqual(10);
  });

  it('should handle score > 100 gracefully (cap at 100)', () => {
    // GIVEN: Invalid score > 100
    const params = { score: 150, currentStreak: 0 };

    // WHEN: XP is calculated
    const result = calculateXP(params);

    // THEN: Should not crash, cap performance bonus at max
    // Implementation should validate: score = Math.min(100, score)
    expect(result.performanceBonus).toBeLessThanOrEqual(40);
  });

  it('should handle negative streak gracefully (treat as 0)', () => {
    // GIVEN: Invalid negative streak
    const params = { score: 80, currentStreak: -5 };

    // WHEN: XP is calculated
    const result = calculateXP(params);

    // THEN: Should not crash, no streak bonus
    // Implementation should validate: currentStreak = Math.max(0, currentStreak)
    expect(result.streakBonus).toBe(0);
  });
});

describe('XP Calculator - Performance (AC-7.1.8)', () => {
  it('should complete calculation in < 10ms', () => {
    // GIVEN: Standard inputs
    const params = { score: 80, currentStreak: 15 };

    // WHEN: Performance is measured
    const start = performance.now();
    calculateXP(params);
    const end = performance.now();
    const duration = end - start;

    // THEN: Calculation completes in < 10ms
    expect(duration).toBeLessThan(10);
  });

  it('should be synchronous (no async overhead)', () => {
    // GIVEN: Function is called
    const params = { score: 50, currentStreak: 10 };

    // WHEN: Result is checked
    const result = calculateXP(params);

    // THEN: Result is immediate (not a Promise)
    expect(result).not.toBeInstanceOf(Promise);
    expect(typeof result).toBe('object');
  });
});
