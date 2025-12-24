# ATDD Checklist: Story 1.4 - Dexie Database Setup & Schema

**Story**: 1.4 - Dexie Database Setup & Schema
**Primary Test Level**: Unit Tests
**Status**: RED Phase (Tests Written, Implementation Pending)
**Date**: 2025-12-23

---

## Story Summary

As a **developer**, I want **the local IndexedDB database configured with all required tables**, so that **the app can store data offline and sync later**.

This story establishes the foundational data layer for PuzzleTrainer using Dexie.js (IndexedDB wrapper) with 6 core tables, TypeScript type safety, reactive hooks, and offline-first architecture.

---

## Acceptance Criteria Breakdown

| AC | Description | Test Level | Priority | Test File |
|----|-------------|------------|----------|-----------|
| AC1 | IndexedDB database initializes with 6 tables | Unit | P0 | database.test.ts |
| AC2 | Each table has appropriate indexes | Unit | P0 | database.test.ts |
| AC3 | Database version properly managed | Unit | P1 | database.test.ts |
| AC4 | useLiveQuery hooks work reactively | Unit | P1 | hooks.test.ts |
| AC5 | TypeScript interfaces match schema | Unit | P1 | schema.test.ts, crud.test.ts |
| AC6 | UUID generation using crypto.randomUUID() | Unit | P0 | id.test.ts |
| AC7 | Syncable tables include synced field | Unit | P1 | database.test.ts, crud.test.ts |
| AC8 | Database initialization completes without errors | Unit | P0 | database.test.ts |

---

## Test Files Created

### Unit Tests

**Total: 4 test files, 50+ test scenarios**

1. **tests/unit/db/database.test.ts** (29 tests)
   - Database initialization with 6 tables (AC1)
   - Database version management (AC3)
   - Database name validation (AC3)
   - Table schema validation for all 6 tables (AC2)
   - Index validation for all required indexes (AC2, AC7)
   - Error-free initialization (AC8)

2. **tests/unit/db/crud.test.ts** (24 tests)
   - CRUD operations for users table (AC5)
   - CRUD operations for sessions table (AC5, AC7)
   - CRUD operations for assessments table (AC5, AC7)
   - CRUD operations for progress table (AC5)
   - CRUD operations for achievements table (AC5, AC7)
   - CRUD operations for syncQueue table (AC5)
   - Query by indexes (userId, moduleId, skillId, etc.)

3. **tests/unit/db/hooks.test.ts** (8 tests)
   - useLiveQuery export from dexie-react-hooks (AC4)
   - useUser hook for user profile queries (AC4)
   - useSessions hook for session queries (AC4)
   - useProgress hook for progress tracking (AC4)
   - Reactive data updates when records change (AC4)

4. **tests/unit/utils/id.test.ts** (4 tests)
   - UUID generation using crypto.randomUUID() (AC6)
   - UUID uniqueness validation (AC6)
   - RFC 4122 format compliance (AC6)
   - Fallback for browsers without crypto API (AC6)

5. **tests/unit/db/schema.test.ts** (14 tests)
   - All 7 TypeScript interfaces exported (AC5)
   - User interface field validation (AC5)
   - Session interface field validation (AC5, AC7)
   - Assessment interface field validation (AC5, AC7)
   - SkillProgress interface field validation (AC5)
   - Achievement interface field validation (AC5, AC7)
   - SyncOperation interface field validation (AC5)
   - synced field validation on syncable tables (AC7)

---

## Data Factories Created

**Location**: `tests/support/factories/db-entities.factory.ts`

All factories use crypto.randomUUID() for unique IDs and provide sensible defaults:

- **createUser()** - User entity with email, displayName, timestamps
- **createSession()** - Training session with userId, moduleId, rounds, synced
- **createAssessment()** - Assessment with skillScores map, weakestSkills, synced
- **createSkillProgress()** - Skill progress with level, sessionsCompleted
- **createAchievement()** - Achievement with earnedAt, synced
- **createSyncOperation()** - Sync queue operation with tableName, data
- **createRoundResult()** - Round result for Session.rounds array

