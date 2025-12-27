/**
 * Unit Tests: Supabase Server Client
 * Story 2.1: Supabase Project Setup & Configuration
 * Tests server client instantiation and service role key validation
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { TEST_SUPABASE } from '../../../support/test-constants';

// Mock Next.js cookies
vi.mock('next/headers', () => ({
  cookies: vi.fn(() => ({
    getAll: vi.fn(() => []),
    set: vi.fn(),
  })),
}));

describe('Supabase Server Client', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('getSupabaseServerClient', () => {
    it('[2.1-UNIT-006] [P1] should throw error when NEXT_PUBLIC_SUPABASE_URL is missing', async () => {
      // Arrange
      delete process.env.NEXT_PUBLIC_SUPABASE_URL;
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = TEST_SUPABASE.ANON_KEY;

      // Act & Assert
      const { getSupabaseServerClient } = await import('@/lib/supabase/server');
      await expect(getSupabaseServerClient()).rejects.toThrow(
        'Missing Supabase environment variables'
      );
    });

    it('[2.1-UNIT-007] [P1] should throw error when NEXT_PUBLIC_SUPABASE_ANON_KEY is missing', async () => {
      // Arrange
      process.env.NEXT_PUBLIC_SUPABASE_URL = TEST_SUPABASE.URL;
      delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      // Act & Assert
      const { getSupabaseServerClient } = await import('@/lib/supabase/server');
      await expect(getSupabaseServerClient()).rejects.toThrow(
        'Missing Supabase environment variables'
      );
    });

    it('[2.1-UNIT-008] [P1] should create server client successfully with valid env vars', async () => {
      // Arrange
      process.env.NEXT_PUBLIC_SUPABASE_URL = TEST_SUPABASE.URL;
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = TEST_SUPABASE.ANON_KEY;

      // Act
      const { getSupabaseServerClient } = await import('@/lib/supabase/server');
      const client = await getSupabaseServerClient();

      // Assert
      expect(client).toBeDefined();
      expect(client.auth).toBeDefined();
      expect(client.from).toBeDefined();
    });
  });

  describe('getSupabaseServiceClient', () => {
    it('[2.1-UNIT-009] [P1] should throw error when NEXT_PUBLIC_SUPABASE_URL is missing', async () => {
      // Arrange
      delete process.env.NEXT_PUBLIC_SUPABASE_URL;
      process.env.SUPABASE_SERVICE_ROLE_KEY = TEST_SUPABASE.SERVICE_KEY;

      // Act & Assert
      const { getSupabaseServiceClient } = await import('@/lib/supabase/server');
      expect(() => getSupabaseServiceClient()).toThrow(
        'Missing Supabase environment variables'
      );
    });

    it('[2.1-UNIT-010] [P1] should throw error when SUPABASE_SERVICE_ROLE_KEY is missing', async () => {
      // Arrange
      process.env.NEXT_PUBLIC_SUPABASE_URL = TEST_SUPABASE.URL;
      delete process.env.SUPABASE_SERVICE_ROLE_KEY;

      // Act & Assert
      const { getSupabaseServiceClient } = await import('@/lib/supabase/server');
      expect(() => getSupabaseServiceClient()).toThrow(
        'Missing Supabase environment variables'
      );
    });

    it('[2.1-UNIT-011] [P1] should create service client successfully with valid env vars', async () => {
      // Arrange
      process.env.NEXT_PUBLIC_SUPABASE_URL = TEST_SUPABASE.URL;
      process.env.SUPABASE_SERVICE_ROLE_KEY = TEST_SUPABASE.SERVICE_KEY;

      // Act
      const { getSupabaseServiceClient } = await import('@/lib/supabase/server');
      const client = getSupabaseServiceClient();

      // Assert
      expect(client).toBeDefined();
      expect(client.auth).toBeDefined();
      expect(client.from).toBeDefined();
    });
  });
});
