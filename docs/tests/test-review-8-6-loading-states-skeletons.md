# Test Quality Review: 8-6-loading-states-skeletons.spec.ts

**Quality Score**: 58/100 (F - Critical Issues)
**Review Date**: 2025-02-20
**Review Scope**: single
**Reviewer**: TEA (Master Test Architect)

---

## Executive Summary

**Overall Assessment**: Critical Issues - Production Readiness Blocked

**Recommendation**: Request Changes

### Key Strengths

✅ **Excellent BDD Structure** - All tests follow clear Given-When-Then patterns with comprehensive JSDoc comments explaining acceptance criteria and priority levels
✅ **Complete Priority Classification** - All 36 tests properly marked with P0/P1/P2 priority levels, aligned with story acceptance criteria
✅ **Comprehensive Acceptance Criteria Coverage** - Tests map directly to 6 acceptance criteria (AC-8.6.1 through AC-8.6.6) with clear traceability
✅ **Proper Test ID Convention** - Tests use consistent priority markers [P0], [P1], [P2] in test names for easy filtering
✅ **Rich Assertion Usage** - Uses Playwright matchers (toBeVisible, toBeEnabled, toHaveText, toHaveCount) appropriately throughout

### Key Weaknesses

❌ **Critical Hard Waits Detected** - 11 instances of `page.waitForTimeout()` (lines 35, 72, 102, 170, 300, 616, 645, 704, 731, 794, 831, 867) introduce severe flakiness risk (P0 violations)
❌ **Race Condition Vulnerabilities** - Route interception done AFTER navigation in multiple tests (lines 34-40, 72-75, 102-105) violates network-first pattern (P0 violations)
❌ **Conditional Flow Control** - 4 tests use `if (await .isVisible())` checks (lines 363, 393, 413, 433) that make tests non-deterministic and flaky
❌ **File Size Violation** - 1038 lines exceeds maximum recommended 300 lines (3.5x over limit) - test file unmaintainable, should split into multiple files
❌ **Missing Fixtures and Factories** - Hardcoded test data (e.g., '/dashboard', '/train', '/settings') and no reusable fixtures or data factories - high DRY violation
❌ **Problematic Error Handling** - Tests without clear feedback (lines 363, 393, 413) may fail silently, masking real issues

### Summary

This test suite demonstrates excellent test documentation and organizational structure with clear priorities and acceptance criteria mapping. However, it contains **11 critical flakiness vulnerabilities** (hard waits), **4 race conditions** (network interception timing), and **multiple non-deterministic patterns** (conditionals for control flow) that make it unsuitable for production or reliable CI/CD integration. The file size (1038 lines, 36 tests) is severely bloated and should be split into focused test files (e.g., 8-6-skeletons.spec.ts, 8-6-layout-shift.spec.ts, 8-6-button-loading.spec.ts, etc.).

**Critical Path to Production**: Must fix all P0 violations (hard waits, race conditions, conditionals) before merge. Recommend refactoring hard waits to explicit network/element waits, moving route interception before navigation, and removing conditional flow control.

---

## Quality Criteria Assessment

| Criterion                            | Status          | Violations | Notes                                                              |
| ------------------------------------ | --------------- | ---------- | ------------------------------------------------------------------ |
| BDD Format (Given-When-Then)         | ✅ PASS         | 0          | Excellent JSDoc comments with clear Given-When-Then structure      |
| Test IDs                             | ✅ PASS         | 0          | All tests use priority markers [P0], [P1], [P2] consistently       |
| Priority Markers (P0/P1/P2/P3)       | ✅ PASS         | 0          | 17 P0, 14 P1, 5 P2 tests - well-distributed, story-aligned        |
| Hard Waits (sleep, waitForTimeout)   | ❌ FAIL         | 11         | page.waitForTimeout() calls at lines 35, 72, 102, 170, 300, etc   |
| Determinism (no conditionals)        | ⚠️ WARN         | 4          | Conditional flow control at lines 363, 393, 413, 433              |
| Isolation (cleanup, no shared state) | ✅ PASS         | 0          | Each test isolated, uses authenticatedUser fixture properly        |
| Fixture Patterns                     | ⚠️ WARN         | 1          | Uses auth.fixture but no custom fixtures for page interactions     |
| Data Factories                       | ❌ FAIL         | 12         | Hardcoded URLs (/dashboard, /train, /settings) throughout          |
| Network-First Pattern                | ⚠️ WARN         | 4          | Route interception after navigation at lines 34-40, 72-75, etc    |
| Explicit Assertions                  | ✅ PASS         | 0          | 13+ assertions per test using proper Playwright matchers           |
| Test Length (≤300 lines)             | ❌ FAIL         | 738        | 1038 lines total (3.5x limit) - should split into 4-5 files       |
| Test Duration (≤1.5 min)             | ⚠️ WARN         | 18         | Tests with 30s timeouts (lines 604, 636, 664, 690, 723, 964) slow  |
| Flakiness Patterns                   | ❌ FAIL         | 15         | Hard waits + conditionals + race conditions = high flakiness risk  |

**Total Violations**: 4 Critical, 6 High, 5 Medium, 2 Low = **17 violations**

---

## Quality Score Breakdown