**Bulk creation helpers**:
- createUsers(count) - Multiple users
- createSessions(count, userId?) - Multiple sessions
- createAssessments(count, userId?) - Multiple assessments

All factories support overrides for specific test scenarios:
```typescript
const user = createUser({ email: 'test@example.com' });
const session = createSession({ userId: user.id, synced: true });
```

---

## Test Helpers Created

**Location**: `tests/support/helpers/db.ts`

Pure functions for database testing:

- **cleanupDatabase(db)** - Clear all tables
- **deleteDatabase(dbName)** - Delete entire database
- **getTableNames(db)** - List all table names
- **getTableSchema(db, tableName)** - Get table schema definition
- **getIndexes(db, tableName)** - List table indexes
- **hasIndex(db, tableName, indexName)** - Check for specific index
- **countRecords(db, tableName)** - Count records in table
- **getAllRecords(db, tableName)** - Fetch all records
- **isUUID(value)** - Validate UUID format

All helpers are pure functions (no side effects) and can be composed for complex test scenarios.

---

## Required data-testid Attributes

**N/A** - This story is data layer only with no UI components.

---

## Mock Requirements

**N/A** - This story uses real IndexedDB via Dexie.js with no external services.

**Note**: Tests use in-memory IndexedDB (provided by Vitest environment) for fast, isolated testing.

---

## Implementation Checklist

### RED Phase ✅ COMPLETE

All tests written and failing (missing implementation):

- ✅ 29 database initialization and schema tests
- ✅ 24 CRUD operation tests
- ✅ 8 React hooks tests
- ✅ 4 UUID generation tests
- ✅ 14 TypeScript schema tests
- ✅ Test factories and helpers created

---

### GREEN Phase (DEV Team - Follow This Order)

#### Task 1: Create TypeScript Schema Interfaces (AC5, AC7)

**Priority**: Do this FIRST (other code depends on these types)

- [ ] Create `src/lib/db/schema.ts`
- [ ] Define User interface (id, email, displayName, createdAt, lastSyncedAt)
- [ ] Define Session interface with RoundResult nested type
- [ ] Define Assessment interface with skillScores map
- [ ] Define SkillProgress interface
- [ ] Define Achievement interface with synced field
- [ ] Define SyncOperation interface for sync queue
- [ ] Define RoundResult interface for session rounds
- [ ] Export all interfaces as named exports
- [ ] Run tests: `npm run test -- schema.test.ts`
- [ ] ✅ Tests pass (GREEN)

**Files to create**:
```typescript
// src/lib/db/schema.ts
export interface User {
  id: string; // UUID
  email: string;
  displayName: string;
  createdAt: Date;
  lastSyncedAt: Date | null;
}

export interface Session {
  id: string; // UUID
  userId: string;
  moduleId: string;
  startedAt: Date;
  completedAt: Date | null;
  totalScore: number;
  rounds: RoundResult[];
  synced: boolean; // AC7
}

export interface RoundResult {
  roundNumber: number;
  timeMs: number;
  correct: boolean;
  score: number;
}

export interface Assessment {
  id: string; // UUID
  userId: string;
  completedAt: Date;
  skillScores: Record<string, number>; // { 'pattern-recognition': 85 }
  weakestSkills: string[];
  recommendations: string[];
  synced: boolean; // AC7
}

export interface SkillProgress {
  id: string; // UUID
  userId: string;
  skillId: string;
  level: number;
  sessionsCompleted: number;
  recordedAt: Date;
}

export interface Achievement {
  id: string; // UUID
  userId: string;
  achievementId: string;
  earnedAt: Date;
  synced: boolean; // AC7
}

export interface SyncOperation {
  id: string; // UUID
  operation: 'create' | 'update' | 'delete';
  tableName: string;
  recordId: string;
  data: any;
  createdAt: Date;
}
```

