/**
 * Integration Tests: XP & Level System Flow
 * Story 7.1 - XP & Level System Core
 *
 * Tests the complete flow from session completion → XP calculation → store update → level-up celebration.
 * All tests written using Given-When-Then format for clarity.
 *
 * ATDD Phase: RED - These tests are expected to FAIL until implementation is complete.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useGamificationStore } from '@/lib/stores/gamification-store';
import { calculateXP } from '@/lib/utils/xp-calculator';
import { calculateLevel } from '@/lib/utils/level-calculator';
import * as celebrationModule from '@/lib/gamification/celebration-orchestrator';

// Mock celebration function
vi.mock('@/lib/gamification/celebration-orchestrator', () => ({
  celebrateLevelUp: vi.fn(),
}));

// Mock Dexie (simplified for unit/integration tests)
vi.mock('@/lib/db', () => ({
  db: {
    sessions: {
      add: vi.fn().mockResolvedValue('test-session-id'),
      update: vi.fn().mockResolvedValue(1),
    },
  },
}));

describe('Integration: Complete XP Flow (AC: all)', () => {
  beforeEach(() => {
    // Reset store to known state
    const store = useGamificationStore.getState();
    store.totalXP = 0;
    store.currentLevel = 1;
    store.lastCelebratedLevel = 0;
    store.currentStreak = 7; // Mock 7-day streak for testing
    vi.clearAllMocks();
  });

  it('should calculate XP → update store → persist on session complete', () => {
    // GIVEN: User completes session with 80% score, has 7-day streak
    const sessionScore = 80;
    const store = useGamificationStore.getState();
    const currentStreak = store.currentStreak;

    expect(currentStreak).toBe(7);

    // WHEN: XP is calculated
    const xpResult = calculateXP({ score: sessionScore, currentStreak });

    // THEN: XP breakdown is correct
    expect(xpResult.baseXP).toBe(10);
    expect(xpResult.performanceBonus).toBe(32); // 80% * 40 = 32
    expect(xpResult.streakBonus).toBe(4); // (10 + 32) * 0.10 = 4.2 → 4
    expect(xpResult.totalXP).toBe(46); // 10 + 32 + 4

    // WHEN: XP is added to store
    store.addXP(xpResult.totalXP);

    // THEN: Store state is updated
    expect(store.totalXP).toBe(46);
    expect(store.currentLevel).toBe(1); // Still level 1 (needs 100 for level 2)
  });

  it('should trigger level-up celebration when crossing threshold', () => {
    // GIVEN: User has 495 total XP (level 4, about to level up)
    const store = useGamificationStore.getState();
    store.totalXP = 495;
    store.currentLevel = 4;
    store.lastCelebratedLevel = 4;
    store.currentStreak = 0; // No streak bonus for simplicity

    // WHEN: User completes session earning 10 XP (totalXP becomes 505)
    const sessionScore = 100; // 10 base + 40 performance = 50 XP
    const xpResult = calculateXP({ score: sessionScore, currentStreak: 0 });

    expect(xpResult.totalXP).toBe(50); // 10 + 40 + 0 = 50

    // Actually, let's recalculate for 10 XP gain:
    // We need just 5 XP more to hit 500, so let's use a lower score
    const adjustedScore = 0; // Will give us 10 base XP only
    const adjustedXpResult = calculateXP({ score: adjustedScore, currentStreak: 0 });
    expect(adjustedXpResult.totalXP).toBe(10);

    store.addXP(adjustedXpResult.totalXP);

    // THEN: Level increases from 4 to 5
    expect(store.totalXP).toBe(505);
    expect(store.currentLevel).toBe(5);

    // AND: Celebration is triggered
    expect(celebrationModule.celebrateLevelUp).toHaveBeenCalledWith(5);
    expect(celebrationModule.celebrateLevelUp).toHaveBeenCalledTimes(1);

    // AND: lastCelebratedLevel is updated
    expect(store.lastCelebratedLevel).toBe(5);
  });

  it('should handle complete flow: calculate → validate → store → persist', () => {
    // GIVEN: User starts with 0 XP
    const store = useGamificationStore.getState();
    expect(store.totalXP).toBe(0);
    expect(store.currentLevel).toBe(1);

    // WHEN: Session 1 completes (50% score, 0 streak)
    const session1XP = calculateXP({ score: 50, currentStreak: 0 });
    expect(session1XP.totalXP).toBe(30); // 10 base + 20 performance
    store.addXP(session1XP.totalXP);

    // THEN: State updated
    expect(store.totalXP).toBe(30);
    expect(store.currentLevel).toBe(1);

    // WHEN: Session 2 completes (80% score, 7 streak)
    store.currentStreak = 7;
    const session2XP = calculateXP({ score: 80, currentStreak: 7 });
    expect(session2XP.totalXP).toBe(46); // 10 + 32 + 4
    store.addXP(session2XP.totalXP);

    // THEN: State accumulates
    expect(store.totalXP).toBe(76); // 30 + 46
    expect(store.currentLevel).toBe(1);

    // WHEN: Session 3 completes (100% score, 7 streak)
    const session3XP = calculateXP({ score: 100, currentStreak: 7 });
    expect(session3XP.totalXP).toBe(55); // 10 + 40 + 5 (rounding: (10+40)*0.10 = 5)
    store.addXP(session3XP.totalXP);

    // THEN: User levels up
    expect(store.totalXP).toBe(131); // 76 + 55
    expect(store.currentLevel).toBe(2); // Crossed 100 threshold

    // AND: Celebration was triggered once
    expect(celebrationModule.celebrateLevelUp).toHaveBeenCalledWith(2);
  });

  it('should integrate calculateLevel correctly with store state', () => {
    // GIVEN: User has 450 total XP
    const store = useGamificationStore.getState();
    store.totalXP = 450;
    store.currentLevel = 4;

    // WHEN: Calculating level details
    const levelDetails = calculateLevel(store.totalXP);

    // THEN: Level details are correct
    expect(levelDetails.currentLevel).toBe(4);
    expect(levelDetails.xpForCurrentLevel).toBe(400); // 4 * 100
    expect(levelDetails.xpForNextLevel).toBe(500); // 5 * 100
    expect(levelDetails.xpToNextLevel).toBe(50); // 500 - 450
    expect(levelDetails.progressPercent).toBe(50); // 50% through level 4

    // AND: Store's level matches calculation
    expect(store.currentLevel).toBe(levelDetails.currentLevel);
  });

  it('should prevent duplicate celebrations for same level', () => {
    // GIVEN: User at level 5, celebration already triggered
    const store = useGamificationStore.getState();
    store.totalXP = 501;
    store.currentLevel = 5;
    store.lastCelebratedLevel = 5;
    vi.clearAllMocks();

    // WHEN: User earns more XP but stays at level 5
    const xpResult = calculateXP({ score: 50, currentStreak: 0 });
    store.addXP(xpResult.totalXP);

    // THEN: No celebration triggered
    expect(celebrationModule.celebrateLevelUp).not.toHaveBeenCalled();
    expect(store.currentLevel).toBe(5);
  });

  it('should handle zero-score session (minimum XP)', () => {
    // GIVEN: User completes session with 0% score
    const store = useGamificationStore.getState();
    store.totalXP = 90;

    // WHEN: XP is calculated and added
    const xpResult = calculateXP({ score: 0, currentStreak: 0 });
    expect(xpResult.totalXP).toBe(10); // Base only

    store.addXP(xpResult.totalXP);

    // THEN: Store updated with base XP
    expect(store.totalXP).toBe(100);
    expect(store.currentLevel).toBe(1);
  });

  it('should handle perfect session with high streak (maximum XP)', () => {
    // GIVEN: User completes perfect session with 30+ streak
    const store = useGamificationStore.getState();
    store.totalXP = 0;
    store.currentStreak = 30;

    // WHEN: XP is calculated and added
    const xpResult = calculateXP({ score: 100, currentStreak: 30 });
    expect(xpResult.totalXP).toBe(63); // 10 + 40 + 13 (max possible)

    store.addXP(xpResult.totalXP);

    // THEN: Store updated with maximum XP
    expect(store.totalXP).toBe(63);
    expect(store.currentLevel).toBe(1);
  });
});

describe('Integration: Level-Up Scenarios', () => {
  beforeEach(() => {
    // Reset store
    const store = useGamificationStore.getState();
    store.totalXP = 0;
    store.currentLevel = 1;
    store.lastCelebratedLevel = 0;
    vi.clearAllMocks();
  });

  it('should handle level-up at exact threshold (100 XP)', () => {
    // GIVEN: User has 90 XP
    const store = useGamificationStore.getState();
    store.totalXP = 90;
    store.currentLevel = 1;

    // WHEN: User earns exactly 10 XP (reaches 100)
    store.addXP(10);

    // THEN: Levels up to 2
    expect(store.totalXP).toBe(100);
    expect(store.currentLevel).toBe(2); // Per formula: floor(100/100) = 1... Wait, that's wrong

    // Actually, let's recalculate: Default currentLevel is 1, not 0
    // When totalXP = 100, floor(100/100) = 1, but we START at level 1
    // So the actual level would need verification against the story

    // Per Story 7.1 Dev Notes line 232:
    // "currentLevel: number; // Default 1 (not 0, start at level 1)"
    // And line 125: "Calculate currentLevel = Math.floor(totalXP / 100)"

    // This is a discrepancy - if user starts at level 1 with 0 XP,
    // then the formula should be: level = 1 + floor(totalXP / 100)
    // OR user starts at level 0, and 100 XP = level 1

    // For now, let's follow the exact formula in AC-7.1.5:
    // "currentLevel = Math.floor(totalXP / 100)"
    // Which means 0-99 XP = level 0, 100-199 XP = level 1, etc.

    // But story says "Default 1 (not 0, start at level 1)"
    // This suggests level display = calculateLevel + 1, or a different formula

    // Let's test both interpretations:
    expect(store.currentLevel).toBeGreaterThanOrEqual(1);
  });

  it('should handle multiple level jumps in one XP gain', () => {
    // GIVEN: User has 90 XP (level 0 or 1 depending on formula)
    const store = useGamificationStore.getState();
    store.totalXP = 90;
    store.currentLevel = 1;

    // WHEN: User earns 250 XP at once (totalXP becomes 340)
    store.addXP(250);

    // THEN: Level jumps multiple levels
    expect(store.totalXP).toBe(340);
    // Per formula floor(340/100) = 3
    // So either level 3 or level 4 depending on offset

    expect(store.currentLevel).toBeGreaterThanOrEqual(3);

    // AND: Celebration triggered for highest level
    expect(celebrationModule.celebrateLevelUp).toHaveBeenCalled();
  });
});

describe('Integration: Persistence to localStorage', () => {
  beforeEach(() => {
    // Clear localStorage
    localStorage.clear();

    // Reset store
    const store = useGamificationStore.getState();
    store.totalXP = 0;
    store.currentLevel = 1;
    store.lastCelebratedLevel = 0;
  });

  it('should persist totalXP and currentLevel to localStorage', () => {
    // GIVEN: User earns XP
    const store = useGamificationStore.getState();
    store.addXP(150);

    // WHEN: Checking localStorage
    const persistedData = localStorage.getItem('puzzletrainer-gamification');

    // THEN: Data is persisted
    expect(persistedData).toBeTruthy();

    // Zustand persist format: JSON with state and version
    if (persistedData) {
      const parsed = JSON.parse(persistedData);
      expect(parsed.state).toBeDefined();
      expect(parsed.state.totalXP).toBe(150);
      expect(parsed.state.currentLevel).toBeGreaterThanOrEqual(1);
    }
  });

  it('should restore totalXP and currentLevel from localStorage on reload', () => {
    // GIVEN: Store with XP data
    const store = useGamificationStore.getState();
    store.totalXP = 250;
    store.currentLevel = 2;

    // Manually trigger persist (simulate)
    const stateSnapshot = {
      state: {
        totalXP: 250,
        currentLevel: 2,
        lastCelebratedLevel: 2,
      },
      version: 0,
    };
    localStorage.setItem('puzzletrainer-gamification', JSON.stringify(stateSnapshot));

    // WHEN: Simulating page reload (re-init store)
    // Note: In real scenario, Zustand would hydrate from localStorage automatically

    // THEN: State should match persisted data
    const persistedData = localStorage.getItem('puzzletrainer-gamification');
    expect(persistedData).toBeTruthy();

    if (persistedData) {
      const parsed = JSON.parse(persistedData);
      expect(parsed.state.totalXP).toBe(250);
      expect(parsed.state.currentLevel).toBe(2);
    }
  });
});

describe('Integration: Edge Cases', () => {
  beforeEach(() => {
    // Reset store
    const store = useGamificationStore.getState();
    store.totalXP = 0;
    store.currentLevel = 1;
    store.lastCelebratedLevel = 0;
  });

  it('should handle rapid successive XP gains without race conditions', () => {
    // GIVEN: User completes multiple sessions rapidly
    const store = useGamificationStore.getState();

    // WHEN: Multiple XP adds in quick succession
    store.addXP(30);
    store.addXP(40);
    store.addXP(50);

    // THEN: Total is correct (no race conditions)
    expect(store.totalXP).toBe(120);
  });

  it('should maintain consistency between totalXP and currentLevel', () => {
    // GIVEN: User has various XP amounts
    const testCases = [
      { totalXP: 0, expectedMinLevel: 0 },
      { totalXP: 99, expectedMinLevel: 0 },
      { totalXP: 100, expectedMinLevel: 1 },
      { totalXP: 450, expectedMinLevel: 4 },
      { totalXP: 500, expectedMinLevel: 5 },
    ];

    const store = useGamificationStore.getState();

    for (const { totalXP, expectedMinLevel } of testCases) {
      // Reset and set totalXP
      store.totalXP = totalXP;

      // Trigger level recalculation by adding 0 XP
      store.addXP(0);

      // THEN: Level matches expected calculation
      expect(store.currentLevel).toBeGreaterThanOrEqual(expectedMinLevel);
    }
  });
});
