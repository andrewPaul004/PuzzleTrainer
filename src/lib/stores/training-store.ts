/**
 * Training Store
 * Story 1.5: Zustand Stores Setup
 * Manages active training session state
 */

'use client';

import { create } from 'zustand';
import { db } from '@/lib/db';
import type { Session, RoundResult } from '@/lib/db/schema';
import { generateId } from '@/lib/utils/id';
import { calculateXP, isPersonalBest } from '@/lib/utils/scoring';

/**
 * ActiveSession Interface
 * Represents an in-progress training session
 */
export interface ActiveSession {
  /** Training module ID (e.g., "pattern-recognition") */
  moduleId: string;
  /** Difficulty level */
  difficulty: 'easy' | 'medium' | 'hard';
  /** Session timer in seconds */
  timer: number;
  /** Current score (0-100) */
  score: number;
  /** Current round number (1-indexed) */
  currentRound: number;
  /** Total number of rounds */
  totalRounds: number;
  /** Is session paused? */
  paused: boolean;
  /** Session start timestamp */
  startedAt: Date;
  /** Accumulated round results */
  rounds: RoundResult[];
}

/**
 * SessionSummary Interface
 * Summary data returned after session completion
 */
export interface SessionSummary {
  /** Final score (0-100 percentage) */
  score: number;
  /** XP earned this session */
  xpEarned: number;
  /** Total session duration in milliseconds */
  durationMs: number;
  /** Accuracy breakdown */
  accuracy: {
    correct: number;
    incorrect: number;
    timedOut: number;
  };
  /** Is this a personal best score? */
  personalBest: boolean;
}

/**
 * TrainingState Interface
 * Defines training session state management
 */
interface TrainingState {
  /** Current active session (null if no session active) */
  activeSession: ActiveSession | null;
  /** Session ID from Dexie (for updating during session) */
  sessionId: string | null;

  // Actions
  /** Start a new training session */
  startSession: (moduleId: string, difficulty: 'easy' | 'medium' | 'hard') => Promise<void>;
  /** Complete current round and increment */
  completeRound: (roundResult: { correct: boolean; responseTimeMs: number; exerciseType?: string }) => void;
  /** Pause the active session */
  pauseSession: () => void;
  /** Resume the paused session */
  resumeSession: () => void;
  /** End the session and save to Dexie */
  endSession: () => Promise<SessionSummary | null>;
  /** Reset session state (clear active session) */
  resetSession: () => void;
}

/**
 * Training Store
 * Zustand store for managing active training session state
 * Session data is transient (not persisted to localStorage)
 * Completed sessions are saved to Dexie via endSession()
 *
 * @example
 * ```tsx
 * import { useTrainingStore } from '@/lib/stores/training-store';
 *
 * function TrainingSession() {
 *   const { activeSession, startSession, completeRound, endSession } = useTrainingStore();
 *
 *   const handleStart = () => startSession('pattern-recognition', 'medium');
 *   const handleAnswer = (correct: boolean, time: number) => completeRound({ correct, responseTimeMs: time });
 *   const handleFinish = async () => await endSession();
 *
 *   return <div>Round {activeSession?.currentRound} / {activeSession?.totalRounds}</div>;
 * }
 * ```
 */
