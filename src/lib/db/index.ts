/**
 * Dexie Database Instance
 * Story 1.4: Dexie Database Setup & Schema
 * Initializes IndexedDB database for offline-first storage
 */

import Dexie, { type Table } from 'dexie';
import type {
  User,
  Session,
  Assessment,
  SkillProgress,
  Achievement,
  SyncOperation,
} from './schema';

/**
 * PuzzleTrainerDB
 * Main Dexie database class for PuzzleTrainer
 * Extends Dexie with typed table definitions
 */
export class PuzzleTrainerDB extends Dexie {
  // Typed table definitions
  users!: Table<User>;
  sessions!: Table<Session>;
  assessments!: Table<Assessment>;
  progress!: Table<SkillProgress>;
  achievements!: Table<Achievement>;
  syncQueue!: Table<SyncOperation>;

  constructor() {
    super('puzzletrainer');

    // Define database schema version 1
    // Note: In Dexie, ++id means auto-incrementing primary key
    // Other fields listed are indexed for efficient querying
    // Compound indexes use [field1+field2] syntax
    this.version(1).stores({
      users: '++id, email',
      sessions: '++id, userId, moduleId, startedAt, status, synced, [userId+moduleId]',
      assessments: '++id, userId, completedAt, synced',
      progress: '++id, userId, skillId, recordedAt, [userId+skillId]',
      achievements: '++id, userId, achievementId, earnedAt, synced, [userId+achievementId]',
      syncQueue: '++id, operation, createdAt',
    });
  }
}

// Export singleton database instance
export const db = new PuzzleTrainerDB();

// Export TypeScript types for convenience
export type {
  User,
  Session,
  SessionStatus,
  RoundResult,
  Assessment,
  SkillProgress,
  Achievement,
  SyncOperation,
} from './schema';
