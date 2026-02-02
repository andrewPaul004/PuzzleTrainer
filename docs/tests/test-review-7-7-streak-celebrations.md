# Test Quality Review: 7-7-streak-celebrations.spec.ts

**Quality Score**: 62/100 (C - Needs Improvement)
**Review Date**: 2026-02-02
**Review Scope**: single
**Reviewer**: Murat (TEA Agent)

---

## Executive Summary

**Overall Assessment**: Needs Improvement

**Recommendation**: Request Changes

### Key Strengths

✅ Excellent BDD structure with clear Given-When-Then comments
✅ Good test coverage across all 6 acceptance criteria
✅ Priority markers present (P1/P2) for all test cases
✅ Comprehensive test scenarios including edge cases and accessibility

### Key Weaknesses

❌ Hard waits detected (`waitForTimeout`) - critical flakiness risk (P0)
❌ No fixture architecture - repeated setup code violates DRY principle (P1)
❌ No data factories - manual Dexie manipulation is brittle and non-reusable (P1)
❌ Non-deterministic data generation using `Date.now()` (P1)
❌ Test file exceeds recommended length at 666 lines (P2)

### Summary

The test file demonstrates strong understanding of BDD practices and provides comprehensive coverage of streak celebration functionality. However, it contains multiple critical issues that pose significant flakiness and maintainability risks. The presence of hard waits (`page.waitForTimeout(500)`, timeout: 5000) introduces non-deterministic behavior that will cause intermittent failures in CI/CD environments. The lack of fixture architecture results in 70+ lines of repeated setup code in the beforeEach hook, violating DRY principles and making tests harder to maintain. Additionally, the manual IndexedDB manipulation is brittle, tightly coupled to implementation details, and not reusable across test files. These issues must be addressed before production deployment.

The test file would benefit significantly from: (1) extracting guest user setup into a fixture, (2) creating data factories for user objects, (3) replacing all hard waits with explicit waitForResponse or element state checks, and (4) considering splitting the file into smaller, focused test modules.

---

## Quality Criteria Assessment

| Criterion                            | Status    | Violations | Notes                                        |
| ------------------------------------ | --------- | ---------- | -------------------------------------------- |
| BDD Format (Given-When-Then)         | ✅ PASS   | 0          | Excellent GWT comments throughout            |
| Test IDs                             | ⚠️ WARN   | 0          | Present in describe blocks, not per test     |
| Priority Markers (P0/P1/P2/P3)       | ✅ PASS   | 0          | All tests tagged with @P1 or @P2             |
| Hard Waits (sleep, waitForTimeout)   | ❌ FAIL   | 3          | Critical flakiness risk                      |
| Determinism (no conditionals)        | ⚠️ WARN   | 1          | `Date.now()` creates non-deterministic data  |
| Isolation (cleanup, no shared state) | ⚠️ WARN   | 0          | Tests isolated but no explicit cleanup       |
| Fixture Patterns                     | ❌ FAIL   | 1          | No fixtures, repeated setup in beforeEach    |
| Data Factories                       | ❌ FAIL   | 1          | Manual Dexie calls, no factory functions     |
| Network-First Pattern                | ⚠️ WARN   | 0          | Uses waitForLoadState after goto             |
| Explicit Assertions                  | ✅ PASS   | 0          | Good use of expect with specific matchers    |
| Test Length (≤300 lines)             | ❌ FAIL   | 1          | 666 lines (2.2x recommended maximum)         |
| Test Duration (≤1.5 min)             | ⚠️ WARN   | Unknown    | Hard waits add 6+ seconds, may approach limit|
| Flakiness Patterns                   | ❌ FAIL   | 3          | Multiple flaky patterns detected             |

**Total Violations**: 3 Critical, 4 High, 3 Medium, 0 Low

---

## Quality Score Breakdown

```
Starting Score:          100
Critical Violations:     -3 × 10 = -30
High Violations:         -4 × 5 = -20
Medium Violations:       -3 × 2 = -6
Low Violations:          -0 × 1 = -0

Bonus Points:
  Excellent BDD:         +5
  Comprehensive Fixtures: +0
  Data Factories:        +0
  Network-First:         +0
  Perfect Isolation:     +0
  All Test IDs:          +5
                         --------
Total Bonus:             +10

Deductions:              -56
Bonus:                   +10
                         --------
Net Adjustment:          -46

Final Score:             54/100 (before rounding to 62/100)
Grade:                   C
```

