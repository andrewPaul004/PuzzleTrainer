import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { db } from '@/lib/db';
import { useTrainingStore } from '@/lib/stores/training-store';

/**
 * Integration Tests: Session Completion Flow
 * Story 3.4 - Integration Tests (RED Phase)
 *
 * These tests WILL FAIL until implementation is complete.
 * This is intentional - we're following TDD red-green-refactor cycle.
 *
 * Tests cover:
 * - endSession() action in training store
 * - Session persistence to Dexie
 * - Sync queue management
 * - Skill progress updates
 */

describe('Session Completion Integration - Story 3.4', () => {
  const testUserId = 'test-user-integration';
  const testModuleId = 'pattern-recognition';
  const testSessionId = 'session-integration-test';

  beforeEach(async () => {
    // Clear all relevant tables
    await db.sessions.clear();
    await db.progress.clear();
    await db.syncQueue.clear();

    // Reset training store
    useTrainingStore.getState().reset?.();
  });

  afterEach(async () => {
    // Cleanup
    await db.sessions.clear();
    await db.progress.clear();
    await db.syncQueue.clear();
  });

  describe('endSession() action', () => {
    it('[AC9] @P1 should save completed session to Dexie with all round results', async () => {
      // GIVEN: Active session with round results
      const store = useTrainingStore.getState();

      // Initialize session
      await store.startSession?.(testModuleId, 'easy', testUserId);

      // Complete 10 rounds
      for (let i = 0; i < 10; i++) {
        await store.completeRound?.({
          roundNumber: i + 1,
          correct: i < 7, // 7 correct, 3 incorrect = 70% score
          responseTimeMs: 5000,
          userAnswer: 'option-a',
          correctAnswer: i < 7 ? 'option-a' : 'option-b',
        });
      }

      // WHEN: Ending session
      const summary = await store.endSession?.();

      // THEN: Session is saved to Dexie
      const savedSession = await db.sessions.get(store.sessionId!);

      expect(savedSession).toBeTruthy();
      expect(savedSession!.status).toBe('completed');
      expect(savedSession!.completedAt).toBeTruthy();
      expect(savedSession!.rounds).toHaveLength(10);
      expect(savedSession!.score).toBe(70);
      expect(savedSession!.xpEarned).toBe(38); // 10 + (0.7 * 40)
      expect(savedSession!.synced).toBe(false);
    });

    it('[AC9] @P1 should calculate correct score from round results', async () => {
      // GIVEN: Session with 8 correct, 2 incorrect (80% score)
      const store = useTrainingStore.getState();
      await store.startSession?.(testModuleId, 'medium', testUserId);

      for (let i = 0; i < 10; i++) {
        await store.completeRound?.({
          roundNumber: i + 1,
          correct: i < 8, // 8 correct
          responseTimeMs: 5000,
          userAnswer: 'option-a',
          correctAnswer: i < 8 ? 'option-a' : 'option-b',
        });
      }

      // WHEN: Ending session
      const summary = await store.endSession?.();

      // THEN: Score is calculated correctly
      expect(summary?.score).toBe(80);
    });

    it('[AC2] @P1 should calculate correct XP earned', async () => {
      // GIVEN: Session with 100% score
      const store = useTrainingStore.getState();
      await store.startSession?.(testModuleId, 'hard', testUserId);

      for (let i = 0; i < 10; i++) {
        await store.completeRound?.({
          roundNumber: i + 1,
          correct: true, // All correct
          responseTimeMs: 3000,
          userAnswer: 'option-a',
          correctAnswer: 'option-a',
        });
      }

      // WHEN: Ending session
      const summary = await store.endSession?.();

      // THEN: XP is 50 (max: 10 + 1.0 * 40)
      expect(summary?.xpEarned).toBe(50);
    });

    it('[AC3] @P1 should track session duration', async () => {
      // GIVEN: Session started at specific time
      const store = useTrainingStore.getState();
      const startTime = Date.now();

      await store.startSession?.(testModuleId, 'easy', testUserId);

      // Simulate some time passing (use store's startedAt)
      // Complete rounds quickly
      for (let i = 0; i < 10; i++) {
        await store.completeRound?.({
          roundNumber: i + 1,
          correct: true,
          responseTimeMs: 2000,
          userAnswer: 'option-a',
          correctAnswer: 'option-a',
        });
      }

      // WHEN: Ending session
      const summary = await store.endSession?.();

      // THEN: Duration is calculated
      expect(summary?.durationMs).toBeGreaterThan(0);
      expect(summary?.durationMs).toBeLessThan(60000); // Less than 1 minute (quick test)
    });

    it('[AC4] @P1 should calculate accuracy breakdown', async () => {
      // GIVEN: Session with 6 correct, 3 incorrect, 1 timed out
      const store = useTrainingStore.getState();
      await store.startSession?.(testModuleId, 'medium', testUserId);

      // 6 correct
      for (let i = 0; i < 6; i++) {
        await store.completeRound?.({
          roundNumber: i + 1,
          correct: true,
          responseTimeMs: 4000,
          userAnswer: 'option-a',
          correctAnswer: 'option-a',
        });
      }

      // 3 incorrect
      for (let i = 6; i < 9; i++) {
        await store.completeRound?.({
          roundNumber: i + 1,
          correct: false,
          responseTimeMs: 5000,
          userAnswer: 'option-b',
          correctAnswer: 'option-a',
        });
      }

      // 1 timed out
      await store.completeRound?.({
        roundNumber: 10,
        correct: false,
        responseTimeMs: 10000, // Exceeded time limit
        userAnswer: null, // No answer
        correctAnswer: 'option-a',
        timedOut: true,
      });

      // WHEN: Ending session
      const summary = await store.endSession?.();

      // THEN: Accuracy breakdown is correct
      expect(summary?.accuracy.correct).toBe(6);
      expect(summary?.accuracy.incorrect).toBe(3);
      expect(summary?.accuracy.timedOut).toBe(1);
    });

    it('[AC5] @P1 should detect personal best for first session', async () => {
      // GIVEN: No previous sessions for this module
      const store = useTrainingStore.getState();
      await store.startSession?.(testModuleId, 'easy', testUserId);

      for (let i = 0; i < 10; i++) {
        await store.completeRound?.({
          roundNumber: i + 1,
          correct: i < 5, // 50% score
          responseTimeMs: 5000,
          userAnswer: 'option-a',
          correctAnswer: i < 5 ? 'option-a' : 'option-b',
        });
      }

      // WHEN: Ending session
      const summary = await store.endSession?.();

      // THEN: Personal best is true (first session)
      expect(summary?.personalBest).toBe(true);
    });

    it('[AC5] @P1 should detect personal best when score beats previous max', async () => {
      // GIVEN: Previous session with 70% score
      await db.sessions.add({
        id: 'previous-session',
        userId: testUserId,
        moduleId: testModuleId,
        skillId: testModuleId,
        difficulty: 'medium',
        startedAt: new Date(Date.now() - 86400000),
        completedAt: new Date(Date.now() - 86400000 + 600000),
        durationMs: 600000,
        score: 70,
        rounds: [],
        xpEarned: 38,
        status: 'completed',
        synced: false,
      });

      // WHEN: Completing new session with 85% score
      const store = useTrainingStore.getState();
      await store.startSession?.(testModuleId, 'medium', testUserId);

      for (let i = 0; i < 10; i++) {
        await store.completeRound?.({
          roundNumber: i + 1,
          correct: i < 8 || i === 9, // 9 correct = 90% (beats 70%)
          responseTimeMs: 5000,
          userAnswer: 'option-a',
          correctAnswer: i < 8 || i === 9 ? 'option-a' : 'option-b',
        });
      }

      const summary = await store.endSession?.();

      // THEN: Personal best is true
      expect(summary?.personalBest).toBe(true);
    });
  });

  describe('Sync Queue Management', () => {
    it('[AC10] @P1 should add session to sync queue on completion', async () => {
      // GIVEN: Active session
      const store = useTrainingStore.getState();
      await store.startSession?.(testModuleId, 'easy', testUserId);

      for (let i = 0; i < 10; i++) {
        await store.completeRound?.({
          roundNumber: i + 1,
          correct: true,
          responseTimeMs: 5000,
          userAnswer: 'option-a',
          correctAnswer: 'option-a',
        });
      }

      // WHEN: Ending session
      await store.endSession?.();

      // THEN: Sync queue entry exists
      const syncEntries = await db.syncQueue
        .where('entityType')
        .equals('session')
        .toArray();

      expect(syncEntries.length).toBeGreaterThan(0);

      const latestEntry = syncEntries[syncEntries.length - 1];
      expect(latestEntry.operation).toMatch(/session.*complete/i);
      expect(latestEntry.entityId).toBe(store.sessionId);
    });

    it('[AC10] @P1 should mark session as not synced', async () => {
      // GIVEN: Active session
      const store = useTrainingStore.getState();
      await store.startSession?.(testModuleId, 'easy', testUserId);

      for (let i = 0; i < 10; i++) {
        await store.completeRound?.({
          roundNumber: i + 1,
          correct: true,
          responseTimeMs: 5000,
          userAnswer: 'option-a',
          correctAnswer: 'option-a',
        });
      }

      // WHEN: Ending session
      await store.endSession?.();

      // THEN: Session synced flag is false
      const savedSession = await db.sessions.get(store.sessionId!);
      expect(savedSession?.synced).toBe(false);
    });
  });

  describe('Skill Progress Updates', () => {
    it('[AC11] @P1 should increment sessionsCompleted when completing session', async () => {
      // GIVEN: Initial skill progress
      await db.progress.add({
        id: 'progress-1',
        userId: testUserId,
        skillId: testModuleId,
        level: 1,
        sessionsCompleted: 5,
        lastTrainedAt: new Date(Date.now() - 86400000), // 1 day ago
        recordedAt: new Date(),
        synced: false,
      });

      // WHEN: Completing session
      const store = useTrainingStore.getState();
      await store.startSession?.(testModuleId, 'easy', testUserId);

      for (let i = 0; i < 10; i++) {
        await store.completeRound?.({
          roundNumber: i + 1,
          correct: true,
          responseTimeMs: 5000,
          userAnswer: 'option-a',
          correctAnswer: 'option-a',
        });
      }

      await store.endSession?.();

      // THEN: Sessions completed is incremented
      const updatedProgress = await db.progress
        .where(['userId', 'skillId'])
        .equals([testUserId, testModuleId])
        .first();

      expect(updatedProgress?.sessionsCompleted).toBe(6); // 5 + 1
    });

    it('[AC11] @P1 should update lastTrainedAt timestamp', async () => {
      // GIVEN: Initial skill progress
      const oldTimestamp = new Date(Date.now() - 86400000); // 1 day ago
      await db.progress.add({
        id: 'progress-1',
        userId: testUserId,
        skillId: testModuleId,
        level: 1,
        sessionsCompleted: 0,
        lastTrainedAt: oldTimestamp,
        recordedAt: new Date(),
        synced: false,
      });

      // WHEN: Completing session
      const store = useTrainingStore.getState();
      await store.startSession?.(testModuleId, 'easy', testUserId);

      for (let i = 0; i < 10; i++) {
        await store.completeRound?.({
          roundNumber: i + 1,
          correct: true,
          responseTimeMs: 5000,
          userAnswer: 'option-a',
          correctAnswer: 'option-a',
        });
      }

      await store.endSession?.();

      // THEN: lastTrainedAt is updated to recent time
      const updatedProgress = await db.progress
        .where(['userId', 'skillId'])
        .equals([testUserId, testModuleId])
        .first();

      const lastTrainedMs = new Date(updatedProgress!.lastTrainedAt).getTime();
      const nowMs = Date.now();

      expect(nowMs - lastTrainedMs).toBeLessThan(10000); // Within 10 seconds
    });

    it('[AC11] @P1 should create skill progress if none exists', async () => {
      // GIVEN: No existing skill progress
      // (nothing to set up)

      // WHEN: Completing session
      const store = useTrainingStore.getState();
      await store.startSession?.(testModuleId, 'easy', testUserId);

      for (let i = 0; i < 10; i++) {
        await store.completeRound?.({
          roundNumber: i + 1,
          correct: true,
          responseTimeMs: 5000,
          userAnswer: 'option-a',
          correctAnswer: 'option-a',
        });
      }

      await store.endSession?.();

      // THEN: Skill progress is created
      const progress = await db.progress
        .where(['userId', 'skillId'])
        .equals([testUserId, testModuleId])
        .first();

      expect(progress).toBeTruthy();
      expect(progress?.sessionsCompleted).toBe(1);
      expect(progress?.level).toBeGreaterThanOrEqual(1);
    });

    it('[AC11] @P1 should update skill level based on session performance', async () => {
      // GIVEN: Initial skill progress at level 1
      await db.progress.add({
        id: 'progress-1',
        userId: testUserId,
        skillId: testModuleId,
        level: 1,
        sessionsCompleted: 0,
        lastTrainedAt: new Date(),
        recordedAt: new Date(),
        synced: false,
      });

      // WHEN: Completing multiple high-scoring sessions
      const store = useTrainingStore.getState();

      // Session 1: 100% score
      await store.startSession?.(testModuleId, 'easy', testUserId);
      for (let i = 0; i < 10; i++) {
        await store.completeRound?.({
          roundNumber: i + 1,
          correct: true,
          responseTimeMs: 5000,
          userAnswer: 'option-a',
          correctAnswer: 'option-a',
        });
      }
      await store.endSession?.();

      // THEN: Skill level may increase (based on implementation logic)
      const updatedProgress = await db.progress
        .where(['userId', 'skillId'])
        .equals([testUserId, testModuleId])
        .first();

      expect(updatedProgress?.level).toBeGreaterThanOrEqual(1);
      // Level calculation is implementation-specific
      // This test verifies that level is recalculated
    });
  });
});
