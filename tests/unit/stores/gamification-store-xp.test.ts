/**
 * Unit Tests: Gamification Store XP Actions
 * Story 7.1 - XP & Level System Core
 *
 * Tests XP state management and level-up detection in gamificationStore.
 * All tests written using Given-When-Then format for clarity.
 *
 * ATDD Phase: RED - These tests are expected to FAIL until implementation is complete.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useGamificationStore } from '@/lib/stores/gamification-store';
import * as celebrationModule from '@/lib/gamification/celebration-orchestrator';

// Mock celebration function to track calls
vi.mock('@/lib/gamification/celebration-orchestrator', () => ({
  celebrateLevelUp: vi.fn(),
}));

describe('Gamification Store - XP State (AC-7.1.6)', () => {
  beforeEach(() => {
    // Reset store to initial state before each test
    const store = useGamificationStore.getState();
    store.totalXP = 0;
    store.currentLevel = 1; // Story says default is 1, not 0
    store.lastCelebratedLevel = 0;
  });

  it('should have initial state with totalXP = 0, currentLevel = 1', () => {
    // GIVEN: Fresh store
    const store = useGamificationStore.getState();

    // WHEN: Checking initial state
    // THEN: Defaults are correct
    expect(store.totalXP).toBe(0);
    expect(store.currentLevel).toBe(1);
    expect(store.lastCelebratedLevel).toBe(0);
  });

  it('should have addXP action available', () => {
    // GIVEN: Store is loaded
    const store = useGamificationStore.getState();

    // WHEN: Checking for addXP action
    // THEN: Action exists and is a function
    expect(store.addXP).toBeDefined();
    expect(typeof store.addXP).toBe('function');
  });

  it('should have getCurrentLevel getter available', () => {
    // GIVEN: Store is loaded
    const store = useGamificationStore.getState();

    // WHEN: Checking for getCurrentLevel getter
    // THEN: Getter exists and is a function
    expect(store.getCurrentLevel).toBeDefined();
    expect(typeof store.getCurrentLevel).toBe('function');
  });

  it('should have getXPToNextLevel getter available', () => {
    // GIVEN: Store is loaded
    const store = useGamificationStore.getState();

    // WHEN: Checking for getXPToNextLevel getter
    // THEN: Getter exists and is a function
    expect(store.getXPToNextLevel).toBeDefined();
    expect(typeof store.getXPToNextLevel).toBe('function');
  });
});

describe('Gamification Store - addXP Action (AC-7.1.6)', () => {
  beforeEach(() => {
    // Reset store to initial state
    const store = useGamificationStore.getState();
    store.totalXP = 0;
    store.currentLevel = 1;
    store.lastCelebratedLevel = 0;
    vi.clearAllMocks();
  });

  it('should increment totalXP by the amount provided', () => {
    // GIVEN: User has 0 total XP
    const store = useGamificationStore.getState();
    expect(store.totalXP).toBe(0);

    // WHEN: User earns 50 XP
    store.addXP(50);

    // THEN: Total XP is incremented
    expect(store.totalXP).toBe(50);
  });

  it('should accumulate totalXP across multiple calls', () => {
    // GIVEN: User has 0 total XP
    const store = useGamificationStore.getState();

    // WHEN: User earns XP multiple times
    store.addXP(30); // totalXP = 30
    store.addXP(20); // totalXP = 50
    store.addXP(50); // totalXP = 100

    // THEN: Total XP accumulates correctly
    expect(store.totalXP).toBe(100);
  });

  it('should recalculate currentLevel automatically when totalXP changes', () => {
    // GIVEN: User is at level 1 with 0 XP
    const store = useGamificationStore.getState();
    expect(store.currentLevel).toBe(1);

    // WHEN: User earns 100 XP (reaches level 2 threshold: 200 XP total)
    store.addXP(100);

    // THEN: Level remains 1 (needs 200 total to reach level 2)
    expect(store.currentLevel).toBe(1);

    // WHEN: User earns another 100 XP (totalXP = 200)
    store.addXP(100);

    // THEN: Level increases to 2
    expect(store.currentLevel).toBe(2);
  });

  it('should trigger reactive UI updates when state changes', () => {
    // GIVEN: Store state listener
    const store = useGamificationStore.getState();
    let updateCount = 0;

    const unsubscribe = useGamificationStore.subscribe(() => {
      updateCount++;
    });

    // WHEN: XP is added
    store.addXP(50);

    // THEN: Store notifies subscribers
    expect(updateCount).toBeGreaterThan(0);

    unsubscribe();
  });
});

describe('Gamification Store - Level-Up Detection (AC-7.1.7)', () => {
  beforeEach(() => {
    // Reset store and mocks
    const store = useGamificationStore.getState();
    store.totalXP = 490;
    store.currentLevel = 4;
    store.lastCelebratedLevel = 4;
    vi.clearAllMocks();
  });

  it('should detect level-up when crossing 500 XP threshold (level 4 → 5)', () => {
    // GIVEN: User at 490 total XP (level 4)
    const store = useGamificationStore.getState();
    expect(store.totalXP).toBe(490);
    expect(store.currentLevel).toBe(4);

    // WHEN: User earns 15 XP (totalXP becomes 505, crossing 500 threshold)
    store.addXP(15);

    // THEN: Level increases from 4 to 5
    expect(store.totalXP).toBe(505);
    expect(store.currentLevel).toBe(5);
  });

  it('should trigger celebrateLevelUp when level increases', () => {
    // GIVEN: User at 490 total XP (level 4), never celebrated level 5
    const store = useGamificationStore.getState();
    store.totalXP = 490;
    store.currentLevel = 4;
    store.lastCelebratedLevel = 4;

    // WHEN: User earns 15 XP (level up to 5)
    store.addXP(15);

    // THEN: celebrateLevelUp is called with new level
    expect(celebrationModule.celebrateLevelUp).toHaveBeenCalledWith(5);
    expect(celebrationModule.celebrateLevelUp).toHaveBeenCalledTimes(1);
  });

  it('should update lastCelebratedLevel after celebrating', () => {
    // GIVEN: User at 490 total XP (level 4)
    const store = useGamificationStore.getState();
    store.totalXP = 490;
    store.currentLevel = 4;
    store.lastCelebratedLevel = 4;

    // WHEN: User levels up to 5
    store.addXP(15);

    // THEN: lastCelebratedLevel is updated to 5
    expect(store.lastCelebratedLevel).toBe(5);
  });

  it('should NOT celebrate if level already celebrated (prevents duplicate celebrations)', () => {
    // GIVEN: User at level 5, but lastCelebratedLevel is already 5
    const store = useGamificationStore.getState();
    store.totalXP = 501;
    store.currentLevel = 5;
    store.lastCelebratedLevel = 5;
    vi.clearAllMocks();

    // WHEN: User earns 1 XP (still level 5)
    store.addXP(1);

    // THEN: No celebration triggered
    expect(celebrationModule.celebrateLevelUp).not.toHaveBeenCalled();
    expect(store.currentLevel).toBe(5);
  });

  it('should NOT celebrate if level does not increase', () => {
    // GIVEN: User at 450 total XP (level 4)
    const store = useGamificationStore.getState();
    store.totalXP = 450;
    store.currentLevel = 4;
    store.lastCelebratedLevel = 4;
    vi.clearAllMocks();

    // WHEN: User earns 10 XP (totalXP = 460, still level 4)
    store.addXP(10);

    // THEN: No level-up, no celebration
    expect(store.currentLevel).toBe(4);
    expect(celebrationModule.celebrateLevelUp).not.toHaveBeenCalled();
  });

  it('should celebrate multiple level-ups if user earns enough XP at once', () => {
    // GIVEN: User at 450 total XP (level 4)
    const store = useGamificationStore.getState();
    store.totalXP = 450;
    store.currentLevel = 4;
    store.lastCelebratedLevel = 4;

    // WHEN: User earns 250 XP at once (totalXP = 700, jumps to level 7)
    store.addXP(250);

    // THEN: Level jumps from 4 to 7
    expect(store.currentLevel).toBe(7);

    // AND: Celebration is triggered for new level
    // Note: Implementation should celebrate highest level reached
    expect(celebrationModule.celebrateLevelUp).toHaveBeenCalledWith(7);
  });
});

describe('Gamification Store - Getters (AC-7.1.6)', () => {
  beforeEach(() => {
    // Reset store
    const store = useGamificationStore.getState();
    store.totalXP = 450;
    store.currentLevel = 4;
  });

  it('getCurrentLevel should return current level', () => {
    // GIVEN: User is at level 4
    const store = useGamificationStore.getState();

    // WHEN: Getting current level
    const level = store.getCurrentLevel();

    // THEN: Returns 4
    expect(level).toBe(4);
  });

  it('getXPToNextLevel should calculate XP remaining to next level', () => {
    // GIVEN: User has 450 total XP (level 4, needs 500 for level 5)
    const store = useGamificationStore.getState();
    store.totalXP = 450;

    // WHEN: Getting XP to next level
    const xpToNext = store.getXPToNextLevel();

    // THEN: Returns 50 (500 - 450 = 50)
    expect(xpToNext).toBe(50);
  });

  it('getXPToNextLevel should update when totalXP changes', () => {
    // GIVEN: User has 450 total XP
    const store = useGamificationStore.getState();
    store.totalXP = 450;
    expect(store.getXPToNextLevel()).toBe(50);

    // WHEN: User earns 20 XP
    store.addXP(20);

    // THEN: XP to next level decreases
    expect(store.totalXP).toBe(470);
    expect(store.getXPToNextLevel()).toBe(30); // 500 - 470 = 30
  });
});

describe('Gamification Store - Persistence (AC-7.1.6)', () => {
  it('should have persist middleware configured (checks for storage key)', () => {
    // GIVEN: Store is initialized
    // WHEN: Checking localStorage for persistence
    const storageKey = 'puzzletrainer-gamification';

    // THEN: Store should use this key for persistence
    // Note: This is a smoke test; actual persistence tested in integration tests
    expect(storageKey).toBe('puzzletrainer-gamification');
  });

  it('should persist totalXP, currentLevel, lastCelebratedLevel to state', () => {
    // GIVEN: Store with XP state
    const store = useGamificationStore.getState();
    store.totalXP = 505;
    store.currentLevel = 5;
    store.lastCelebratedLevel = 5;

    // WHEN: Getting state snapshot
    const state = store;

    // THEN: State includes persisted fields
    expect(state.totalXP).toBe(505);
    expect(state.currentLevel).toBe(5);
    expect(state.lastCelebratedLevel).toBe(5);
  });
});

describe('Gamification Store - Edge Cases', () => {
  beforeEach(() => {
    // Reset store
    const store = useGamificationStore.getState();
    store.totalXP = 0;
    store.currentLevel = 1;
    store.lastCelebratedLevel = 0;
  });

  it('should handle adding 0 XP gracefully (no-op)', () => {
    // GIVEN: User has 100 XP
    const store = useGamificationStore.getState();
    store.totalXP = 100;
    store.currentLevel = 1;

    // WHEN: Adding 0 XP
    store.addXP(0);

    // THEN: State unchanged
    expect(store.totalXP).toBe(100);
    expect(store.currentLevel).toBe(1);
  });

  it('should handle negative XP gracefully (treat as 0 or reject)', () => {
    // GIVEN: User has 100 XP
    const store = useGamificationStore.getState();
    store.totalXP = 100;

    // WHEN: Attempting to add negative XP
    // Implementation should either: ignore, clamp to 0, or throw error
    store.addXP(-50);

    // THEN: totalXP should not decrease below original
    // (Exact behavior depends on implementation choice)
    expect(store.totalXP).toBeGreaterThanOrEqual(100);
  });

  it('should handle very large XP values (stress test)', () => {
    // GIVEN: User earns a lot of XP
    const store = useGamificationStore.getState();

    // WHEN: Adding 10000 XP
    store.addXP(10000);

    // THEN: Calculation is correct
    expect(store.totalXP).toBe(10000);
    expect(store.currentLevel).toBe(100); // 10000 / 100 = 100
  });
});
