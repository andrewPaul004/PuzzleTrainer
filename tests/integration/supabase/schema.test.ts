/**
 * Integration Tests: Supabase Schema Verification
 * Story 2.1: Supabase Project Setup & Configuration
 *
 * ⚠️ REQUIRES REAL SUPABASE CONNECTION
 * These tests verify database schema exists and matches expected structure.
 * Run with a test Supabase project or skip in CI using environment variable.
 *
 * To run: Set SUPABASE_TEST_ENABLED=true in .env.local
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { getSupabaseServiceClient } from '@/lib/supabase/server';
import { TEST_UUIDS, TEST_RECORDS } from '../../support/test-constants';

const SUPABASE_TEST_ENABLED = process.env.SUPABASE_TEST_ENABLED === 'true';

describe.skipIf(!SUPABASE_TEST_ENABLED)('Supabase Schema Verification', () => {
  let supabase: ReturnType<typeof getSupabaseServiceClient>;

  beforeAll(() => {
    supabase = getSupabaseServiceClient();
  });

  describe('Table Existence', () => {
    it('[2.1-INT-001] [P1] should have profiles table', async () => {
      // Query information_schema to verify table exists
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .limit(0);

      expect(error).toBeNull();
      expect(data).toBeDefined();
    });

    it('[2.1-INT-002] [P1] should have sessions table', async () => {
      const { data, error } = await supabase
        .from('sessions')
        .select('*')
        .limit(0);

      expect(error).toBeNull();
      expect(data).toBeDefined();
    });

    it('[2.1-INT-003] [P1] should have assessments table', async () => {
      const { data, error } = await supabase
        .from('assessments')
        .select('*')
        .limit(0);

      expect(error).toBeNull();
      expect(data).toBeDefined();
    });

    it('[2.1-INT-004] [P1] should have skill_progress table', async () => {
      const { data, error } = await supabase
        .from('skill_progress')
        .select('*')
        .limit(0);

      expect(error).toBeNull();
      expect(data).toBeDefined();
    });

    it('[2.1-INT-005] [P1] should have achievements table', async () => {
      const { data, error } = await supabase
        .from('achievements')
        .select('*')
        .limit(0);

      expect(error).toBeNull();
      expect(data).toBeDefined();
    });
  });

  describe('Foreign Key Constraints', () => {
    it('[2.1-INT-006] [P1] should enforce foreign key on sessions.user_id', async () => {
      // Attempt to insert session with non-existent user_id
      const { error } = await supabase.from('sessions').insert({
        user_id: TEST_UUIDS.INVALID,
        ...TEST_RECORDS.session,
      });

      // Should fail due to foreign key constraint
      expect(error).toBeDefined();
      expect(error?.message).toContain('foreign key');
    });

    it('[2.1-INT-007] [P1] should enforce foreign key on assessments.user_id', async () => {
      const { error } = await supabase.from('assessments').insert({
        user_id: TEST_UUIDS.INVALID,
        ...TEST_RECORDS.assessment,
      });

      expect(error).toBeDefined();
      expect(error?.message).toContain('foreign key');
    });
  });

  describe('Indexes', () => {
    it('[2.1-INT-008] [P2] should have index on sessions.user_id for query performance', async () => {
      // Note: This test verifies index existence by checking pg_indexes
      // Requires service role key to query system tables
      const { data, error } = await supabase.rpc('pg_indexes', {
        tablename: 'sessions',
      });

      // Assert RPC succeeded (explicit expectation)
      expect(error).toBeNull();
      expect(data).toBeDefined();

      // Verify index exists
      const hasUserIdIndex = data?.some((idx: any) =>
        idx.indexdef?.includes('user_id')
      );
      expect(hasUserIdIndex).toBe(true);
    });
  });
});
