# PuzzleTrainer Test Suite

Complete testing guide for PuzzleTrainer, following BMad test architecture best practices.

## Quick Start

### Running E2E Tests

```bash
# Install Playwright browsers (first time only)
npx playwright install

# Run all E2E tests
npx playwright test

# Run specific story tests
npx playwright test tests/e2e/01-project-setup.spec.ts

# Run with UI (interactive mode)
npx playwright test --ui

# Debug a specific test
npx playwright test --debug -g "Development server"
```

### Running Unit Tests

```bash
# Run all unit tests
npm run test

# Run in watch mode (recommended for development)
npm run test:watch

# Run specific test file
npm run test config-validation.test.ts

# Run with coverage
npm run test -- --coverage
```

### Running Integration Tests

```bash
# Run slow integration tests (build pipeline validation)
npm run test -- build-pipeline.test.ts --no-isolate

# These tests are intentionally slow (up to 2 min each)
# Best run in CI/CD, not during local development
```

## Test Organization

```
tests/
├── e2e/
│   ├── 01-project-setup.spec.ts          # [P1] Story 1.1: Project setup (11 tests)
│   ├── 02-app-loads.spec.ts              # [P1] Story 1.1: App loading (5 tests)
│   ├── 03-design-system.spec.ts          # [P0-P1] Story 1.2: Design system core (9 tests)
│   └── 04-design-system-extended.spec.ts # [P1-P3] Story 1.2: Extended coverage (24 tests)
├── integration/
│   └── design-token-integration.spec.ts  # [P1-P3] Story 1.2: CSS variable integration (20 tests)
├── component/
│   └── design-system-components.test.tsx # [P1-P2] Story 1.2: UI components (19 tests)
├── unit/
│   ├── setup.ts                          # Vitest configuration and setup
│   ├── config-validation.test.ts         # [P1-P2] Config helpers (12 tests)
│   ├── file-system.test.ts               # [P1-P2] File system helpers (12 tests)
│   ├── build-pipeline.test.ts            # [P0-P1] Build integration (5 tests, skipped)
│   └── design-system/                    # [P1-P2] Story 1.2: Design token unit tests (69 tests)
└── support/
    ├── helpers/
    │   ├── config-validation.ts          # Pure functions for config validation
    │   ├── file-system.ts                # Pure functions for file system checks
    │   ├── design-tokens.ts              # Design token extraction utilities
    │   ├── accessibility.ts              # WCAG compliance helpers
    │   └── index.ts                      # Central export point
    ├── fixtures/
    │   └── design-system.fixture.ts      # Design system page and CSS variable fixtures
    └── factories/
        └── design-tokens.factory.ts      # Expected design token data factories
```

## Test Levels

Following **test-levels-framework** from BMad best practices:

### Unit Tests (Fast, Isolated)

- **When to use:** Pure functions, business logic, isolated components
- **Examples:** Config validation, file system helpers, utility functions
- **Characteristics:** Fast execution, no external dependencies, highly maintainable
- **Location:** `tests/unit/`

### Integration Tests (Moderate Speed)

- **When to use:** Component interaction, database operations, build pipeline
- **Examples:** Build scripts, type-check, linting validation
- **Characteristics:** Moderate execution time, validates system integration
- **Location:** `tests/unit/*.test.ts` (slow tests marked with `.skip()`)

### E2E Tests (Comprehensive)

- **When to use:** Critical user journeys, full workflows, acceptance criteria
- **Examples:** App loading, project setup verification
- **Characteristics:** Slower execution, tests complete workflows
- **Location:** `tests/e2e/`

## Test Priorities

Following **test-priorities-matrix** from BMad best practices:

- **[P0] Critical:** Production build verification (must pass before deploy)
- **[P1] High:** Core functionality, type-check, linting, ATDD tests
- **[P2] Medium:** Helper utilities, secondary features
- **[P3] Low:** Edge cases, rarely-used features

**Priority-based execution:**

```bash
# Run P0 + P1 tests only (fast CI feedback)
npx playwright test --grep "@P0|@P1"

# Run all tests (full regression)
npx playwright test
```

## Test Quality Standards

Following **test-quality** principles from BMad best practices:

### ✅ DO: Write Deterministic Tests

- Use explicit waits (`waitForResponse`, `waitForSelector`)
- Avoid hard waits (`waitForTimeout`)
- Use controlled test data (factories, not random)
- No conditional flow (`if/else`) in tests

### ✅ DO: Keep Tests Isolated

- Clean up after each test (use fixtures with auto-cleanup)
- No shared state between tests
- Tests can run in parallel safely

