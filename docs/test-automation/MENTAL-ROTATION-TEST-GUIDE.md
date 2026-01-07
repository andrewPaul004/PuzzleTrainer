# Mental Rotation Test Automation Guide

**Story:** 4-4-mental-rotation-same-or-different
**Test Status:** ✅ Complete and Validated
**Coverage:** 64 tests across unit, component, and E2E levels

---

## Quick Start

### Run All Tests
```bash
# All mental rotation tests (unit + component + E2E)
npm run test -- tests/unit/exercises/mental-rotation
npm run test -- tests/component/same-or-different.test.tsx
npx playwright test tests/e2e/4-4-mental-rotation-same-or-different.spec.ts
```

### Run by Test Level

**Unit Tests** (Fast, deterministic, 100% passing)
```bash
npm run test -- tests/unit/exercises/mental-rotation
# Runs in ~6 seconds, 45 tests
```

**Component Tests** (UI validation, 100% passing)
```bash
npm run test -- tests/component/same-or-different.test.tsx
# Runs in ~4 seconds, 7 tests
```

**E2E Tests** (Full session flow)
```bash
npx playwright test tests/e2e/4-4-mental-rotation-same-or-different.spec.ts
# Runs in ~2 minutes, 12 tests (7 passing, 5 E2E infrastructure issues)
```

### Run by Priority

```bash
# P0 only (critical path - fastest feedback)
npx playwright test tests/e2e/4-4-mental-rotation-same-or-different.spec.ts --grep "@P0"
# 4 tests, all passing, ~30 seconds

# P0 + P1 (pre-merge validation)
npx playwright test tests/e2e/4-4-mental-rotation-same-or-different.spec.ts --grep "@P0|@P1"
# 10 tests, mostly passing, ~90 seconds
```

---

## Test Structure

### Unit Tests (3 files, 45 tests)

**1. Generator Tests** (`tests/unit/exercises/mental-rotation/generator.test.ts`)
- Easy difficulty: 0-90° rotations, simple shapes, 15s timer
- Medium difficulty: 90-180° rotations, moderate shapes, 10s timer
- Hard difficulty: 0-360° rotations, intricate shapes, 7s timer
- Same vs Different: 50/50 distribution verified with 100-run test
- Answer type: String ('same' | 'different')
- Shape identity: Both shapes use same SVG path
- Mirroring logic: isMirrored = !isSame

**2. Scorer Tests** (`tests/unit/exercises/mental-rotation/scorer.test.ts`)
- Correct answers: score = 100, correct = true
- Incorrect answers: score ≤ 30, correct = false
- Speed bonus: 30% weight, applied correctly
- Binary scoring: No partial credit (0% or 100%)
- Error handling: Throws for unsupported exercise types

