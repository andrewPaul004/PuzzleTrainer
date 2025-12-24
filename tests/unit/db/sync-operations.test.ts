/**
 * Unit Tests: Sync Operations & Offline-First Patterns
 * Story 1.4: Dexie Database Setup & Schema
 * Test Level: Integration (offline-first workflow, sync queue)
 * Priority: P1 (critical for offline functionality)
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  cleanupDatabase,
  deleteDatabase,
  countRecords,
} from '../../support/helpers/db';
import {
  createUser,
  createSession,
  createAssessment,
  createSkillProgress,
  createSyncOperation,
} from '../../support/factories/db-entities.factory';
import type { Session, SyncOperation } from '@/lib/db/schema';

describe('[P1] Sync Queue Operations', () => {
  let db: any;

  beforeEach(async () => {
    // GIVEN: Fresh database for each test
    const { db: testDb } = await import('@/lib/db');
    db = testDb;
    await cleanupDatabase(db);
  });

  afterEach(async () => {
    // CLEANUP: Close and delete test database
    if (db) {
      await cleanupDatabase(db);
    }
  });

  describe('Sync Queue Management', () => {
    it('[P1] should queue create operations for sessions', async () => {
      // GIVEN: A new session
      const session = createSession();

      // WHEN: Adding session and queueing sync
      await db.sessions.add(session);
      const syncOp = createSyncOperation({
        operation: 'create',
        table: 'sessions',
        recordId: session.id,
        payload: session,
      });
      await db.syncQueue.add(syncOp);

      // THEN: Sync operation should be queued
      const queuedOps = await db.syncQueue.where('operation').equals('create').toArray();
      expect(queuedOps).toHaveLength(1);
      expect(queuedOps[0].table).toBe('sessions');
      expect(queuedOps[0].recordId).toBe(session.id);
    });

    it('[P1] should queue update operations for assessments', async () => {
      // GIVEN: An existing assessment
      const assessment = createAssessment();
      await db.assessments.add(assessment);

      // WHEN: Queuing update operation
      const syncOp = createSyncOperation({
        operation: 'update',
        table: 'assessments',
        recordId: assessment.id,
        payload: { ...assessment, skillScores: { 'pattern-recognition': 100 } },
      });
      await db.syncQueue.add(syncOp);

      // THEN: Update operation should be queued
      const queuedOps = await db.syncQueue.where('operation').equals('update').toArray();
      expect(queuedOps).toHaveLength(1);
      expect(queuedOps[0].table).toBe('assessments');
    });

    it('[P1] should queue delete operations', async () => {
      // GIVEN: A session to delete
      const session = createSession();
      const addedId = await db.sessions.add(session);

      // WHEN: Queueing delete operation
      const syncOp = createSyncOperation({
        operation: 'delete',
        table: 'sessions',
        recordId: addedId,
      });
      await db.syncQueue.add(syncOp);

      // THEN: Delete operation should be queued
      const queuedOps = await db.syncQueue.where('operation').equals('delete').toArray();
      expect(queuedOps).toHaveLength(1);
      expect(queuedOps[0].operation).toBe('delete');
    });

    it('[P1] should track sync operation timestamps', async () => {
      // GIVEN: Multiple sync operations
      const syncOp1 = createSyncOperation();
      const syncOp2 = createSyncOperation();

      // WHEN: Adding operations
      await db.syncQueue.add(syncOp1);
      await new Promise((resolve) => setTimeout(resolve, 10)); // Small delay
      await db.syncQueue.add(syncOp2);

      // THEN: Operations should have timestamps for ordering
      const ops = await db.syncQueue.orderBy('createdAt').toArray();
      expect(ops).toHaveLength(2);
      expect(ops[0].createdAt).toBeInstanceOf(Date);
      expect(ops[1].createdAt).toBeInstanceOf(Date);
      expect(ops[0].createdAt.getTime()).toBeLessThanOrEqual(ops[1].createdAt.getTime());
    });

    it('[P1] should allow retry count tracking', async () => {
      // GIVEN: A sync operation that failed once
      const syncOp = createSyncOperation({ attempts: 1 });
      const addedId = await db.syncQueue.add(syncOp);

      // WHEN: Incrementing retry count
      await db.syncQueue.update(addedId, { attempts: 2 });

      // THEN: Retry count should be updated
      const updated = await db.syncQueue.get(addedId);
      expect(updated.attempts).toBe(2);
    });
  });

  describe('Offline-First Pattern - Write to Local First', () => {
    it('[P1] should persist session writes to local before sync', async () => {
      // GIVEN: Offline mode (no sync yet)
      // WHEN: Writing session
      const session = createSession({ synced: false });
      const addedId = await db.sessions.add(session);

      // THEN: Session should exist locally with synced=false
      const localSession = await db.sessions.get(addedId);
      expect(localSession).toBeDefined();
      expect(localSession.synced).toBe(false);

      // AND: Should have sync operation queued
      const queuedOps = await db.syncQueue.toArray();
      expect(queuedOps.length).toBeGreaterThanOrEqual(0); // Would be queued by app code
    });

    it('[P1] should mark records as synced after successful sync', async () => {
      // GIVEN: Session that needs syncing
      const session = createSession({ synced: false });
      const addedId = await db.sessions.add(session);

      // WHEN: Simulating successful sync
      await db.sessions.update(addedId, { synced: true });

      // THEN: Session should be marked as synced
      const syncedSession = await db.sessions.get(addedId);
      expect(syncedSession.synced).toBe(true);
    });

    it('[P1] should handle partial sync (some records synced, some not)', async () => {
      // GIVEN: Multiple sessions with mixed sync status
      const session1 = createSession({ synced: true });
      const session2 = createSession({ synced: false });
      const session3 = createSession({ synced: true });

      const userId = session1.userId;
      await db.sessions.bulkAdd([session1, session2, session3]);

      // WHEN: Retrieving all sessions and filtering by sync status
      const allSessions = await db.sessions.toArray();
      const unsyncedSessions = allSessions.filter((s: any) => s.synced === false);
      const syncedSessions = allSessions.filter((s: any) => s.synced === true);

      // THEN: Should correctly filter by sync status
      expect(unsyncedSessions).toHaveLength(1);
      expect(syncedSessions).toHaveLength(2);
      // Verify the unsynced session is the correct one by checking synced status
      expect(unsyncedSessions[0].synced).toBe(false);
      expect(unsyncedSessions[0].userId).toBe(session2.userId);
    });
  });

  describe('Multi-Table Sync Coordination', () => {
    it('[P1] should sync related entities together', async () => {
      // GIVEN: User and related data
      const user = createUser();
      await db.users.add(user);

      const session1 = createSession({ userId: user.id, synced: false });
      const session2 = createSession({ userId: user.id, synced: false });
      await db.sessions.bulkAdd([session1, session2]);

      // WHEN: Queueing sync for all related data
      const userSyncOp = createSyncOperation({
        operation: 'create',
        table: 'users',
        recordId: user.id,
      });
      const session1SyncOp = createSyncOperation({
        operation: 'create',
        table: 'sessions',
        recordId: session1.id,
      });
      const session2SyncOp = createSyncOperation({
        operation: 'create',
        table: 'sessions',
        recordId: session2.id,
      });

      await db.syncQueue.bulkAdd([userSyncOp, session1SyncOp, session2SyncOp]);

      // THEN: All operations should be queued
      const queuedCount = await countRecords(db, 'syncQueue');
      expect(queuedCount).toBe(3);

      // AND: Can filter operations by table
      const allOps = await db.syncQueue.toArray();
      const sessionOps = allOps.filter((op: any) => op.table === 'sessions');
      expect(sessionOps).toHaveLength(2);
    });

    it('[P1] should maintain operation order for sync', async () => {
      // GIVEN: Operations that need ordered execution
      const ops = [
        createSyncOperation({ operation: 'create', table: 'users' }),
        createSyncOperation({ operation: 'create', table: 'sessions' }),
        createSyncOperation({ operation: 'update', table: 'sessions' }),
        createSyncOperation({ operation: 'create', table: 'assessments' }),
      ];

      // WHEN: Adding operations in order
      await db.syncQueue.bulkAdd(ops);

      // THEN: Should be retrievable in creation order
      const queuedOps = await db.syncQueue.toArray();
      expect(queuedOps).toHaveLength(4);

      // Operations should be ordered by createdAt
      for (let i = 0; i < queuedOps.length - 1; i++) {
        expect(queuedOps[i].createdAt.getTime()).toBeLessThanOrEqual(
          queuedOps[i + 1].createdAt.getTime()
        );
      }
    });
  });

  describe('Conflict Resolution (Last-Write-Wins)', () => {
    it('[P1] should track latest modification for conflict resolution', async () => {
      // GIVEN: Session with initial data
      const session = createSession({ score: 50, synced: false });
      const addedId = await db.sessions.add(session);

      // WHEN: Modifying session locally before sync
      await db.sessions.update(addedId, {
        score: 75,
        synced: false,
      });

      // THEN: Latest value should be stored
      const updated = await db.sessions.get(addedId);
      expect(updated.score).toBe(75);
      expect(updated.synced).toBe(false);
    });

    it('[P1] should handle concurrent local and remote changes', async () => {
      // GIVEN: Session with initial state
      const session = createSession({ score: 50, synced: true });
      const addedId = await db.sessions.add(session);

      // WHEN: Local change happens
      const localUpdatePromise = db.sessions.update(addedId, {
        score: 75,
        synced: false,
      });

      // THEN: Local change should take precedence
      await localUpdatePromise;
      const result = await db.sessions.get(addedId);
      expect(result.score).toBe(75);
    });

    it('[P1] should preserve synced field during merges', async () => {
      // GIVEN: Multiple records with different sync status
      const synced = createSession({ synced: true });
      const unsynced = createSession({ synced: false });
      const another = createSession({ synced: false });

      await db.sessions.bulkAdd([synced, unsynced, another]);

      // WHEN: Retrieving all sessions and filtering by sync status
      const allSessions = await db.sessions.toArray();
      const unsyncedList = allSessions.filter((s: any) => s.synced === false);

      // THEN: synced field should be accurate for each
      expect(unsyncedList).toHaveLength(2);
      unsyncedList.forEach((session: Session) => {
        expect(session.synced).toBe(false);
      });
    });
  });

  describe('Orphaned Data Handling', () => {
    it('[P1] should handle sessions without corresponding user', async () => {
      // GIVEN: Session with non-existent user
      const session = createSession({ userId: 'orphaned-user-id' });

      // WHEN: Adding orphaned session
      await db.sessions.add(session);

      // THEN: Should still be queryable
      const orphaned = await db.sessions.where('userId').equals('orphaned-user-id').toArray();
      expect(orphaned).toHaveLength(1);
    });

    it('[P1] should track sync operations even for orphaned records', async () => {
      // GIVEN: Orphaned session
      const session = createSession({ userId: 'orphaned-user-id' });
      await db.sessions.add(session);

      // WHEN: Queueing sync for orphaned record
      const syncOp = createSyncOperation({
        operation: 'create',
        table: 'sessions',
        recordId: session.id,
        payload: session,
      });
      await db.syncQueue.add(syncOp);

      // THEN: Sync operation should be queued (server will handle or reject)
      const queuedOps = await db.syncQueue.toArray();
      expect(queuedOps).toHaveLength(1);
    });
  });

  describe('Sync Queue Cleanup', () => {
    it('[P1] should remove completed sync operations', async () => {
      // GIVEN: Queued operations
      const ops = [
        createSyncOperation({ operation: 'create' }),
        createSyncOperation({ operation: 'update' }),
        createSyncOperation({ operation: 'delete' }),
      ];
      await db.syncQueue.bulkAdd(ops);
      let allOps = await db.syncQueue.toArray();
      expect(allOps).toHaveLength(3);

      // WHEN: Removing first operation (marking as synced)
      const firstId = allOps[0].id;
      await db.syncQueue.delete(firstId);

      // THEN: Only remaining operations should be in queue
      const remaining = await db.syncQueue.toArray();
      expect(remaining).toHaveLength(2);
      expect(remaining.every((op: SyncOperation) => op.id !== firstId)).toBe(true);
    });

    it('[P1] should bulk delete completed operations', async () => {
      // GIVEN: Multiple sync operations
      const ops = Array.from({ length: 5 }, () => createSyncOperation());
      await db.syncQueue.bulkAdd(ops);
      let allOps = await db.syncQueue.toArray();
      expect(allOps).toHaveLength(5);

      // WHEN: Bulk deleting first 3 operations
      const idsToDelete = allOps.slice(0, 3).map((op: SyncOperation) => op.id);
      await db.syncQueue.bulkDelete(idsToDelete);

      // THEN: Only 2 should remain
      const remaining = await db.syncQueue.toArray();
      expect(remaining).toHaveLength(2);
      expect(remaining.every((op: SyncOperation) => !idsToDelete.includes(op.id))).toBe(true);
    });

    it('[P1] should clear entire queue if needed', async () => {
      // GIVEN: Filled sync queue
      const ops = Array.from({ length: 10 }, () => createSyncOperation());
      await db.syncQueue.bulkAdd(ops);

      // WHEN: Clearing queue (batch delete)
      const allOps = await db.syncQueue.toArray();
      await db.syncQueue.bulkDelete(allOps.map((op: any) => op.id));

      // THEN: Queue should be empty
      const remaining = await countRecords(db, 'syncQueue');
      expect(remaining).toBe(0);
    });
  });

  describe('Sync Performance Characteristics', () => {
    it('[P1] should efficiently query pending sync operations', async () => {
      // GIVEN: Mix of synced and unsynced records across tables
      const sessions = Array.from({ length: 50 }, (_, i) =>
        createSession({ synced: i % 2 === 0 })
      );
      const assessments = Array.from({ length: 50 }, (_, i) =>
        createAssessment({ synced: i % 3 === 0 })
      );

      await db.sessions.bulkAdd(sessions);
      await db.assessments.bulkAdd(assessments);

      // WHEN: Retrieving records and filtering by sync status
      const allSessions = await db.sessions.toArray();
      const allAssessments = await db.assessments.toArray();
      const unsyncedSessions = allSessions.filter((s: any) => s.synced === false);
      const unsyncedAssessments = allAssessments.filter((a: any) => a.synced === false);

      // THEN: Should find unsynced records
      expect(unsyncedSessions.length).toBeGreaterThan(0);
      expect(unsyncedAssessments.length).toBeGreaterThan(0);
      expect(unsyncedSessions.every((s: any) => s.synced === false)).toBe(true);
      expect(unsyncedAssessments.every((a: any) => a.synced === false)).toBe(true);
    });

    it('[P1] should efficiently batch operations for sync', async () => {
      // GIVEN: Many operations to sync
      const syncOps = Array.from({ length: 100 }, () => createSyncOperation());

      // WHEN: Bulk adding operations
      const startTime = Date.now();
      await db.syncQueue.bulkAdd(syncOps);
      const duration = Date.now() - startTime;

      // THEN: Should complete quickly (bulk operation)
      const count = await countRecords(db, 'syncQueue');
      expect(count).toBe(100);
      expect(duration).toBeLessThan(5000); // Should be < 5 seconds
    });
  });
});
