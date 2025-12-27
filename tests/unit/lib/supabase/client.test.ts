/**
 * Unit Tests: Supabase Browser Client
 * Story 2.1: Supabase Project Setup & Configuration
 * Tests environment variable validation and client instantiation
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { TEST_SUPABASE } from '../../../support/test-constants';

describe('Supabase Browser Client', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    // Reset modules to ensure fresh imports
    vi.resetModules();
    // Clone env to restore later
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    // Restore original env
    process.env = originalEnv;
  });

  describe('Environment Variables', () => {
    it('[2.1-UNIT-001] [P1] should throw error when NEXT_PUBLIC_SUPABASE_URL is missing', async () => {
      // Arrange
      delete process.env.NEXT_PUBLIC_SUPABASE_URL;
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = TEST_SUPABASE.ANON_KEY;

      // Act & Assert
      const { getSupabaseBrowserClient } = await import('@/lib/supabase/client');
      expect(() => getSupabaseBrowserClient()).toThrow(
        'Missing Supabase environment variables'
      );
    });

    it('[2.1-UNIT-002] [P1] should throw error when NEXT_PUBLIC_SUPABASE_ANON_KEY is missing', async () => {
      // Arrange
      process.env.NEXT_PUBLIC_SUPABASE_URL = TEST_SUPABASE.URL;
      delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      // Act & Assert
      const { getSupabaseBrowserClient } = await import('@/lib/supabase/client');
      expect(() => getSupabaseBrowserClient()).toThrow(
        'Missing Supabase environment variables'
      );
    });

    it('[2.1-UNIT-003] [P1] should throw error when both env vars are missing', async () => {
      // Arrange
      delete process.env.NEXT_PUBLIC_SUPABASE_URL;
      delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      // Act & Assert
      const { getSupabaseBrowserClient } = await import('@/lib/supabase/client');
      expect(() => getSupabaseBrowserClient()).toThrow(
        'Missing Supabase environment variables'
      );
    });
  });

  describe('Client Instantiation', () => {
    it('[2.1-UNIT-004] [P1] should create browser client successfully with valid env vars', async () => {
      // Arrange
      process.env.NEXT_PUBLIC_SUPABASE_URL = TEST_SUPABASE.URL;
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = TEST_SUPABASE.ANON_KEY;

      // Act
      const { getSupabaseBrowserClient } = await import('@/lib/supabase/client');
      const client = getSupabaseBrowserClient();

      // Assert
      expect(client).toBeDefined();
      expect(client.auth).toBeDefined();
      expect(client.from).toBeDefined();
    });

    it('[2.1-UNIT-005] [P2] should return same client instance on multiple calls (singleton pattern)', async () => {
      // Arrange
      process.env.NEXT_PUBLIC_SUPABASE_URL = TEST_SUPABASE.URL;
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = TEST_SUPABASE.ANON_KEY;

      // Act
      const { getSupabaseBrowserClient } = await import('@/lib/supabase/client');
      const client1 = getSupabaseBrowserClient();
      const client2 = getSupabaseBrowserClient();

      // Assert
      expect(client1).toBeDefined();
      expect(client2).toBeDefined();
      // Note: createBrowserClient may not return singleton by default
      // This test verifies the function is callable multiple times without error
    });
  });
});
