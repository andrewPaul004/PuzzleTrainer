# Test Quality Review: Story 3-8 Training Session Persistence

**Quality Score**: 42/100 (**F - Critical Issues**)
**Review Date**: 2025-01-04
**Review Scope**: Single file (9 E2E tests)
**Reviewer**: TEA (Master Test Architect - Murat)
**Recommendation**: **🚫 REQUEST CHANGES** - Critical implementation gaps blocking tests

---

## Executive Summary

**Overall Assessment**: ❌ **Critical Issues - Tests Cannot Pass**

The E2E test suite for Story 3-8 is **well-written structurally** (excellent BDD format, proper test IDs, good assertions) but **fails at runtime due to critical implementation gaps**. The tests expect functionality that either:

1. **Does not trigger** (Resume dialog not showing on app load)
2. **Does not exist** (No session persistence on disk/reload)
3. **Has timing issues** (6 hard waits causing brittleness and flakiness)

**Key Finding**: Only 1/9 tests passing indicates the resume session flow is **completely non-functional**.

**Recommendation**: **BLOCK MERGE** until critical issues are resolved. Tests are failing validation because:
- ✅ Tests are well-designed and comprehensive
- ❌ Implementation is incomplete (missing app-level integration)
- ❌ Resume dialog never triggers on page reload
- ❌ Hard waits make tests flaky and slow (5+ minutes)

---

## Quality Criteria Assessment

| Criterion | Status | Violations | Notes |
|-----------|--------|-----------|-------|
| BDD Format (Given-When-Then) | ✅ PASS | 0 | Excellent structure, all tests documented |
| Test IDs | ✅ PASS | 0 | All tests have story IDs mapping to ACs |
| Priority Markers (P0/P1/P2/P3) | ✅ PASS | 0 | Properly classified: 4×P0, 4×P1, 1×P2 |
| Hard Waits (sleep, waitForTimeout) | ⚠️ WARN | 6 | Multiple 3.5s + 0.4s waits causing flakiness |
| Determinism (no conditionals) | ✅ PASS | 0 | Tests execute same path every time |
| Isolation (cleanup, no shared state) | ✅ PASS | 0 | Perfect IndexedDB cleanup in beforeEach |
| Fixture Patterns | ⚠️ WARN | 2 | Helper functions, should be extracted to fixtures |
| Data Factories | ❌ FAIL | 1 | No factory pattern, UI-driven data creation |
| Network-First Pattern | ⚠️ WARN | 2 | Tests access IDB directly, not app-driven |
| Explicit Assertions | ✅ PASS | 0 | All tests have clear expect() statements |
| Test Length (≤300 lines) | ✅ PASS | 0 | 366 lines total, ~41 lines/test average |
| Test Duration (≤1.5 min) | ⚠️ WARN | 8/9 | Most tests 12-21s each, suite ~5+ min total |
| **Implementation Coverage** | ❌ **FAIL** | **8/9** | **Critical: Tests failing because app logic missing** |

**Total Violations**: 5 Critical, 6 High, 2 Medium, 8 Low

---

## Critical Issues (Must Fix Before Merge)

### **CRITICAL ISSUE #1: Resume Dialog Never Triggers on App Load**

**Severity**: P0 (Blocks entire feature)
**Location**: Multiple tests (156-180, 182-212, 214-237)
**Criterion**: Implementation Coverage & Integration
**Tests Affected**: 3 failing tests (AC3-related)

**Issue Description**:

Tests expect `[data-testid="resume-session-dialog"]` to appear after page reload, but it **never shows up**. The implementation chain is broken:

```
useIncompleteSessions hook → incompleteSessions state → moduleSession lookup → setShowResumeDialog(true)
```

**What's Implemented**:
- ✅ Hook exists (`use-incomplete-sessions.ts`)
- ✅ Dialog component exists (`resume-session-dialog.tsx`)
- ✅ Dialog is conditionally rendered in training page

**What's Missing**:
- ❌ `useIncompleteSessions` not triggering on app load
- ❌ Dialog never receives `open={showResumeDialog}` as true
- ❌ `moduleSession` lookup failing (line 83: `incompleteSessions.find()`)

