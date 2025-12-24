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
