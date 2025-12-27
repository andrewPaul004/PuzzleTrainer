/**
 * Supabase Database Types
 * Story 2.1: Supabase Project Setup & Configuration
 *
 * TypeScript interfaces for Supabase database tables
 * Must match the Dexie schema from Story 1.4 for sync compatibility
 */

/**
 * Database Tables
 * These interfaces represent the PostgreSQL tables in Supabase
 */

/**
 * Profile
 * User profile table in Supabase (synced to/from Dexie users table)
 * References auth.users(id) for authentication
 */
export interface Profile {
  id: string; // UUID - references auth.users(id)
  display_name: string;
  created_at: string; // ISO 8601 timestamp
  updated_at: string; // ISO 8601 timestamp
}

/**
 * Session
 * Training session record with round-by-round results
 * Stored in Supabase sessions table (synced to/from Dexie sessions table)
 */
export interface DbSession {
  id: string; // UUID
  user_id: string; // FK -> auth.users(id)
  module_id: string;
  skill_id: string;
  difficulty: 'easy' | 'medium' | 'hard';
  started_at: string; // ISO 8601 timestamp
  completed_at: string | null; // ISO 8601 timestamp or null
  status: 'in_progress' | 'completed' | 'abandoned';
  duration_ms: number;
  score: number; // 0-100
  rounds: Array<{
    round_number: number;
    correct: boolean;
    response_time_ms: number;
    timestamp: string; // ISO 8601
  }>;
  xp_earned: number;
  synced: boolean;
}

/**
 * Assessment
 * Skill assessment results stored in Supabase
 * Synced to/from Dexie assessments table
 */
export interface DbAssessment {
  id: string; // UUID
  user_id: string; // FK -> auth.users(id)
  completed_at: string; // ISO 8601 timestamp
  skill_scores: Record<string, number>; // JSONB: skillId -> score
  weakest_skills: string[]; // TEXT[] array
  recommendations: string[]; // TEXT[] array
  synced: boolean;
}

/**
 * SkillProgress
 * Per-skill progression tracking in Supabase
 * Synced to/from Dexie progress table
 */
export interface DbSkillProgress {
  id: string; // UUID
  user_id: string; // FK -> auth.users(id)
  skill_id: string;
  level: number; // 1-100
  sessions_completed: number;
  last_trained_at: string; // ISO 8601 timestamp
  recorded_at: string; // ISO 8601 timestamp
  synced: boolean;
}

/**
 * Achievement
 * Earned achievement record in Supabase
 * Synced to/from Dexie achievements table
 */
export interface DbAchievement {
  id: string; // UUID
  user_id: string; // FK -> auth.users(id)
  achievement_id: string;
  earned_at: string; // ISO 8601 timestamp
  synced: boolean;
}

/**
 * Database Schema
 * Type-safe representation of all Supabase tables
 */
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Profile, 'id' | 'created_at'>>;
      };
      sessions: {
        Row: DbSession;
        Insert: Omit<DbSession, 'id'>;
        Update: Partial<Omit<DbSession, 'id' | 'user_id'>>;
      };
      assessments: {
        Row: DbAssessment;
        Insert: Omit<DbAssessment, 'id'>;
        Update: Partial<Omit<DbAssessment, 'id' | 'user_id'>>;
      };
      skill_progress: {
        Row: DbSkillProgress;
        Insert: Omit<DbSkillProgress, 'id'>;
        Update: Partial<Omit<DbSkillProgress, 'id' | 'user_id'>>;
      };
      achievements: {
        Row: DbAchievement;
        Insert: Omit<DbAchievement, 'id'>;
        Update: Partial<Omit<DbAchievement, 'id' | 'user_id'>>;
      };
    };
  };
}