---

#### Task 2: Create UUID Generation Utility (AC6)

**Priority**: Do this SECOND (database creation depends on UUIDs)

- [ ] Create `src/lib/utils/id.ts`
- [ ] Implement generateId() function using crypto.randomUUID()
- [ ] Add fallback for browsers without crypto.randomUUID()
- [ ] Export generateId as named export
- [ ] Run tests: `npm run test -- id.test.ts`
- [ ] ✅ Tests pass (GREEN)

**Files to create**:
```typescript
// src/lib/utils/id.ts

/**
 * Generates a UUID v4 string
 * Uses crypto.randomUUID() with fallback for older browsers
 */
export const generateId = (): string => {
  // Modern browsers support crypto.randomUUID()
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  // Fallback implementation for older browsers
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};
```

---

#### Task 3: Create Dexie Database Instance (AC1, AC2, AC3, AC8)

**Priority**: Do this THIRD (core database setup)

- [ ] Create `src/lib/db/index.ts`
- [ ] Import Dexie and Table types from 'dexie'
- [ ] Import all schema interfaces from './schema'
- [ ] Create PuzzleTrainerDB class extending Dexie
- [ ] Declare 6 tables as class properties (users, sessions, assessments, progress, achievements, syncQueue)
- [ ] Implement constructor with database name 'puzzletrainer'
- [ ] Call this.version(1).stores() with all table schemas
- [ ] Define indexes for each table per architecture.md
- [ ] Export singleton db instance: `export const db = new PuzzleTrainerDB();`
- [ ] Run tests: `npm run test -- database.test.ts`
- [ ] ✅ Tests pass (GREEN)

**Files to create**:
```typescript
// src/lib/db/index.ts
import Dexie, { type Table } from 'dexie';
import type {
  User,
  Session,
  Assessment,
  SkillProgress,
  Achievement,
  SyncOperation,
} from './schema';

export class PuzzleTrainerDB extends Dexie {
  // Table declarations
  users!: Table<User>;
  sessions!: Table<Session>;
  assessments!: Table<Assessment>;
  progress!: Table<SkillProgress>;
  achievements!: Table<Achievement>;
  syncQueue!: Table<SyncOperation>;

  constructor() {
    super('puzzletrainer');

    // AC3: Version 1
    this.version(1).stores({
      // AC2: Define indexes for efficient querying
      users: '++id, email',
      sessions: '++id, userId, moduleId, startedAt, synced',
      assessments: '++id, userId, completedAt, synced',
      progress: '++id, userId, skillId, recordedAt',
      achievements: '++id, userId, earnedAt',
      syncQueue: '++id, operation, createdAt',
    });
  }
}

// AC1, AC8: Export singleton instance
export const db = new PuzzleTrainerDB();

// Re-export types for convenience
export type {
  User,
  Session,
  Assessment,
  SkillProgress,
  Achievement,
  SyncOperation,
  RoundResult,
} from './schema';
```

**Index Strategy Explanation**:
- `++id` = Auto-incrementing primary key (Dexie manages this)
- Additional indexes after comma = Indexed fields for queries
- Example: `userId, moduleId, startedAt, synced` creates 4 indexes on sessions table

---

#### Task 4: Create Custom React Hooks (AC4)

**Priority**: Do this FOURTH (depends on database instance)

- [ ] Create `src/lib/db/hooks.ts`
- [ ] Export { useLiveQuery } from 'dexie-react-hooks' for direct use
- [ ] Implement useUser(userId) hook wrapping useLiveQuery
- [ ] Implement useSessions(userId) hook for querying user sessions
- [ ] Implement useProgress(userId) hook for skill progress
- [ ] Add JSDoc comments explaining each hook
- [ ] Run tests: `npm run test -- hooks.test.ts`
- [ ] ✅ Tests pass (GREEN)

