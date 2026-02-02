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
import { isPersonalBest } from '@/lib/utils/scoring';
import { calculateXP } from '@/lib/utils/xp-calculator'; // Story 7.1: New XP calculator with streak bonus
import { updateStreakOnSessionComplete } from '@/lib/utils/streak-calculator';
import { useGamificationStore } from './gamification-store';
import { toast } from 'sonner';
import { checkAchievements } from '@/lib/gamification/achievement-checker';
import { unlockAchievements } from '@/lib/gamification/achievement-unlocker';
import { syncGamificationToSupabase } from '@/lib/sync/gamification-sync';
import { checkNewPersonalBest } from '@/lib/utils/personal-bests';
import { celebratePersonalBest, canCelebratePersonalBest } from '@/lib/utils/celebrate-personal-best';
import { checkChallengeCompletion } from '@/lib/gamification/challenge-generator';
import { format } from 'date-fns';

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
  /** Current streak in days (Story 7.7) */
  currentStreak: number;
  /** XP breakdown (Story 7.7) */
  xpBreakdown: {
    baseXP: number;
    performanceBonus: number;
    streakBonus: number;
    totalXP: number;
  };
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
  /** Complete current round and increment (saves to Dexie incrementally - Story 3.8 AC1) */
  completeRound: (roundResult: { correct: boolean; responseTimeMs: number; exerciseType?: string }) => Promise<void>;
  /** Pause the active session */
  pauseSession: () => void;
  /** Resume the paused session */
  resumeSession: () => void;
  /** Resume an existing session from Dexie by ID (Story 3.8 AC3) */
  resumeSessionById: (sessionId: string) => Promise<boolean>;
  /** Abandon current session (Story 3.8 AC2) */
  abandonSession: () => Promise<void>;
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

  completeRound: async (roundResult: { correct: boolean; responseTimeMs: number; exerciseType?: string }) => {
    const { activeSession, sessionId } = get();

    if (!activeSession || !sessionId) return; // No active session, do nothing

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
    const newScore = Math.min(100, activeSession.score + scoreIncrement);

    // Reset timer to difficulty-based time limit for next round (AC10)
    const timeLimits = { easy: 15, medium: 10, hard: 5 };
    const timerSeconds = timeLimits[activeSession.difficulty];

    // Calculate elapsed time so far
    const durationMs = Date.now() - activeSession.startedAt.getTime();

    // New rounds array with appended round
    const newRounds = [...activeSession.rounds, round];

    // Story 3.8 AC1: Incremental save to Dexie immediately
    try {
      await db.sessions.update(sessionId, {
        rounds: newRounds,
        score: newScore,
        durationMs,
        synced: false, // Mark as unsynced
      });
    } catch (error) {
      console.error('Failed to save round to Dexie:', error);
      // Continue anyway - session will work but progress may be lost if app crashes
    }

    // Update session state
    set({
      activeSession: {
        ...activeSession,
        currentRound: activeSession.currentRound + 1,
        score: newScore,
        rounds: newRounds,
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

  resumeSessionById: async (sessionId: string) => {
    try {
      // Load session from Dexie
      const session = await db.sessions.get(sessionId);

      if (!session || session.status !== 'in_progress') {
        console.error('Session not found or not in progress:', sessionId);
        return false;
      }

      // Restore active session state
      const activeSession: ActiveSession = {
        moduleId: session.moduleId,
        difficulty: session.difficulty,
        timer: 0, // Will be reset when resuming
        score: session.score,
        currentRound: session.rounds.length + 1, // Continue from next round
        totalRounds: 10, // Default
        paused: false,
        startedAt: new Date(session.startedAt), // Convert to Date if needed
        rounds: session.rounds,
      };

      set({ activeSession, sessionId });
      return true;
    } catch (error) {
      console.error('Failed to resume session:', error);
      return false;
    }
  },

  abandonSession: async () => {
    const { activeSession, sessionId } = get();

    if (!activeSession || !sessionId) return;

    try {
      // Update session status to 'abandoned' in Dexie
      await db.sessions.update(sessionId, {
        status: 'abandoned',
        durationMs: Date.now() - activeSession.startedAt.getTime(),
        synced: false,
      });

      // Add to sync queue
      await db.syncQueue.add({
        id: generateId(),
        operation: 'update',
        table: 'sessions',
        recordId: sessionId,
        payload: null,
        createdAt: new Date().toISOString(),
        synced: false,
        attempts: 0,
      });
    } catch (error) {
      console.error('Failed to abandon session in Dexie:', error);
    }

    // Clear active session
    set({ activeSession: null, sessionId: null });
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

    // Story 7.1: Calculate XP with streak bonus
    const gamificationStore = useGamificationStore.getState();
    const currentStreak = gamificationStore.currentStreak;
    const xpResult = calculateXP({ score: finalScore, currentStreak });
    const xpEarned = xpResult.totalXP;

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
        createdAt: new Date().toISOString(),
        synced: false,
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

      // Update streak state (Story 6.5: Streak Tracking System)
      const gamificationStore = useGamificationStore.getState();
      const currentStreakState = gamificationStore.getStreakState();
      const sessionDate = new Date(); // Session completion time

      try {
        const newStreakState = await updateStreakOnSessionComplete(
          userId,
          sessionDate,
          currentStreakState
        );

        // Update gamificationStore with new streak
        gamificationStore.updateStreak(newStreakState);

        // Story 7.1: Add XP to gamificationStore (triggers level-up celebration if needed)
        const oldLevel = gamificationStore.currentLevel;
        gamificationStore.addXP(xpEarned);
        const newLevel = gamificationStore.currentLevel;
        const leveledUp = newLevel > oldLevel;

        // Sync to Dexie
        await gamificationStore.syncToDexie(userId);

        // Background sync to Supabase (debounced, non-blocking)
        syncGamificationToSupabase(userId).catch((error) => {
          console.error('[Training Store] Supabase sync failed:', error);
          // Non-blocking - sync will retry on next session or app load
        });

        // Check for streak milestones and unlock achievements
        const milestones = [7, 30, 100, 365];
        const isNewMilestone = milestones.includes(newStreakState.currentStreak);

        if (isNewMilestone) {
          // Check for streak achievements (Story 7.3)
          const unlockedIds = await checkAchievements(userId, 'streak_update', {
            currentStreak: newStreakState.currentStreak,
            longestStreak: newStreakState.longestStreak,
          });

          // Unlock any newly earned achievements
          if (unlockedIds.length > 0) {
            await unlockAchievements(userId, unlockedIds);
          } else {
            // If no achievement was unlocked, show regular streak toast
            const streakIncreased = newStreakState.currentStreak > currentStreakState.currentStreak;
            if (streakIncreased) {
              toast.success(`🔥 ${newStreakState.currentStreak} day streak!`, {
                description: 'You\'re on fire! Keep training every day.',
              });
            }
          }
        } else {
          // Show regular streak toast if increased
          const streakIncreased = newStreakState.currentStreak > currentStreakState.currentStreak;

          if (streakIncreased) {
            toast.success(`🔥 ${newStreakState.currentStreak} day streak!`);
          } else if (newStreakState.currentStreak === 1 && currentStreakState.currentStreak > 1) {
            // Streak was reset
            toast.info('New streak started! Keep it going.');
          }
        }

        // Story 7.3: Check for session-complete and level achievements
        try {
          // Get total session count for this user
          const totalSessions = await db.sessions
            .where('userId')
            .equals(userId)
            .and((s) => s.status === 'completed')
            .count();

          // Check for achievements (session count, perfect score, level milestones)
          const unlockedIds = await checkAchievements(userId, 'session_complete', {
            sessionCount: totalSessions,
            score: finalScore,
            currentStreak: newStreakState.currentStreak,
            currentLevel: newLevel,
          });

          // Also check for level-up achievements if level increased
          if (leveledUp) {
            const levelAchievements = await checkAchievements(userId, 'level_up', {
              currentLevel: newLevel,
            });
            unlockedIds.push(...levelAchievements);
          }

          // Unlock all newly earned achievements
          if (unlockedIds.length > 0) {
            await unlockAchievements(userId, unlockedIds);
          }
        } catch (achievementError) {
          console.error('[Training Store] Failed to check achievements:', achievementError);
          // Non-blocking error - continue with session completion
        }
      } catch (error) {
        console.error('Failed to update streak:', error);
        // Non-blocking error - continue with session completion
      }

      // Story 6.6: Check for personal best and celebrate (AC-6.6.6)
      try {
        const isNewBest = await checkNewPersonalBest(
          userId,
          activeSession.moduleId,
          finalScore
        );

        if (isNewBest && canCelebratePersonalBest()) {
          // Get previous best for improvement calculation
          const previousBests = await db.sessions
            .where(['userId', 'moduleId', 'status'])
            .equals([userId, activeSession.moduleId, 'completed'])
            .toArray();

          const previousScores = previousBests
            .filter(s => s.score && s.score < finalScore)
            .map(s => s.score as number);

          const previousBest = previousScores.length > 0
            ? Math.max(...previousScores)
            : undefined;

          // Format module name from kebab-case to Title Case
          const moduleName = activeSession.moduleId
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');

          // Celebrate with toast and confetti
          celebratePersonalBest({
            moduleName,
            score: finalScore,
            previousBest,
            showConfetti: true,
          });
        }
      } catch (error) {
        console.error('[Training Store] Failed to check personal best:', error);
        // Non-blocking error - continue with session completion
      }

      // Story 7.6: Check daily challenge completion
      try {
        const currentDate = format(new Date(), 'yyyy-MM-dd');

        // Get today's challenge
        const todaysChallenge = await db.dailyChallenges
          .where('[userId+date]')
          .equals([userId, currentDate])
          .first();

        if (todaysChallenge && !todaysChallenge.completed) {
          // Check if challenge is completed
          const isCompleted = await checkChallengeCompletion(
            {
              id: todaysChallenge.id,
              date: todaysChallenge.date,
              userId: todaysChallenge.userId,
              type: todaysChallenge.type,
              target: {
                moduleId: todaysChallenge.targetModuleId,
                count: todaysChallenge.targetCount,
                scorePercent: todaysChallenge.targetScorePercent,
              },
              bonusXP: todaysChallenge.bonusXP,
              completed: todaysChallenge.completed,
              progress: todaysChallenge.progress,
            },
            {
              id: sessionId,
              userId,
              moduleId: activeSession.moduleId,
              score: finalScore,
              completedAt: new Date(),
            },
            userId
          );

          if (isCompleted) {
            // Mark challenge as completed
            await db.dailyChallenges.update(todaysChallenge.id!, {
              completed: true,
              completedAt: new Date(),
              progress: todaysChallenge.targetCount || 1, // Update progress to target
            });

            // Award bonus XP
            gamificationStore.addXP(todaysChallenge.bonusXP);

            // Show celebration toast (Task 5)
            toast.success(`Daily Challenge Complete! +${todaysChallenge.bonusXP} Bonus XP`, {
              description: 'You\'ve completed today\'s challenge!',
              duration: 5000,
            });
          }
        }
      } catch (error) {
        console.error('[Training Store] Failed to check daily challenge:', error);
        // Non-blocking error - continue with session completion
      }
    } catch (error) {
      console.error('Failed to update session in Dexie:', error);
      // Continue anyway - return summary even if persistence fails
    }

    // Clear active session and sessionId
    set({ activeSession: null, sessionId: null });

    // Get current streak after update (Story 7.7)
    const finalGameStore = useGamificationStore.getState();
    const finalStreak = finalGameStore.currentStreak;

    // Return session summary
    return {
      score: finalScore,
      xpEarned,
      durationMs,
      accuracy,
      personalBest,
      currentStreak: finalStreak,
      xpBreakdown: xpResult,
    };
  },

  resetSession: () => {
    set({ activeSession: null, sessionId: null });
  },
}));
