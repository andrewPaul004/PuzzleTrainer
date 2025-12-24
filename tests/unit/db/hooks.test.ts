/**
 * Unit Tests: Dexie React Hooks
 * Story 1.4: Dexie Database Setup & Schema
 * Test Level: Unit (React hooks with useLiveQuery)
 * Priority: P1 (reactive data updates)
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { cleanupDatabase, deleteDatabase } from '../../support/helpers/db';
import { createUser, createSession } from '../../support/factories/db-entities.factory';

describe('[P1] useLiveQuery React Hooks', () => {
  let db: any;

  beforeEach(async () => {
    // GIVEN: Fresh database for each test
    await deleteDatabase('puzzletrainer');
    const { db: testDb } = await import('@/lib/db');
    db = testDb;
    await cleanupDatabase(db);
  });

  afterEach(async () => {
    // CLEANUP: Clean and delete test database
    // Note: Don't close db here as useLiveQuery hooks may still be observing it
    if (db) {
      await cleanupDatabase(db);
    }
    await deleteDatabase('puzzletrainer');
  });

  it('[P1] AC4: should export useLiveQuery from dexie-react-hooks', async () => {
    // WHEN: Importing useLiveQuery from db/hooks
    const { useLiveQuery } = await import('@/lib/db/hooks');

    // THEN: useLiveQuery should be defined
    expect(useLiveQuery).toBeDefined();
    expect(typeof useLiveQuery).toBe('function');
  });

  it('[P1] AC4: should provide useUser hook for user profile queries', async () => {
    // WHEN: Importing useUser hook
    const { useUser } = await import('@/lib/db/hooks');

    // THEN: useUser should be defined
    expect(useUser).toBeDefined();
    expect(typeof useUser).toBe('function');
  });

  it('[P1] AC4: should provide useSessions hook for session queries', async () => {
    // WHEN: Importing useSessions hook
    const { useSessions } = await import('@/lib/db/hooks');

    // THEN: useSessions should be defined
    expect(useSessions).toBeDefined();
    expect(typeof useSessions).toBe('function');
  });

  it('[P1] AC4: should provide useProgress hook for progress queries', async () => {
    // WHEN: Importing useProgress hook
    const { useProgress } = await import('@/lib/db/hooks');

    // THEN: useProgress should be defined
    expect(useProgress).toBeDefined();
    expect(typeof useProgress).toBe('function');
  });

  it('[P1] AC4: useLiveQuery should reactively update when data changes', async () => {
    // GIVEN: useLiveQuery hook and database
    const { useLiveQuery } = await import('dexie-react-hooks');

    // WHEN: Rendering hook that queries users table
    const { result } = renderHook(() =>
      useLiveQuery(async () => {
        return await db.users.toArray();
      })
    );

    // Wait for initial render
    await waitFor(() => {
      expect(result.current).toBeDefined();
    });

    // THEN: Initially should be empty
    expect(result.current).toEqual([]);

    // WHEN: Adding a user
    const user = createUser();
    await db.users.add(user);

    // THEN: Hook should reactively update with new user
    await waitFor(() => {
      expect(result.current).toHaveLength(1);
    });

    expect(result.current![0].email).toBe(user.email);
  });

  it('[P1] AC4: useUser hook should return user by userId', async () => {
    // GIVEN: User exists in database
    const user = createUser();
    await db.users.add(user);

    const { useUser } = await import('@/lib/db/hooks');

    // WHEN: Rendering useUser hook
    const { result } = renderHook(() => useUser(user.id));

    // THEN: Should return the user
    await waitFor(() => {
      expect(result.current).toBeDefined();
    });

    expect(result.current?.email).toBe(user.email);
  });

  it('[P1] AC4: useSessions hook should return sessions for userId', async () => {
    // GIVEN: Multiple sessions exist
    const userId = 'user-123';
    const session1 = createSession({ userId });
    const session2 = createSession({ userId });
    const session3 = createSession({ userId: 'other-user' });

    await db.sessions.bulkAdd([session1, session2, session3]);

    const { useSessions } = await import('@/lib/db/hooks');

    // WHEN: Rendering useSessions hook
    const { result } = renderHook(() => useSessions(userId));

    // THEN: Should return only sessions for that user
    await waitFor(() => {
      expect(result.current).toHaveLength(2);
    });

    expect(result.current!.every((s: any) => s.userId === userId)).toBe(true);
  });

  it('[P1] AC4: useProgress hook should return progress for userId', async () => {
    // GIVEN: Progress records exist
    const userId = 'user-123';
    const { createSkillProgress } = await import(
      '../../support/factories/db-entities.factory'
    );
    const progress1 = createSkillProgress({ userId });
    const progress2 = createSkillProgress({ userId });

    await db.progress.bulkAdd([progress1, progress2]);

    const { useProgress } = await import('@/lib/db/hooks');

    // WHEN: Rendering useProgress hook
    const { result } = renderHook(() => useProgress(userId));

    // THEN: Should return progress for that user
    await waitFor(() => {
      expect(result.current).toHaveLength(2);
    });

    expect(result.current!.every((p: any) => p.userId === userId)).toBe(true);
  });
});