**Current Code (training page, lines 79-88)**:

```typescript
// ❌ BROKEN: This code runs, but incompleteSessions stays empty
useEffect(() => {
  if (!loadingIncompleteSessions && incompleteSessions.length > 0) {
    const moduleSession = incompleteSessions.find((s) => s.moduleId === moduleId);
    if (moduleSession) {
      setShowResumeDialog(true);  // ← Never reaches here
    }
  }
}, [loadingIncompleteSessions, incompleteSessions, moduleId]);
```

**Root Cause Analysis**:

1. `useIncompleteSessions()` hook calls `db.sessions.where('status').equals('in_progress').toArray()` on mount
2. But `db` instance may not be initialized yet OR
3. Dexie tables not created properly OR
4. IndexedDB database is being cleared before hook runs

**Test Assertion That Fails** (line 169):
```typescript
const resumeDialog = page.locator('[data-testid="resume-session-dialog"]');
await expect(resumeDialog).toBeVisible({ timeout: 5000 });  // ← TIMEOUT
```

**Recommended Fix**:

1. **Verify Dexie initialization** - Check that `db.sessions` table exists and has index on `status` field
2. **Check database clearing timing** - beforeEach in test clears IndexedDB, but hook might run before cleanup completes
3. **Add debugging** - Verify `incompleteSessions` state gets populated:

```typescript
// Add temporary debugging to hook
useEffect(() => {
  if (!loadingIncompleteSessions) {
    console.log('Incomplete sessions loaded:', incompleteSessions.length);
    console.log('Sessions:', incompleteSessions);
  }
}, [loadingIncompleteSessions, incompleteSessions]);
```

4. **Verify hook runs after Zustand hydration** - The persist middleware might not be loaded when hook runs