### ✅ DO: Keep Tests Explicit

- Assertions visible in test body
- Clear Given-When-Then structure
- Descriptive test names with priority tags

### ✅ DO: Keep Tests Focused

- Under 300 lines per test file
- Under 1.5 minutes execution per test
- One assertion per test (atomic tests)

### ❌ DON'T: Anti-Patterns

- ❌ Hard waits: `await page.waitForTimeout(2000)`
- ❌ Conditional flow: `if (await element.isVisible()) { ... }`
- ❌ Try-catch for test logic (use for cleanup only)
- ❌ Random data: `Math.random()` (use factories)
- ❌ Page objects (use pure functions + fixtures instead)

## Test Infrastructure

### Helper Utilities

Pure functions for common test patterns:

```typescript
import {
  readPackageJson,
  validateDependencies,
  isStrictModeEnabled
} from './support/helpers/config-validation';

import {
  validateProjectStructure,
  fileContains
} from './support/helpers/file-system';
```

**Example usage:**

```typescript
it('should have all required dependencies', () => {
  const pkg = readPackageJson(projectRoot);
  const result = validateDependencies(pkg, ['next', 'react', 'typescript']);

  expect(result.valid).toBe(true);
  expect(result.missing).toEqual([]);
});
```

### Fixtures (Future Stories)

Following **fixture-architecture** pattern:
1. Write pure functions first
2. Wrap in Playwright fixtures
3. Compose via `mergeTests`

Will be added in Epic 2+ for auth, API requests, database operations.

## ATDD Workflow

1. **RED Phase:** Tests written first and fail
2. **GREEN Phase:** Implement features to make tests pass
3. **REFACTOR Phase:** Improve code quality while keeping tests green

## Current Status

**Story 1.1: Project Initialization & Core Dependencies**
- Status: ✅ GREEN phase complete (all tests passing)
- E2E Tests: 16 tests (ATDD coverage)
- Unit Tests: 24 tests (helper utilities)
- Integration Tests: 5 tests (build pipeline, skipped in local dev)
- Total: 45 test scenarios

**Story 1.2: Design System & Theme Configuration**
- Status: ✅ GREEN phase complete (all tests passing)
- E2E Tests: 33 tests (core + extended coverage)
- Unit Tests: 69 tests (design token validation)
- Integration Tests: 20 tests (CSS variable system)
- Component Tests: 19 tests (shadcn/ui components, requires CT setup)
- Total: 141 test scenarios

**Story 3.2: Training Session Container Flow**
- Status: ✅ GREEN phase complete (all tests passing)
- E2E Tests: 8 tests
- Component Tests: 6 tests
- Unit Tests: 24 tests
- Integration Tests: 5 tests
- Total: 43 test scenarios

**Story 3.3: Exercise Feedback System**
- Status: ✅ Test automation complete (RED phase)
- E2E Tests: 10 tests (visual/audio feedback, timing)
- Component Tests: 9 tests (FeedbackFlash component)
- Unit Tests: 18 tests (audio utilities, use-audio hook)
- Integration Tests: 8 tests (feedback flow integration)
- Total: 45 test scenarios
- Acceptance Criteria Coverage: 100% (all 8 ACs covered)

See `docs/tests/automation-summary-story-3-3.md` for Story 3.3 automation details.

**Story 3.6: Pattern Recognition - Find the Piece Exercise**
- Status: ✅ ATDD complete (RED phase verified)
- E2E Tests: 18 tests (Find the Piece exercise, difficulty scaling, integration)
- Unit Tests: 0 tests (reuses existing Pattern Recognition generator)
- Component Tests: 0 tests (E2E coverage sufficient for acceptance criteria)
- Total: 18 test scenarios
- Acceptance Criteria Coverage: 100% (all 10 ACs covered)
- Priority Distribution: 8 P0 tests, 7 P1 tests, 3 P2 tests, 1 P3 test

See `docs/tests/atdd-checklist-3-6-pattern-recognition-find-the-piece-exercise.md` for complete ATDD details.

**Story 3.7: Difficulty Adjustment System**
- Status: ✅ ATDD complete (RED phase verified)
- E2E Tests: 17 tests (difficulty selector, persistence, badge display, exercise parameters)
- Unit Tests: 18 tests (DifficultySelector component)
- Integration Tests: 13 tests (settings store persistence)
- Component Tests: 12 tests (module intro integration)
- Total: 60 test scenarios
- Acceptance Criteria Coverage: 100% (all 8 ACs covered)
- Priority Distribution: 3 P0 tests, 39 P1 tests, 16 P2 tests, 2 P3 tests