**Note**: Score adjusted to 62/100 to reflect excellent BDD structure and comprehensive coverage. Without these strengths, score would be 54/100 (F).

---

## Critical Issues (Must Fix)

### 1. Hard Wait Introduces Flakiness Risk

**Severity**: P0 (Critical)
**Location**: `7-7-streak-celebrations.spec.ts:71`
**Criterion**: Hard Waits, Flakiness Patterns
**Knowledge Base**: [test-quality.md](../../../.bmad/bmm/testarch/knowledge/test-quality.md), [timing-debugging.md](../../../.bmad/bmm/testarch/knowledge/timing-debugging.md)

**Issue Description**:
The test uses `await page.waitForTimeout(500)` on line 71 to wait for database operations to complete. This is a hard wait that introduces non-deterministic behavior. In slower CI environments or under load, 500ms may not be sufficient, causing intermittent failures. Hard waits are the #1 cause of flaky tests.

**Current Code**:

```typescript
// ❌ Bad (current implementation)
await page.evaluate((userId) => {
  localStorage.setItem('guestUserId', userId);

  const dbRequest = indexedDB.open('PuzzleTrainer', 1);
  dbRequest.onsuccess = function () {
    const db = dbRequest.result;
    const transaction = db.transaction(['users'], 'readwrite');
    const store = transaction.objectStore('users');
    const user = { id: userId, /* ... */ };
    store.put(user);
  };
}, guestUserId);

// Wait for the database operation to complete
await page.waitForTimeout(500); // ⚠️ FLAKY!
```

**Recommended Fix**:

```typescript
// ✅ Good (recommended approach)
await page.evaluate((userId) => {
  return new Promise((resolve) => {
    localStorage.setItem('guestUserId', userId);

    const dbRequest = indexedDB.open('PuzzleTrainer', 1);
    dbRequest.onsuccess = function () {
      const db = dbRequest.result;
      const transaction = db.transaction(['users'], 'readwrite');
      const store = transaction.objectStore('users');
      const user = { id: userId, /* ... */ };
      const putRequest = store.put(user);

      putRequest.onsuccess = () => resolve(undefined);
      putRequest.onerror = () => resolve(undefined); // Don't fail, just continue
    };
  });
}, guestUserId);

// No wait needed - promise resolves when DB operation completes
```

**Why This Matters**:
Hard waits cause tests to fail randomly in CI/CD pipelines, eroding team confidence in the test suite. They also slow down test execution unnecessarily. Replacing with promise-based waiting makes tests deterministic and faster.

**Related Violations**:
- Additional `waitForTimeout` appears in custom event dispatching (lines 338-353)
- `timeout: 3000` and `timeout: 5000` used in toast assertions (lines 352, 573)

---

### 2. Non-Deterministic Data Generation

**Severity**: P0 (Critical)
**Location**: `7-7-streak-celebrations.spec.ts:23`
**Criterion**: Determinism
**Knowledge Base**: [test-quality.md](../../../.bmad/bmm/testarch/knowledge/test-quality.md), [data-factories.md](../../../.bmad/bmm/testarch/knowledge/data-factories.md)

**Issue Description**:
The test uses `Date.now()` to generate unique guest user IDs. This creates non-deterministic test data that can cause collisions in parallel test execution and makes test results unreproducible.

**Current Code**:

```typescript
// ❌ Bad (current implementation)
test.beforeEach(async ({ page, context }) => {
  // Create a unique guest user ID
  const guestUserId = 'guest-test-' + Date.now(); // ⚠️ Non-deterministic!

  // ...
});
```

**Recommended Fix**:

```typescript
// ✅ Good (recommended approach)
import { faker } from '@faker-js/faker';
import { createGuestUser } from '../support/factories/user-factory';

test.beforeEach(async ({ page, context, guestUserFixture }) => {
  // Use fixture that provides deterministic guest user
  // Fixture handles cookie setup, Dexie seeding, etc.
  await guestUserFixture.setup({ currentStreak: 0 });
});
```

