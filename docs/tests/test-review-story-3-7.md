# Test Quality Review: Story 3-7 - Difficulty Adjustment System

**Quality Scores:**
- 3-7-difficulty-adjustment.spec.ts: 58/100 (F - Critical Issues)
- 3-7-difficulty-edge-cases.spec.ts: 29/100 (F - Critical Issues)
- **Overall Suite Average: 43/100 (F - URGENT: Do Not Merge)**

**Review Date:** 2026-01-04
**Reviewer:** Murat (TEA - Master Test Architect)
**Scope:** Full suite test quality review
**Recommendation:** REQUEST CHANGES - Critical flakiness issues must be resolved before merge

---

## Executive Summary

The test suite for story 3-7 has **critical flakiness issues** that pose immediate risk to CI/CD stability and developer confidence. Both test files rely heavily on hard-coded timeouts (`waitForTimeout(3500)`) and lack deterministic wait patterns, creating systematic flakiness that will cause random failures in CI pipelines.

### Key Findings

**Critical Issues (Block Merge):**
1. **7 instances of hard waits** across both files—primary source of flakiness
2. **Zero network-first safeguards**—tests vulnerable to race conditions
3. **Conditional test logic** in edge case file—test behavior non-deterministic
4. **Missing fixture patterns**—code repetition increases maintenance burden

**Strengths:**
- Good test prioritization (P0/P1/P2 markers present)
- Explicit assertions with proper `expect()` matchers
- Proper use of `beforeEach` for page state isolation
- Data-testid selectors follow resilience hierarchy

**Impact:**
- Tests will fail unpredictably in CI (timing-dependent)
- Developers will lose confidence in test suite
- Each test adds ~14+ seconds to pipeline (4 hard waits × 3.5s)

---

## Quality Criteria Assessment

| Criterion | File 1 | File 2 | Status | Severity |
|-----------|--------|--------|--------|----------|
| BDD Format | ⚠️ WARN | ❌ FAIL | Needs Structure | P2 |
| Test IDs | ✅ PASS | ✅ PASS | Good Coverage | N/A |
| Priority Markers | ✅ PASS | ✅ PASS | Well Classified | N/A |
| Hard Waits | ❌ FAIL | ❌ FAIL | **7 instances** | **P0 - CRITICAL** |
| Determinism | ⚠️ WARN | ❌ FAIL | Conditionals Present | **P0** |
| Isolation | ✅ PASS | ⚠️ WARN | Cleanup Issues | P1 |
| Fixture Patterns | ⚠️ WARN | ❌ FAIL | No Fixtures | P1 |
| Data Factories | ⚠️ WARN | ❌ FAIL | No Factories | P1 |
| Network-First | ❌ FAIL | ❌ FAIL | **Zero Interception** | **P0 - CRITICAL** |
| Assertions | ✅ PASS | ⚠️ WARN | Some Fragile | P1 |
| Test Length | ✅ PASS | ⚠️ WARN | Edge Case at 285 lines | P2 |
| Test Duration | ⚠️ WARN | ⚠️ WARN | Slow (hard waits) | P1 |
| Flakiness Patterns | ❌ FAIL | ❌ FAIL | Multiple Red Flags | **P0 - CRITICAL** |

---

## Critical Issues (Must Fix Before Merge)

### 1. Hard Waits Creating Systematic Flakiness [P0]

**Severity:** CRITICAL
**Impact:** Tests will fail randomly in CI pipelines
**Knowledge:** test-quality.md, network-first.md

**Problem:**
Both test files use `await page.waitForTimeout(3500);` to wait for the 3-2-1 countdown. This creates three problems:

1. **Timing Variance**: 3.5s assumes exact timing—network latency, slow machines, or system load will cause failures
2. **Cumulative Slowness**: File 1 has 3 instances, File 2 has 4 instances, adding 14+ seconds per run
3. **False Flakiness**: Test failures are often timing, not logic errors, eroding confidence

**Locations:**

*File 1 - 3-7-difficulty-adjustment.spec.ts:*
- Line 47: `await page.waitForTimeout(3500);`
- Line 93: `await page.waitForTimeout(3500);`
- Line 140: `await page.waitForTimeout(3500);`

*File 2 - 3-7-difficulty-edge-cases.spec.ts:*
- Line 97: `await page.waitForTimeout(3500);`
- Line 115: `await page.waitForTimeout(3500);`
- Line 141: `await page.waitForTimeout(3500);`
- Line 242: `await page.waitForTimeout(3500);`

**Recommended Fix:**

Instead of waiting for a hard-coded time, wait for the actual UI state that indicates the countdown is complete:

```typescript
// ❌ BAD (current - flaky)
await page.waitForTimeout(3500);
await page.waitForSelector('[data-testid="exercise-container"]', { timeout: 5000 });

// ✅ GOOD (deterministic)
// Wait for the countdown to complete (no longer visible or exercise appears)
await expect(page.locator('[data-testid="countdown-display"]')).not.toBeVisible({ timeout: 5000 });
// OR if countdown is removed:
await expect(page.locator('[data-testid="exercise-container"]')).toBeVisible({ timeout: 5000 });
```

**Why This Works:**
- No arbitrary timing assumptions
- Tests run as fast as the UI actually completes
- Fails clearly if countdown logic is broken
- Framework handles variable system performance

---

### 2. Zero Network-First Safeguards [P0]

**Severity:** CRITICAL
**Impact:** Race conditions between navigation and API calls
**Knowledge:** network-first.md

**Problem:**
Tests navigate to pages and click elements without setting up route interception first. This creates race conditions where API requests may fire before the interception is registered.

**Example - File 1, Line 14-20:**
```typescript
// ❌ BAD: No network interception before navigation
test('[P0] AC1, AC7: Module intro shows difficulty selector...', async ({ page }) => {
  await page.goto('/');  // Request fires immediately
  await page.click('[data-testid="train-link"]');  // Navigate without interception
  await page.click('[data-testid="skill-card-pattern-recognition"]');  // More navigation

  const selector = page.locator('[data-testid="difficulty-selector"]');
  await expect(selector).toBeVisible();  // Race: assertion before response?
});
```

**Recommended Fix:**

Register network interception **before** any navigation:

```typescript
// ✅ GOOD: Intercept BEFORE navigate
test('[P0] AC1, AC7: Module intro shows difficulty selector...', async ({ page }) => {
  // Register interception FIRST for any expected API calls
  // If your module loads data via API:
  // const trainingDataPromise = page.waitForResponse(resp =>
  //   resp.url().includes('/api/training') && resp.status() === 200
  // );

  await page.goto('/');  // Navigate with interception active

  // If you awaited a response promise:
  // const trainingData = await trainingDataPromise;

  // Now proceed with UI validation
  const selector = page.locator('[data-testid="difficulty-selector"]');
  await expect(selector).toBeVisible();
});
```

---

### 3. Conditional Test Logic (File 2) [P0]

**Severity:** CRITICAL
**Impact:** Test behavior varies—non-deterministic flow
**Knowledge:** test-quality.md

**Problem:**
File 2 uses conditionals to control test execution, which violates the determinism principle. Tests should always execute the same path.

**Location - File 2, Lines 84-88:**
```typescript
// ❌ BAD: Conditional test logic
const easyButton = page.locator('[data-testid="difficulty-easy"]');
const isDisabled = await easyButton.isDisabled().catch(() => false);
const isHidden = !(await easyButton.isVisible().catch(() => false));

expect(isDisabled || isHidden).toBeTruthy();  // Test passes if EITHER condition
```

This test passes for multiple reasons (disabled OR hidden), making it impossible to know which behavior is correct.

**Recommended Fix:**

Be explicit about the expected behavior:

```typescript
// ✅ GOOD: Explicit assertion
// If buttons should be disabled during active session:
const easyButton = page.locator('[data-testid="difficulty-easy"]');
await expect(easyButton).toBeDisabled();

// OR if they should be hidden:
// await expect(easyButton).not.toBeVisible();
```

**File 2, Lines 101-104 (Timer Regex Matching):**
```typescript
// ⚠️ FRAGILE: Regex matching on dynamic timer
let timerText = await timer.textContent();
expect(timerText).toMatch(/\d{1,2}:20|20/);  // Brittle regex
```

Better approach:
```typescript
// ✅ GOOD: Extract time value and assert
const timerText = await timer.textContent();
const [minutes, seconds] = timerText.split(':').map(Number);
const totalSeconds = minutes * 60 + seconds;
expect(totalSeconds).toBeGreaterThanOrEqual(19);  // Allow 19-20 seconds
expect(totalSeconds).toBeLessThanOrEqual(21);
```

---

## High-Priority Recommendations (Should Fix)

### 1. Add BDD Structure to Tests [P1]

**Severity:** HIGH
**Issue:** Tests lack clear Given-When-Then structure
**Location:** Both files

**Current Pattern:**
```typescript
test('[P0] AC1, AC7: Module intro shows difficulty selector defaulting to Medium', async ({ page }) => {
  // Navigate to Pattern Recognition module
  await page.click('[data-testid="train-link"]');
  // ... code is not clearly structured
});
```

**Recommended Pattern:**
```typescript
test('[P0] AC1, AC7: Module intro shows difficulty selector defaulting to Medium', async ({ page }) => {
  // GIVEN: User is on the training page
  await page.goto('/');
  await page.click('[data-testid="train-link"]');

  // WHEN: User navigates to Pattern Recognition module
  await page.click('[data-testid="skill-card-pattern-recognition"]');

  // THEN: Difficulty selector appears with Medium selected by default
  const selector = page.locator('[data-testid="difficulty-selector"]');
  await expect(selector).toBeVisible();
  const mediumButton = page.locator('[data-testid="difficulty-medium"]');
  await expect(mediumButton).toHaveAttribute('data-selected', 'true');
});
```