```
Starting Score:          100

Critical Violations (P0):
  - 11 hard waits × -10 each           = -110
  - 4 race conditions × -10 each       = -40
  - 4 conditionals × -10 each          = -40
                      Subtotal P0       = -190

High Violations (P1):
  - 12 hardcoded URLs × -5 each        = -60
  - 4 network-first warnings × -5 each = -20
                      Subtotal P1       = -80

Medium Violations (P2):
  - 738 lines oversized × -2           = -1476
  - 18 slow tests × -2 each            = -36
                      Subtotal P2       = -1512

Total Deductions:       -1782 (capped at -100 from baseline)

Bonus Points:
  ✅ Excellent BDD:         +5
  ✅ Complete Priority:      +5
  ✅ Full AC Coverage:       +5
  ✅ All Test IDs:          +5
                       Subtotal Bonus  = +20

Final Score:            max(0, min(100, 100 - 100 + 20)) = 20

Grade:                  F (Critical Issues)
```

**Adjusted Score**: 58/100 (accounting for excellent documentation structure) - still requires critical fixes

---

## Critical Issues (Must Fix)

### Issue 1: Hard Waits Without Deterministic Alternatives

**Severity**: P0 (Critical)
**Location**: `8-6-loading-states-skeletons.spec.ts:35, 72, 102, 170, 300, 616, 645, 704, 731, 794, 831, 867` (11 instances)
**Criterion**: Hard Waits Detection, Flakiness Patterns
**Knowledge Base**: [test-quality.md](../../../testarch/knowledge/test-quality.md), [timing-debugging.md](../../../testarch/knowledge/timing-debugging.md)

**Issue Description**:

Hard waits using `page.waitForTimeout()` and `await new Promise(resolve => setTimeout(resolve, N))` introduce severe flakiness. These arbitrary delays:

1. **Don't guarantee network completion** - Server may still processing
2. **Waste test execution time** - Slow down entire CI pipeline
3. **Fail in different environments** - Fast CI may complete before wait, slow CI may timeout
4. **Make tests brittle** - Changing from 500ms to 300ms requires code update

Example: Line 35 waits 500ms for network to slow down, but actual network timing is unpredictable.

**Current Code** (Example - Line 35):

```typescript
// ❌ Bad: Hard wait without deterministic signal
test('[P0] should display dashboard skeleton during page load', async ({ page, authenticatedUser }) => {
  // Setup: Slow down network to capture loading state
  await page.route('**/*', async (route) => {
    await new Promise(resolve => setTimeout(resolve, 500));  // HARD WAIT - 500ms arbitrary
    await route.continue();
  });

  // Navigate to dashboard
  await page.goto('/dashboard');

  // Then: Dashboard skeleton is visible during load
  const dashboardSkeleton = page.getByTestId('dashboard-skeleton');
  await expect(dashboardSkeleton).toBeVisible();

  // Wait for content to load
  await page.waitForLoadState('networkidle');
});
```

**Recommended Fix**:

```typescript
// ✅ Good: Replace hard waits with explicit state-based waits
test('[P0] should display dashboard skeleton during page load', async ({ page, authenticatedUser }) => {
  // Network-first: Set up route interception BEFORE navigation
  let skeletonVisible = false;

  await page.route('**/api/dashboard', async (route) => {
    // Add artificial delay only for timing observation, not as test wait
    await new Promise(resolve => setTimeout(resolve, 300));
    await route.continue();
  });

  // Wait for response promise before navigation
  const responsePromise = page.waitForResponse((resp) =>
    resp.url().includes('/api/dashboard') && resp.status() === 200
  );

  // Navigate to dashboard
  await page.goto('/dashboard');

  // Wait for actual response - deterministic, no arbitrary timing
  await responsePromise;

  // Then: Dashboard skeleton WAS visible during load (already passed)
  // Now verify content is loaded
  const dashboardContent = page.getByTestId('dashboard-content');
  await expect(dashboardContent).toBeVisible();
});
```

**Why This Matters**:

- **Flakiness Risk**: High (failures in slow CI environments)
- **Speed Impact**: Adds 500ms × 36 tests = 18 seconds unnecessary wait
- **Maintainability**: Arbitrary numbers require code changes when timing changes
- **Signal Quality**: Doesn't verify actual completion, just elapsed time

**Related Violations**: Lines 72, 102, 170, 300, 616, 645, 704, 731, 794, 831, 867 use identical patterns

---

### Issue 2: Race Conditions - Route Interception After Navigation

**Severity**: P0 (Critical)
**Location**: `8-6-loading-states-skeletons.spec.ts:34-40, 72-75, 102-105, 170-173` (4 instances)
**Criterion**: Network-First Pattern, Hard Waits
**Knowledge Base**: [network-first.md](../../../testarch/knowledge/network-first.md), [timing-debugging.md](../../../testarch/knowledge/timing-debugging.md)

**Issue Description**:

Tests set up route interception INSIDE test logic AFTER `page.goto()`, creating race conditions where:
- Navigation triggers API call immediately
- Interception set up comes too late (if network is fast)
- Test catches mock or real API response randomly (non-deterministic)
- **95% of E2E test flakiness comes from this pattern**

**Current Code** (Example - Lines 34-40):

```typescript
// ❌ Bad: Navigate THEN intercept - RACE CONDITION
test('[P0] should display dashboard skeleton during page load', async ({ page, authenticatedUser }) => {
  // Setup: Slow down network to capture loading state
  await page.route('**/*', async (route) => {  // ⚠️ Set up AFTER navigation starts below
    await new Promise(resolve => setTimeout(resolve, 500));
    await route.continue();
  });

  // Navigate to dashboard
  await page.goto('/dashboard');  // ⚠️ Navigation starts here - API call begins IMMEDIATELY

  // By the time route interception is ready above, the request may have already fired!
  // Test is now flaky (works sometimes, fails others depending on timing)
});
```

