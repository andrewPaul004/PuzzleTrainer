/**
 * Integration Tests: XP Bar Updates
 * Story 7.2: XP Bar Component
 *
 * Tests XP bar integration with gamificationStore updates,
 * level-up transitions, and milestone styling triggers.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useGamificationStore } from '@/lib/stores/gamification-store';

describe('XPBar Store Integration', () => {
  beforeEach(() => {
    // Reset store to initial state
    const { setState } = useGamificationStore;
    act(() => {
      setState({
        xp: 0,
        level: 0,
        lastCelebratedLevel: 0,
        currentStreak: 0,
        longestStreak: 0,
        lastTrainingDate: null,
      } as any);
    });
  });

  describe('AC-7.2.6: Reactive Store Updates', () => {
    it('should update XP and recalculate level when addXP is called', () => {
      // GIVEN: Initial state with 0 XP
      const { result } = renderHook(() => useGamificationStore());

      expect(result.current.xp).toBe(0);
      expect(result.current.level).toBe(0);

      // WHEN: Add 150 XP
      act(() => {
        result.current.addXP(150);
      });

      // THEN: XP updates to 150, level to 1
      expect(result.current.xp).toBe(150);
      expect(result.current.level).toBe(1);
    });

    it('should trigger level-up when crossing 100 XP threshold', () => {
      // GIVEN: User at 95 XP (level 0)
      const { result } = renderHook(() => useGamificationStore());

      act(() => {
        result.current.addXP(95);
      });

      expect(result.current.level).toBe(0);

      // WHEN: Add 10 XP (crosses 100 threshold)
      act(() => {
        result.current.addXP(10);
      });

      // THEN: Level increases to 1
      expect(result.current.xp).toBe(105);
      expect(result.current.level).toBe(1);
    });

    it('should handle multiple rapid XP additions correctly', () => {
      // GIVEN: User at 0 XP
      const { result } = renderHook(() => useGamificationStore());

      // WHEN: Add XP multiple times rapidly
      act(() => {
        result.current.addXP(50);
        result.current.addXP(50);
        result.current.addXP(50);
      });

      // THEN: Total XP is 150, level is 1
      expect(result.current.xp).toBe(150);
      expect(result.current.level).toBe(1);
    });

    it('should reach milestone level 5 after 500 XP', () => {
      // GIVEN: User at 0 XP
      const { result } = renderHook(() => useGamificationStore());

      // WHEN: Add 500 XP
      act(() => {
        result.current.addXP(500);
      });

      // THEN: Level is 5 (milestone)
      expect(result.current.xp).toBe(500);
      expect(result.current.level).toBe(5);
    });

    it('should reach milestone level 10 after 1000 XP', () => {
      // GIVEN: User at 0 XP
      const { result } = renderHook(() => useGamificationStore());

      // WHEN: Add 1000 XP
      act(() => {
        result.current.addXP(1000);
      });

      // THEN: Level is 10 (milestone)
      expect(result.current.xp).toBe(1000);
      expect(result.current.level).toBe(10);
    });
  });

  describe('AC-7.2.4: Animation Timing', () => {
    it('should update XP value synchronously for immediate UI update', () => {
      // GIVEN: User at 450 XP
      const { result } = renderHook(() => useGamificationStore());

      act(() => {
        result.current.addXP(450);
      });

      // WHEN: Add 50 XP
      const startTime = performance.now();

      act(() => {
        result.current.addXP(50);
      });

      const endTime = performance.now();
      const duration = endTime - startTime;

      // THEN: Update completes in <10ms (synchronous)
      expect(result.current.xp).toBe(500);
      expect(duration).toBeLessThan(10);
    });
  });

  describe('Edge Cases', () => {
    it('should handle negative XP gracefully (prevent negative XP)', () => {
      // GIVEN: User at 50 XP
      const { result } = renderHook(() => useGamificationStore());

      act(() => {
        result.current.addXP(50);
      });

      // WHEN: Try to add -100 XP
      act(() => {
        result.current.addXP(-100);
      });

      // THEN: XP clamped to 0 (not negative)
      expect(result.current.xp).toBe(0);
      expect(result.current.level).toBe(0);
    });

    it('should handle very large XP values (level 100+)', () => {
      // GIVEN: User at 0 XP
      const { result } = renderHook(() => useGamificationStore());

      // WHEN: Add 10,500 XP
      act(() => {
        result.current.addXP(10500);
      });

      // THEN: Level is 105
      expect(result.current.xp).toBe(10500);
      expect(result.current.level).toBe(105);
    });

    it('should handle XP additions at exact level boundaries', () => {
      // GIVEN: User at 99 XP (1 XP from level 1)
      const { result } = renderHook(() => useGamificationStore());

      act(() => {
        result.current.addXP(99);
      });

      expect(result.current.level).toBe(0);

      // WHEN: Add exactly 1 XP (reaches 100)
      act(() => {
        result.current.addXP(1);
      });

      // THEN: Level increases to 1 at exactly 100 XP
      expect(result.current.xp).toBe(100);
      expect(result.current.level).toBe(1);
    });
  });
});