**Why This Matters**:
- Without resume dialog appearing, 3 entire tests fail (AC3 validation)
- Feature is unusable (users can't resume sessions)
- Blocks user story acceptance

---

### **CRITICAL ISSUE #2: Session Status Not Being Persisted to IndexedDB on Round Complete**

**Severity**: P0 (Blocks AC1 validation)
**Location**: Test line 106-130
**Criterion**: Implementation Coverage - Incremental Save
**Test Affected**: "[P0] AC1: Complete round → verify incremental save to Dexie" (1/9 passing - only this test passes)

**Issue Description**:

Tests expect that after clicking a piece option, the round is saved to Dexie with `status='in_progress'`. However:
- ✅ One test passes (AC1 test completes 1 round successfully)
- ❌ All other tests that need multiple rounds fail (tests expecting 3, 5, 10 rounds)
- ❌ Resume dialog tests expect `status='in_progress'` sessions to exist after page reload

**Current Code (training-store.ts, completeRound)**:

The `completeRound()` action needs to:
1. Add round to rounds array
2. **Update session in Dexie with `status: 'in_progress'`**
3. Return control for next round

**Probable Bug**:
```typescript
// ❌ Incomplete: Missing Dexie update
completeRound: async (result: RoundResult) => {
  const { activeSession } = get();
  if (!activeSession) return;

  const newRounds = [...activeSession.rounds, result];

  // UPDATE STORE
  set({
    activeSession: {
      ...activeSession,
      rounds: newRounds,
      currentRound: activeSession.currentRound + 1,
    }
  });

  // ❌ MISSING: await db.sessions.update(activeSession.sessionId, {
  //   rounds: newRounds,
  //   score: calculateScore(newRounds),
  //   status: 'in_progress',
  //   synced: false,
  // });
}
```

**Recommended Fix**:

```typescript
// ✅ CORRECTED: Save incrementally to Dexie (AC1)
completeRound: async (result: RoundResult) => {
  const { activeSession } = get();
  if (!activeSession) return;

  const newRounds = [...activeSession.rounds, result];

  // Incremental save to Dexie (BEFORE updating state)
  try {
    await db.sessions.update(activeSession.sessionId, {
      rounds: newRounds,
      score: calculateScore(newRounds),
      durationMs: Date.now() - new Date(activeSession.startedAt).getTime(),
      status: 'in_progress',  // ← Explicit status
      updatedAt: new Date(),
      synced: false,
    });
  } catch (error) {
    console.error('Failed to save round to Dexie:', error);
    toast.error('Failed to save progress');
    return;
  }

  // Update store
  set({
    activeSession: {
      ...activeSession,
      rounds: newRounds,
      currentRound: activeSession.currentRound + 1,
    }
  });
}
```

**Test That Verifies This** (line 122):
```typescript
const sessions = await getSessionsByStatus(page, 'in_progress');
expect(sessions.length).toBeGreaterThan(0);  // ← FAILS because no sessions with in_progress status
```

---

### **CRITICAL ISSUE #3: Exit Button Handler Not Saving Abandoned Session**

**Severity**: P0 (Blocks AC2 validation)
**Location**: Test line 132-154
**Criterion**: Implementation Coverage - Abandon Session

**Issue Description**:

Test "[P0] AC2: Exit mid-session → partial progress saved with status=abandoned" expects:
1. User clicks Exit button
2. System updates session status to 'abandoned'
3. Session persists with 3 rounds completed

**Current Problem**:
```typescript
// ❌ Test tries to click confirm exit
const confirmExit = page.locator('[data-testid="confirm-exit"]');
await confirmExit.click();  // ← May not exist or not wired up

// Then expects abandoned session
const abandonedSessions = await getSessionsByStatus(page, 'abandoned');
expect(abandonedSessions.length).toBe(1);  // ← FAILS
```

**Root Cause**:

The exit button handler exists (line 108-121 in training page), but either:
1. Selector `[data-testid="confirm-exit"]` doesn't exist on confirmation dialog
2. Handler doesn't call `abandonSession()` properly
3. Session not being updated in Dexie before navigation

**Recommended Fix**:

```typescript
// training-store.ts
abandonSession: async () => {
  const { activeSession } = get();
  if (!activeSession) return;

  try {
    // Save session with status='abandoned'
    await db.sessions.update(activeSession.sessionId, {
      status: 'abandoned',
      synced: false,
      updatedAt: new Date(),
    });

    toast.info('Session saved. You can resume later.');
  } catch (error) {
    console.error('Failed to abandon session:', error);
    toast.error('Failed to save session');
  }

  // Clear active session
  set({ activeSession: null });
}
```

---

## High Priority Issues (Should Fix Before Merge)

### **ISSUE #4: Hard Waits Make Tests Flaky and Slow** (6 violations)

**Severity**: P1 (High - causes flakiness)
**Location**: Lines 41, 51, 113, 119, 272, 276
**Criterion**: Test Quality (Hard Waits)

**Violations**:

| Line | Wait | Context | Risk |
|------|------|---------|------|
| 41 | `waitForTimeout(3500)` | Countdown | ⚠️ Assumes fixed duration |
| 51 | `waitForTimeout(400)` | Feedback flash | ⚠️ Magic number |
| 113 | `waitForTimeout(3500)` | Countdown | ⚠️ Repeated wait |
| 119 | `waitForTimeout(400)` | Feedback | ⚠️ Repeated wait |
| 272 | `waitForTimeout(3500)` | Countdown | ⚠️ Repeated wait |
| 276 | `waitForTimeout(400)` | Feedback | ⚠️ Repeated wait |

**Issue**:
Hard waits violate test-quality.md principle: *"Replace `waitForTimeout()` with `waitForResponse()` or element state checks"*

If countdown duration changes (e.g., 3.2s instead of 3.5s), tests fail randomly.

**Example Violation** (line 41):
```typescript
// ❌ BAD: Hard wait with magic number
await page.waitForTimeout(3500);
await page.waitForSelector('[data-testid="exercise-container"]', { timeout: 5000 });
```

**Recommended Fix**:
```typescript
// ✅ GOOD: Wait for actual element state
const exercisePromise = page.waitForSelector('[data-testid="exercise-container"]', {
  timeout: 10000  // Allow more time for slow connections
});

await exercisePromise;
```

**Impact**: Increases test duration from ~3 min to ~5 min for entire suite.

**Knowledge Base**: test-quality.md, timing-debugging.md

---

### **ISSUE #5: Tests Access IndexedDB Directly Instead of Observing App State Changes** (2 violations)

**Severity**: P1 (High - violates network-first pattern)
**Location**: Lines 63-104 (helper functions)
**Criterion**: Network-First Safeguards

**Issue**:
Tests use raw IndexedDB API to verify session state, but this:
1. **Bypasses app code** - Tests don't verify the app actually saves
2. **Race conditions** - IDB write might not be complete when test checks
3. **Not user-centric** - Real users see UI feedback, not IDB contents

**Current Pattern** (lines 63-104):
```typescript
// ❌ Tests access IndexedDB directly
async function getSessionsByStatus(page: Page, status: string) {
  return await page.evaluate(async (statusValue) => {
    const db = await new Promise<IDBDatabase>(...);
    const transaction = db.transaction(['sessions'], 'readonly');
    const store = transaction.objectStore('sessions');
    // ... raw IDB query ...
  });
}
```

**Better Approach**:
Verify through app state first (what the app displays), then optionally verify IDB:

```typescript
// ✅ Better: Observe UI that indicates save completed
test('[P0] AC1: Round saved incrementally', async ({ page }) => {
  // Complete round via UI
  await page.locator('[data-testid^="piece-option-"]').first().click();

  // Wait for feedback visual (300ms per design)
  await expect(page.locator('[data-testid="feedback-flash"]')).toHaveClass(/success|error/);

  // Verify round counter updated (proves app state changed)
  await expect(page.locator('[data-testid="current-round"]')).toHaveText('Round 2');

  // Optional: Verify database (for offline persistence tests specifically)
  const sessions = await getSessionsByStatus(page, 'in_progress');
  expect(sessions[0].rounds.length).toBe(2);
});
```

**Knowledge Base**: network-first.md

---

## Medium Priority Issues (Should Fix)

### **ISSUE #6: Fixture Architecture - Helpers Should Be Extracted** (2 violations)

**Severity**: P2 (Medium - maintainability)
**Location**: Lines 32-104
**Criterion**: Fixture Patterns

**Issue**:
Helper functions (`startSessionAndCompleteRounds`, `getSessionFromDexie`, `getSessionsByStatus`) are defined in test file. Should be:
1. Pure functions (testable without Playwright)
2. Extracted to `tests/support/helpers/`
3. Wrapped in fixtures for reusability

**Current Pattern**:
```typescript
// ❌ Helpers in test file (not reusable)
async function startSessionAndCompleteRounds(page: Page, rounds: number) {
  // ...
}
```

**Recommended Pattern**:
```typescript
// ✅ Step 1: Pure function (no framework dependency)
// tests/support/helpers/session-helpers.ts
export async function startTrainingSession(
  page: Page,
  moduleId: string
): Promise<void> {
  await page.goto(`/train/${moduleId}`);
  await page.locator('[data-testid="start-training-button"]').click();
  await page.waitForSelector('[data-testid="exercise-container"]');
}

// ✅ Step 2: Fixture wrapper
// tests/support/fixtures/session-fixture.ts
import { test as base } from '@playwright/test';
import { startTrainingSession } from '../helpers/session-helpers';

export const test = base.extend({
  training: {
    startSession: (moduleId: string) => startTrainingSession(page, moduleId),
  }
});

// ✅ Step 3: Use in tests
test('AC1', async ({ page, training }) => {
  await training.startSession('pattern-recognition');
});
```

**Benefits**:
- Reusable across multiple test files
- Testable as pure functions
- Composable via mergeTests

**Knowledge Base**: fixture-architecture.md

---

### **ISSUE #7: No Data Factory Pattern - UI-Driven Data Creation** (1 violation)

**Severity**: P1 (High - performance & maintainability)
**Location**: Lines 32-58 (startSessionAndCompleteRounds)
**Criterion**: Data Factories

**Issue**:
Tests create sessions through full UI interaction (click start button, wait 3.5s, click pieces 10 times). This:
1. **Slow**: Each session takes 30+ seconds
2. **Fragile**: Depends on entire training flow working
3. **Hard to test edge cases**: Can't easily test "session with 9 rounds already completed"

**Example** (lines 340-364):
```typescript
// ❌ Creates test data through UI
for (let i = 0; i < 5; i++) {
  const firstOption = page.locator('[data-testid^="piece-option-"]:not([disabled])').first();
  await firstOption.click();
  await page.waitForTimeout(400);  // Feedback flash

  if (i < 4) {
    await page.waitForSelector('[data-testid="exercise-container"]', { timeout: 5000 });
  }
}
```

**Recommended Fix - Data Factory**:

```typescript
// ✅ Factory for Dexie sessions
// tests/support/factories/session-factory.ts
import { Session, RoundResult } from '@/lib/db/schema';

export function createSession(overrides?: Partial<Session>): Session {
  return {
    id: `session-${Date.now()}`,
    userId: 'test-user',
    moduleId: 'pattern-recognition',
    skillId: 'pattern-matching',
    difficulty: 'medium' as const,
    startedAt: new Date(),
    completedAt: null,
    durationMs: 0,
    score: 0,
    rounds: [],
    xpEarned: 0,
    synced: false,
    status: 'in_progress' as const,
    ...overrides,
  };
}

export function createRoundResult(overrides?: Partial<RoundResult>): RoundResult {
  return {
    roundNum: 1,
    correct: true,
    responseTimeMs: Math.random() * 5000,
    feedbackGiven: 'correct' as const,
    ...overrides,
  };
}

// ✅ Fixture to pre-seed Dexie
// tests/support/fixtures/dexie-seeding.ts
import { test as base } from '@playwright/test';
import { createSession, createRoundResult } from '../factories/session-factory';

export const test = base.extend({
  seedDexie: async ({ page }, use) => {
    const seed = async (options: { sessions?: Session[] }) => {
      await page.evaluate(async (data) => {
        const db = await new Promise<IDBDatabase>((resolve) => {
          const request = indexedDB.open('puzzletrainer');
          request.onsuccess = () => resolve(request.result);
        });

        const transaction = db.transaction(['sessions'], 'readwrite');
        const store = transaction.objectStore('sessions');

        for (const session of data.sessions || []) {
          await new Promise<void>((resolve) => {
            const req = store.add(session);
            req.onsuccess = () => resolve();
          });
        }
      }, options);
    };

    await use({ seed });
  },
});

// ✅ Use in tests
test('[P1] AC5: Complete + abandoned sessions visible in progress', async ({ page, seedDexie }) => {
  // Pre-seed completed session
  const completedSession = createSession({
    status: 'completed' as const,
    rounds: Array(10).fill(null).map((_, i) =>
      createRoundResult({ roundNum: i + 1 })
    ),
    score: 85,
    completedAt: new Date(),
  });

  // Pre-seed abandoned session
  const abandonedSession = createSession({
    status: 'abandoned' as const,
    rounds: Array(1).fill(null).map((_, i) =>
      createRoundResult({ roundNum: i + 1 })
    ),
  });

  await seedDexie.seed({ sessions: [completedSession, abandonedSession] });

  // Now test just the progress page (no UI setup needed)
  await page.goto('/progress');

  await expect(page.locator('[data-testid="session-history"]')).toBeVisible();
  await expect(page.locator('[data-testid="status-badge-completed"]')).toBeVisible();
  await expect(page.locator('[data-testid="status-badge-abandoned"]')).toBeVisible();
});
```

**Benefits**:
- Tests run 5-10x faster (no UI setup)
- Easy edge case testing (pre-fill with 9 rounds, test the 10th)
- Data-driven: `createSession({ rounds: [...preSeedRounds] })`
- Reusable across entire test suite

**Knowledge Base**: data-factories.md

---

## Low Priority Issues (Nice to Have)

### **ISSUE #8: Test Duration - Suite Takes 5+ Minutes**

**Severity**: P3 (Low - doesn't block, but impacts CI feedback)
**Location**: All 9 tests
**Criterion**: Test Duration

**Analysis**:
- Individual tests: 4.5s to 21s each
- Suite total: ~5+ minutes (if run sequentially)
- Limiting factor: Hard waits (3.5s countdown + 0.4s feedback × 10 rounds per test)

**Impact**:
- Blocks CI feedback loop (developers wait 5 min for test results)
- Makes "failing test" debugging slow

**Recommendation**:
Once data factories are implemented (#7), test duration should drop to ~30s total suite.

---

## Best Practices Found

### **✅ EXCELLENT: BDD Structure Throughout**

**Location**: All 9 tests
**Pattern**: Given-When-Then comments with clear intent

**Example** (lines 156-180):
```typescript
test('[P0] AC3: Browser crash → reload → resume dialog appears', async ({ page }) => {
  // GIVEN: User has completed 3 rounds in an active session
  await startSessionAndCompleteRounds(page, 3);

  // WHEN: Browser crashes (simulate by reloading page)
  await page.reload();

  // THEN: Resume dialog appears on app load
  const resumeDialog = page.locator('[data-testid="resume-session-dialog"]');
  await expect(resumeDialog).toBeVisible({ timeout: 5000 });
});
```

**Why This Is Good**:
- Readable test structure
- Easy to understand intent
- Maps directly to acceptance criteria
- Future maintainers know what's being tested

**Use as Reference**: Apply this pattern to all new E2E tests.

---

### **✅ EXCELLENT: Perfect Test Isolation**

**Location**: beforeEach hook (lines 11-27)
**Pattern**: Cleanup IndexedDB before each test

**Code**:
```typescript
test.beforeEach(async ({ page, context }) => {
  // Guest user isolation
  await context.addCookies([
    {
      name: 'guestUserId',
      value: GUEST_USER_ID,
      domain: 'localhost',
      path: '/',
    },
  ]);

  // Clean IndexedDB (critical for offline-first app)
  await page.goto('/');
  await page.evaluate(() => {
    return indexedDB.deleteDatabase('puzzletrainer');
  });
});
```

**Why This Is Good**:
- Each test starts with clean state
- No data pollution between tests
- Can run tests in any order
- Matches offline-first database pattern

**Use as Reference**: All database-heavy test suites should follow this pattern.

---

### **✅ GOOD: Test IDs with Traceability**

**Location**: All 9 test names (lines 106, 132, 156, 182, 214, 239, 264, 306, 339)
**Pattern**: `[P0] AC1: Action → Expected Result`

**Examples**:
- `[P0] AC1: Complete round → verify incremental save to Dexie`
- `[P0] AC2: Exit mid-session → partial progress saved with status=abandoned`
- `[P1] AC5: Navigate to progress → see session history with status badges`

**Why This Is Good**:
- Maps tests directly to acceptance criteria
- Priority visible in test name
- Action → result format is clear
- Makes test filtering easy (grep for AC1)

---

## Test File Analysis

### File Metadata

- **File Path**: `tests/e2e/3-8-training-session-persistence.spec.ts`
- **File Size**: 366 lines, ~12.5 KB
- **Test Framework**: Playwright v1.x
- **Language**: TypeScript
- **Module**: Pattern Recognition training persistence

### Test Structure

- **Describe Blocks**: 1 (Suite: "Training Session Persistence @P0 @story-3-8")
- **Test Cases**: 9 total
  - **P0 (Critical)**: 4 tests
  - **P1 (High)**: 4 tests
  - **P2 (Medium)**: 1 test
- **Average Test Length**: ~41 lines per test
- **Helpers Defined**: 3 (`startSessionAndCompleteRounds`, `getSessionFromDexie`, `getSessionsByStatus`)
- **Fixtures Used**: 0 (should be extracted)
- **Data Factories Used**: 0 (should be implemented)

### Test Coverage Scope

**Acceptance Criteria Mapping**:

| Test ID | AC # | Status | Notes |
|---------|------|--------|-------|
| AC1 | 1 | ✅ PASSING | Incremental save on round complete |
| AC2 | 2 | ❌ FAILING | Exit button handler not wired |
| AC3-a | 3 | ❌ FAILING | Resume dialog never appears |
| AC3-b | 3 | ❌ FAILING | Can't test resume (dialog missing) |
| AC3-c | 3 | ❌ FAILING | Can't test discard (dialog missing) |
| AC4 | 4 | ❌ FAILING | Offline persistence untestable |
| AC5 | 5 | ❌ FAILING | Progress page not implemented |
| AC6 | 6 | ❌ FAILING | Status values not being persisted |
| AC1-b | 1 | ❌ FAILING | Multiple rounds not saved |

**Coverage Summary**: 1/9 tests passing (11% coverage)

### Assertions Analysis

- **Total Assertions**: 47+ explicit assertions
- **Assertions per Test**: 4-8 per test (average ~5)
- **Assertion Types Used**:
  - `expect(array).toHaveLength()`
  - `expect(value).toBe()`
  - `expect(value).toBeGreaterThan()`
  - `await expect(locator).toBeVisible()`
  - `await expect(page).toHaveURL()`
  - `await expect(locator).toContainText()`

---

## Quality Score Breakdown

```
Starting Score:                      100

Critical Violations (P0):
  - Missing Resume Dialog Trigger:    -15 (-15 × 1)
  - Session Not Persisting:           -15 (-15 × 1)
  - Exit Handler Broken:              -10 (-10 × 1)

High Violations (P1):
  - Hard Waits (6):                   -12 (-2 × 6)
  - Direct IDB Access (2):            -6  (-3 × 2)
  - No Data Factories:                -5  (-5 × 1)

Medium Violations (P2):
  - Fixture Extraction (2):           -4  (-2 × 2)

Low Violations (P3):
  - Test Duration (8/9 slow):         -8  (-1 × 8)

Bonus Points:
  + Excellent BDD Structure:          +5
  + Perfect Isolation/Cleanup:        +5
  + All Test IDs Present:             +5
  + Deterministic Flow:               +5
  + Explicit Assertions:              +5
                                      --------
Total Bonus:                          +25

Final Score:                          100 - 40 - 23 - 4 - 8 + 25 = **42/100**
Grade:                                **F - Critical Issues**
```

---

## Next Steps

### ⛔ BLOCKING: Before Merge

**Priority 1 - Resume Dialog Integration** (4-6 hours)
1. Debug `useIncompleteSessions` hook - verify it runs after Zustand hydration
2. Check Dexie `status` index is created properly in schema
3. Verify `db.sessions.where('status').equals('in_progress')` returns correct data
4. Trace why `moduleSession` is null in training page useEffect
5. Add console logs to verify flow:
   - `[useIncompleteSessions] Loaded X sessions`
   - `[training page] Module session found: ${moduleSession}`
   - `[training page] Setting showResumeDialog = true`
6. Test: Reload page mid-session, verify dialog appears

**Priority 2 - Session Persistence on Dexie** (4-6 hours)
1. Update `completeRound()` in training store to save to Dexie
2. Ensure `status: 'in_progress'` is set on session update
3. Add error handling with toast notifications
4. Test: Complete 3 rounds, verify IDB has 3 rounds saved
5. Test: Reload page, verify rounds are still there

**Priority 3 - Exit Handler** (2-4 hours)
1. Verify confirmation dialog selector `[data-testid="confirm-exit"]` exists
2. Wire up Exit button → confirmExit → abandonSession()
3. Ensure `status: 'abandoned'` is persisted to Dexie
4. Test: Complete 3 rounds, click Exit, confirm, verify status='abandoned'

### 📋 High Priority - Code Quality (8-12 hours, next sprint OK)

1. **Extract Fixtures** (2 hours)
   - Move `startSessionAndCompleteRounds` → `tests/support/fixtures/session-fixture.ts`
   - Move `getSessionsByStatus` → `tests/support/fixtures/dexie-fixture.ts`
   - Use `mergeTests` to compose
   - Update test imports

2. **Implement Data Factories** (4 hours)
   - Create `tests/support/factories/session-factory.ts`
   - Create `tests/support/factories/round-factory.ts`
   - Create seeding fixture
   - Refactor tests to use factories instead of UI-driven setup

3. **Replace Hard Waits** (3-4 hours)
   - Remove all `waitForTimeout()` calls
   - Replace with element visibility checks
   - Use `waitForSelector` with appropriate timeouts
   - Run tests - should be 5x faster

### ✅ Nice to Have (Future PR)

- Add accessibility assertions (ARIA roles)
- Add visual regression tests for resume dialog
- Add performance benchmarks (track test duration)
- Add flakiness burn-in testing (run each test 10x, track consistency)

---

## Decision

**Recommendation**: 🚫 **REQUEST CHANGES** - Cannot Merge

**Rationale**:

The test suite is **well-architected with excellent test design**, but it **cannot pass** because the implementation is incomplete. Only 1/9 tests passing indicates:

1. ❌ Resume dialog integration is broken (tests can't trigger resume flow)
2. ❌ Session persistence is incomplete (rounds not being saved to Dexie)
3. ❌ Exit handler not wired to abandon session
4. ⚠️ Hard waits make tests slow and flaky (5+ minute suite)

**What Works**:
- ✅ Test structure and BDD documentation are excellent
- ✅ Test isolation and cleanup are perfect
- ✅ Assertions are explicit and thorough
- ✅ Test IDs map correctly to acceptance criteria

**What's Broken**:
- ❌ 8/9 tests failing (only AC1 single round test passes)
- ❌ Resume dialog never appears on app load
- ❌ Sessions not being persisted to Dexie across reload
- ❌ Abandoned session status not being saved

**Action Items**:

**Before Re-Review**: Fix all 3 critical issues above (Resume Dialog, Session Persistence, Exit Handler)

**Then**: Address code quality issues (Fixtures, Factories, Hard Waits)

**Timeline**: Story 3.8 **cannot be marked DONE** until tests pass and critical issues resolved.

---

## Appendix: Violation Summary by Location

| Line | Severity | Criterion | Issue | Status |
|------|----------|-----------|-------|--------|
| 169 | P0 | Implementation | Resume dialog not visible | BLOCKING |
| 122 | P0 | Implementation | Sessions not persisting with status | BLOCKING |
| 140 | P0 | Implementation | confirmExit selector missing | BLOCKING |
| 41 | P1 | Hard Waits | `waitForTimeout(3500)` | FIX |
| 51 | P1 | Hard Waits | `waitForTimeout(400)` | FIX |
| 113 | P1 | Hard Waits | `waitForTimeout(3500)` | FIX |
| 119 | P1 | Hard Waits | `waitForTimeout(400)` | FIX |
| 272 | P1 | Hard Waits | `waitForTimeout(3500)` | FIX |
| 276 | P1 | Hard Waits | `waitForTimeout(400)` | FIX |
| 63-104 | P1 | Network-First | Direct IDB access | REFACTOR |
| 32-58 | P1 | Data Factories | UI-driven data creation | REFACTOR |
| 32-58 | P2 | Fixtures | Helpers not extracted | REFACTOR |
| All | P3 | Duration | Tests 4.5-21s each | IMPROVE |

---

## Knowledge Base References

This review consulted the following knowledge base fragments:

- **[test-quality.md](../testarch/knowledge/test-quality.md)** - Deterministic tests, isolated with cleanup, explicit assertions, <300 lines, <1.5 min
- **[network-first.md](../testarch/knowledge/network-first.md)** - Route intercept before navigate, deterministic waits, race condition prevention
- **[fixture-architecture.md](../testarch/knowledge/fixture-architecture.md)** - Pure function → Fixture → mergeTests composition
- **[data-factories.md](../testarch/knowledge/data-factories.md)** - Factory functions with faker, API-first setup, overrides
- **[timing-debugging.md](../testarch/knowledge/timing-debugging.md)** - Race condition identification, deterministic waits
- **[selector-resilience.md](../testarch/knowledge/selector-resilience.md)** - Selector hierarchy (data-testid > ARIA > text > CSS)
- **[test-priorities-matrix.md](../testarch/knowledge/test-priorities-matrix.md)** - P0/P1/P2/P3 classification framework

See [tea-index.csv](../testarch/tea-index.csv) for complete knowledge base.

---

**Generated By**: TEA (Master Test Architect)
**Review ID**: test-review-3-8-training-session-persistence-20250104
**Timestamp**: 2025-01-04
**Version**: 1.0