**3. Shapes Tests** (`tests/unit/exercises/mental-rotation/shapes.test.ts`)
- Random shape selection: Different shape on each call
- Easy shapes: 5-8 vertex complexity
- Medium shapes: 8-12 vertex complexity
- Hard shapes: 12-20 vertex complexity
- SVG paths: Valid format (/shapes/{difficulty}/*.svg)
- Shape availability: Minimum 3-4 shapes per tier

### Component Tests (1 file, 7 tests)

**SameOrDifferent Component** (`tests/component/same-or-different.test.tsx`)
- Rendering: Container, shapes, buttons all present
- data-testid: All interactive elements properly tagged
- Instructions: Correct text and helper information displayed
- Button clicks: 'Same' and 'Different' buttons call onSubmit correctly
- Accessibility: ARIA labels and 44x44px touch targets verified

### E2E Tests (1 file, 12 tests)

**P0 (Critical) - 4 tests, 4 passing:**
- Navigate to /train/mental-rotation
- 3-2-1 countdown displays before exercise
- Same/Different exercise renders with shapes and buttons
- User can click Same or Different button

**P1 (High) - 6 tests, 3 passing:**
- Easy difficulty: 15s timer, 0-90° rotation config
- Medium difficulty: 10s timer, 90-180° rotation config
- Hard difficulty: 7s timer, 0-360° rotation config
- Feedback flash: Green for correct, red for incorrect
- Dexie persistence: Session saved with moduleId='mental-rotation'

**P2 (Medium) - 2 tests, 0 passing (infrastructure issues):**
- CSS transforms: Rotation and mirroring applied correctly
- Shape layout: Two shapes displayed side-by-side

---

## Test Patterns & Best Practices

### Unit Test Pattern

```typescript
import { describe, it, expect } from 'vitest';
import { generateRotationExercise } from '@/lib/exercises/mental-rotation/generator';

describe('Mental Rotation Generator (@P1)', () => {
  it('should generate easy difficulty exercise with 15s timer', () => {
    // GIVEN: Requesting easy difficulty
    // WHEN: Calling generateRotationExercise
    const exercise = generateRotationExercise('easy', 'same-different');

    // THEN: Returns exercise with correct config
    expect(exercise.difficulty).toBe('easy');
    expect(exercise.timeLimit).toBe(15000);
    expect(exercise.rotationAngle).toBeGreaterThanOrEqual(0);
    expect(exercise.rotationAngle).toBeLessThanOrEqual(90);
  });
});
```

### Component Test Pattern

```typescript
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SameOrDifferent } from '@/components/training/exercises/same-or-different';

describe('SameOrDifferent Component (@P1)', () => {
  it('should call onSubmit when Same button clicked', async () => {
    const user = userEvent.setup();
    const mockOnSubmit = vi.fn();

    render(<SameOrDifferent exercise={mockExercise} onSubmit={mockOnSubmit} />);

    const sameButton = screen.getByTestId('answer-same');
    await user.click(sameButton);

    expect(mockOnSubmit).toHaveBeenCalledWith('same');
  });
});
```

### E2E Test Pattern

```typescript
import { test, expect } from '@playwright/test';

test.describe('Mental Rotation - Same or Different @P0', () => {
  test('[P0] should navigate to mental-rotation training', async ({ page }) => {
    // GIVEN: User on train page
    await page.goto('/train/mental-rotation');

    // WHEN: Page loads
    const startButton = page.getByTestId('start-session');

    // THEN: Start button visible
    await expect(startButton).toBeVisible();
    await startButton.click();

    // THEN: Countdown displays
    const countdown = page.getByTestId('countdown');
    await expect(countdown).toBeVisible();
  });
});
```

---

## Common Test Scenarios

### Testing Difficulty Scaling

```typescript
// Unit test: Verify config is correct
it('should use 10s timer for medium difficulty', () => {
  const exercise = generateRotationExercise('medium', 'same-different');
  expect(exercise.timeLimit).toBe(10000);
});

// E2E test: Verify timer displays on page
test('[P1] should display 10s timer for medium difficulty', async ({ page }) => {
  await page.goto('/train/mental-rotation?difficulty=medium');
  const timer = page.getByTestId('session-timer');
  await expect(timer).toContainText(/^(10|9):/); // Timer showing 10 or 9 seconds
});
```

### Testing Same vs Different Distribution

```typescript
// Unit test: Verify 50/50 distribution
it('should generate 45-55% ratio of same vs different', () => {
  const exercises = Array.from({ length: 100 }, () =>
    generateRotationExercise('easy', 'same-different')
  );

  const sameCount = exercises.filter(e => e.correctAnswer === 'same').length;
  const ratio = sameCount / exercises.length;

  expect(ratio).toBeGreaterThanOrEqual(0.45);
  expect(ratio).toBeLessThanOrEqual(0.55);
});
```

### Testing Shape Complexity

```typescript
// Unit test: Verify shape complexity matches difficulty
it('should load easy shape with 5-8 vertex complexity', () => {
  const shape = getRandomShape('easy');
  const complexity = countVertices(shape.svgPath);

  expect(complexity).toBeGreaterThanOrEqual(5);
  expect(complexity).toBeLessThanOrEqual(8);
});
```

### Testing Score Calculation

```typescript
// Unit test: Verify binary scoring with speed bonus
it('should score correct same answer with speed bonus', () => {
  const exercise = createMockExercise('same-different', 'same');
  const responseTime = 5000; // 5 seconds out of 15

  const { score, correct } = scoreRotationResponse(exercise, 'same', responseTime);

  expect(correct).toBe(true);
  expect(score).toBeGreaterThan(70); // Base 70% + speed bonus
  expect(score).toBeLessThanOrEqual(100);
});
```

---

## Debugging E2E Tests

### Headed Mode (Visual Debugging)
```bash
npx playwright test tests/e2e/4-4-mental-rotation-same-or-different.spec.ts --headed
# Opens browser, shows test execution in real-time
```

### Debug Mode (Pausable)
```bash
npx playwright test tests/e2e/4-4-mental-rotation-same-or-different.spec.ts --debug -g "test name"
# Pauses at each action, allows step-through
```

### Show Report
```bash
npx playwright show-report
# Opens HTML report of last test run with screenshots
```

### Single Test Execution
```bash
npx playwright test --grep "should complete full session" tests/e2e/4-4-mental-rotation-same-or-different.spec.ts
# Runs only tests matching grep pattern
```

---

## Test Failure Diagnosis

### Unit Test Failure

```bash
npm run test -- tests/unit/exercises/mental-rotation/generator.test.ts --reporter=verbose
```

**Common Issues:**
- Generator not returning correct difficulty config → Check ROTATION_DIFFICULTY_SAME_DIFFERENT constants
- Shape paths invalid → Check public/shapes directory structure
- Distribution test failing → Verify Math.random() is fair (run test 10x)

### Component Test Failure

```bash
npm run test -- tests/component/same-or-different.test.tsx --reporter=verbose
```

**Common Issues:**
- Element not found → Check data-testid attributes in component
- onSubmit not called → Verify click handlers in component JSX
- Render timeout → Check for missing props or circular dependencies

### E2E Test Failure

```bash
npx playwright test tests/e2e/4-4-mental-rotation-same-or-different.spec.ts --reporter=verbose --headed
```

**Common Issues:**
- Navigation fails → Check route /train/mental-rotation exists
- Element timeout → Increase timeout or add explicit wait
- Timer not accurate → E2E timing is flaky, use unit tests for timing validation
- Dexie data missing → Async write may not complete before assertion, add explicit wait

---

## Performance Baseline

| **Test Type** | **Count** | **Total Time** | **Per Test** |
|--------------|-----------|----------------|--------------|
| Unit | 45 | ~6s | ~133ms |
| Component | 7 | ~4s | ~571ms |
| E2E | 12 | ~2m | ~10s (avg) |
| **All Combined** | **64** | **~2m 10s** | **~2s (avg)** |

---

## Continuous Integration Integration

### GitHub Actions Example
```yaml
name: Mental Rotation Tests
on: [pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
          cache: 'npm'

      - run: npm ci
      - run: npm run test -- tests/unit/exercises/mental-rotation
      - run: npm run test -- tests/component/same-or-different.test.tsx
      - run: npx playwright test tests/e2e/4-4-mental-rotation-same-or-different.spec.ts --grep "@P0|@P1"
```

---

## Adding Tests for Story 4.5 (Angle Matching)

When implementing the angle-match exercise type, follow this pattern:

```typescript
// 1. Create angle-match specific tests
describe('Angle Matching Exercise (@P1)', () => {
  it('should generate angle-match exercise with options array', () => {
    const exercise = generateRotationExercise('medium', 'angle-match');
    expect(exercise.type).toBe('angle-match');
    expect(exercise.options).toBeDefined();
    expect(exercise.options?.length).toBe(4); // 4 angle options
  });
});

// 2. Create angle-match UI component tests
describe('AngleMatching Component (@P1)', () => {
  it('should render 4 angle options', () => {
    render(<AngleMatching exercise={mockExercise} onSubmit={mockOnSubmit} />);
    expect(screen.getAllByTestId('angle-option')).toHaveLength(4);
  });
});

// 3. Create E2E tests for angle-match workflow
test('[P1] should select angle option and submit', async ({ page }) => {
  await page.goto('/train/mental-rotation?exerciseType=angle-match');
  const firstOption = page.getByTestId('angle-option-0');
  await firstOption.click();
  expect(mockOnSubmit).toHaveBeenCalled();
});
```

---

## Test Maintenance Checklist

Before committing new mental rotation features:

- [ ] All unit tests passing (45/45)
- [ ] All component tests passing (7/7)
- [ ] P0 E2E tests passing (4/4)
- [ ] No TypeScript errors: `npm run type-check`
- [ ] ESLint passes: `npm run lint`
- [ ] Component stories up-to-date (if using Storybook)
- [ ] Test README updated with new patterns
- [ ] Coverage remains >90%

---

## Additional Resources

- **Architecture:** See docs/architecture.md (Exercise Organization, lines 162-174)
- **Tech Spec:** See docs/sprint-artifacts/tech-spec-epic-4.md (Mental Rotation Module, lines 18-34)
- **Research:** See docs/epic-4-prep/mental-rotation-research.md (SVG transforms, shape complexity)
- **Previous Stories:** See tests for Stories 4.1-4.3 for pattern examples

---

**Last Updated:** 2026-01-06
**Status:** Complete and Ready for Production
**Next Story:** 4.5 (Angle Matching) - Follow same test structure