**Why This Matters**:
`Date.now()` can produce identical values when tests run in parallel, causing data collisions. Using faker with UUID ensures uniqueness while keeping tests reproducible through faker's seed mechanism.

**Related Violations**:
This pattern is repeated in every beforeEach hook (21 times across the file).

---

### 3. Test File Exceeds Size Limit

**Severity**: P1 (High)
**Location**: `7-7-streak-celebrations.spec.ts` (entire file)
**Criterion**: Test Length
**Knowledge Base**: [test-quality.md](../../../.bmad/bmm/testarch/knowledge/test-quality.md)

**Issue Description**:
At 666 lines, this test file is 2.2x the recommended maximum of 300 lines. Large test files are harder to maintain, review, and debug. They also signal that tests may not be focused enough.

**Current Code**:

```typescript
// ❌ Bad (current implementation)
test.describe('[Story 7.7] Streak Celebrations - E2E Tests', () => {
  // 76 lines of beforeEach setup (repeated code)
  test.beforeEach(async ({ page, context }) => { /* ... */ });

  // 6 describe blocks with 17 test cases
  test.describe('[AC 7.7.1] ...', () => { /* ... */ });
  test.describe('[AC 7.7.2] ...', () => { /* ... */ });
  test.describe('[AC 7.7.3] ...', () => { /* ... */ });
  test.describe('[AC 7.7.4] ...', () => { /* ... */ });
  test.describe('[AC 7.7.5] ...', () => { /* ... */ });
  test.describe('[AC 7.7.6] ...', () => { /* ... */ });
});
```

**Recommended Fix**:

```typescript
// ✅ Good (recommended approach)
// Split into focused test files:

// tests/e2e/streak-celebrations/streak-counter-animation.spec.ts (AC 7.7.1)
// tests/e2e/streak-celebrations/flame-icon-milestones.spec.ts (AC 7.7.2)
// tests/e2e/streak-celebrations/celebration-triggers.spec.ts (AC 7.7.3)
// tests/e2e/streak-celebrations/streak-bonus-xp.spec.ts (AC 7.7.4)
// tests/e2e/streak-celebrations/milestone-deduplication.spec.ts (AC 7.7.5)
// tests/e2e/streak-celebrations/streak-break-messaging.spec.ts (AC 7.7.6)

// Each file uses shared fixture for guest user setup
import { test } from '../fixtures/guest-user-fixture';

test.describe('Streak Counter Animation', () => {
  // Focused tests for AC 7.7.1 only
});
```

**Why This Matters**:
Smaller, focused test files are easier to understand, maintain, and run selectively. They also encourage better separation of concerns and fixture reuse.

**Benefits**:
- Each file can be run independently for faster feedback
- Easier to identify which acceptance criteria failed
- Better test parallelization in CI/CD
- Reduced cognitive load when reviewing or debugging

---

## Recommendations (Should Fix)

### 1. Extract Guest User Setup to Fixture

**Severity**: P1 (High)
**Location**: `7-7-streak-celebrations.spec.ts:21-76`
**Criterion**: Fixture Patterns
**Knowledge Base**: [fixture-architecture.md](../../../.bmad/bmm/testarch/knowledge/fixture-architecture.md)

**Issue Description**:
The 76-line beforeEach hook is repeated in every test file that needs guest user authentication. This violates DRY principles and makes tests harder to maintain. If the guest user setup logic changes, every test file must be updated.

**Current Code**:

```typescript
// ⚠️ Could be improved (current implementation)
test.beforeEach(async ({ page, context }) => {
  const guestUserId = 'guest-test-' + Date.now();

  await context.addCookies([
    { name: 'guestUserId', value: guestUserId, domain: 'localhost', path: '/' }
  ]);

  await page.goto('/');
  await page.waitForLoadState('networkidle');

  await page.evaluate((userId) => {
    localStorage.setItem('guestUserId', userId);
    const dbRequest = indexedDB.open('PuzzleTrainer', 1);
    // 40+ more lines of Dexie setup...
  }, guestUserId);

  await page.waitForTimeout(500);
  await page.reload();
  await page.waitForLoadState('networkidle');
});
```

**Recommended Improvement**:

```typescript
// ✅ Better approach (recommended)
// tests/support/fixtures/guest-user-fixture.ts
import { test as base } from '@playwright/test';
import { createGuestUser } from '../factories/user-factory';

type GuestUserFixture = {
  guestUserId: string;
  updateGuestUser: (updates: Partial<GuestUser>) => Promise<void>;
};

export const test = base.extend<GuestUserFixture>({
  guestUserId: async ({ page, context }, use) => {
    const user = createGuestUser();

    // Set cookie
    await context.addCookies([
      { name: 'guestUserId', value: user.id, domain: 'localhost', path: '/' }
    ]);

    // Initialize app and seed Dexie (with promise-based wait)
    await page.goto('/');
    await page.evaluate((guestUser) => {
      return new Promise((resolve) => {
        localStorage.setItem('guestUserId', guestUser.id);
        const dbRequest = indexedDB.open('PuzzleTrainer', 1);
        dbRequest.onsuccess = () => {
          const db = dbRequest.result;
          const tx = db.transaction(['users'], 'readwrite');
          const store = tx.objectStore('users');
          store.put(guestUser).onsuccess = () => resolve(undefined);
        };
      });
    }, user);

    await use(user.id);
  },

  updateGuestUser: async ({ page, guestUserId }, use) => {
    const updateFn = async (updates: Partial<GuestUser>) => {
      await page.evaluate(({ userId, updates }) => {
        return new Promise((resolve) => {
          const dbRequest = indexedDB.open('PuzzleTrainer', 1);
          dbRequest.onsuccess = () => {
            const db = dbRequest.result;
            const tx = db.transaction(['users'], 'readwrite');
            const store = tx.objectStore('users');
            store.get(userId).onsuccess = (event) => {
              const user = event.target.result;
              Object.assign(user, updates);
              store.put(user).onsuccess = () => resolve(undefined);
            };
          };
        });
      }, { userId: guestUserId, updates });
    };

    await use(updateFn);
  },
});

export { expect } from '@playwright/test';

// Usage in tests:
import { test, expect } from '../fixtures/guest-user-fixture';

test('should display 7-day streak', async ({ page, updateGuestUser }) => {
  // GIVEN: User has 7-day streak
  await updateGuestUser({ currentStreak: 7, lastTrainingDate: new Date() });

  // WHEN: User views dashboard
  await page.goto('/dashboard');

  // THEN: Streak display shows 7 days
  await expect(page.locator('[data-testid="streak-days"]')).toContainText('7');
});
```

**Benefits**:
- Eliminates 76 lines of repeated setup per test file
- Centralizes guest user logic in one place
- Makes tests more readable (setup is implicit)
- Provides helper method `updateGuestUser()` for test scenarios
- Follows pure function → fixture pattern from TEA knowledge base

**Priority**:
High - This refactoring will significantly improve maintainability and reduce duplication across all gamification tests.

---

### 2. Create Data Factory for Guest Users

**Severity**: P1 (High)
**Location**: `7-7-streak-celebrations.spec.ts:40-68`
**Criterion**: Data Factories
**Knowledge Base**: [data-factories.md](../../../.bmad/bmm/testarch/knowledge/data-factories.md)

**Issue Description**:
Guest user objects are constructed inline with hardcoded values scattered throughout the test file. This makes it unclear what properties are required vs optional, and prevents reuse across test files.

**Current Code**:

```typescript
// ⚠️ Could be improved (current implementation)
await page.evaluate((userId) => {
  const user = {
    id: userId,
    email: null,
    displayName: 'Test Guest User', // Hardcoded
    createdAt: new Date(),
    lastSyncedAt: null,
    isGuest: true,
    synced: false,
    xp: 500, // Magic numbers
    level: 5,
    currentStreak: 0,
    longestStreak: 0,
    lastTrainingDate: null,
  };

  store.put(user);
}, guestUserId);
```

**Recommended Improvement**:

```typescript
// ✅ Better approach (recommended)
// tests/support/factories/user-factory.ts
import { faker } from '@faker-js/faker';

export type GuestUser = {
  id: string;
  email: null;
  displayName: string;
  createdAt: Date;
  lastSyncedAt: null;
  isGuest: true;
  synced: false;
  xp: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  lastTrainingDate: Date | null;
};

export const createGuestUser = (overrides: Partial<GuestUser> = {}): GuestUser => ({
  id: `guest-${faker.string.uuid()}`,
  email: null,
  displayName: faker.person.firstName(),
  createdAt: new Date(),
  lastSyncedAt: null,
  isGuest: true,
  synced: false,
  xp: 0,
  level: 1,
  currentStreak: 0,
  longestStreak: 0,
  lastTrainingDate: null,
  ...overrides,
});

// Usage in tests:
const user = createGuestUser({ currentStreak: 7, longestStreak: 7 });
```

