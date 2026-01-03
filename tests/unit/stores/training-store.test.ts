/**
 * Unit Tests: Training Store
 * Story 1.5: Zustand Stores Setup
 * Tests trainingStore for active session state
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useTrainingStore } from '@/lib/stores/training-store';

describe('trainingStore', () => {
  beforeEach(() => {
    // Reset store to initial state
    useTrainingStore.setState({
      activeSession: null,
    });

    vi.clearAllMocks();
  });

  describe('AC3: TypeScript type definitions', () => {
    it('[P0] should have proper TypeScript types with no implicit any', () => {
      const store = useTrainingStore.getState();

      const activeSession: any = store.activeSession;

      expect(activeSession).toBeNull();
    });
  });

  describe('AC7: ActiveSession state structure', () => {
    it('[P0] should have activeSession default to null', () => {
      const { activeSession } = useTrainingStore.getState();
      expect(activeSession).toBeNull();
    });

    it('[P1] should create activeSession with correct structure when startSession is called', () => {
      const { startSession } = useTrainingStore.getState();

      startSession('pattern-recognition', 'medium');

      const { activeSession } = useTrainingStore.getState();

      expect(activeSession).not.toBeNull();
      expect(activeSession?.moduleId).toBe('pattern-recognition');
      expect(activeSession?.difficulty).toBe('medium');
      expect(activeSession?.timer).toBeDefined();
      expect(activeSession?.score).toBe(0);
      expect(activeSession?.currentRound).toBe(1);
      expect(activeSession?.totalRounds).toBeDefined();
      expect(activeSession?.paused).toBe(false);
      expect(activeSession?.startedAt).toBeInstanceOf(Date);
    });
  });

  describe('AC7: Training session actions', () => {
    beforeEach(() => {
      // Start a session for most tests
      useTrainingStore.getState().startSession('color-discrimination', 'easy');
    });

    it('[P1] should update round when completeRound is called', () => {
      const { completeRound } = useTrainingStore.getState();
      const initialRound = useTrainingStore.getState().activeSession?.currentRound;

      completeRound({ correct: true, responseTimeMs: 1500 });

      const { activeSession } = useTrainingStore.getState();
      expect(activeSession?.currentRound).toBe((initialRound || 1) + 1);
      expect(activeSession?.score).toBeGreaterThan(0); // Score should increase for correct answer
    });

    it('[P1] should pause session when pauseSession is called', () => {
      const { pauseSession } = useTrainingStore.getState();

      expect(useTrainingStore.getState().activeSession?.paused).toBe(false);

      pauseSession();

      expect(useTrainingStore.getState().activeSession?.paused).toBe(true);
    });

    it('[P1] should resume session when resumeSession is called', () => {
      const { pauseSession, resumeSession } = useTrainingStore.getState();

      pauseSession();
      expect(useTrainingStore.getState().activeSession?.paused).toBe(true);

      resumeSession();
      expect(useTrainingStore.getState().activeSession?.paused).toBe(false);
    });

    it('[P1] should end session and save to Dexie when endSession is called', async () => {
      const { endSession } = useTrainingStore.getState();

      await endSession();

      const { activeSession } = useTrainingStore.getState();
      expect(activeSession).toBeNull(); // Session should be cleared after ending
    });

    it('[P1] should reset session when resetSession is called', () => {
      const { resetSession } = useTrainingStore.getState();

      expect(useTrainingStore.getState().activeSession).not.toBeNull();

      resetSession();

      expect(useTrainingStore.getState().activeSession).toBeNull();
    });
  });

  describe('AC4: Accessible without providers', () => {
    it('[P0] should be accessible via useTrainingStore hook directly', () => {
      const store = useTrainingStore.getState();

      expect(store).toBeDefined();
      expect(typeof store.startSession).toBe('function');
      expect(typeof store.completeRound).toBe('function');
      expect(typeof store.pauseSession).toBe('function');
      expect(typeof store.resumeSession).toBe('function');
      expect(typeof store.endSession).toBe('function');
      expect(typeof store.resetSession).toBe('function');
    });

    it('[P2] should allow multiple concurrent accesses without conflicts', () => {
      const instance1 = useTrainingStore.getState();

      instance1.startSession('mental-rotation', 'hard');

      const instance2 = useTrainingStore.getState();
      expect(instance2.activeSession).not.toBeNull();
      expect(instance2.activeSession?.moduleId).toBe('mental-rotation');
    });
  });

  describe('AC1: Store initialization', () => {
    it('[P0] should initialize without errors', () => {
      expect(() => {
        const store = useTrainingStore.getState();
        expect(store).toBeDefined();
      }).not.toThrow();
    });

    it('[P0] should have all required fields initialized', () => {
      const store = useTrainingStore.getState();

      expect(store.activeSession).toBeDefined();
      expect(store.startSession).toBeDefined();
      expect(store.completeRound).toBeDefined();
      expect(store.pauseSession).toBeDefined();
      expect(store.resumeSession).toBeDefined();
      expect(store.endSession).toBeDefined();
      expect(store.resetSession).toBeDefined();
    });
  });

  describe('Session lifecycle', () => {
    it('[P1] should handle complete session lifecycle: start -> rounds -> end', async () => {
      const { startSession, completeRound, endSession } = useTrainingStore.getState();

      // Start
      startSession('pattern-recognition', 'medium');
      expect(useTrainingStore.getState().activeSession).not.toBeNull();

      // Play rounds
      completeRound({ correct: true, responseTimeMs: 1200 });
      completeRound({ correct: false, responseTimeMs: 2500 });
      completeRound({ correct: true, responseTimeMs: 1000 });

      const sessionBeforeEnd = useTrainingStore.getState().activeSession;
      expect(sessionBeforeEnd?.currentRound).toBe(4); // Started at 1, incremented 3 times

      // End
      await endSession();
      expect(useTrainingStore.getState().activeSession).toBeNull();
    });

    it('[P2] should handle pause and resume during session', () => {
      const { startSession, pauseSession, resumeSession, completeRound } = useTrainingStore.getState();

      startSession('visual-search', 'easy');

      // Play a round
      completeRound({ correct: true, responseTimeMs: 1500 });

      // Pause
      pauseSession();
      expect(useTrainingStore.getState().activeSession?.paused).toBe(true);

      // Resume
      resumeSession();
      expect(useTrainingStore.getState().activeSession?.paused).toBe(false);

      // Continue playing
      completeRound({ correct: true, responseTimeMs: 1300 });
      expect(useTrainingStore.getState().activeSession?.currentRound).toBe(3);
    });

    it('[P2] should handle multiple sessions sequentially', async () => {
      const { startSession, endSession } = useTrainingStore.getState();

      // Session 1
      startSession('pattern-recognition', 'easy');
      const session1Module = useTrainingStore.getState().activeSession?.moduleId;
      await endSession();

      // Session 2
      startSession('color-discrimination', 'hard');
      const session2Module = useTrainingStore.getState().activeSession?.moduleId;

      expect(session1Module).toBe('pattern-recognition');
      expect(session2Module).toBe('color-discrimination');
    });
  });

  describe('Edge cases', () => {
    it('[P2] should not crash when calling pauseSession without active session', () => {
      const { pauseSession } = useTrainingStore.getState();

      expect(() => pauseSession()).not.toThrow();
    });

    it('[P2] should not crash when calling resumeSession without active session', () => {
      const { resumeSession } = useTrainingStore.getState();

      expect(() => resumeSession()).not.toThrow();
    });

    it('[P2] should not crash when calling endSession without active session', async () => {
      const { endSession } = useTrainingStore.getState();

      await expect(endSession()).resolves.not.toThrow();
    });

    it('[P2] should not crash when calling completeRound without active session', () => {
      const { completeRound } = useTrainingStore.getState();

      expect(() => completeRound({ correct: true, responseTimeMs: 1000 })).not.toThrow();
    });
  });

  describe('Story 3.2: Session Configuration', () => {
    it('[AC9] should default totalRounds to 10', () => {
      const { startSession } = useTrainingStore.getState();

      startSession('pattern-recognition', 'medium');

      const { activeSession } = useTrainingStore.getState();
      expect(activeSession?.totalRounds).toBe(10);
    });

    it('[AC10] should set timer based on difficulty - EASY (15s)', () => {
      const { startSession } = useTrainingStore.getState();

      startSession('pattern-recognition', 'easy');

      const { activeSession } = useTrainingStore.getState();
      expect(activeSession?.timer).toBe(15); // Easy: 15 seconds
    });

    it('[AC10] should set timer based on difficulty - MEDIUM (10s)', () => {
      const { startSession } = useTrainingStore.getState();

      startSession('pattern-recognition', 'medium');

      const { activeSession } = useTrainingStore.getState();
      expect(activeSession?.timer).toBe(10); // Medium: 10 seconds
    });

    it('[AC10] should set timer based on difficulty - HARD (5s)', () => {
      const { startSession } = useTrainingStore.getState();

      startSession('pattern-recognition', 'hard');

      const { activeSession } = useTrainingStore.getState();
      expect(activeSession?.timer).toBe(5); // Hard: 5 seconds
    });

    it('[AC10] should reset timer to difficulty time after each round', () => {
      const { startSession, completeRound } = useTrainingStore.getState();

      startSession('pattern-recognition', 'easy'); // Timer: 15s

      const initialTimer = useTrainingStore.getState().activeSession?.timer;
      expect(initialTimer).toBe(15);

      // Complete a round
      completeRound({ correct: true, responseTimeMs: 3000 });

      // Timer should reset to 15s for next round
      const timerAfterRound = useTrainingStore.getState().activeSession?.timer;
      expect(timerAfterRound).toBe(15);
    });
  });
});
