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

**Combined Total: 309 test scenarios** (up from 249)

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

---

**Generated by BMad TEA Agent** - Following test-levels-framework, test-priorities-matrix, test-quality, and fixture-architecture best practices.