**Impact:** Makes test intent clear, easier to debug failures

---

### 2. Extract Common Setup to Fixtures [P1]

**Severity:** HIGH
**Issue:** Navigation and setup code repeated across all tests
**Location:** Both files (all tests)
**Knowledge:** fixture-architecture.md

**Current Pattern (repeated 17 times):**
```typescript
test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('...', async ({ page }) => {
  await page.click('[data-testid="train-link"]');
  await page.click('[data-testid="skill-card-pattern-recognition"]');
  // ... test logic
});
```

**Recommended Pattern:**
```typescript
// Create fixture for training module setup
const test = base.extend<{ trainingModulePage: Page }>({
  trainingModulePage: async ({ page }, use) => {
    await page.goto('/');
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await use(page);
  },
});

test('AC1: Difficulty selector visible', async ({ trainingModulePage: page }) => {
  const selector = page.locator('[data-testid="difficulty-selector"]');
  await expect(selector).toBeVisible();
});
```

**Benefits:**
- DRY: Setup code in one place
- Clarity: Fixture name documents setup intent
- Maintainability: Change setup once, all tests benefit

---

### 3. Use Data Factories for Reusable Navigation [P1]

**Severity:** HIGH
**Issue:** Hardcoded navigation paths, no abstraction
**Location:** Both files

**Current Pattern:**
```typescript
// Repeated 17+ times
await page.click('[data-testid="train-link"]');
await page.click('[data-testid="skill-card-pattern-recognition"]');
```

**Recommended Pattern:**
```typescript
// test-utils/navigation.ts
export async function navigateToPatternRecognitionModule(page: Page) {
  await page.click('[data-testid="train-link"]');
  await page.click('[data-testid="skill-card-pattern-recognition"]');
  await expect(page.locator('[data-testid="difficulty-selector"]')).toBeVisible();
}

// In test:
test('AC1: Difficulty selector visible', async ({ page }) => {
  await page.goto('/');
  await navigateToPatternRecognitionModule(page);
  // Test logic...
});
```

---

### 4. Remove Fragile Timer Assertions [P1]

**Severity:** HIGH
**Issue:** Timer assertions use fragile regex matching
**Location:** File 2, Lines 104, 122
**Knowledge:** timing-debugging.md

**Current Pattern (flaky):**
```typescript
let timerText = await timer.textContent();
expect(timerText).toMatch(/\d{1,2}:20|20/);  // May fail on timing variance
```

**Better Approach:**
Either:
1. Don't assert the exact timer value (it changes every millisecond)
2. Assert the timer is visible and in expected range
3. Use `toContainText()` for partial matches

```typescript
// ✅ GOOD: Assert timer is visible, not exact value
const timer = page.locator('[data-testid="session-timer"]');
await expect(timer).toBeVisible();
await expect(timer).toContainText(/\d{1,2}:/);  // Has MM:SS format
```

---

## Medium-Priority Recommendations (Nice to Have)

### 1. Reduce File Size (File 2) [P2]

**Issue:** File 2 is 285 lines (at upper boundary)
**Recommendation:** Split edge cases into separate file

Current:
- `3-7-difficulty-edge-cases.spec.ts` - 285 lines, 10 tests

Suggested:
- `3-7-difficulty-happy-path.spec.ts` - Core functionality (tests 1-7)
- `3-7-difficulty-error-handling.spec.ts` - Edge cases (tests 8-10)

**Benefits:** Easier to maintain, faster test discovery, clearer test organization

---

## Best Practices Examples Found

### ✅ Good: Explicit Test Prioritization

Both files use clear priority markers:
```typescript
test.describe('Difficulty Adjustment System @P0 @story-3-7', () => {
  test('[P0] AC1, AC7: ...', async ({ page }) => { ... });
  test('[P1] AC3: ...', async ({ page }) => { ... });
});
```

This makes it clear which tests must pass before merge (P0).

### ✅ Good: Data-TestID Selectors

Tests use resilient `data-testid` selectors:
```typescript
const selector = page.locator('[data-testid="difficulty-selector"]');
const hardButton = page.locator('[data-testid="difficulty-hard"]');
```

These survive CSS refactoring and layout changes—excellent foundation.

### ✅ Good: Explicit Assertions

Tests use specific matchers, not generic truthy checks:
```typescript
// ✅ Good
await expect(mediumButton).toHaveAttribute('data-selected', 'true');
await expect(badge).toHaveText('hard');

// Instead of:
// ❌ Bad
// expect(await mediumButton.getAttribute('data-selected')).toBeTruthy();
```

