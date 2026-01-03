import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { calculateXP, isPersonalBest, formatDuration } from '@/lib/utils/scoring';
import { db } from '@/lib/db';

describe('Scoring Utilities', () => {
  describe('calculateXP', () => {
    it('returns 10 XP for 0% score', () => {
      expect(calculateXP(0)).toBe(10);
    });

    it('returns 30 XP for 50% score', () => {
      expect(calculateXP(50)).toBe(30);
    });

    it('returns 44 XP for 85% score', () => {
      expect(calculateXP(85)).toBe(44);
    });

    it('returns 50 XP for 100% score', () => {
      expect(calculateXP(100)).toBe(50);
    });

    it('throws error for score below 0', () => {
      expect(() => calculateXP(-1)).toThrow('Score must be between 0 and 100');
    });

    it('throws error for score above 100', () => {
      expect(() => calculateXP(101)).toThrow('Score must be between 0 and 100');
    });

    it('rounds XP to nearest integer', () => {
      expect(calculateXP(75)).toBe(40);
      expect(calculateXP(33)).toBe(23);
    });
  });

  describe('formatDuration', () => {
    it('formats seconds correctly (MM:SS)', () => {
      expect(formatDuration(5000)).toBe('0:05');
    });

    it('formats minutes and seconds with zero-padding', () => {
      expect(formatDuration(65000)).toBe('1:05');
    });

    it('formats longer durations correctly', () => {
      expect(formatDuration(323000)).toBe('5:23');
    });

    it('handles zero duration', () => {
      expect(formatDuration(0)).toBe('0:00');
    });

    it('formats hours when duration >= 60 minutes', () => {
      expect(formatDuration(3661000)).toBe('1:01:01');
    });

    it('zero-pads hours and minutes in HH:MM:SS format', () => {
      expect(formatDuration(7205000)).toBe('2:00:05');
    });

    it('handles large durations', () => {
      expect(formatDuration(36000000)).toBe('10:00:00');
    });
  });

  describe('isPersonalBest', () => {
    const testUserId = 'test-user-123';
    const testModuleId = 'pattern-recognition';

    beforeEach(async () => {
      await db.sessions.clear();
    });

    afterEach(async () => {
      await db.sessions.clear();
    });

    it('returns true for first session (no previous sessions)', async () => {
      const result = await isPersonalBest(85, testModuleId, testUserId);
      expect(result).toBe(true);
    });

    it('returns true when current score beats previous best', async () => {
      await db.sessions.add({
        id: 'session-1',
        userId: testUserId,
        moduleId: testModuleId,
        skillId: testModuleId,
        difficulty: 'medium' as const,
        startedAt: new Date(Date.now() - 86400000),
        completedAt: new Date(Date.now() - 86400000),
        durationMs: 300000,
        score: 75,
        rounds: [],
        xpEarned: 40,
        status: 'completed' as const,
        synced: false,
      });

      const result = await isPersonalBest(85, testModuleId, testUserId);
      expect(result).toBe(true);
    });

    it('returns false when current score does not beat previous best', async () => {
      await db.sessions.add({
        id: 'session-1',
        userId: testUserId,
        moduleId: testModuleId,
        skillId: testModuleId,
        difficulty: 'medium' as const,
        startedAt: new Date(Date.now() - 86400000),
        completedAt: new Date(Date.now() - 86400000),
        durationMs: 300000,
        score: 90,
        rounds: [],
        xpEarned: 46,
        status: 'completed' as const,
        synced: false,
      });

      const result = await isPersonalBest(80, testModuleId, testUserId);
      expect(result).toBe(false);
    });

    it('returns false when current score equals previous best', async () => {
      await db.sessions.add({
        id: 'session-1',
        userId: testUserId,
        moduleId: testModuleId,
        skillId: testModuleId,
        difficulty: 'medium' as const,
        startedAt: new Date(Date.now() - 86400000),
        completedAt: new Date(Date.now() - 86400000),
        durationMs: 300000,
        score: 85,
        rounds: [],
        xpEarned: 44,
        status: 'completed' as const,
        synced: false,
      });

      const result = await isPersonalBest(85, testModuleId, testUserId);
      expect(result).toBe(false);
    });

    it('compares against max of multiple previous sessions', async () => {
      await db.sessions.bulkAdd([
        {
          id: 'session-1',
          userId: testUserId,
          moduleId: testModuleId,
          skillId: testModuleId,
          difficulty: 'medium' as const,
          startedAt: new Date(Date.now() - 259200000),
          completedAt: new Date(Date.now() - 259200000),
          durationMs: 300000,
          score: 70,
          rounds: [],
          xpEarned: 38,
          status: 'completed' as const,
          synced: false,
        },
        {
          id: 'session-2',
          userId: testUserId,
          moduleId: testModuleId,
          skillId: testModuleId,
          difficulty: 'medium' as const,
          startedAt: new Date(Date.now() - 172800000),
          completedAt: new Date(Date.now() - 172800000),
          durationMs: 300000,
          score: 85,
          rounds: [],
          xpEarned: 44,
          status: 'completed' as const,
          synced: false,
        },
        {
          id: 'session-3',
          userId: testUserId,
          moduleId: testModuleId,
          skillId: testModuleId,
          difficulty: 'medium' as const,
          startedAt: new Date(Date.now() - 86400000),
          completedAt: new Date(Date.now() - 86400000),
          durationMs: 300000,
          score: 75,
          rounds: [],
          xpEarned: 40,
          status: 'completed' as const,
          synced: false,
        },
      ]);

      const resultBeats = await isPersonalBest(90, testModuleId, testUserId);
      expect(resultBeats).toBe(true);

      const resultDoesNotBeat = await isPersonalBest(80, testModuleId, testUserId);
      expect(resultDoesNotBeat).toBe(false);
    });

    it('only compares sessions for same user and module', async () => {
      await db.sessions.add({
        id: 'session-1',
        userId: 'other-user',
        moduleId: testModuleId,
        skillId: testModuleId,
        difficulty: 'medium' as const,
        startedAt: new Date(Date.now() - 86400000),
        completedAt: new Date(Date.now() - 86400000),
        durationMs: 300000,
        score: 95,
        rounds: [],
        xpEarned: 48,
        status: 'completed' as const,
        synced: false,
      });

      await db.sessions.add({
        id: 'session-2',
        userId: testUserId,
        moduleId: 'different-module',
        skillId: 'different-module',
        difficulty: 'medium' as const,
        startedAt: new Date(Date.now() - 86400000),
        completedAt: new Date(Date.now() - 86400000),
        durationMs: 300000,
        score: 95,
        rounds: [],
        xpEarned: 48,
        status: 'completed' as const,
        synced: false,
      });

      const result = await isPersonalBest(80, testModuleId, testUserId);
      expect(result).toBe(true);
    });
  });
});