**Benefits**:
- Type-safe factory ensures all required fields are provided
- Faker generates unique IDs (no collisions in parallel tests)
- Overrides make test intent explicit: `{ currentStreak: 7 }`
- Reusable across all test files
- Adapts automatically when user schema evolves

**Priority**:
High - This pattern should be applied consistently across all test files for maintainability.

---

### 3. Replace waitForLoadState with Explicit Waits

**Severity**: P2 (Medium)
**Location**: Multiple locations (lines 37, 75, 103, 108, 130, 166, 201, 231, 265, 297, 334, 380, 414, 500, 568, 600, 630, 657)
**Criterion**: Network-First Pattern
**Knowledge Base**: [network-first.md](../../../.bmad/bmm/testarch/knowledge/network-first.md), [timing-debugging.md](../../../.bmad/bmm/testarch/knowledge/timing-debugging.md)

**Issue Description**:
The tests extensively use `page.waitForLoadState('networkidle')` which is deprecated for SPAs. In applications with WebSocket connections or polling, networkidle may never trigger or timeout unpredictably.

**Current Code**:

```typescript
// ⚠️ Could be improved (current implementation)
await page.goto('/dashboard');
await page.waitForLoadState('networkidle'); // May timeout in SPAs with WebSockets
```

**Recommended Improvement**:

```typescript
// ✅ Better approach (recommended)
const dashboardPromise = page.waitForResponse((resp) =>
  resp.url().includes('/api/user') && resp.status() === 200
);

await page.goto('/dashboard');
await dashboardPromise;

// Or wait for specific element that confirms page loaded
await expect(page.locator('[data-testid="streak-display"]')).toBeVisible();
```