**Files to create**:
```typescript
// src/lib/db/hooks.ts
'use client'; // Required for React hooks

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './index';
import type { User, Session, SkillProgress } from './schema';

// Re-export useLiveQuery for direct use
export { useLiveQuery };

/**
 * React hook to get user by userId
 * Returns undefined while loading, null if not found, or User object
 */
export const useUser = (userId: string): User | null | undefined => {
  return useLiveQuery(async () => {
    return (await db.users.where('id').equals(userId).first()) || null;
  }, [userId]);
};

/**
 * React hook to get all sessions for a user
 * Returns undefined while loading, or Session[] array
 */
export const useSessions = (userId: string): Session[] | undefined => {
  return useLiveQuery(async () => {
    return await db.sessions.where('userId').equals(userId).toArray();
  }, [userId]);
};

/**
 * React hook to get skill progress for a user
 * Returns undefined while loading, or SkillProgress[] array
 */
export const useProgress = (userId: string): SkillProgress[] | undefined => {
  return useLiveQuery(async () => {
    return await db.progress.where('userId').equals(userId).toArray();
  }, [userId]);
};
```

---

#### Task 5: Verify CRUD Operations (AC5)

**Priority**: Do this FIFTH (verify everything works end-to-end)

- [ ] Run all CRUD tests: `npm run test -- crud.test.ts`
- [ ] ✅ All CRUD operations pass
- [ ] Verify create operations work for all 6 tables
- [ ] Verify read operations work with indexes
- [ ] Verify update operations work
- [ ] Verify delete operations work
- [ ] Verify bulk operations work (bulkAdd)
- [ ] Verify query operations work (where().equals())

**No new files** - this step verifies existing implementation works correctly.

---

#### Task 6: Create Seed Data Helpers (OPTIONAL - for Development)

**Priority**: Do this LAST (optional convenience feature)

- [ ] Create `src/lib/db/seed.ts`
- [ ] Import factories from tests or create new sample data generators
- [ ] Implement seedDatabase() function to populate with sample data
- [ ] Add seed data for users (2-3 sample users)
- [ ] Add seed data for sessions (5-10 sample sessions)
- [ ] Add seed data for progress (sample skill progress)
- [ ] Export seedDatabase function
- [ ] Document usage in dev notes

**Files to create**:
```typescript
// src/lib/db/seed.ts
import { db } from './index';
import { generateId } from '@/lib/utils/id';

export const seedDatabase = async (): Promise<void> => {
  console.log('Seeding database with sample data...');

  // Clear existing data
  await db.users.clear();
  await db.sessions.clear();
  await db.progress.clear();

  // Create sample users
  const user1Id = generateId();
  await db.users.add({
    id: user1Id,
    email: 'demo@puzzletrainer.com',
    displayName: 'Demo User',
    createdAt: new Date(),
    lastSyncedAt: null,
  });

  // Create sample sessions
  await db.sessions.bulkAdd([
    {
      id: generateId(),
      userId: user1Id,
      moduleId: 'pattern-recognition',
      startedAt: new Date(Date.now() - 86400000), // 1 day ago
      completedAt: new Date(Date.now() - 86400000 + 300000), // 5 min session
      totalScore: 850,
      rounds: [
        { roundNumber: 1, timeMs: 5000, correct: true, score: 100 },
        { roundNumber: 2, timeMs: 4500, correct: true, score: 100 },
      ],
      synced: false,
    },
  ]);

  console.log('Database seeded successfully!');
};
```

**Usage** (add to dev/test page):
```typescript
// In a dev-only page or component
import { seedDatabase } from '@/lib/db/seed';

<button onClick={seedDatabase}>Seed Database</button>
```

---

### REFACTOR Phase (DEV Team - After All Tests Pass)

Once all tests are GREEN, improve code quality:

- [ ] Review all TypeScript types for completeness
- [ ] Add JSDoc comments to all exported functions
- [ ] Consider extracting common query patterns to helper functions
- [ ] Optimize indexes if query performance is slow
- [ ] Document migration strategy for future schema changes
- [ ] Add error handling for quota exceeded scenarios
- [ ] Consider adding database initialization check on app startup