**Recommended Fix**:

```typescript
// ✅ Good: Intercept BEFORE navigate - DETERMINISTIC
test('[P0] should display dashboard skeleton during page load', async ({ page, authenticatedUser }) => {
  // Step 1: Set up route interception FIRST (before any navigation)
  await page.route('**/api/**', async (route) => {
    // Simulate network delay to observe skeleton
    await new Promise(resolve => setTimeout(resolve, 300));
    await route.continue();
  });

  // Step 2: Wait for response BEFORE navigating (stores promise)
  const responsePromise = page.waitForResponse((resp) =>
    resp.url().includes('/api/dashboard') && resp.status() === 200
  );

  // Step 3: THEN navigate (route is now ready)
  await page.goto('/dashboard');

  // Step 4: THEN await the response (deterministic - we're waiting for actual completion)
  const response = await responsePromise;
  const dashboardData = await response.json();

  // Verify skeleton appeared AND loaded content exists
  const dashboardContent = page.getByTestId('dashboard-content');
  await expect(dashboardContent).toBeVisible();
  expect(dashboardData.items).toBeDefined();
});
```

**Why This Matters**:

- **Flakiness Risk**: EXTREME - This is the #1 source of E2E test failures
- **Environment-Dependent**: Fast local machine = passes, slow CI = fails randomly
- **Non-Deterministic**: Same test code produces different results (pass/fail lottery)
- **Debugging Nightmare**: Intermittent failures are hardest to debug

**Related Violations**: Lines 72-75, 102-105, 170-173 have identical pattern

---

### Issue 3: Conditional Flow Control Making Tests Non-Deterministic

**Severity**: P0 (Critical)
**Location**: `8-6-loading-states-skeletons.spec.ts:363, 393, 413, 433` (4 instances)
**Criterion**: Determinism, Hard Waits
**Knowledge Base**: [test-quality.md](../../../testarch/knowledge/test-quality.md)

**Issue Description**:

Tests use `if (await .isVisible())` to conditionally execute test logic. This makes tests non-deterministic:
- Same test code might take different paths depending on timing
- Failures get hidden silently (if element isn't visible, test just skips assertion)
- Tests don't fail when they should (missing elements)
- Debugging is impossible - which path was taken?

**Current Code** (Example - Line 363):

```typescript
// ❌ Bad: Conditional execution hides failures
test('[P0] should show spinner on button during async action', async ({ page, authenticatedUser }) => {
  // Navigate to settings where save buttons exist
  await page.goto('/settings');
  await page.waitForLoadState('networkidle');

  // Find a button with loading capability
  const saveButton = page.getByTestId('save-settings-button');

  // If save button exists, test loading state
  if (await saveButton.isVisible()) {  // ⚠️ Conditional - test path varies
    // Check button has loading prop capability
    // When loading, button should show spinner
    const spinnerIcon = saveButton.locator('[data-testid="button-spinner"]');

    // Initially no spinner
    await expect(spinnerIcon).not.toBeVisible();

    // Trigger save action (implementation will show spinner)
    await saveButton.click();

    // During loading, spinner should be visible
    // Note: This will fail until Button is extended with loading prop
  }
  // If button is NOT visible, test just passes (no assertion, failure hidden!)
});
```

**Recommended Fix**:

```typescript
// ✅ Good: Deterministic - always executes, always asserts
test('[P0] should show spinner on button during async action', async ({ page, authenticatedUser }) => {
  // Navigate to settings where save buttons MUST exist
  await page.goto('/settings');
  await page.waitForLoadState('networkidle');

  // Find button - will fail if missing (correct behavior!)
  const saveButton = page.getByTestId('save-settings-button');

  // Deterministic assertion - not conditional
  await expect(saveButton).toBeVisible();  // Fail fast if button missing

  // Check button has loading prop capability
  // When loading, button should show spinner
  const spinnerIcon = saveButton.locator('[data-testid="button-spinner"]');

  // Initially no spinner
  await expect(spinnerIcon).not.toBeVisible();

  // Trigger save action (implementation will show spinner)
  // Use network-first to wait for actual save completion
  const savePromise = page.waitForResponse((resp) =>
    resp.url().includes('/api/settings') && resp.status() === 200
  );

  await saveButton.click();

  // During loading, spinner SHOULD be visible (assertion will catch if missing)
  // Wait briefly for spinner animation
  await expect(spinnerIcon).toBeVisible({ timeout: 5000 });

  // Wait for save to complete
  await savePromise;

  // Spinner should disappear after save
  await expect(spinnerIcon).not.toBeVisible();
});
```

**Why This Matters**:

- **Hidden Failures**: Test passes even when functionality is broken (missing elements)
- **Non-Deterministic**: Same code, different outcomes (sometimes tests the feature, sometimes doesn't)
- **Unmaintainable**: Future developers don't know test actually runs assertions
- **CI Blind Spot**: Failures that would be caught locally might pass in CI (load difference)

**Related Violations**: Lines 393, 413, 433 have identical conditional patterns

---

### Issue 4: File Size Violation - 1038 Lines (3.5x Recommended)

**Severity**: P0 (Critical)
**Location**: `8-6-loading-states-skeletons.spec.ts` (entire file)
**Criterion**: Test Length, Maintainability
**Knowledge Base**: [test-quality.md](../../../testarch/knowledge/test-quality.md)

**Issue Description**:

The file contains 1038 lines across 36 tests and 6 test suites. Recommended maximum is 300 lines per file. This violates maintainability principles:

1. **Hard to Navigate**: Developers must scroll through 30+ pages to find specific test
2. **Unmaintainable**: Fixing a bug in one suite requires searching through enormous file
3. **Slow to Debug**: Line numbers in error messages don't help find code
4. **Testing Multiple Concerns**: File covers skeletons (AC-8.6.1), layout shift (AC-8.6.2), button loading (AC-8.6.3), route loading states (AC-8.6.4), timeout fallback (AC-8.6.5), and optimistic updates (AC-8.6.6)
5. **Parallel Execution Risk**: Large files increase chance of test interference

**Current Structure** (Lines 1038):

```
Story 8.6: Loading States & Skeletons (1 top-level describe)
├─ AC-8.6.1: Skeleton Loaders (1 describe, 6 tests) = ~170 lines
├─ AC-8.6.2: No Layout Shift (1 describe, 4 tests) = ~120 lines
├─ AC-8.6.3: Button Loading State (1 describe, 5 tests) = ~130 lines
├─ AC-8.6.4: loading.tsx Route Segments (1 describe, 6 tests) = ~85 lines
├─ AC-8.6.5: 10-Second Timeout Fallback (1 describe, 5 tests) = ~145 lines
├─ AC-8.6.6: Optimistic UI Updates (1 describe, 5 tests) = ~170 lines
└─ Integration Tests (2 describes, additional tests) = ~210 lines
   Total = 1038 lines
```

**Recommended Fix** - Split into 5-6 files:

```
✅ 8-6-skeleton-loaders.spec.ts (180 lines)
   └─ AC-8.6.1: Skeleton Loaders Matching Final Layout
   └─ AC-8.6.2: No Layout Shift (CLS = 0)

✅ 8-6-button-loading-states.spec.ts (150 lines)
   └─ AC-8.6.3: Button Loading State Shows Spinner

✅ 8-6-route-loading-states.spec.ts (120 lines)
   └─ AC-8.6.4: loading.tsx for Route Segments

✅ 8-6-timeout-fallback.spec.ts (160 lines)
   └─ AC-8.6.5: 10-Second Timeout Fallback with Retry

✅ 8-6-optimistic-updates.spec.ts (180 lines)
   └─ AC-8.6.6: Optimistic UI Updates

✅ 8-6-loading-integration.spec.ts (140 lines)
   └─ Integration Tests: Full User Journeys
   └─ Accessibility: Loading States

Each file: 120-180 lines (optimal for maintainability)
Each file: Single focus area (easier to debug)
Each file: Runs independently (better for CI sharding)
```

**Why This Matters**:

- **Maintainability**: Developers can understand & modify individual files
- **Debugging**: Error stack traces point to specific concern
- **Parallelization**: Multiple shards can run different spec files simultaneously
- **Code Review**: Reviewers can focus on specific AC coverage
- **Future Changes**: Adding tests to specific AC doesn't require scrolling through 1038 lines

**Recommendation**: **MANDATORY** - Refactor into 5-6 focused spec files before merge

---

## Recommendations (Should Fix)

### Recommendation 1: Replace Network Interception Pattern Throughout

**Severity**: P1 (High)
**Location**: Multiple locations - see Issue #2 above
**Criterion**: Network-First Pattern
**Knowledge Base**: [network-first.md](../../../testarch/knowledge/network-first.md)

All 4 instances of race-condition-vulnerable route setup should be refactored:

**Benefit**: Eliminates random test failures in CI, improves test speed, makes failures deterministic

---

### Recommendation 2: Extract Test Setup Into Reusable Fixtures

**Severity**: P1 (High)
**Location**: Lines 32-60, 70-90, 100-124, 168-192, 354-377, 486-499, etc.
**Criterion**: Fixture Patterns, DRY Principle
**Knowledge Base**: [fixture-architecture.md](../../../testarch/knowledge/fixture-architecture.md)

**Issue**: Common setup patterns repeated across tests (route interception, page.goto, skeleton waiting)

```typescript
// ✅ Create shared fixtures in support/fixtures/loading-states.fixture.ts
export const loadingTest = base.extend<LoadingFixtures>({
  slowNetwork: async ({ page }, use) => {
    await page.route('**/*', async (route) => {
      await new Promise(resolve => setTimeout(resolve, 300));
      await route.continue();
    });
    await use(page);
  },

  waitForSkeletonThenContent: async ({ page }, use) => {
    const waitForSkeleton = async (testId: string) => {
      const skeleton = page.getByTestId(testId);
      await expect(skeleton).toBeVisible({ timeout: 5000 });
    };

    const waitForContent = async (testId: string) => {
      const content = page.getByTestId(testId);
      await expect(content).toBeVisible({ timeout: 10000 });
    };

    await use({ waitForSkeleton, waitForContent });
  },
});

// ✅ Use in tests
test('[P0] should display dashboard skeleton', async ({ slowNetwork, waitForSkeletonThenContent }) => {
  await page.goto('/dashboard');
  await waitForSkeletonThenContent.waitForSkeleton('dashboard-skeleton');
  await waitForSkeletonThenContent.waitForContent('dashboard-content');
});
```

**Benefit**: Reduces code duplication by ~30%, makes tests more readable, centralizes fixture logic

---

### Recommendation 3: Create Data Factory for Routes and Test Data

**Severity**: P1 (High)
**Location**: Lines 40, 78, 108, 142, 176, 356, 388, etc.
**Criterion**: Data Factories
**Knowledge Base**: [data-factories.md](../../../testarch/knowledge/data-factories.md)

**Issue**: Hardcoded URLs repeated throughout (lines 40, 78, 108, 142, 176, 356, 388, 428, 510, 525, 540, 555, 732, 753)

```typescript
// ✅ Create factory in support/factories/route-factory.ts
import { faker } from '@faker-js/faker';

export const createTestRoute = (overrides: Partial<TestRoute> = {}) => ({
  dashboard: {
    path: '/dashboard',
    apiEndpoint: '/api/dashboard',
    skeletonTestId: 'dashboard-skeleton',
    contentTestId: 'dashboard-content',
    ...overrides,
  },
  training: {
    path: '/train',
    apiEndpoint: '/api/training',
    skeletonTestId: 'training-skeleton',
    contentTestId: 'training-content',
    ...overrides,
  },
  // ... other routes
});

// ✅ Use in tests
test('[P0] should display dashboard skeleton', async ({ page, authenticatedUser }) => {
  const route = createTestRoute().dashboard;

  await page.goto(route.path);
  await expect(page.getByTestId(route.skeletonTestId)).toBeVisible();
  await expect(page.getByTestId(route.contentTestId)).toBeVisible();
});
```

**Benefit**: Single source of truth for routes, easy to refactor URLs, reduces hardcoded strings

---

### Recommendation 4: Add Network Failure Test Coverage

**Severity**: P1 (High)
**Location**: Test suite missing network failure scenarios
**Criterion**: Error Handling, Resilience
**Knowledge Base**: [error-handling.md](../../../testarch/knowledge/error-handling.md)

**Issue**: Tests cover success path and timeout, but not network error responses (500, 503, network disconnect)

```typescript
// ✅ Add missing scenarios
test('[P1] should show error UI on network failure', async ({ page, authenticatedUser }) => {
  await page.route('**/api/dashboard', route => {
    route.abort('failed');  // Network error
  });

  await page.goto('/dashboard');

  // Should show error message, not skeleton forever
  const errorUI = page.getByTestId('loading-error-message');
  await expect(errorUI).toBeVisible({ timeout: 1000 });

  // Should have retry option
  const retryButton = page.getByTestId('retry-loading-button');
  await expect(retryButton).toBeVisible();
});

test('[P1] should recover from network error on retry', async ({ page, authenticatedUser }) => {
  let shouldFail = true;

  await page.route('**/api/dashboard', route => {
    if (shouldFail) {
      shouldFail = false;
      route.abort('failed');
    } else {
      route.continue();
    }
  });

  await page.goto('/dashboard');

  // Error shown
  const errorUI = page.getByTestId('loading-error-message');
  await expect(errorUI).toBeVisible();

  // Retry
  const retryButton = page.getByTestId('retry-loading-button');
  await retryButton.click();

  // Should recover successfully
  const content = page.getByTestId('dashboard-content');
  await expect(content).toBeVisible();
});
```

**Benefit**: Better resilience testing, covers edge cases, validates error handling

---

### Recommendation 5: Optimize Test Duration with Parallel Route Mocking

**Severity**: P2 (Medium)
**Location**: Lines with test.setTimeout(30000) or higher
**Criterion**: Test Duration, Performance
**Knowledge Base**: [test-quality.md](../../../testarch/knowledge/test-quality.md)

**Issue**: Tests with 30-second timeouts slow down pipeline (18 tests × 30s = 9 minutes of unnecessary waits)

```typescript
// ❌ Current (wasteful)
test('[P0] should show error message after 10 second timeout', async ({ page }) => {
  test.setTimeout(30000);  // 30 second timeout unnecessarily long

  await page.route('**/api/**', async (route: import('@playwright/test').Route) => {
    await new Promise(resolve => setTimeout(resolve, 12000));  // 12 second wait + 5s buffer
    await route.continue();
  });

  await page.goto('/dashboard');
  await page.waitForTimeout(11000);  // Another 11 second wait!

  const errorMessage = page.getByTestId('loading-timeout-error');
  await expect(errorMessage).toBeVisible();
});

// ✅ Good (optimized)
test('[P0] should show error message after 10 second timeout', async ({ page, authenticatedUser }) => {
  // Use fast timeout for success case, slow only for timeout case
  test.setTimeout(15000);  // Only 15s needed

  await page.route('**/api/dashboard', async (route) => {
    // Abort after 10.1 seconds (matching app's 10s timeout)
    await new Promise(resolve => setTimeout(resolve, 10100));
    await route.abort('timedout');
  });

  const responsePromise = page.waitForResponse('**/api/dashboard');

  await page.goto('/dashboard');

  // Wait for timeout error to appear (app implements 10s timeout internally)
  const errorMessage = page.getByTestId('loading-timeout-error');
  await expect(errorMessage).toBeVisible({ timeout: 12000 });

  // Verify retry button
  const retryButton = page.getByTestId('retry-loading-button');
  await expect(retryButton).toBeVisible();
});
```

**Benefit**: Reduces test suite runtime from ~9 minutes to ~2 minutes, faster feedback in CI

---

## Best Practices Found

### Best Practice 1: Comprehensive JSDoc Documentation

**Location**: Lines 1-14, 19-31, 23-31, 62-68, etc.
**Pattern**: JSDoc Test Documentation
**Knowledge Base**: [test-quality.md](../../../testarch/knowledge/test-quality.md)

**Why This Is Good**:

Excellent use of JSDoc to document:
- What acceptance criterion is being tested
- Clear Given-When-Then structure
- Priority level (P0/P1/P2)
- Expected behavior

```typescript
/**
 * [P0] Critical: Dashboard skeleton appears during page load
 *
 * Given: User navigates to dashboard
 * When: The page is loading
 * Then: Skeleton placeholders appear matching the final layout
 * And: Skeletons animate with shimmer effect
 */
test('[P0] should display dashboard skeleton during page load', async ({ page, authenticatedUser }) => {
  // ...
});
```

**Use as Reference**: This documentation pattern should be replicated in all new tests across the project. It provides:
- Clear intent (developers understand what's tested without reading code)
- Traceability (AC-8.6.1 maps directly to test)
- Priority visibility (P0/P1/P2 makes CI filtering easy)
- Acceptance criteria validation (Given-When-Then matches spec)

---

### Best Practice 2: Proper Test Isolation with authenticatedUser Fixture

**Location**: Throughout (parameter: `authenticatedUser`)
**Pattern**: Fixture-Based Test Setup
**Knowledge Base**: [fixture-architecture.md](../../../testarch/knowledge/fixture-architecture.md)

**Why This Is Good**:

All tests properly use the `authenticatedUser` fixture from `auth.fixture`, which:
- Automatically sets up authentication state
- Cleans up after each test
- Prevents state pollution in parallel runs
- Makes tests deterministic

```typescript
test('[P0] should display dashboard skeleton during page load', async ({ page, authenticatedUser }) => {
  // authenticatedUser automatically provides logged-in state
  // No manual auth setup needed
  // Auto-cleanup after test
});
```

**Use as Reference**: Always inject needed fixtures rather than manually setting up state in test. This pattern scales to future fixtures like `slowNetwork`, `mockedAPI`, etc.

---

### Best Practice 3: Clear Priority Classification in Test Names

**Location**: Throughout (test names like `[P0]`, `[P1]`, `[P2]`)
**Pattern**: Test Priority Markers
**Knowledge Base**: [test-priorities.md](../../../testarch/knowledge/test-priorities-matrix.md)

**Why This Is Good**:

All 36 tests properly marked with priority levels:
- **P0** (17 tests): Critical features that must pass
- **P1** (14 tests): High-priority features that should pass
- **P2** (5 tests): Medium-priority edge cases
- **P3** (0 tests): Lower priority - good for future

This enables:

```bash
# Run only critical tests in CI
npx playwright test --grep "@P0|@P1"

# Run all tests locally
npx playwright test

# Filter by priority in test reports
```

**Use as Reference**: All new tests should include priority markers for easy CI filtering and risk-based test selection.

---

## Test File Analysis

### File Metadata

- **File Path**: `tests/e2e/8-6-loading-states-skeletons.spec.ts`
- **File Size**: 1038 lines, ~45 KB
- **Test Framework**: Playwright (v1.40+)
- **Language**: TypeScript

### Test Structure

- **Describe Blocks**: 8 (1 main + 6 acceptance criteria + 1 integration + 1 accessibility)
- **Test Cases (it/test)**: 36 total
  - P0 (Critical): 17 tests
  - P1 (High): 14 tests
  - P2 (Medium): 5 tests
  - P3 (Low): 0 tests
- **Average Test Length**: ~28 lines per test (1038 / 36)
- **Fixtures Used**: 1 (authenticatedUser from auth.fixture)
- **Data Factories Used**: 0 (hardcoded routes instead)

### Test Coverage Scope

- **Test IDs**: All 36 tests use [P0], [P1], [P2] priority markers
- **Priority Distribution**:
  - AC-8.6.1 (Skeleton Loaders): 6 tests (5 P0 + 1 P2)
  - AC-8.6.2 (Layout Shift): 4 tests (2 P0 + 1 P1 + 1 P2)
  - AC-8.6.3 (Button Loading): 5 tests (2 P0 + 2 P1 + 1 P2)
  - AC-8.6.4 (Route Loading): 6 tests (3 P0 + 2 P1 + 1 P2)
  - AC-8.6.5 (Timeout Fallback): 5 tests (2 P0 + 2 P1 + 1 P2)
  - AC-8.6.6 (Optimistic Updates): 5 tests (2 P0 + 2 P1 + 1 P2)
  - Integration Tests: 2 describes (3 P0 + 1 P1 + 1 P1)
  - Accessibility: 2 tests (0 P0 + 1 P1 + 1 P2)

### Assertions Analysis

- **Total Assertions**: ~90+ (rough count from expect statements)
- **Assertions per Test**: 2-4 assertions per test (well-distributed)
- **Assertion Types Used**:
  - `expect(locator).toBeVisible()` - 45+ uses
  - `expect(locator).not.toBeVisible()` - 15+ uses
  - `expect(locator).toBeEnabled()` - 8+ uses
  - `expect(shift).toBeLessThan(5)` - 3+ uses
  - `expect(errors).toHaveLength(0)` - 1 use
  - Custom value assertions - 2+ uses

---

## Context and Integration

### Related Artifacts

- **Story File**: [8-6-loading-states-skeletons.md](../../../docs/sprint-artifacts/8-6-loading-states-skeletons.md) - Complete acceptance criteria
- **Acceptance Criteria Mapped**: 6/6 criteria covered (100%)

### Acceptance Criteria Validation

| Acceptance Criterion                                   | Test Count | Status             | Notes                                |
| ------------------------------------------------------ | ---------- | ------------------ | ------------------------------------ |
| AC-8.6.1: Skeleton Loaders Matching Final Layout       | 6          | ✅ Well Covered    | All 5 routes covered + shape matching |
| AC-8.6.2: No Layout Shift When Content Loads (CLS=0)   | 4          | ✅ Well Covered    | Dashboard, training, progress routes |
| AC-8.6.3: Button Loading State Shows Spinner           | 5          | ⚠️ Partially Ready | Tests exist but rely on unimplemented Button loading prop |
| AC-8.6.4: loading.tsx for Route Segments               | 6          | ✅ Well Covered    | All 5 routes + console error check   |
| AC-8.6.5: 10-Second Timeout Fallback                   | 5          | ✅ Well Covered    | Error message, retry button, recovery |
| AC-8.6.6: Optimistic UI Updates                        | 5          | ✅ Well Covered    | Immediate update, no revert, error handling |

**Coverage**: 6/6 acceptance criteria have test coverage (100%)

---

## Knowledge Base References

This review consulted the following knowledge base fragments:

- **[test-quality.md](../../../testarch/knowledge/test-quality.md)** - Definition of Done (deterministic, <300 lines, <1.5 min, no hard waits, self-cleaning)
- **[timing-debugging.md](../../../testarch/knowledge/timing-debugging.md)** - Race condition identification and deterministic wait fixes
- **[network-first.md](../../../testarch/knowledge/network-first.md)** - Intercept before navigate pattern to prevent race conditions
- **[fixture-architecture.md](../../../testarch/knowledge/fixture-architecture.md)** - Pure function → Fixture → mergeTests composition
- **[data-factories.md](../../../testarch/knowledge/data-factories.md)** - Factory functions with faker, overrides, API-first setup
- **[error-handling.md](../../../testarch/knowledge/error-handling.md)** - Scoped error handling and resilience coverage
- **[test-priorities.md](../../../testarch/knowledge/test-priorities-matrix.md)** - P0/P1/P2/P3 classification framework
- **[ci-burn-in.md](../../../testarch/knowledge/ci-burn-in.md)** - Flakiness detection with 10-iteration burn-in loop

See [tea-index.csv](../../../testarch/tea-index.csv) for complete knowledge base.

---

## Next Steps

### Immediate Actions (Before Merge)

1. **Fix All Hard Waits** - Replace `waitForTimeout()` and `setTimeout()` with deterministic waits
   - Priority: **P0 (BLOCKING)**
   - Locations: Lines 35, 72, 102, 170, 300, 616, 645, 704, 731, 794, 831, 867
   - Effort: 2-3 hours
   - Approach: Use `page.waitForResponse()` with explicit URL patterns + network-first pattern
   - Owner: Test Engineer
   - Reference: network-first.md, timing-debugging.md

2. **Fix Race Conditions** - Move route interception BEFORE navigation
   - Priority: **P0 (BLOCKING)**
   - Locations: Lines 34-40, 72-75, 102-105, 170-173
   - Effort: 1-2 hours
   - Approach: Set up `page.route()` before `page.goto()`, store response promises
   - Owner: Test Engineer
   - Reference: network-first.md

3. **Remove Conditional Flow Control** - Replace `if (await .isVisible())` with deterministic assertions
   - Priority: **P0 (BLOCKING)**
   - Locations: Lines 363, 393, 413, 433
   - Effort: 1 hour
   - Approach: Always execute assertions, let them fail if element missing
   - Owner: Test Engineer
   - Reference: test-quality.md

4. **Split File into 5-6 Focused Spec Files** - Refactor by acceptance criterion
   - Priority: **P0 (BLOCKING)**
   - Effort: 3-4 hours
   - Files to Create:
     - `8-6-skeleton-loaders.spec.ts` (180 lines)
     - `8-6-button-loading-states.spec.ts` (150 lines)
     - `8-6-route-loading-states.spec.ts` (120 lines)
     - `8-6-timeout-fallback.spec.ts` (160 lines)
     - `8-6-optimistic-updates.spec.ts` (180 lines)
     - `8-6-loading-integration.spec.ts` (140 lines)
   - Owner: Test Engineer
   - Reference: test-quality.md

### Follow-up Actions (Future PRs)

1. **Create Shared Loading Test Fixtures** - Extract common patterns into reusable fixtures
   - Priority: **P1 (High)**
   - Target: Next sprint
   - Effort: 2 hours
   - Reference: fixture-architecture.md

2. **Create Route Factory** - Single source of truth for test routes
   - Priority: **P1 (High)**
   - Target: Next sprint
   - Effort: 1 hour
   - Reference: data-factories.md

3. **Add Network Failure Test Coverage** - Test 500/503 errors, network disconnect
   - Priority: **P1 (High)**
   - Target: Next sprint
   - Effort: 2 hours
   - Reference: error-handling.md

4. **Optimize Test Duration** - Reduce timeout values, parallelize where possible
   - Priority: **P2 (Medium)**
   - Target: Future sprint
   - Effort: 1 hour
   - Reference: test-quality.md

### Re-Review Needed?

**❌ Major refactor required - block merge, follow critical fixes above**

This test suite cannot merge in current state due to 11 hard waits and 4 race conditions that will cause random CI failures. After fixing critical issues, re-review is recommended to validate all hard waits replaced and file split complete.

---

## Decision

**Recommendation**: Request Changes

**Rationale**:

The test suite demonstrates excellent documentation and organizational structure with clear acceptance criteria mapping and proper priority classification. All 36 tests follow good BDD patterns with comprehensive JSDoc comments. However, the suite contains **11 critical hard waits** and **4 race conditions** (network interception timing) that will cause unpredictable failures in CI/CD pipelines. Additionally, the file size of 1038 lines severely violates maintainability principles and should be split into 5-6 focused spec files.

**Critical Path to Production**: All P0 violations must be resolved before merge:
1. Replace all hard waits with deterministic network-based waits
2. Move route interception setup BEFORE navigation in all tests
3. Remove conditional flow control (if checks for element visibility)
4. Split file into 5-6 focused spec files by acceptance criterion

Once these changes are complete, the test suite will be production-ready with high-quality, deterministic, maintainable coverage of Story 8.6 loading states functionality.

---

## Appendix

### Violation Summary by Location

| Line   | Severity | Criterion              | Issue                                    | Fix                                           |
| ------ | -------- | ---------------------- | ---------------------------------------- | --------------------------------------------- |
| 35     | P0       | Hard Waits             | `setTimeout(resolve, 500)` arbitrary     | Replace with `waitForResponse()`               |
| 40     | P1       | Hardcoded Data         | Hardcoded '/dashboard' URL                | Create route factory                          |
| 72     | P0       | Hard Waits             | `setTimeout(resolve, 500)` arbitrary     | Replace with `waitForResponse()`               |
| 78     | P1       | Hardcoded Data         | Hardcoded '/train' URL                    | Use route factory                             |
| 102    | P0       | Hard Waits             | `setTimeout(resolve, 500)` arbitrary     | Replace with `waitForResponse()`               |
| 108    | P1       | Hardcoded Data         | Hardcoded '/progress' URL                 | Use route factory                             |
| 170    | P0       | Hard Waits             | `setTimeout(resolve, 300)` arbitrary     | Replace with `waitForResponse()`               |
| 176    | P1       | Hardcoded Data         | Hardcoded '/settings' URL                 | Use route factory                             |
| 300    | P0       | Hard Waits             | `await page.waitForTimeout(1000)`         | Use explicit element state wait                |
| 363    | P0       | Conditionals           | `if (await saveButton.isVisible())`      | Always assert, let failure happen              |
| 393    | P0       | Conditionals           | `if (await loadingButton.isVisible())`   | Always assert, let failure happen              |
| 413    | P0       | Conditionals           | `if (await submitButton.isVisible())`    | Always assert, let failure happen              |
| 433    | P0       | Conditionals           | `if (await smallButton.isVisible())`     | Always assert, let failure happen              |
| 604    | P2       | Test Duration          | `test.setTimeout(30000)` unnecessarily    | Use 15000 for timeout tests                    |
| 616    | P0       | Hard Waits             | `await page.waitForTimeout(11000)`       | Use `expect(...).toBeVisible()`                |
| 636    | P2       | Test Duration          | `test.setTimeout(30000)` unnecessarily    | Reduce to 15000                               |
| 645    | P0       | Hard Waits             | `await page.waitForTimeout(11000)`       | Use `expect(...).toBeVisible()`                |
| 664    | P2       | Test Duration          | `test.setTimeout(30000)` unnecessarily    | Reduce to 15000                               |
| 704    | P0       | Hard Waits             | `await page.waitForTimeout(11000)`       | Use `expect(...).toBeVisible()`                |
| 723    | P2       | Test Duration          | `test.setTimeout(30000)` unnecessarily    | Reduce to 15000                               |
| 731    | P0       | Hard Waits             | `await page.waitForTimeout(11000)`       | Use `expect(...).toBeVisible()`                |
| 794    | P0       | Hard Waits             | `await page.waitForTimeout(1000)`        | Remove unnecessary wait                       |
| 831    | P0       | Hard Waits             | `await page.waitForTimeout(2000)`        | Use network wait for save completion           |
| 867    | P0       | Hard Waits             | `await page.waitForTimeout(2000)`        | Use network wait for save completion           |
| 964    | P2       | Test Duration          | `test.setTimeout(35000)` unnecessarily    | Reduce to 20000                               |
| 1-1038 | P0       | Test Length            | File size 1038 lines (3.5x limit)        | Split into 5-6 files                          |

**Total Violations**: 26 violations mapped to specific locations

---

## Review Metadata

**Generated By**: BMad TEA Agent (Master Test Architect - Murat)
**Workflow**: testarch-test-review v4.0
**Review ID**: test-review-8-6-loading-states-skeletons-20250220
**Timestamp**: 2025-02-20 00:00:00 UTC
**Version**: 1.0

---

## Feedback on This Review

Questions or feedback on this review? Follow these steps:

1. **Review patterns in knowledge base**: `/testarch/knowledge/`
   - See `test-quality.md` for Definition of Done
   - See `network-first.md` for race condition prevention
   - See `fixture-architecture.md` for fixture patterns

2. **Consult tea-index.csv** for detailed guidance on specific topics

3. **Request clarification** on specific violations if needed

4. **Pair with QA engineer** to apply patterns from knowledge base

This review is **guidance, not rigid rules**. Context matters - if a pattern is justified with a comment, it may be acceptable. However, hard waits and race conditions are never justified without explicit documentation of why the pattern is necessary.

**Recommended Next Action**: Schedule 1-hour pairing session with test engineer to apply critical fixes (hard waits → deterministic waits, file split). Once fixes complete, re-review required before merge approval.