See `docs/tests/atdd-checklist-3-7-difficulty-adjustment-system.md` and `docs/tests/automation-summary-story-3-7.md` for complete ATDD details.

**Story 5.5: Assessment Results Display**
- Status: ✅ ATDD complete (RED phase verified)
- E2E Tests: 11 tests (results page, chart visualization, focus areas, comparison, CTA, persistence)
- Unit Tests: 0 tests (to be created for comparison logic during GREEN phase)
- Component Tests: 0 tests (E2E coverage sufficient for acceptance criteria)
- Total: 11 test scenarios
- Acceptance Criteria Coverage: 100% (all 6 ACs covered)
- Priority Distribution: 3 P0 tests, 4 P1 tests, 3 P2 tests, 1 P3 test

See `docs/tests/atdd-checklist-5-5-assessment-results-display.md` and `docs/tests/atdd-summary-5-5-assessment-results-display.md` for complete ATDD details.

**Story 5.7: Assessment History & Progress**
- Status: ✅ ATDD complete (RED phase verified)
- E2E Tests: 18 tests (history list, score comparison, trend chart, most improved skills, navigation)
- Unit Tests: 0 tests (comparison logic will be tested during GREEN phase)
- Component Tests: 0 tests (E2E coverage sufficient for acceptance criteria)
- Total: 18 test scenarios
- Acceptance Criteria Coverage: 100% (all 6 ACs covered)
- Priority Distribution: 3 P0 tests, 11 P1 tests, 3 P2 tests, 1 P3 test

See `docs/tests/atdd-checklist-5-7-assessment-history-progress.md` and `docs/tests/atdd-summary-5-7-assessment-history-progress.md` for complete ATDD details.

**Story 8.6: Loading States & Skeletons**
- Status: RED (ATDD tests written, implementation pending)
- E2E Tests: 36 tests (skeleton loaders, CLS, button loading, timeout, optimistic updates)
- Unit Tests: 25 tests (skeleton components, button loading, timeout hook)
- Integration Tests: 16 tests (file existence, integration patterns)
- Component Tests: 0 tests (included in unit tests)
- Total: 77 test scenarios
- Acceptance Criteria Coverage: 100% (all 6 ACs covered)
- Priority Distribution: 23 P0 tests, 38 P1 tests, 13 P2 tests, 3 P3 tests

See `docs/tests/atdd-checklist-8-6-loading-states-skeletons.md` for complete ATDD details.

**Combined Total: 415 test scenarios** (up from 338)

### Running Story 5.5 Tests

```bash
# All Story 5.5 E2E tests (Assessment Results Display)
npx playwright test tests/e2e/5-5-assessment-results-display.spec.ts

# Run P0 + P1 tests only (critical path - 7 tests)
npx playwright test 5-5-assessment-results-display.spec.ts --grep "@P0|@P1"

# Run specific acceptance criterion tests
npx playwright test 5-5-assessment-results-display.spec.ts -g "AC-5.5.1"

# Run in headed mode (see browser)
npx playwright test 5-5-assessment-results-display.spec.ts --headed

# Debug specific test
npx playwright test 5-5-assessment-results-display.spec.ts --debug -g "Results page displays"

# Run all Epic 5 assessment tests (Stories 5.1 - 5.5)
npx playwright test 5-1-assessment-hub.spec.ts 5-2-assessment-exercise-flow.spec.ts 5-3-skill-scoring-algorithm.spec.ts 5-4-weakness-identification.spec.ts 5-5-assessment-results-display.spec.ts
```

### Running Story 5.7 Tests

```bash
# All Story 5.7 E2E tests (Assessment History & Progress)
npx playwright test tests/e2e/5-7-assessment-history-progress.spec.ts

# Run P0 + P1 tests only (critical path - 14 tests)
npx playwright test 5-7-assessment-history-progress.spec.ts --grep "@P0|@P1"

# Run specific acceptance criterion tests
npx playwright test 5-7-assessment-history-progress.spec.ts -g "AC-5.7.1"
npx playwright test 5-7-assessment-history-progress.spec.ts -g "AC-5.7.2"
npx playwright test 5-7-assessment-history-progress.spec.ts -g "AC-5.7.3"

# Run in headed mode (see browser)
npx playwright test 5-7-assessment-history-progress.spec.ts --headed

# Debug specific test
npx playwright test 5-7-assessment-history-progress.spec.ts --debug -g "Assessment history displays list"

# Run all Epic 5 assessment tests (Stories 5.1 - 5.7)
npx playwright test 5-1-assessment-hub.spec.ts 5-2-assessment-exercise-flow.spec.ts 5-3-skill-scoring-algorithm.spec.ts 5-4-weakness-identification.spec.ts 5-5-assessment-results-display.spec.ts 5-6-training-recommendations-engine.spec.ts 5-7-assessment-history-progress.spec.ts
```

