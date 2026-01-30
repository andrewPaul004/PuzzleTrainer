/**
 * useDailyChallenge Hook
 * Story 7.6: Daily Challenges
 * 
 * Manages daily challenge state, generation, and reset logic
 * Automatically generates new challenge when date changes (midnight reset)
 * Returns today's challenge with reactive updates via useLiveQuery
 */

'use client';

import { useMemo, useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { format } from 'date-fns';
import { generateDailyChallenge } from '@/lib/gamification/challenge-generator';
import { db } from '@/lib/db';
import { useGamificationStore } from '@/lib/stores/gamification-store';
import type { DailyChallenge } from '@/types/gamification';

export function useDailyChallenge(userId: string) {
  // Track current date for reactive updates (changes at midnight)
  const [currentDate, setCurrentDate] = useState(() => format(new Date(), 'yyyy-MM-dd'));

  // Get user stats from gamification store
  const currentLevel = useGamificationStore((state) => state.currentLevel);
  const currentStreak = useGamificationStore((state) => state.currentStreak);

  // State for time until reset (updates every minute)
  const [timeUntilReset, setTimeUntilReset] = useState(() => {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setHours(24, 0, 0, 0);
    const msUntilMidnight = tomorrow.getTime() - now.getTime();
    const hours = Math.floor(msUntilMidnight / (1000 * 60 * 60));
    const minutes = Math.floor((msUntilMidnight % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  });

  // Query today's challenge from Dexie (reactive)
  const challenge = useLiveQuery(
    async () => {
      if (!userId) return null;

      // Try to find existing challenge for today
      const existing = await db.dailyChallenges
        .where('[userId+date]')
        .equals([userId, currentDate])
        .first();

      if (existing) {
        // Convert Dexie entity to DailyChallenge format
        return {
          id: existing.id,
          date: existing.date,
          userId: existing.userId,
          type: existing.type,
          target: {
            moduleId: existing.targetModuleId,
            count: existing.targetCount,
            scorePercent: existing.targetScorePercent,
          },
          bonusXP: existing.bonusXP,
          completed: existing.completed,
          progress: existing.progress,
          completedAt: existing.completedAt,
        } as DailyChallenge;
      }

      return null;
    },
    [userId, currentDate]
  );

  // Initialize challenge if it doesn't exist
  useEffect(() => {
    async function initializeChallenge() {
      if (!userId || challenge !== null) return;

      // Get user stats for difficulty scaling
      // Calculate avg score from recent sessions
      const recentSessions = await db.sessions
        .where('userId')
        .equals(userId)
        .reverse()
        .limit(10)
        .toArray();

      const avgScore =
        recentSessions.length > 0
          ? recentSessions.reduce((sum, s) => sum + s.score, 0) / recentSessions.length
          : 50;

      // Get weakest skill from latest assessment
      const latestAssessment = await db.assessments
        .where('userId')
        .equals(userId)
        .reverse()
        .first();

      const weakestSkillId = latestAssessment?.weakestSkills?.[0];

      // Generate new challenge
      const newChallenge = generateDailyChallenge({
        date: currentDate,
        userId,
        userStats: {
          currentLevel,
          avgScore,
          currentStreak,
          weakestSkillId,
        },
      });

      // Save to Dexie
      await db.dailyChallenges.add({
        id: newChallenge.id,
        userId: newChallenge.userId,
        date: newChallenge.date,
        type: newChallenge.type,
        targetModuleId: newChallenge.target.moduleId,
        targetCount: newChallenge.target.count,
        targetScorePercent: newChallenge.target.scorePercent,
        bonusXP: newChallenge.bonusXP,
        completed: newChallenge.completed,
        progress: newChallenge.progress,
        synced: false,
      });

      // Store lastChallengeDate in localStorage
      localStorage.setItem('lastChallengeDate', currentDate);
    }

    initializeChallenge();
  }, [userId, challenge, currentDate, currentLevel, currentStreak]);

  // Midnight reset logic: Check for date change and update countdown timer
  useEffect(() => {
    // Update time until reset every minute
    const updateTimer = () => {
      const now = new Date();
      const newDate = format(now, 'yyyy-MM-dd');

      // Check if date changed (midnight passed)
      if (newDate !== currentDate) {
        console.log('[useDailyChallenge] Date changed - resetting challenge');
        setCurrentDate(newDate);
        localStorage.setItem('lastChallengeDate', newDate);
      }

      // Calculate time until next midnight
      const tomorrow = new Date(now);
      tomorrow.setHours(24, 0, 0, 0);
      const msUntilMidnight = tomorrow.getTime() - now.getTime();
      const hours = Math.floor(msUntilMidnight / (1000 * 60 * 60));
      const minutes = Math.floor((msUntilMidnight % (1000 * 60 * 60)) / (1000 * 60));

      setTimeUntilReset(`${hours}h ${minutes}m`);
    };

    // Update immediately
    updateTimer();

    // Update every minute
    const intervalId = setInterval(updateTimer, 60 * 1000);

    return () => clearInterval(intervalId);
  }, [currentDate]);

  return {
    challenge,
    isLoading: challenge === undefined,
    isComplete: challenge?.completed ?? false,
    progress: challenge?.progress ?? 0,
    timeUntilReset,
  };
}