export const useTrainingStore = create<TrainingState>()((set, get) => ({
  // Initial state
  activeSession: null,
  sessionId: null,

  // Actions
  startSession: async (moduleId: string, difficulty: 'easy' | 'medium' | 'hard') => {
    // Set timer based on difficulty (AC10)
    const timeLimits = { easy: 15, medium: 10, hard: 5 };
    const timerSeconds = timeLimits[difficulty];

    const sessionId = generateId();
    const startedAt = new Date();

    const newSession: ActiveSession = {
      moduleId,
      difficulty,
      timer: timerSeconds,
      score: 0,
      currentRound: 1,
      totalRounds: 10, // Default total rounds
      paused: false,
      startedAt,
      rounds: [],
    };

    // Create session in Dexie immediately (status: in_progress)
    const sessionRecord: Session = {
      id: sessionId,
      userId: 'guest-temp', // TODO: Replace with actual user ID from userStore
      moduleId,
      skillId: moduleId, // TODO: Map module to specific skill
      difficulty,
      startedAt,
      // completedAt is undefined until session completes
      status: 'in_progress',
      durationMs: 0,
      score: 0,
      rounds: [],
      xpEarned: 0,
      synced: false,
    };

    try {
      await db.sessions.add(sessionRecord);
    } catch (error) {
      console.error('Failed to create session in Dexie:', error);
      // Continue anyway - session will work but won't be persisted if app crashes
    }

    set({ activeSession: newSession, sessionId });
  },

  completeRound: (roundResult: { correct: boolean; responseTimeMs: number; exerciseType?: string }) => {
    const { activeSession } = get();

    if (!activeSession) return; // No active session, do nothing

    // Create round result
    const round: RoundResult = {
      roundNumber: activeSession.currentRound,
      correct: roundResult.correct,
      responseTimeMs: roundResult.responseTimeMs,
      timestamp: new Date(),
      exerciseType: roundResult.exerciseType,
    };

    // Calculate score increment (simple: +10 for correct, +0 for incorrect)
    const scoreIncrement = roundResult.correct ? 10 : 0;

    // Reset timer to difficulty-based time limit for next round (AC10)
    const timeLimits = { easy: 15, medium: 10, hard: 5 };
    const timerSeconds = timeLimits[activeSession.difficulty];

    // Update session state
    set({
      activeSession: {
        ...activeSession,
        currentRound: activeSession.currentRound + 1,
        score: Math.min(100, activeSession.score + scoreIncrement), // Cap at 100
        rounds: [...activeSession.rounds, round],
        timer: timerSeconds, // Reset timer for next round
      },
    });
  },

  pauseSession: () => {
    const { activeSession } = get();
    if (!activeSession) return;

    set({
      activeSession: {
        ...activeSession,
        paused: true,
      },
    });
  },

  resumeSession: () => {
    const { activeSession } = get();
    if (!activeSession) return;

    set({
      activeSession: {
        ...activeSession,
        paused: false,
      },
    });
  },

  endSession: async () => {
    const { activeSession, sessionId } = get();

    if (!activeSession || !sessionId) return null;

    // Calculate session duration
    const durationMs = Date.now() - activeSession.startedAt.getTime();

    // Calculate final score from rounds
    const correctCount = activeSession.rounds.filter((r) => r.correct).length;
    const totalRounds = activeSession.rounds.length;
    const finalScore = totalRounds > 0 ? Math.round((correctCount / totalRounds) * 100) : 0;

    // Calculate XP using utility function
    const xpEarned = calculateXP(finalScore);

    // Calculate accuracy breakdown
    const accuracy = {
      correct: correctCount,
      incorrect: activeSession.rounds.filter((r) => !r.correct).length,
      timedOut: 0, // TODO: Track timed-out rounds when timer functionality is added
    };

    // Check if this is a personal best
    const userId = 'guest-temp'; // TODO: Get from userStore
    const personalBest = await isPersonalBest(finalScore, activeSession.moduleId, userId);

    try {
      // Update existing session in Dexie
      await db.sessions.update(sessionId, {
        completedAt: new Date(),
        status: 'completed',
        durationMs,
        score: finalScore,
        rounds: activeSession.rounds,
        xpEarned,
      });

      // Add to sync queue
      await db.syncQueue.add({
        id: generateId(),
        operation: 'update',
        table: 'sessions',
        recordId: sessionId,
        payload: null,
        createdAt: new Date(),
        attempts: 0,
      });

      // Update skill progress
      const existingProgress = await db.progress
        .where(['userId', 'skillId'])
        .equals([userId, activeSession.moduleId])
        .first();

      if (existingProgress) {
        await db.progress.update(existingProgress.id, {
          sessionsCompleted: existingProgress.sessionsCompleted + 1,
          lastTrainedAt: new Date(),
          recordedAt: new Date(),
        });
      } else {
        // Create new progress record
        await db.progress.add({
          id: generateId(),
          userId,
          skillId: activeSession.moduleId,
          level: 1,
          sessionsCompleted: 1,
          lastTrainedAt: new Date(),
          recordedAt: new Date(),
          synced: false,
        });
      }
    } catch (error) {
      console.error('Failed to update session in Dexie:', error);
      // Continue anyway - return summary even if persistence fails
    }

    // Clear active session and sessionId
    set({ activeSession: null, sessionId: null });

    // Return session summary
    return {
      score: finalScore,
      xpEarned,
      durationMs,
      accuracy,
      personalBest,
    };
  },

  resetSession: () => {
    set({ activeSession: null, sessionId: null });
  },
}));