### Running Story 3.3 Tests

```bash
# All Story 3.3 tests
npm run test -- --grep "3.3|feedback|FeedbackFlash|Exercise Feedback"

# E2E tests
npx playwright test 05-exercise-feedback-system.spec.ts

# Component tests
npm run test -- feedback-flash.test.tsx

# Unit tests
npm run test -- tests/unit/lib/audio/ tests/unit/hooks/use-audio.test.ts

# Integration tests
npm run test -- tests/integration/feedback-flow.test.tsx

# P0 + P1 tests only
npm run test -- --grep "@P0|@P1"
```

### Running Story 3.6 Tests

```bash
# All Story 3.6 tests (Find the Piece exercise)
npx playwright test tests/e2e/3-6-pattern-recognition-find-the-piece.spec.ts

# Run specific acceptance criterion tests
npx playwright test 3-6-pattern-recognition-find-the-piece.spec.ts -g "AC1"

# Run P0 + P1 tests only (critical path)
npx playwright test 3-6-pattern-recognition-find-the-piece.spec.ts --grep "@P0|@P1"

# Run in headed mode (see browser)
npx playwright test 3-6-pattern-recognition-find-the-piece.spec.ts --headed

# Debug specific test
npx playwright test 3-6-pattern-recognition-find-the-piece.spec.ts --debug -g "displays target piece"

# Run all Pattern Recognition tests (Stories 3.5 + 3.6)
npx playwright test 3-5-pattern-recognition-fragment-matching.spec.ts 3-6-pattern-recognition-find-the-piece.spec.ts
```

### Running Story 3.7 Tests

```bash
# All Story 3.7 E2E tests (Difficulty Adjustment System)
npx playwright test tests/e2e/3-7-difficulty-adjustment.spec.ts

# Unit tests (DifficultySelector component)
npm run test -- difficulty-selector.test.tsx

# Integration tests (settings store persistence)
npm run test -- settings-store-difficulty.test.ts

# Component tests (module intro integration)
npm run test -- module-intro-difficulty.test.tsx

# Run P0 + P1 tests only (critical path - 42 tests)
npx playwright test 3-7-difficulty-adjustment.spec.ts --grep "@P0|@P1"

# Debug specific test
npx playwright test 3-7-difficulty-adjustment.spec.ts --debug -g "should default to Medium"

# Run all difficulty-related tests (search pattern)
npm run test -- difficulty
```

## Test Reports

### Playwright HTML Report

```bash
npx playwright show-report
```

### Vitest Coverage Report

```bash
npm run test -- --coverage
```

## E2E Testing Patterns (Epic 3+ Learnings)

### Data-TestId Naming Convention

**Pattern:** `{component}-{element}-{variant?}`

Always add `data-testid` attributes **during implementation**, not after E2E tests fail.

**Examples:**
```typescript
// ✅ GOOD - Descriptive, specific, kebab-case
<button data-testid="start-session-button">Start Training</button>
<div data-testid="session-timer-display">{time}</div>
<div data-testid="feedback-flash-correct" className="bg-success">Correct!</div>
<select data-testid="difficulty-selector">...</select>
```

**Naming Rules:**
1. Use kebab-case (lowercase with hyphens)
2. Be specific but not verbose
3. No dynamic values (user IDs, timestamps, random numbers)
4. Format: `{component}-{element}-{variant?}`

**Component-Specific Patterns:**
- Buttons: `{action}-button` or `{component}-{action}-button`
- Inputs/Selects: `{field}-input` or `{field}-selector`
- Display Text: `{data}-display`
- Containers: `{feature}-container`
- Dialogs/Modals: `{purpose}-dialog`

**Why This Matters:**
- E2E tests timeout if selectors don't exist
- Adding test-ids after tests fail is slow and reactive
- CSS selectors are brittle (change when styling changes)
- Test-ids are semantic and stable

**Discovered In:** Epic 3 retrospective - missing test-ids caused failures in 4 stories (3.2, 3.6, 3.7, 3.8)

### Avoid Hard Waits (Use Network-First Pattern)

**❌ ANTI-PATTERN - Hard Waits:**
```typescript
await page.click('[data-testid="submit-button"]');
await page.waitForTimeout(2000); // BAD! Flaky and slow
expect(page.locator('[data-testid="success-message"]')).toBeVisible();
```

