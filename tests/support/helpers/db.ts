/**
 * Database Test Helpers
 * Pure functions for testing Dexie database operations
 * Story 1.4: Dexie Database Setup & Schema
 */

/**
 * Helper: cleanupDatabase
 * Deletes all data from database tables
 * @param db - Dexie database instance
 */
export const cleanupDatabase = async (db: any): Promise<void> => {
  const tableNames = ['users', 'sessions', 'assessments', 'progress', 'achievements', 'syncQueue'];

  for (const tableName of tableNames) {
    if (db[tableName]) {
      await db[tableName].clear();
    }
  }
};

/**
 * Helper: deleteDatabase
 * Completely deletes the database
 * @param dbName - Name of the database to delete
 */
export const deleteDatabase = async (dbName: string): Promise<void> => {
  if (typeof indexedDB !== 'undefined') {
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.deleteDatabase(dbName);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
};

/**
 * Helper: getTableNames
 * Returns list of table names from database
 * @param db - Dexie database instance
 */
export const getTableNames = (db: any): string[] => {
  return db.tables.map((table: any) => table.name);
};

/**
 * Helper: getTableSchema
 * Returns schema definition for a table
 * @param db - Dexie database instance
 * @param tableName - Name of the table
 */
export const getTableSchema = (db: any, tableName: string): string | null => {
  const table = db.table(tableName);
  if (!table) return null;
  return table.schema.primKey.src || null;
};

/**
 * Helper: getIndexes
 * Returns list of indexes for a table
 * @param db - Dexie database instance
 * @param tableName - Name of the table
 */
export const getIndexes = (db: any, tableName: string): string[] => {
  const table = db.table(tableName);
  if (!table) return [];
  return table.schema.indexes.map((idx: any) => idx.name);
};

/**
 * Helper: hasIndex
 * Checks if a table has a specific index
 * @param db - Dexie database instance
 * @param tableName - Name of the table
 * @param indexName - Name of the index
 */
export const hasIndex = (db: any, tableName: string, indexName: string): boolean => {
  const indexes = getIndexes(db, tableName);
  return indexes.includes(indexName);
};

/**
 * Helper: countRecords
 * Returns number of records in a table
 * @param db - Dexie database instance
 * @param tableName - Name of the table
 */
export const countRecords = async (db: any, tableName: string): Promise<number> => {
  const table = db.table(tableName);
  if (!table) return 0;
  return await table.count();
};

/**
 * Helper: getAllRecords
 * Returns all records from a table
 * @param db - Dexie database instance
 * @param tableName - Name of the table
 */
export const getAllRecords = async (db: any, tableName: string): Promise<any[]> => {
  const table = db.table(tableName);
  if (!table) return [];
  return await table.toArray();
};

/**
 * Helper: isUUID
 * Validates if a string is a valid UUID
 * @param value - String to validate
 */
export const isUUID = (value: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(value);
};

/**
 * Helper: seedUserWithSessions
 * Seeds database with sessions for testing trend graphs
 * Story 6.3: Trend Graphs
 *
 * @param context - Playwright BrowserContext
 * @param userId - User ID to create sessions for
 * @param options - Session seeding options
 * @returns Promise<void>
 */
export const seedUserWithSessions = async (
  context: any,
  userId: string,
  options: {
    sessionCount: number;
    skillId: string;
    dateRange: 'last-7-days' | 'last-30-days' | 'last-60-days' | 'last-90-days';
    scoreProgression?: 'improving' | 'declining' | 'random';
  }
): Promise<void> => {
  const { sessionCount, skillId, dateRange, scoreProgression = 'random' } = options;

  // Calculate date range
  const now = new Date();
  let daysAgo: number;
  switch (dateRange) {
    case 'last-7-days':
      daysAgo = 7;
      break;
    case 'last-30-days':
      daysAgo = 30;
      break;
    case 'last-60-days':
      daysAgo = 60;
      break;
    case 'last-90-days':
      daysAgo = 90;
      break;
  }

  // Generate sessions
  const sessions = [];
  for (let i = 0; i < sessionCount; i++) {
    // Distribute sessions across date range
    const dayOffset = Math.floor((i / sessionCount) * daysAgo);
    const sessionDate = new Date(now);
    sessionDate.setDate(now.getDate() - (daysAgo - dayOffset));

    // Calculate score based on progression
    let score: number;
    if (scoreProgression === 'improving') {
      score = 50 + (i / (sessionCount - 1)) * 50; // 50 to 100
    } else if (scoreProgression === 'declining') {
      score = 100 - (i / (sessionCount - 1)) * 50; // 100 to 50
    } else {
      score = 60 + Math.random() * 30; // Random 60-90
    }

    sessions.push({
      id: `session-${userId}-${skillId}-${i}`,
      userId,
      skillId,
      moduleId: skillId,
      score: Math.min(100, Math.max(0, Math.round(score))),
      xpEarned: Math.round((score / 100) * 50),
      completedAt: sessionDate.toISOString(),
      durationMs: 60000 + Math.random() * 120000, // 1-3 minutes
    });
  }

  // Seed via browser context (evaluate in page context)
  const page = context.pages()[0] || (await context.newPage());
  await page.evaluate(async (sessionsData: any[]) => {
    // Import db in browser context
    const { db } = await import('@/lib/db');
    await db.sessions.bulkAdd(sessionsData);
  }, sessions);
};