---

## Red-Green-Refactor Workflow

### RED Phase ✅ COMPLETE

- ✅ All tests written and failing
- ✅ Factories and helpers created
- ✅ Test infrastructure ready

### GREEN Phase (Current - DEV Team)

**Instructions for DEV Team**:

1. **Pick one test file at a time** (follow Task order above)
2. **Implement minimal code** to make those tests pass
3. **Run the specific test file** to verify GREEN
4. **Move to next task** only when current tests pass
5. **DO NOT skip ahead** - dependencies exist between tasks

**Recommended order**:
1. schema.test.ts (Task 1) - Types first
2. id.test.ts (Task 2) - UUID generation
3. database.test.ts (Task 3) - Core database
4. hooks.test.ts (Task 4) - React hooks
5. crud.test.ts (Task 5) - Verify everything works

### REFACTOR Phase (After GREEN)

1. All tests passing (GREEN) ✅
2. Improve code quality
3. Extract duplications
4. Optimize performance
5. Add documentation
6. Ensure tests still pass

---

## Running Tests

### Run All Story 1.4 Tests

```bash
# Run all database tests
npm run test -- db/

# Run specific test file
npm run test -- database.test.ts
npm run test -- crud.test.ts
npm run test -- hooks.test.ts
npm run test -- schema.test.ts

# Run UUID tests
npm run test -- id.test.ts

# Watch mode (recommended during development)
npm run test:watch -- db/
```

### Run Tests by Priority

```bash
# P0 tests only (critical)
npm run test -- --grep "\[P0\]"

# P0 + P1 tests (critical + high priority)
npm run test -- --grep "\[P0\]|\[P1\]"

# All tests
npm run test
```

### Debug Failing Tests

```bash
# Run single test in watch mode
npm run test:watch -- database.test.ts

# Run with verbose output
npm run test -- database.test.ts --reporter=verbose

# Run with coverage
npm run test -- --coverage
```

---

## Expected Test Results

### Initial State (RED Phase) ✅

```
❌ FAIL tests/unit/db/database.test.ts
❌ FAIL tests/unit/db/crud.test.ts
❌ FAIL tests/unit/db/hooks.test.ts
❌ FAIL tests/unit/db/schema.test.ts
❌ FAIL tests/unit/utils/id.test.ts

Test Suites: 5 failed, 5 total
Tests: 79 failed, 79 total
```

**Failure reason**: Missing implementation (expected)

### After Task 1 (Schema Interfaces)

```
✅ PASS tests/unit/db/schema.test.ts (14 tests)
❌ FAIL tests/unit/db/database.test.ts
❌ FAIL tests/unit/db/crud.test.ts
❌ FAIL tests/unit/db/hooks.test.ts
❌ FAIL tests/unit/utils/id.test.ts

Test Suites: 1 passed, 4 failed, 5 total
Tests: 14 passed, 65 failed, 79 total
```

### After Task 2 (UUID Generation)

```
✅ PASS tests/unit/db/schema.test.ts (14 tests)
✅ PASS tests/unit/utils/id.test.ts (4 tests)
❌ FAIL tests/unit/db/database.test.ts
❌ FAIL tests/unit/db/crud.test.ts
❌ FAIL tests/unit/db/hooks.test.ts

Test Suites: 2 passed, 3 failed, 5 total
Tests: 18 passed, 61 failed, 79 total
```

### After Task 3 (Database Instance)

```
✅ PASS tests/unit/db/schema.test.ts (14 tests)
✅ PASS tests/unit/utils/id.test.ts (4 tests)
✅ PASS tests/unit/db/database.test.ts (29 tests)
❌ FAIL tests/unit/db/crud.test.ts (might start passing!)
❌ FAIL tests/unit/db/hooks.test.ts

Test Suites: 3 passed, 2 failed, 5 total
Tests: 47+ passed, 32 failed, 79 total
```

