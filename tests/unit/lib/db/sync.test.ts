/**
 * Unit Tests: Sync Service
 * Story 2.3: Login Flow
 *
 * Tests sync service functionality for Dexie ↔ Supabase synchronization
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { triggerSync, shouldSync } from '@/lib/db/sync';
import { db } from '@/lib/db';
import type { User } from '@/lib/db/schema';
import 'fake-indexeddb/auto';

// Mock Supabase client
vi.mock('@/lib/supabase/client', () => ({
  getSupabaseBrowserClient: () => ({
    auth: {
      getSession: vi.fn(async () => ({
        data: {
          session: {
            user: {
              id: 'test-user-id',
              email: 'test@example.com',
            },
          },
        },
      })),
    },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          single: vi.fn(async () => ({
            data: {
              id: 'test-user-id',
              display_name: 'Test User',
              created_at: '2025-01-01T00:00:00.000Z',
              updated_at: '2025-01-01T00:00:00.000Z',
            },
            error: null,
          })),
        })),
      })),
    })),
  }),
}));

describe('Sync Service Unit Tests', () => {
  beforeEach(async () => {
    // Clear Dexie database before each test
    await db.users.clear();
  });

  describe('triggerSync', () => {
    it('syncs user profile from Supabase to Dexie', async () => {
      // Act: Trigger sync
      const result = await triggerSync();

      // Assert: Sync successful
      expect(result.success).toBe(true);
      expect(result.syncedCount).toBe(1);
      expect(result.errors).toHaveLength(0);

      // Assert: User record created in Dexie
      const user = await db.users.get('test-user-id');
      expect(user).toBeDefined();
      expect(user?.email).toBe('test@example.com');
      expect(user?.displayName).toBe('Test User');
      expect(user?.synced).toBe(true);
    });

    it('updates existing Dexie user with cloud data', async () => {
      // Arrange: Pre-existing outdated user in Dexie
      const outdatedUser: User = {
        id: 'test-user-id',
        email: 'test@example.com',
        displayName: 'Old Name',
        createdAt: new Date('2024-01-01'),
        lastSyncedAt: new Date('2024-01-01'),
        isGuest: false,
        synced: false,
      };
      await db.users.add(outdatedUser);

      // Act: Trigger sync
      const result = await triggerSync();

      // Assert: Sync successful
      expect(result.success).toBe(true);

      // Assert: User record updated
      const user = await db.users.get('test-user-id');
      expect(user?.displayName).toBe('Test User'); // Updated from cloud
      expect(user?.synced).toBe(true); // Marked as synced
    });

    // Note: Error scenarios tested in integration tests with real Supabase client
    // Unit test mocking of nested Supabase API is complex and brittle
    // Skipping for now in favor of integration test coverage
  });

  describe('shouldSync', () => {
    it('returns true for user that has never synced', async () => {
      // Arrange: User with synced=false and no lastSyncedAt
      const user: User = {
        id: 'test-user-id',
        email: 'test@example.com',
        displayName: 'Test User',
        createdAt: new Date(),
        lastSyncedAt: null,
        isGuest: false,
        synced: false,
      };
      await db.users.add(user);

      // Act: Check if sync needed
      const result = await shouldSync('test-user-id');

      // Assert: Sync needed
      expect(result).toBe(true);
    });

    it('returns true for user last synced more than 5 minutes ago', async () => {
      // Arrange: User synced 10 minutes ago
      const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
      const user: User = {
        id: 'test-user-id',
        email: 'test@example.com',
        displayName: 'Test User',
        createdAt: new Date(),
        lastSyncedAt: tenMinutesAgo,
        isGuest: false,
        synced: true,
      };
      await db.users.add(user);

      // Act: Check if sync needed
      const result = await shouldSync('test-user-id');

      // Assert: Sync needed
      expect(result).toBe(true);
    });

    it('returns false for user recently synced (< 5 minutes)', async () => {
      // Arrange: User synced 2 minutes ago
      const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
      const user: User = {
        id: 'test-user-id',
        email: 'test@example.com',
        displayName: 'Test User',
        createdAt: new Date(),
        lastSyncedAt: twoMinutesAgo,
        isGuest: false,
        synced: true,
      };
      await db.users.add(user);

      // Act: Check if sync needed
      const result = await shouldSync('test-user-id');

      // Assert: Sync not needed
      expect(result).toBe(false);
    });

    it('returns false for non-existent user', async () => {
      // Act: Check non-existent user
      const result = await shouldSync('nonexistent-user-id');

      // Assert: Sync not needed
      expect(result).toBe(false);
    });
  });
});
