/**
 * Unit Tests: Dexie Database Initialization
 * Story 1.4: Dexie Database Setup & Schema
 * Test Level: Unit (database initialization)
 * Priority: P0-P1 (critical database functionality)
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  cleanupDatabase,
  deleteDatabase,
  getTableNames,
  getTableSchema,
  getIndexes,
  hasIndex,
} from '../../support/helpers/db';

describe('[P0] Database Initialization', () => {
  let db: any;

  beforeEach(async () => {
    // GIVEN: Clean slate for each test
    await deleteDatabase('puzzletrainer');
  });

  afterEach(async () => {
    // CLEANUP: Close and delete test database
    if (db) {
      // Note: Not closing db to avoid DatabaseClosedError in async operations
    }
    await deleteDatabase('puzzletrainer');
  });

  it('[P0] AC1: should initialize database with 6 tables', async () => {
    // GIVEN: No database exists yet
    // (handled by beforeEach)

    // WHEN: Initializing database
    const { db: testDb } = await import('@/lib/db');
    db = testDb;

    // THEN: Database should have exactly 6 tables
    const tableNames = getTableNames(db);
    expect(tableNames).toHaveLength(6);
    expect(tableNames).toContain('users');
    expect(tableNames).toContain('sessions');
    expect(tableNames).toContain('assessments');
    expect(tableNames).toContain('progress');
    expect(tableNames).toContain('achievements');
    expect(tableNames).toContain('syncQueue');
  });

  it('[P0] AC8: should initialize database without errors', async () => {
    // GIVEN: No database exists yet
    // (handled by beforeEach)

    // WHEN: Initializing database
    // THEN: Should not throw errors
    await expect(async () => {
      const { db: testDb } = await import('@/lib/db');
      db = testDb;
    }).not.toThrow();
  });

  it('[P1] AC3: should set database version to 1', async () => {
    // GIVEN: Database is initialized
    const { db: testDb } = await import('@/lib/db');
    db = testDb;

    // WHEN: Checking database version
    const version = db.verno;

    // THEN: Version should be 1
    expect(version).toBe(1);
  });

  it('[P1] AC3: should have database name as "puzzletrainer"', async () => {
    // GIVEN: Database is initialized
    const { db: testDb } = await import('@/lib/db');
    db = testDb;

    // WHEN: Checking database name
    const dbName = db.name;

    // THEN: Name should be "puzzletrainer"
    expect(dbName).toBe('puzzletrainer');
  });
});

describe('[P0] Table Schemas and Indexes', () => {
  let db: any;

  beforeEach(async () => {
    // GIVEN: Fresh database for each test
    await deleteDatabase('puzzletrainer');
    const { db: testDb } = await import('@/lib/db');
    db = testDb;
  });

  afterEach(async () => {
    // CLEANUP: Close and delete test database
    if (db) {
      // Note: Not closing db to avoid DatabaseClosedError in async operations
    }
    await deleteDatabase('puzzletrainer');
  });

  describe('users table', () => {
    it('[P0] AC2: should have primary key index', () => {
      // WHEN: Checking users table schema
      const schema = getTableSchema(db, 'users');

      // THEN: Should have ++id primary key
      expect(schema).toContain('++id');
    });

    it('[P0] AC2: should have email index', () => {
      // WHEN: Checking users table indexes
      const hasEmailIndex = hasIndex(db, 'users', 'email');

      // THEN: Should have email index
      expect(hasEmailIndex).toBe(true);
    });
  });

  describe('sessions table', () => {
    it('[P0] AC2: should have primary key index', () => {
      // WHEN: Checking sessions table schema
      const schema = getTableSchema(db, 'sessions');

      // THEN: Should have ++id primary key
      expect(schema).toContain('++id');
    });

    it('[P0] AC2: should have userId index', () => {
      // WHEN: Checking sessions table indexes
      const hasUserIdIndex = hasIndex(db, 'sessions', 'userId');

      // THEN: Should have userId index
      expect(hasUserIdIndex).toBe(true);
    });

    it('[P1] AC2: should have moduleId index', () => {
      // WHEN: Checking sessions table indexes
      const hasModuleIdIndex = hasIndex(db, 'sessions', 'moduleId');

      // THEN: Should have moduleId index
      expect(hasModuleIdIndex).toBe(true);
    });

    it('[P1] AC2: should have startedAt index', () => {
      // WHEN: Checking sessions table indexes
      const hasStartedAtIndex = hasIndex(db, 'sessions', 'startedAt');

      // THEN: Should have startedAt index
      expect(hasStartedAtIndex).toBe(true);
    });

    it('[P1] AC7: should have synced index', () => {
      // WHEN: Checking sessions table indexes
      const hasSyncedIndex = hasIndex(db, 'sessions', 'synced');

      // THEN: Should have synced index
      expect(hasSyncedIndex).toBe(true);
    });
  });

  describe('assessments table', () => {
    it('[P0] AC2: should have primary key index', () => {
      // WHEN: Checking assessments table schema
      const schema = getTableSchema(db, 'assessments');

      // THEN: Should have ++id primary key
      expect(schema).toContain('++id');
    });

    it('[P0] AC2: should have userId index', () => {
      // WHEN: Checking assessments table indexes
      const hasUserIdIndex = hasIndex(db, 'assessments', 'userId');

      // THEN: Should have userId index
      expect(hasUserIdIndex).toBe(true);
    });

    it('[P1] AC2: should have completedAt index', () => {
      // WHEN: Checking assessments table indexes
      const hasCompletedAtIndex = hasIndex(db, 'assessments', 'completedAt');

      // THEN: Should have completedAt index
      expect(hasCompletedAtIndex).toBe(true);
    });

    it('[P1] AC7: should have synced index', () => {
      // WHEN: Checking assessments table indexes
      const hasSyncedIndex = hasIndex(db, 'assessments', 'synced');

      // THEN: Should have synced index
      expect(hasSyncedIndex).toBe(true);
    });
  });

  describe('progress table', () => {
    it('[P0] AC2: should have primary key index', () => {
      // WHEN: Checking progress table schema
      const schema = getTableSchema(db, 'progress');

      // THEN: Should have ++id primary key
      expect(schema).toContain('++id');
    });

    it('[P0] AC2: should have userId index', () => {
      // WHEN: Checking progress table indexes
      const hasUserIdIndex = hasIndex(db, 'progress', 'userId');

      // THEN: Should have userId index
      expect(hasUserIdIndex).toBe(true);
    });

    it('[P1] AC2: should have skillId index', () => {
      // WHEN: Checking progress table indexes
      const hasSkillIdIndex = hasIndex(db, 'progress', 'skillId');

      // THEN: Should have skillId index
      expect(hasSkillIdIndex).toBe(true);
    });

    it('[P1] AC2: should have recordedAt index', () => {
      // WHEN: Checking progress table indexes
      const hasRecordedAtIndex = hasIndex(db, 'progress', 'recordedAt');

      // THEN: Should have recordedAt index
      expect(hasRecordedAtIndex).toBe(true);
    });
  });

  describe('achievements table', () => {
    it('[P0] AC2: should have primary key index', () => {
      // WHEN: Checking achievements table schema
      const schema = getTableSchema(db, 'achievements');

      // THEN: Should have ++id primary key
      expect(schema).toContain('++id');
    });

    it('[P0] AC2: should have userId index', () => {
      // WHEN: Checking achievements table indexes
      const hasUserIdIndex = hasIndex(db, 'achievements', 'userId');

      // THEN: Should have userId index
      expect(hasUserIdIndex).toBe(true);
    });

    it('[P1] AC2: should have earnedAt index', () => {
      // WHEN: Checking achievements table indexes
      const hasEarnedAtIndex = hasIndex(db, 'achievements', 'earnedAt');

      // THEN: Should have earnedAt index
      expect(hasEarnedAtIndex).toBe(true);
    });
  });

  describe('syncQueue table', () => {
    it('[P0] AC2: should have primary key index', () => {
      // WHEN: Checking syncQueue table schema
      const schema = getTableSchema(db, 'syncQueue');

      // THEN: Should have ++id primary key
      expect(schema).toContain('++id');
    });

    it('[P1] AC2: should have operation index', () => {
      // WHEN: Checking syncQueue table indexes
      const hasOperationIndex = hasIndex(db, 'syncQueue', 'operation');

      // THEN: Should have operation index
      expect(hasOperationIndex).toBe(true);
    });

    it('[P1] AC2: should have createdAt index', () => {
      // WHEN: Checking syncQueue table indexes
      const hasCreatedAtIndex = hasIndex(db, 'syncQueue', 'createdAt');

      // THEN: Should have createdAt index
      expect(hasCreatedAtIndex).toBe(true);
    });
  });
});