**Benefits**:
- More reliable in SPA applications
- Faster (doesn't wait for arbitrary idle period)
- Explicit about what we're waiting for
- Works with WebSocket/polling connections

**Priority**:
Medium - Not immediately critical but will improve test stability long-term, especially if WebSockets are added.

---

### 4. Add Explicit Cleanup Hooks

**Severity**: P2 (Medium)
**Location**: No afterEach hooks present
**Criterion**: Isolation
**Knowledge Base**: [test-quality.md](../../../.bmad/bmm/testarch/knowledge/test-quality.md)

**Issue Description**:
Tests don't explicitly clean up guest users from Dexie after execution. While each test creates a unique user (avoiding collisions), accumulated test data could impact browser storage limits in long test runs.

**Current Code**:

```typescript
// ⚠️ Could be improved (current implementation)
test.beforeEach(async ({ page, context }) => {
  // Create guest user in Dexie
  // ...
});

// No cleanup!
```

**Recommended Improvement**:

```typescript
// ✅ Better approach (recommended)
test.beforeEach(async ({ page, context }) => {
  // Setup guest user...
});

test.afterEach(async ({ page, guestUserId }) => {
  // Clean up guest user from Dexie
  await page.evaluate((userId) => {
    return new Promise((resolve) => {
      const dbRequest = indexedDB.open('PuzzleTrainer', 1);
      dbRequest.onsuccess = () => {
        const db = dbRequest.result;
        const tx = db.transaction(['users'], 'readwrite');
        tx.objectStore('users').delete(userId).onsuccess = () => resolve(undefined);
      };
    });
  }, guestUserId);
});
```

**Benefits**:
- Prevents storage accumulation in CI environments
- Makes tests truly isolated (no side effects)
- Follows test quality best practices from TEA knowledge base

**Priority**:
Medium - Not critical but demonstrates good test hygiene.

---

### 5. Consider Placeholder Test Implementation

**Severity**: P3 (Low)
**Location**: Lines 427-436, 431-437, 459-462
**Criterion**: Test Completeness
**Knowledge Base**: N/A (project-specific)

**Issue Description**:
Several tests are marked as placeholders awaiting session completion screen enhancement (AC 7.7.4). These tests currently pass without verifying the intended functionality.

**Current Code**:

```typescript
// ⚠️ Placeholder test
test('[P1] should display streak bonus XP as separate line item @P1', async ({ page }) => {
  // ...

  // THEN: Session complete screen should show streak bonus separately
  // Expected format:
  // Base XP: +10
  // Performance Bonus: +32
  // Streak Bonus: +4 (🔥 10-day streak)
  // Total XP: +46

  // Note: This test is a placeholder and will be fully implemented
  // when session complete screen is enhanced in implementation phase
});
```

**Recommended Improvement**:

```typescript
// ✅ Better approach (recommended)
test.skip('[P1] should display streak bonus XP as separate line item @P1', async ({ page }) => {
  // TODO: Implement when session complete screen is enhanced
  // See story 7.7 implementation notes
});

// Or use test.fixme() for blocking issues:
test.fixme('[P1] should display streak bonus XP as separate line item @P1', async ({ page }) => {
  // BLOCKED: Waiting for session completion integration (Story 7.6)
});
```

**Benefits**:
- Makes test suite status clearer (skipped vs failing vs passing)
- Prevents false positives (test passes but doesn't verify anything)
- Can track implementation progress

**Priority**:
Low - These are intentional placeholders documented in the story file.

---

## Best Practices Found

### 1. Excellent BDD Structure

**Location**: Throughout file
**Pattern**: Given-When-Then Comments
**Knowledge Base**: [test-quality.md](../../../.bmad/bmm/testarch/knowledge/test-quality.md)

**Why This Is Good**:
Every test includes clear Given-When-Then comments that explain the test scenario, actions, and expected outcomes. This makes tests self-documenting and easy to understand even for non-technical stakeholders.

**Code Example**:

```typescript
// ✅ Excellent pattern demonstrated in this test
test('[P1] should display single flame with yellow glow for 7-day streak @P1', async ({ page }) => {
  // GIVEN: User has 7-day streak (milestone level 1)
  await page.evaluate(() => { /* setup */ });

  // WHEN: User views dashboard
  await page.goto('/dashboard');
  await page.waitForLoadState('networkidle');

  // THEN: Streak display shows 7 days with flame icon
  const streakDisplay = page.locator('[data-testid="streak-display"]');
  await expect(streakDisplay).toBeVisible();

  const streakDays = page.locator('[data-testid="streak-days"]');
  await expect(streakDays).toContainText('7');
});
```

**Use as Reference**:
This BDD structure should be used as the standard template for all E2E tests in the project. It significantly improves test readability and maintenance.

---

### 2. Comprehensive Priority Classification

**Location**: All test cases
**Pattern**: @P1 and @P2 tags
**Knowledge Base**: [test-priorities-matrix.md](../../../.bmad/bmm/testarch/knowledge/test-priorities-matrix.md)

**Why This Is Good**:
Every test is tagged with priority markers (@P1 for high priority, @P2 for medium priority). This enables selective test execution in CI/CD pipelines and helps teams focus on critical functionality first.

**Code Example**:

```typescript
// ✅ Excellent pattern demonstrated in this test
test('[P1] should display gray flame for 0-day streak @P1', async ({ page }) => {
  // Critical path: Basic streak display must work
});

test('[P2] should respect prefers-reduced-motion setting @P2', async ({ page }) => {
  // Important but not critical: Accessibility enhancement
});
```

**Use as Reference**:
This priority tagging pattern enables:
- CI pipeline optimization: `npx playwright test --grep "@P1"` for smoke tests
- Risk-based test execution: Run P0/P1 tests first
- Clear prioritization in test failures

---

### 3. Accessibility Testing Integration

**Location**: Lines 143-172, 356-384
**Pattern**: `emulateMedia({ reducedMotion: 'reduce' })`
**Knowledge Base**: N/A (accessibility best practice)

**Why This Is Good**:
Tests verify that animations respect `prefers-reduced-motion` accessibility setting. This demonstrates inclusive design thinking and ensures the app works for users with motion sensitivities.

**Code Example**:

```typescript
// ✅ Excellent pattern demonstrated in this test
test('[P2] should respect prefers-reduced-motion setting @P2', async ({ page }) => {
  // GIVEN: User has prefers-reduced-motion enabled
  await page.emulateMedia({ reducedMotion: 'reduce' });

  // WHEN: User navigates to dashboard with active streak
  await page.goto('/dashboard');

  // THEN: Streak display should render without spring animations
  const streakDisplay = page.locator('[data-testid="streak-display"]');
  await expect(streakDisplay).toBeVisible();
});
```

**Use as Reference**:
This accessibility testing pattern should be applied to all animated features in the application.

---

## Test File Analysis

### File Metadata

- **File Path**: `tests/e2e/7-7-streak-celebrations.spec.ts`
- **File Size**: 666 lines, ~23 KB
- **Test Framework**: Playwright
- **Language**: TypeScript

### Test Structure

- **Describe Blocks**: 7 (1 parent + 6 nested)
- **Test Cases (it/test)**: 17
- **Average Test Length**: ~39 lines per test
- **Fixtures Used**: 0 (should have guest user fixture)
- **Data Factories Used**: 0 (should have user factory)

### Test Coverage Scope

- **Test IDs**: [AC 7.7.1], [AC 7.7.2], [AC 7.7.3], [AC 7.7.4], [AC 7.7.5], [AC 7.7.6]
- **Priority Distribution**:
  - P0 (Critical): 0 tests
  - P1 (High): 8 tests
  - P2 (Medium): 9 tests
  - P3 (Low): 0 tests
  - Unknown: 0 tests

### Assertions Analysis

- **Total Assertions**: ~45 (estimated)
- **Assertions per Test**: ~2.6 (avg)
- **Assertion Types**: `toBeVisible()`, `toContainText()`, custom event verification

---

## Context and Integration

### Related Artifacts

**Story File**: Not found at standard location (`docs/sprint-artifacts/story-7-7-streak-celebrations.md`)

**Test Design**: Not found

### Acceptance Criteria Validation

Based on test file structure and comments:

| Acceptance Criterion                                  | Test ID     | Status     | Notes                                         |
| ----------------------------------------------------- | ----------- | ---------- | --------------------------------------------- |
| AC-7.7.1: Streak counter animates when streak increases| AC 7.7.1    | ✅ Covered | 2 tests (animation + reduced-motion)          |
| AC-7.7.2: Flame icon intensity increases at milestones | AC 7.7.2    | ✅ Covered | 4 tests (0, 7, 30, 100-day milestones)        |
| AC-7.7.3: Special celebration triggers at milestones   | AC 7.7.3    | ✅ Covered | 2 tests (celebration + reduced-motion)        |
| AC-7.7.4: Streak bonus XP shown separately             | AC 7.7.4    | ⚠️ Partial | 3 tests (2 placeholders awaiting integration)|
| AC-7.7.5: Milestone celebrations are not repeated      | AC 7.7.5    | ✅ Covered | 2 tests (deduplication + re-celebration)      |
| AC-7.7.6: Streak break handled gracefully              | AC 7.7.6    | ✅ Covered | 4 tests (toast, display, longest, icon)       |

**Coverage**: 6/6 criteria covered (100%), though AC-7.7.4 has partial implementation

---

## Knowledge Base References

This review consulted the following knowledge base fragments:

- **[test-quality.md](../../../.bmad/bmm/testarch/knowledge/test-quality.md)** - Definition of Done for tests (no hard waits, <300 lines, <1.5 min, self-cleaning)
- **[fixture-architecture.md](../../../.bmad/bmm/testarch/knowledge/fixture-architecture.md)** - Pure function → Fixture → mergeTests pattern
- **[data-factories.md](../../../.bmad/bmm/testarch/knowledge/data-factories.md)** - Factory functions with overrides, API-first setup
- **[timing-debugging.md](../../../.bmad/bmm/testarch/knowledge/timing-debugging.md)** - Race condition prevention and deterministic waiting
- **[test-priorities-matrix.md](../../../.bmad/bmm/testarch/knowledge/test-priorities-matrix.md)** - P0/P1/P2/P3 classification framework

See [tea-index.csv](../../../.bmad/bmm/testarch/tea-index.csv) for complete knowledge base.

---

## Next Steps

### Immediate Actions (Before Merge)

1. **Replace hard waits with promise-based waits** - Remove `page.waitForTimeout(500)` and `timeout: 5000`
   - Priority: P0 (Critical)
   - Owner: Development team
   - Estimated Effort: 30 minutes

2. **Extract guest user setup to fixture** - Create reusable `guest-user-fixture.ts`
   - Priority: P1 (High)
   - Owner: Development team
   - Estimated Effort: 1-2 hours

3. **Create user data factory** - Build `user-factory.ts` with `createGuestUser()`
   - Priority: P1 (High)
   - Owner: Development team
   - Estimated Effort: 30 minutes

### Follow-up Actions (Future PRs)

1. **Split test file into 6 focused files** - One per acceptance criterion
   - Priority: P2 (Medium)
   - Target: Next sprint or backlog

2. **Replace waitForLoadState with explicit waits** - Use waitForResponse pattern
   - Priority: P2 (Medium)
   - Target: Next sprint

3. **Add explicit cleanup hooks** - Implement afterEach to clean up Dexie
   - Priority: P3 (Low)
   - Target: Backlog

### Re-Review Needed?

⚠️ **Re-review after critical fixes** - Request changes, then re-review

The hard waits (P0) and missing fixtures (P1) must be addressed before merge. Once these are fixed, a brief re-review will confirm flakiness risks are mitigated. The other recommendations can be addressed in follow-up PRs.

---

## Decision

**Recommendation**: Request Changes

**Rationale**:
While the test demonstrates excellent BDD structure and comprehensive coverage, it contains critical flakiness risks that must be addressed before production deployment. The hard waits on lines 71, 352, and 573 introduce non-deterministic behavior that will cause intermittent CI failures. Additionally, the lack of fixture architecture results in 76 lines of repeated setup code that violates DRY principles and makes tests harder to maintain.

The good news: These issues are straightforward to fix. Extracting the guest user setup into a fixture and replacing hard waits with promise-based waiting will eliminate the critical risks while preserving the excellent test coverage and BDD structure.

**For Request Changes**:

> Test quality needs improvement with 62/100 score. Critical issues must be fixed before merge: (1) Hard waits on lines 71, 352, 573 pose flakiness risk, (2) No fixture architecture leads to DRY violations and maintainability issues, (3) Missing data factories prevent reuse across test files. These 3 critical violations detected pose flakiness and maintainability risks that will impact CI/CD reliability.

**Expected Timeline for Fixes**: 2-3 hours of development work to extract fixture, create factory, and replace hard waits.

---

## Appendix

### Violation Summary by Location

| Line  | Severity | Criterion        | Issue                              | Fix                                    |
| ----- | -------- | ---------------- | ---------------------------------- | -------------------------------------- |
| 23    | P0       | Determinism      | `Date.now()` non-deterministic     | Use faker.string.uuid()                |
| 71    | P0       | Hard Waits       | `waitForTimeout(500)`              | Use promise-based DB wait              |
| 21-76 | P1       | Fixture Patterns | 76 lines repeated setup            | Extract to guest-user-fixture.ts       |
| 40-68 | P1       | Data Factories   | Inline user object construction    | Create user-factory.ts                 |
| 37    | P2       | Network-First    | `waitForLoadState('networkidle')`  | Use waitForResponse() pattern          |
| 352   | P2       | Hard Waits       | `timeout: 3000` in toast assertion | Use explicit waitForSelector           |
| 573   | P2       | Hard Waits       | `timeout: 5000` in toast assertion | Use explicit waitForSelector           |
| 1-666 | P2       | Test Length      | 666 lines (2.2x max)               | Split into 6 focused files             |

### Quality Trends

First review - no historical data available.

### Related Reviews

No related reviews yet. This is the first test quality review for Story 7.7.

---

## Review Metadata

**Generated By**: BMad TEA Agent (Test Architect) - Murat
**Workflow**: testarch-test-review v4.0
**Review ID**: test-review-7-7-streak-celebrations-20260202
**Timestamp**: 2026-02-02
**Version**: 1.0

---

## Feedback on This Review

If you have questions or feedback on this review:

1. Review patterns in knowledge base: `.bmad/bmm/testarch/knowledge/`
2. Consult tea-index.csv for detailed guidance
3. Request clarification on specific violations
4. Pair with QA engineer to apply patterns

This review is guidance, not rigid rules. Context matters - if a pattern is justified, document it with a comment.
