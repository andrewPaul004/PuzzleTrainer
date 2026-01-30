/**
 * Database Schema & TypeScript Interfaces
 * Story 1.4: Dexie Database Setup & Schema
 * Defines TypeScript interfaces for all Dexie database entities
 */

import type { TrainingRecommendation } from '@/lib/utils/training-recommendations';

/**
 * User
 * Local user profile cache
 * Synced from Supabase auth + profile table
 * Story 6.5: Extended with gamification fields (XP, level, streaks)
 */
export interface User {
  id: string; // UUID
  email: string;
  displayName: string;
  createdAt: Date;
  lastSyncedAt: Date | null; // null for guest users or users never synced
  isGuest?: boolean; // true for guest users (Story 2.5), false/undefined for authenticated
  synced?: boolean; // Has this been synced to Supabase? (false for guest users)
  // Gamification fields (Story 6.5)
  xp?: number; // Total XP earned
  level?: number; // Current level (calculated from XP)
  currentStreak?: number; // Current consecutive training days
  longestStreak?: number; // Longest streak ever achieved
  lastTrainingDate?: Date | null; // Last training session date (for streak calculation)
}

/**
 * Session
 * Training session record with round-by-round results
 * Tracks user performance in a specific training module
 */
export interface Session {
  id: string; // UUID
  userId: string; // Reference to User.id
  moduleId: string; // e.g., "pattern-recognition"
  skillId: string; // e.g., "fragment-matching"
  difficulty: 'easy' | 'medium' | 'hard';
  startedAt: Date;
  completedAt?: Date; // Optional - null if abandoned
  status: 'in_progress' | 'completed' | 'abandoned';
  durationMs: number; // Total duration in milliseconds
  score: number; // 0-100
  rounds: RoundResult[]; // Array of individual round results
  xpEarned: number; // XP earned for this session
  synced: boolean; // Has this been synced to Supabase?
}

/**
 * SessionStatus
 * Type for session status field
 * Story 3.8: Training Session Persistence
 */
export type SessionStatus = 'in_progress' | 'completed' | 'abandoned';

/**
 * RoundResult
 * Single round/attempt within a training session
 * Nested in Session.rounds array
 */
export interface RoundResult {
  roundNumber: number; // 1-indexed
  correct: boolean;
  responseTimeMs: number; // Time to respond in milliseconds
  timestamp: Date;
  exerciseType?: string; // Optional: Type of exercise (e.g., "fragment-matching")
}

/**
 * Assessment
 * Skill assessment results
 * Comprehensive evaluation across all skills
 * Story 5.2: Extended with exerciseResults, startedAt, and status for progress tracking
 */
export interface Assessment {
  id: string; // UUID
  userId: string; // Reference to User.id
  startedAt: Date; // When assessment was started (Story 5.2)
  completedAt?: Date; // Optional - undefined for incomplete assessments
  skillScores: Record<string, number>; // skillId -> score (0-100)
  weakestSkills: string[]; // Array of skillIds, sorted by weakness
  recommendations?: TrainingRecommendation[]; // Personalized training recommendations (Story 5.6)
  exerciseResults?: ExerciseResult[]; // Raw exercise data (Story 5.2)
  status?: 'in-progress' | 'completed'; // Assessment status (Story 5.2)
  synced: boolean; // Has this been synced to Supabase?
}

/**
 * ExerciseResult
 * Result from a single exercise within an assessment
 * Story 5.2: Assessment Exercise Flow
 */
export interface ExerciseResult {
  skillId: string; // e.g., "pattern-recognition"
  exerciseType: string; // e.g., "fragment-matching"
  accuracy: number; // 0-100 (percentage correct)
  averageResponseTime: number; // milliseconds
  roundResults: {
    correct: boolean;
    responseTime: number;
  }[];
}

/**
 * SkillProgress
 * Per-skill progression tracking
 * Tracks user's level and progress for each individual skill
 */
export interface SkillProgress {
  id: string; // UUID
  userId: string; // Reference to User.id
  skillId: string; // e.g., "color-discrimination"
  level: number; // 1-100
  sessionsCompleted: number; // Total sessions for this skill
  lastTrainedAt: Date; // Last time this skill was trained
  recordedAt: Date; // When this record was created/updated
  synced: boolean; // Has this been synced to Supabase?
}

/**
 * Achievement
 * Earned achievement record
 * References static achievement definitions in constants
 */
export interface Achievement {
  id: string; // UUID
  userId: string; // Reference to User.id
  achievementId: string; // Reference to static achievement definition
  earnedAt: Date;
  synced: boolean; // Has this been synced to Supabase?
}

/**
 * SyncOperation
 * Queue for offline sync operations
 * Tracks pending changes to sync with Supabase when online
 */
export interface SyncOperation {
  id: string; // UUID
  operation: 'create' | 'update' | 'delete';
  table: string; // Table name (users, sessions, etc.)
  recordId: string; // ID of the record to sync
  payload: unknown; // The data to sync (serialized entity)
  createdAt: string; // ISO string - When the operation was queued
  synced: boolean; // Has this operation been synced?
  attempts?: number; // Number of sync attempts (for retry logic)
}

/**
 * DailyChallenge (Dexie Entity)
 * Story 7.6: Daily Challenges
 * Daily challenge record with deterministic generation
 * One challenge per user per day
 */
export interface DailyChallengeEntity {
  id: string; // UUID (generated from hash of date + userId)
  userId: string; // Reference to User.id
  date: string; // YYYY-MM-DD format (user's local date)
  type: 'complete_sessions' | 'score_threshold' | 'train_skill' | 'streak_maintain';
  targetModuleId?: string; // For train_skill challenges
  targetCount?: number; // For complete_sessions challenges
  targetScorePercent?: number; // For score_threshold challenges
  bonusXP: number; // 25-50 XP based on difficulty
  completed: boolean; // Whether challenge is completed
  progress: number; // Current progress toward target
  completedAt?: Date; // Timestamp when completed
  synced: boolean; // Has this been synced to Supabase?
}