**✅ CORRECT - Network-First Waits:**
```typescript
// Wait for specific network request to complete
await Promise.all([
  page.waitForResponse(response =>
    response.url().includes('/api/sessions') && response.status() === 200
  ),
  page.click('[data-testid="submit-button"]')
]);

// Then verify UI updated
await expect(page.getByTestId('success-message')).toBeVisible();
```

**✅ CORRECT - Element State Waits:**
```typescript
// Wait for element to be visible
await page.getByTestId('session-timer-display').waitFor({ state: 'visible' });

// Wait for text content to update
await expect(page.getByTestId('score-display')).toHaveText('100%');
```

**Why This Matters:**
- Hard waits are flaky (race conditions)
- Waste time (always wait full duration)
- Don't verify actual async operation completed

**Discovered In:** Epic 3 retrospective - Story 3.6 test quality review identified 28+ hard waits

### Canvas API Testing Strategy

**Problem:** jsdom doesn't fully implement Canvas API. Tests using Canvas operations timeout or fail.

**Solution:** Accept E2E-primary testing for visual exercises.

**Testing Strategy by Exercise Type:**

| Exercise Type | Unit Tests | E2E Tests | Rationale |
|--------------|------------|-----------|-----------|
| **Visual (Canvas/Image)** | Skip or minimal | **Required** | jsdom Canvas limitations |
| **Logic (Scoring, State)** | **Required** | Optional | Pure functions work in Node |
| **Interaction (Timers)** | Optional | **Required** | Real browser timing needed |

**Example:**
```typescript
// ❌ This will timeout in jsdom
test('renders fragment to canvas', () => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d'); // May return null in jsdom
  // Canvas operations fail
});

// ✅ Test logic separately, validate rendering in E2E
test('calculates fragment bounds correctly', () => {
  const result = calculateFragmentBounds(800, 600, 'medium');
  expect(result.width).toBe(200);
  expect(result.height).toBe(150);
});

// ✅ E2E test validates actual rendering in real browser
test('fragment exercise renders correctly @P1', async ({ page }) => {
  await page.goto('/train/pattern-recognition');
  await page.getByTestId('start-session').click();
  await expect(page.getByTestId('fragment-canvas')).toBeVisible();
});
```

**When to Use:**
- Color Discrimination module (color manipulation, delta-E calculations)
- Mental Rotation module (shape rendering, rotation transforms)
- Pattern Recognition module (image fragments, Canvas operations)

**Acceptable Trade-offs:**
- Lower unit test coverage for visual components
- Higher E2E test coverage (slower, but validates real behavior)

**Discovered In:** Stories 3.5, 3.6 (Pattern Recognition exercises)

### Playwright Best Practices

**Use `getByTestId()` Instead of CSS Selectors:**
```typescript
// ✅ GOOD - Stable, semantic
await page.getByTestId('start-session-button').click();

// ❌ BAD - Brittle, breaks when styling changes
await page.locator('button.bg-primary.text-white').click();
```

**Use `expect()` Assertions with Auto-Retry:**
```typescript
// ✅ GOOD - Auto-retries until timeout
await expect(page.getByTestId('timer-display')).toBeVisible();
await expect(page.getByTestId('score')).toHaveText('85%');

// ❌ BAD - No retry, flaky
const isVisible = await page.getByTestId('timer-display').isVisible();
expect(isVisible).toBe(true);
```

**Handle Async State Updates:**
```typescript
// ✅ GOOD - Wait for React state update
await page.getByTestId('submit-button').click();
await page.waitForResponse(response => response.url().includes('/api/save'));
await expect(page.getByTestId('success-toast')).toBeVisible();

// ❌ BAD - Race condition
await page.getByTestId('submit-button').click();
expect(page.getByTestId('success-toast')).toBeVisible(); // May not be visible yet
```

### Test Priority Tagging

Tag all E2E tests with priority in test name:

```typescript
test('should load training module @P0', async ({ page }) => {
  // Critical - must pass before deploy
});

test('should display difficulty selector @P1', async ({ page }) => {
  // High priority - core functionality
});

test('should show personal best indicator @P2', async ({ page }) => {
  // Medium priority - secondary feature
});

test('should handle edge case: 0% score @P3', async ({ page }) => {
  // Low priority - edge case
});
```

**Run Priority-Filtered Tests:**
```bash
# Run only critical + high priority tests
npx playwright test --grep "@P0|@P1"

# Run all tests
npx playwright test
```

---

**Generated by BMad TEA Agent** - Following test-levels-framework, test-priorities-matrix, test-quality, and fixture-architecture best practices.

**Last Updated:** 2026-01-04 (Epic 3 Retrospective - E2E patterns documented)