### After Task 4 (React Hooks)

```
✅ PASS tests/unit/db/schema.test.ts (14 tests)
✅ PASS tests/unit/utils/id.test.ts (4 tests)
✅ PASS tests/unit/db/database.test.ts (29 tests)
✅ PASS tests/unit/db/crud.test.ts (24 tests)
✅ PASS tests/unit/db/hooks.test.ts (8 tests)

Test Suites: 5 passed, 5 total
Tests: 79 passed, 79 total
```

**SUCCESS! All tests GREEN ✅**

---

## Knowledge Base References Applied

This ATDD implementation follows BMad test architecture best practices:

- **Pure Functions First**: Test helpers are pure functions (no side effects)
- **Factory Pattern**: Data factories use sensible defaults with override support
- **Given-When-Then**: All tests use clear GWT structure in comments
- **Atomic Tests**: One assertion per test (isolated, focused)
- **Auto-Cleanup**: beforeEach/afterEach ensures test isolation
- **Type Safety**: Full TypeScript support with strict mode
- **Test Priorities**: [P0], [P1], [P2] tags for priority-based execution

---

## Files Created Summary

### Test Files (5 files, 79 tests)
- `tests/unit/db/database.test.ts` - Database initialization and schema (29 tests)
- `tests/unit/db/crud.test.ts` - CRUD operations for all tables (24 tests)
- `tests/unit/db/hooks.test.ts` - React hooks with useLiveQuery (8 tests)
- `tests/unit/db/schema.test.ts` - TypeScript interface validation (14 tests)
- `tests/unit/utils/id.test.ts` - UUID generation (4 tests)

### Supporting Infrastructure (2 files)
- `tests/support/factories/db-entities.factory.ts` - Data factories for all entities
- `tests/support/helpers/db.ts` - Pure functions for database testing

### Implementation Files (To Be Created - 4 files)
- `src/lib/db/schema.ts` - TypeScript interfaces
- `src/lib/db/index.ts` - Dexie database class and singleton
- `src/lib/db/hooks.ts` - Custom React hooks
- `src/lib/utils/id.ts` - UUID generation utility
- `src/lib/db/seed.ts` - (Optional) Development seed data

---

## Next Steps for DEV Team

1. ✅ **Review this checklist** - Understand test structure and requirements
2. ✅ **Run failing tests** - Confirm RED phase: `npm run test -- db/`
3. ✅ **Start Task 1** - Create TypeScript schema interfaces
4. ✅ **Verify GREEN** - Run `npm run test -- schema.test.ts`
5. ✅ **Continue through tasks** - Follow implementation checklist order
6. ✅ **All tests GREEN** - Verify with `npm run test -- db/`
7. ✅ **Refactor** - Improve code quality while keeping tests green
8. ✅ **Mark story complete** - Update story status to "done"

---

## Success Criteria

Story 1.4 is **DONE** when:

- ✅ All 79 tests passing (GREEN)
- ✅ TypeScript type-check passes: `npm run type-check`
- ✅ Build succeeds: `npm run build`
- ✅ No console errors during database initialization
- ✅ Database can be opened in browser DevTools (Application → IndexedDB)
- ✅ All 6 tables visible in IndexedDB
- ✅ Code follows project naming conventions (kebab-case files, PascalCase types)
- ✅ All acceptance criteria met (AC1-AC8)

---

## Notes

- **No UI changes** - This story is data layer only
- **Offline-first** - All data stored locally first, sync comes later
- **Type-safe** - Full TypeScript support with strict mode
- **Reactive** - useLiveQuery enables automatic UI updates
- **Test-driven** - All tests written before implementation (TDD RED-GREEN-REFACTOR)

---

**Generated**: 2025-12-23
**ATDD Workflow Version**: 4.0 (BMad v6)
**Test Framework**: Vitest 2.1.8
**Database**: Dexie.js 4.0.11
