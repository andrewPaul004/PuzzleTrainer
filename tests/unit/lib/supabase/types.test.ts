/**
 * Unit Tests: Supabase Types
 * Story 2.1: Supabase Project Setup & Configuration
 * Tests TypeScript type definitions and exports
 */

import { describe, it, expect } from 'vitest';
import type {
  Profile,
  DbSession,
  DbAssessment,
  DbSkillProgress,
  DbAchievement,
  Database,
} from '@/lib/supabase/types';

describe('Supabase Types', () => {
  describe('Type Exports', () => {
    it('[2.1-UNIT-012] [P2] should export Profile interface', () => {
      // Type-only test - if this compiles, the type exists
      const profile: Profile = {
        id: 'test-uuid',
        display_name: 'Test User',
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-01-01T00:00:00Z',
      };

      expect(profile).toBeDefined();
    });

    it('[2.1-UNIT-013] [P2] should export DbSession interface', () => {
      const session: DbSession = {
        id: 'test-uuid',
        user_id: 'user-uuid',
        module_id: 'pattern-recognition',
        skill_id: 'fragment-matching',
        difficulty: 'medium',
        started_at: '2025-01-01T00:00:00Z',
        completed_at: '2025-01-01T00:10:00Z',
        status: 'completed',
        duration_ms: 600000,
        score: 85,
        rounds: [
          {
            round_number: 1,
            correct: true,
            response_time_ms: 1500,
            timestamp: '2025-01-01T00:00:10Z',
          },
        ],
        xp_earned: 42,
        synced: false,
      };

      expect(session).toBeDefined();
    });

    it('[2.1-UNIT-014] [P2] should export DbAssessment interface', () => {
      const assessment: DbAssessment = {
        id: 'test-uuid',
        user_id: 'user-uuid',
        completed_at: '2025-01-01T00:00:00Z',
        skill_scores: { 'fragment-matching': 85 },
        weakest_skills: ['color-discrimination'],
        recommendations: ['pattern-recognition'],
        synced: false,
      };

      expect(assessment).toBeDefined();
    });

    it('[2.1-UNIT-015] [P2] should export DbSkillProgress interface', () => {
      const progress: DbSkillProgress = {
        id: 'test-uuid',
        user_id: 'user-uuid',
        skill_id: 'fragment-matching',
        level: 5,
        sessions_completed: 10,
        last_trained_at: '2025-01-01T00:00:00Z',
        recorded_at: '2025-01-01T00:00:00Z',
        synced: false,
      };

      expect(progress).toBeDefined();
    });

    it('[2.1-UNIT-016] [P2] should export DbAchievement interface', () => {
      const achievement: DbAchievement = {
        id: 'test-uuid',
        user_id: 'user-uuid',
        achievement_id: 'first-session',
        earned_at: '2025-01-01T00:00:00Z',
        synced: false,
      };

      expect(achievement).toBeDefined();
    });

    it('[2.1-UNIT-017] [P2] should export Database schema type', () => {
      // Type-only test - verify Database type structure compiles
      type ProfilesTable = Database['public']['Tables']['profiles'];
      type SessionsTable = Database['public']['Tables']['sessions'];
      type AssessmentsTable = Database['public']['Tables']['assessments'];
      type SkillProgressTable = Database['public']['Tables']['skill_progress'];
      type AchievementsTable = Database['public']['Tables']['achievements'];

      // If this compiles, the types are correctly structured
      expect(true).toBe(true);
    });
  });

  describe('Type Constraints', () => {
    it('[2.1-UNIT-018] [P2] should enforce difficulty enum values in DbSession', () => {
      // Valid values
      const easy: DbSession['difficulty'] = 'easy';
      const medium: DbSession['difficulty'] = 'medium';
      const hard: DbSession['difficulty'] = 'hard';

      expect([easy, medium, hard]).toEqual(['easy', 'medium', 'hard']);

      // @ts-expect-error - invalid difficulty should fail type check
      const invalid: DbSession['difficulty'] = 'invalid';
    });

    it('[2.1-UNIT-019] [P2] should enforce status enum values in DbSession', () => {
      // Valid values
      const inProgress: DbSession['status'] = 'in_progress';
      const completed: DbSession['status'] = 'completed';
      const abandoned: DbSession['status'] = 'abandoned';

      expect([inProgress, completed, abandoned]).toEqual([
        'in_progress',
        'completed',
        'abandoned',
      ]);

      // @ts-expect-error - invalid status should fail type check
      const invalid: DbSession['status'] = 'invalid';
    });
  });
});
