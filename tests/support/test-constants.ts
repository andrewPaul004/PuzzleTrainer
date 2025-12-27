/**
 * Test Constants
 * Shared test data across all test files
 *
 * Story 2.1: Supabase Project Setup & Configuration
 *
 * These constants prevent hardcoded magic strings and UUIDs throughout tests,
 * providing a single source of truth for test data.
 */

/**
 * Supabase test environment constants
 */
export const TEST_SUPABASE = {
  /** Test project URL (placeholder for mocked clients) */
  URL: 'https://test.supabase.co',

  /** Test anonymous/publishable key (placeholder) */
  ANON_KEY: 'test-anon-key-placeholder',

  /** Test service role key (placeholder, server-only) */
  SERVICE_KEY: 'test-service-key-placeholder',
} as const;

/**
 * Test UUID constants
 */
export const TEST_UUIDS = {
  /** Invalid UUID for testing foreign key constraints */
  INVALID: '00000000-0000-0000-0000-000000000000',

  /** Test user ID 1 (for RLS testing) */
  USER_1: '11111111-1111-1111-1111-111111111111',

  /** Test user ID 2 (for RLS cross-user testing) */
  USER_2: '22222222-2222-2222-2222-222222222222',
} as const;

/**
 * Test database record templates
 */
export const TEST_RECORDS = {
  /** Minimal valid session data for testing */
  session: {
    module_id: 'test-module',
    skill_id: 'test-skill',
    difficulty: 'easy' as const,
    started_at: '2025-01-01T00:00:00Z',
    status: 'in_progress' as const,
    duration_ms: 0,
    score: 0,
    rounds: [],
    xp_earned: 0,
  },

  /** Minimal valid assessment data */
  assessment: {
    completed_at: '2025-01-01T00:00:00Z',
    skill_scores: {},
    weakest_skills: [],
    recommendations: [],
  },
} as const;
