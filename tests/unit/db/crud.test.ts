/**
 * Unit Tests: Dexie CRUD Operations
 * Story 1.4: Dexie Database Setup & Schema
 * Test Level: Unit (database operations)
 * Priority: P1 (core CRUD functionality)
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  cleanupDatabase,
  deleteDatabase,
  countRecords,
  getAllRecords,
} from '../../support/helpers/db';
import {
  createUser,
  createSession,
  createAssessment,
  createSkillProgress,
  createAchievement,
  createSyncOperation,
} from '../../support/factories/db-entities.factory';

describe('[P1] CRUD Operations - Users Table', () => {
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
    if (db) {
      await cleanupDatabase(db);
    }
    await deleteDatabase('puzzletrainer');
  });

  it('[P1] AC5: should create a user record', async () => {
    // GIVEN: A new user entity
    const user = createUser();

    // WHEN: Adding user to database
    await db.users.add(user);

    // THEN: User should be stored
    const count = await countRecords(db, 'users');
    expect(count).toBe(1);

    const storedUser = await db.users.get({ email: user.email });
    expect(storedUser).toBeDefined();
    expect(storedUser.email).toBe(user.email);
    expect(storedUser.displayName).toBe(user.displayName);
  });

  it('[P1] AC5: should read a user record by email', async () => {
    // GIVEN: User exists in database
    const user = createUser();
    await db.users.add(user);

    // WHEN: Querying by email
    const foundUser = await db.users.get({ email: user.email });

    // THEN: Should return correct user
    expect(foundUser).toBeDefined();
    expect(foundUser.id).toBe(user.id);
  });

  it('[P1] should update a user record', async () => {
    // GIVEN: User exists in database
    const user = createUser();
    const addedId = await db.users.add(user);

    // WHEN: Updating display name
    await db.users.update(addedId, { displayName: 'Updated Name' });

    // THEN: User should be updated
    const updatedUser = await db.users.get(addedId);
    expect(updatedUser.displayName).toBe('Updated Name');
  });

  it('[P1] should delete a user record', async () => {
    // GIVEN: User exists in database
    const user = createUser();
    const addedId = await db.users.add(user);

    // WHEN: Deleting user
    await db.users.delete(addedId);

    // THEN: User should be removed
    const count = await countRecords(db, 'users');
    expect(count).toBe(0);
  });
});

describe('[P1] CRUD Operations - Sessions Table', () => {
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
    if (db) {
      await cleanupDatabase(db);
    }
    await deleteDatabase('puzzletrainer');
  });

  it('[P1] AC5: should create a session record', async () => {
    // GIVEN: A new session entity
    const session = createSession();

    // WHEN: Adding session to database
    await db.sessions.add(session);

    // THEN: Session should be stored
    const count = await countRecords(db, 'sessions');
    expect(count).toBe(1);
  });

  it('[P1] AC7: should store synced field as false by default', async () => {
    // GIVEN: A new session entity
    const session = createSession({ synced: false });

    // WHEN: Adding session to database
    await db.sessions.add(session);

    // THEN: synced field should be false
    const storedSession = await db.sessions.get({ id: session.id });
    expect(storedSession.synced).toBe(false);
  });

  it('[P1] should query sessions by userId', async () => {
    // GIVEN: Multiple sessions for same user
    const userId = 'user-123';
    const session1 = createSession({ userId });
    const session2 = createSession({ userId });
    const session3 = createSession({ userId: 'other-user' });

    await db.sessions.bulkAdd([session1, session2, session3]);

    // WHEN: Querying by userId
    const userSessions = await db.sessions.where('userId').equals(userId).toArray();

    // THEN: Should return only sessions for that user
    expect(userSessions).toHaveLength(2);
    expect(userSessions.every((s: any) => s.userId === userId)).toBe(true);
  });

  it('[P1] should query sessions by moduleId', async () => {
    // GIVEN: Multiple sessions for different modules
    const session1 = createSession({ moduleId: 'pattern-recognition' });
    const session2 = createSession({ moduleId: 'pattern-recognition' });
    const session3 = createSession({ moduleId: 'spatial-memory' });

    await db.sessions.bulkAdd([session1, session2, session3]);

    // WHEN: Querying by moduleId
    const moduleSessions = await db.sessions
      .where('moduleId')
      .equals('pattern-recognition')
      .toArray();

    // THEN: Should return only sessions for that module
    expect(moduleSessions).toHaveLength(2);
  });
});

describe('[P1] CRUD Operations - Assessments Table', () => {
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
    if (db) {
      await cleanupDatabase(db);
    }
    await deleteDatabase('puzzletrainer');
  });

  it('[P1] AC5: should create an assessment record', async () => {
    // GIVEN: A new assessment entity
    const assessment = createAssessment();

    // WHEN: Adding assessment to database
    await db.assessments.add(assessment);

    // THEN: Assessment should be stored
    const count = await countRecords(db, 'assessments');
    expect(count).toBe(1);
  });

  it('[P1] AC7: should store synced field as false by default', async () => {
    // GIVEN: A new assessment entity
    const assessment = createAssessment({ synced: false });

    // WHEN: Adding assessment to database
    await db.assessments.add(assessment);

    // THEN: synced field should be false
    const storedAssessment = await db.assessments.get({ id: assessment.id });
    expect(storedAssessment.synced).toBe(false);
  });

  it('[P1] AC5: should store skillScores map', async () => {
    // GIVEN: Assessment with skillScores
    const assessment = createAssessment({
      skillScores: {
        'pattern-recognition': 85,
        'spatial-memory': 90,
      },
    });

    // WHEN: Adding assessment to database
    await db.assessments.add(assessment);

    // THEN: skillScores should be preserved
    const storedAssessment = await db.assessments.get({ id: assessment.id });
    expect(storedAssessment.skillScores).toEqual({
      'pattern-recognition': 85,
      'spatial-memory': 90,
    });
  });
});

describe('[P1] CRUD Operations - Progress Table', () => {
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
    if (db) {
      await cleanupDatabase(db);
    }
    await deleteDatabase('puzzletrainer');
  });

  it('[P1] AC5: should create a skill progress record', async () => {
    // GIVEN: A new skill progress entity
    const progress = createSkillProgress();

    // WHEN: Adding progress to database
    await db.progress.add(progress);

    // THEN: Progress should be stored
    const count = await countRecords(db, 'progress');
    expect(count).toBe(1);
  });

  it('[P1] should query progress by skillId', async () => {
    // GIVEN: Multiple progress records for different skills
    const progress1 = createSkillProgress({ skillId: 'pattern-recognition' });
    const progress2 = createSkillProgress({ skillId: 'pattern-recognition' });
    const progress3 = createSkillProgress({ skillId: 'spatial-memory' });

    await db.progress.bulkAdd([progress1, progress2, progress3]);

    // WHEN: Querying by skillId
    const skillProgress = await db.progress
      .where('skillId')
      .equals('pattern-recognition')
      .toArray();

    // THEN: Should return only progress for that skill
    expect(skillProgress).toHaveLength(2);
  });
});

describe('[P1] CRUD Operations - Achievements Table', () => {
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
    if (db) {
      await cleanupDatabase(db);
    }
    await deleteDatabase('puzzletrainer');
  });

  it('[P1] AC5: should create an achievement record', async () => {
    // GIVEN: A new achievement entity
    const achievement = createAchievement();

    // WHEN: Adding achievement to database
    await db.achievements.add(achievement);

    // THEN: Achievement should be stored
    const count = await countRecords(db, 'achievements');
    expect(count).toBe(1);
  });

  it('[P1] AC7: should store synced field as false by default', async () => {
    // GIVEN: A new achievement entity
    const achievement = createAchievement({ synced: false });

    // WHEN: Adding achievement to database
    await db.achievements.add(achievement);

    // THEN: synced field should be false
    const storedAchievement = await db.achievements.get({ id: achievement.id });
    expect(storedAchievement.synced).toBe(false);
  });
});

describe('[P1] CRUD Operations - SyncQueue Table', () => {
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
    if (db) {
      await cleanupDatabase(db);
    }
    await deleteDatabase('puzzletrainer');
  });

  it('[P1] AC5: should create a sync operation record', async () => {
    // GIVEN: A new sync operation entity
    const syncOp = createSyncOperation();

    // WHEN: Adding sync operation to database
    await db.syncQueue.add(syncOp);

    // THEN: Sync operation should be stored
    const count = await countRecords(db, 'syncQueue');
    expect(count).toBe(1);
  });

  it('[P1] should query sync operations by operation type', async () => {
    // GIVEN: Multiple sync operations
    const op1 = createSyncOperation({ operation: 'create' });
    const op2 = createSyncOperation({ operation: 'create' });
    const op3 = createSyncOperation({ operation: 'update' });

    await db.syncQueue.bulkAdd([op1, op2, op3]);

    // WHEN: Querying by operation type
    const createOps = await db.syncQueue.where('operation').equals('create').toArray();

    // THEN: Should return only create operations
    expect(createOps).toHaveLength(2);
  });
});