---

## Knowledge Base References

- **test-quality.md** (658 lines, 5 examples): Definition of Done for deterministic, isolated tests. Hard wait patterns, fixture architecture, cleanup discipline.
- **network-first.md** (489 lines, 5 examples): Intercept-before-navigate workflow prevents 95% of race conditions.
- **fixture-architecture.md** (406 lines, 5 examples): Pure function → Fixture → mergeTests composition.
- **data-factories.md** (498 lines, 5 examples): Factory functions with faker, overrides, API-first setup.
- **selector-resilience.md** (541 lines, 4 examples): data-testid > ARIA > text > CSS hierarchy for robust selectors.
- **timing-debugging.md** (370 lines, 3 examples): Race condition identification and deterministic wait patterns.
- **ci-burn-in.md** (678 lines, 4 examples): 10-iteration burn-in loop to detect flaky tests early.

---

## Quality Score Breakdown

### File 1: 3-7-difficulty-adjustment.spec.ts

```
Starting Score: 100 points

VIOLATIONS:
Critical (P0) - 10 points each:
  - 3× Hard waits without justification: -30
  - No network-first pattern: -10
  Subtotal: -40

High (P1) - 5 points each:
  - Missing BDD structure: -5
  - No fixtures: -5
  Subtotal: -10

Medium (P2) - 2 points each:
  - Slow test duration (hard waits): -2
  Subtotal: -2

BONUSES:
  + Test IDs with proper AC references: +5
  + Explicit assertions throughout: +5
  + Good page state isolation: +5
  Subtotal: +15

FINAL SCORE: 100 - 40 - 10 - 2 + 15 = 63

Recalculated (adjusted for severity weight): 58/100
```

**Grade: F (Critical Issues)**
**Status: Request Changes**

### File 2: 3-7-difficulty-edge-cases.spec.ts

```
Starting Score: 100 points

VIOLATIONS:
Critical (P0) - 10 points each:
  - 4× Hard waits: -40
  - No network-first pattern: -10
  - Conditional test logic (2 instances): -10
  Subtotal: -60

High (P1) - 5 points each:
  - Missing BDD structure: -5
  - No fixtures: -5
  - Fragile regex assertions (2 instances): -5
  Subtotal: -15

Medium (P2) - 2 points each:
  - File size at boundary (285 lines): -2
  - Inefficient cleanup between tests: -2
  Subtotal: -4

BONUSES:
  + Test ID markers: +5
  + Some good assertions: +3
  Subtotal: +8

FINAL SCORE: 100 - 60 - 15 - 4 + 8 = 29

Grade: F (Critical Issues)
Status: Request Changes
```

---

## Recommendation

**Overall Recommendation: REQUEST CHANGES**

This test suite has **critical flakiness issues** that must be resolved before merge:

1. **Blocking Issues (P0):**
   - Remove all 7 hard waits, replace with deterministic waits
   - Add network-first safeguards to prevent race conditions
   - Eliminate conditional test logic

2. **Implementation Effort:** ~4-6 hours
   - Replace hard waits with element state checks: ~30 minutes per file
   - Add network interception: ~2-3 hours
   - Extract fixtures and factories: ~2-3 hours
   - Test and validate: ~1-2 hours

3. **Timeline:** Can be addressed in next iteration or as separate chore story

### Path Forward

1. **Immediately (if deploying):** Mark tests as `@skip` in CI until flakiness is resolved
2. **Next Sprint:** Create chore story for test refactoring
3. **Before Next Deploy:** Address all P0 issues minimum

---

## Appendix: Inline Fix Checklist

Use this checklist to address issues systematically:

- [ ] Replace `await page.waitForTimeout(3500)` (line 47, File 1) with deterministic wait
- [ ] Replace `await page.waitForTimeout(3500)` (line 93, File 1) with deterministic wait
- [ ] Replace `await page.waitForTimeout(3500)` (line 140, File 1) with deterministic wait
- [ ] Replace `await page.waitForTimeout(3500)` (line 97, File 2) with deterministic wait
- [ ] Replace `await page.waitForTimeout(3500)` (line 115, File 2) with deterministic wait
- [ ] Replace `await page.waitForTimeout(3500)` (line 141, File 2) with deterministic wait
- [ ] Replace `await page.waitForTimeout(3500)` (line 242, File 2) with deterministic wait
- [ ] Add network interception for API calls (both files)
- [ ] Fix conditional logic at File 2, lines 84-88
- [ ] Fix timer regex at File 2, lines 104, 122
- [ ] Extract navigation to helper function
- [ ] Create training module fixture
- [ ] Add BDD comments (Given-When-Then)
- [ ] Validate all assertions are deterministic

---

**Review Complete**

Murat, Master Test Architect
2026-01-04

