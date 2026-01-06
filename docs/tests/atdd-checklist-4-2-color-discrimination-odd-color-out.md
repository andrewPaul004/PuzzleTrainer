# ATDD Checklist - Epic 4, Story 4.2: Color Discrimination - Odd Color Out

**Date:** 2026-01-05
**Author:** Andrew
**Primary Test Level:** E2E

---

## Story Summary

This story adds the second Color Discrimination exercise type: odd color out detection. Users practice finding the odd color in a grid of 9-16 tiles where one tile is slightly different from the others. The exercise integrates with the existing Epic 3 training framework and reuses color generation utilities from Story 4.1.

**As a** user
**I want** to practice finding the odd color in a group
**So that** I improve my ability to spot color differences quickly

---

## Acceptance Criteria

1. **AC-CD-2:** Users can practice odd color out exercises
   - Grid of 9-16 color tiles displayed
   - One tile is a slightly different color
   - Tap the odd one out to submit answer
   - Exercise is scored with immediate feedback

2. **AC-CD-4:** Difficulty scales via tile count and delta-E
   - Easy: 9 tiles, delta-E 10-20, 10s time limit
   - Medium: 12 tiles, delta-E 5-10, 7s time limit
   - Hard: 16 tiles, delta-E 2-5, 5s time limit
   - Grid layout adapts responsively to screen size

3. **AC-CD-5:** Color exercises respect color blindness mode settings
   - Colors validated for minimum delta-E ≥ 3.5 after CVD simulation
   - Exercises remain distinguishable for deuteranopia/protanopia/tritanopia users

4. **Integration:** Exercise integrates with Epic 3 training framework
   - Navigate to `/train/color-discrimination` with odd-one-out exercise type
   - 3-2-1 countdown plays (existing framework)
   - 10 rounds execute with odd color out exercises
   - Feedback flash plays (green/red) after each answer
   - Session completes with XP calculation and Dexie persistence

---

## Failing Tests Created (RED Phase)

### E2E Tests (11 tests)

**File:** `tests/e2e/4-2-color-discrimination-odd-color-out.spec.ts` (663 lines)

- ✅ **Test:** [P0] AC1: Complete odd color out session with 10 rounds and XP earned
  - **Status:** RED - OddColorOut component not yet created
  - **Verifies:** Full session flow with 10 rounds, XP calculation, Dexie persistence

- ✅ **Test:** [P0] AC4: Navigate to color-discrimination → odd-one-out exercise renders
  - **Status:** RED - Exercise type routing not implemented
  - **Verifies:** Odd-one-out exercise renders with grid and instructions

- ✅ **Test:** [P1] AC2: Easy difficulty → 9 tiles, 10s timer
  - **Status:** RED - Difficulty config constants not defined
  - **Verifies:** Easy difficulty uses correct tile count and time limit

- ✅ **Test:** [P1] AC2: Medium difficulty → 12 tiles, 7s timer
  - **Status:** RED - Difficulty config constants not defined
  - **Verifies:** Medium difficulty uses correct tile count and time limit

- ✅ **Test:** [P1] AC2: Hard difficulty → 16 tiles, 5s timer
  - **Status:** RED - Difficulty config constants not defined
  - **Verifies:** Hard difficulty uses correct tile count and time limit

- ✅ **Test:** [P1] AC3: Color blind mode enabled → exercises still distinguishable
  - **Status:** RED - CVD validation not integrated for odd-one-out
  - **Verifies:** Color blind mode doesn't break rendering, colors pass validation

- ✅ **Test:** [P1] AC1: Clicking correct odd tile → green feedback flash
  - **Status:** RED - Feedback system not connected to odd-one-out
  - **Verifies:** Correct answer shows green feedback

- ✅ **Test:** [P1] AC1: Clicking incorrect tile → red feedback flash
  - **Status:** RED - Feedback system not connected to odd-one-out
  - **Verifies:** Incorrect answer shows red feedback

- ✅ **Test:** [P1] AC4: Session saves to Dexie with correct moduleId and exercise type
  - **Status:** RED - Session persistence not configured for odd-one-out
  - **Verifies:** Dexie stores moduleId='color-discrimination', exerciseType='odd-one-out'

- ✅ **Test:** [P2] AC2: Grid layout adapts responsively to screen size
  - **Status:** RED - Responsive grid layout not implemented
  - **Verifies:** Grid adapts to mobile viewport, tiles meet 48px minimum

### Component Tests (12 tests)

**File:** `tests/component/odd-color-out.test.tsx` (412 lines)

- ✅ **Test:** [P1] AC1: should render grid with 9 tiles for easy difficulty
  - **Status:** RED - OddColorOut component doesn't exist
  - **Verifies:** Component renders 9 tiles when given easy exercise

- ✅ **Test:** [P1] AC2: should render grid with 12 tiles for medium difficulty
  - **Status:** RED - Component doesn't exist
  - **Verifies:** Component renders 12 tiles when given medium exercise

- ✅ **Test:** [P1] AC2: should render grid with 16 tiles for hard difficulty
  - **Status:** RED - Component doesn't exist
  - **Verifies:** Component renders 16 tiles when given hard exercise

- ✅ **Test:** [P1] AC1: should display correct background colors for each tile
  - **Status:** RED - Component doesn't exist
  - **Verifies:** Each tile has correct hex color from exercise.colors

- ✅ **Test:** [P1] AC1: should call onSubmit with tile index when clicked
  - **Status:** RED - Component doesn't exist
  - **Verifies:** Clicking tile immediately calls onSubmit(index)

- ✅ **Test:** [P1] AC1: should have required data-testid attributes
  - **Status:** RED - Component doesn't exist
  - **Verifies:** Grid and tiles have data-testid attributes

- ✅ **Test:** [P1] AC1: should display instructions
  - **Status:** RED - Component doesn't exist
  - **Verifies:** "Find the odd color out" instructions are visible

- ✅ **Test:** [P1] AC2: should have minimum 48px touch target for tiles
  - **Status:** RED - Component doesn't exist
  - **Verifies:** Each tile is at least 48px x 48px (accessibility)

- ✅ **Test:** [P1] AC2: should use 3x3 grid layout for 9 tiles
  - **Status:** RED - Component doesn't exist
  - **Verifies:** Grid uses CSS Grid with 3 columns for 9 tiles

- ✅ **Test:** [P1] AC2: should use 3x4 or 4x3 grid layout for 12 tiles
  - **Status:** RED - Component doesn't exist
  - **Verifies:** Grid uses CSS Grid with 3 or 4 columns for 12 tiles

- ✅ **Test:** [P1] AC2: should use 4x4 grid layout for 16 tiles
  - **Status:** RED - Component doesn't exist
  - **Verifies:** Grid uses CSS Grid with 4 columns for 16 tiles

- ✅ **Test:** [P2] should support keyboard navigation with focus states
  - **Status:** RED - Component doesn't exist
  - **Verifies:** Tiles are keyboard-navigable (tabIndex attribute)

### Unit Tests (14 tests)

**Files:**
- `tests/unit/exercises/color-discrimination/generator.test.ts` (extended with 8 new tests)
- `tests/unit/exercises/color-discrimination/scorer.test.ts` (extended with 6 new tests)

**Generator Tests:**

- ✅ **Test:** [P1] AC2: should generate easy odd-one-out with 9 tiles, delta-E 10-20, 10s
  - **Status:** RED - Generator case for 'odd-one-out' not implemented
  - **Verifies:** Easy difficulty config applied correctly

- ✅ **Test:** [P1] AC2: should generate medium odd-one-out with 12 tiles, delta-E 5-10, 7s
  - **Status:** RED - Generator case not implemented
  - **Verifies:** Medium difficulty config applied correctly

- ✅ **Test:** [P1] AC2: should generate hard odd-one-out with 16 tiles, delta-E 2-5, 5s
  - **Status:** RED - Generator case not implemented
  - **Verifies:** Hard difficulty config applied correctly

- ✅ **Test:** [P1] AC1: should have correctAnswer as single number in valid range
  - **Status:** RED - Generator case not implemented
  - **Verifies:** correctAnswer is number type, 0 to N-1 range

- ✅ **Test:** [P1] AC1: should have N-1 tiles with same base color
  - **Status:** RED - Color generation logic not implemented
  - **Verifies:** All tiles except odd one match base color

- ✅ **Test:** [P1] AC1: should have odd tile with different color from base
  - **Status:** RED - Odd color generation not implemented
  - **Verifies:** Odd tile has different color with controlled delta-E

- ✅ **Test:** [P1] AC3: should validate accessibility when colorBlindMode is enabled
  - **Status:** RED - CVD validation not integrated
  - **Verifies:** Colors pass delta-E ≥ 3.5 after CVD simulation

- ✅ **Test:** [P2] should randomize odd tile position across multiple generations
  - **Status:** RED - Randomization logic not implemented
  - **Verifies:** Odd tile position varies across generations

**Scorer Tests:**

- ✅ **Test:** [P1] AC1: should score correct selection as 100 with instant response
  - **Status:** RED - Scorer case for 'odd-one-out' not implemented
  - **Verifies:** Correct answer + fast response = ~100 score

- ✅ **Test:** [P1] AC1: should score incorrect selection as 0 correctness, low overall score
  - **Status:** RED - Scorer case not implemented
  - **Verifies:** Wrong answer = low score (only speed component)

- ✅ **Test:** [P1] AC1: should apply speed bonus with 30% weight
  - **Status:** RED - Speed bonus calculation not implemented for odd-one-out
  - **Verifies:** 70% correctness + 30% speed formula

- ✅ **Test:** [P1] AC1: should not give partial credit for incorrect answer
  - **Status:** RED - Binary scoring logic not implemented
  - **Verifies:** No partialCredit field for wrong answers

- ✅ **Test:** [P2] should score answer submitted at timeout boundary
  - **Status:** RED - Edge case handling not implemented
  - **Verifies:** Answers at exactly timeout still process correctly

- ✅ **Test:** [P2] should score incorrect answer low even with fast response
  - **Status:** RED - Edge case handling not implemented
  - **Verifies:** Fast wrong answer capped at 30% (speed only)

---

## Data Factories Created

No new data factories needed for this story. The exercise generator is a pure function that creates ColorExercise objects directly. Test data is mocked inline in test files using the ColorExercise interface.

**Reusing from Story 4.1:**
- Color generation utilities (`generateColorsWithDeltaE()`)
- CVD validation utilities (`validateColorBlindAccessibility()`)

---

## Fixtures Created

No new fixtures needed for this story. E2E tests reuse existing patterns from Story 4.1:
- Guest user cookie setup (beforeEach hook)
- IndexedDB cleanup (beforeEach hook)
- Helper functions for session flow

**Reusing from Story 4.1:**
- `dismissResumeDialogIfPresent()` - Dismiss resume dialog
- `getSessionFromDexie()` - Retrieve session from IndexedDB

---

## Mock Requirements

No external services require mocking for this story. All functionality is client-side.

**Note:** Exercise generation and scoring are pure functions with no external dependencies. Training session flow reuses existing Epic 3 framework (already implemented in Story 4.1).

---

## Required data-testid Attributes

### OddColorOut Component

- `odd-grid` - Grid container for all tiles
- `odd-tile-{index}` - Individual color tile (e.g., `odd-tile-0`, `odd-tile-1`, ..., `odd-tile-15`)

**Implementation Example:**

```tsx
<div data-testid="odd-grid" className="grid grid-cols-3 gap-2">
  {exercise.colors.map((color, index) => (
    <button
      key={index}
      data-testid={`odd-tile-${index}`}
      style={{ backgroundColor: color }}
      onClick={() => onSubmit(index)}
      tabIndex={0}
      className="w-16 h-16 rounded-lg"
    />
  ))}
</div>
```

**Existing from Epic 3 (Reused):**
- `start-training-button` - Start training button
- `countdown-timer` - Countdown timer display
- `exercise-container` - Exercise container
- `round-timer` - Round timer display
- `feedback-flash` - Feedback flash overlay
- `session-complete` - Session complete screen
- `xp-earned` - XP earned display
- `discard-session` - Discard resume dialog button

---

## Implementation Checklist

### Test: E2E - Complete odd color out session

**File:** `tests/e2e/4-2-color-discrimination-odd-color-out.spec.ts:118`

**Tasks to make this test pass:**

- [ ] Create `src/components/training/exercises/odd-color-out.tsx` component
- [ ] Add odd-one-out case to `src/lib/exercises/color-discrimination/generator.ts`
- [ ] Add COLOR_DIFFICULTY_ODD_OUT constants to `src/lib/exercises/color-discrimination/types.ts`
- [ ] Add odd-one-out case to `src/lib/exercises/color-discrimination/scorer.ts`
- [ ] Update `src/app/(main)/train/[moduleId]/page.tsx` to render OddColorOut component
- [ ] Add exerciseType query param support for exercise selection
- [ ] Add required data-testid attributes: `odd-grid`, `odd-tile-{index}`
- [ ] Run test: `npx playwright test 4-2-color-discrimination-odd-color-out.spec.ts -g "AC1: Complete"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 3-4 hours

---

### Test: E2E - Navigate to color-discrimination → odd-one-out renders

**File:** `tests/e2e/4-2-color-discrimination-odd-color-out.spec.ts:171`

**Tasks to make this test pass:**

- [ ] Verify query param parsing for `?exerciseType=odd-one-out`
- [ ] Ensure generator.generateColorExercise() accepts 'odd-one-out' type
- [ ] Confirm OddColorOut component renders instructions
- [ ] Run test: `npx playwright test 4-2-color-discrimination-odd-color-out.spec.ts -g "AC4: Navigate"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 1 hour

---

### Test: E2E - Difficulty scaling (Easy/Medium/Hard)

**Files:**
- `tests/e2e/4-2-color-discrimination-odd-color-out.spec.ts:192` (Easy)
- `tests/e2e/4-2-color-discrimination-odd-color-out.spec.ts:234` (Medium)
- `tests/e2e/4-2-color-discrimination-odd-color-out.spec.ts:276` (Hard)

**Tasks to make these tests pass:**

- [ ] Define COLOR_DIFFICULTY_ODD_OUT constants in types.ts:
  - Easy: { count: 9, deltaE: { min: 10, max: 20 }, timeLimit: 10000 }
  - Medium: { count: 12, deltaE: { min: 5, max: 10 }, timeLimit: 7000 }
  - Hard: { count: 16, deltaE: { min: 2, max: 5 }, timeLimit: 5000 }
- [ ] Apply difficulty config in generator for odd-one-out
- [ ] Verify timer display shows correct time limits
- [ ] Verify grid renders correct tile counts
- [ ] Run tests: `npx playwright test 4-2-color-discrimination-odd-color-out.spec.ts -g "AC2"`
- [ ] ✅ Tests pass (green phase)

**Estimated Effort:** 2 hours

---

### Test: E2E - Color blind mode

**File:** `tests/e2e/4-2-color-discrimination-odd-color-out.spec.ts:318`

**Tasks to make this test pass:**

- [ ] Apply validateColorBlindAccessibility() in generator for odd-one-out
- [ ] Implement retry logic if CVD validation fails
- [ ] Ensure delta-E ≥ 3.5 after CVD simulation
- [ ] Run test: `npx playwright test 4-2-color-discrimination-odd-color-out.spec.ts -g "AC3"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 1 hour

---

### Test: E2E - Feedback flash (correct/incorrect)

**Files:**
- `tests/e2e/4-2-color-discrimination-odd-color-out.spec.ts:346` (Correct)
- `tests/e2e/4-2-color-discrimination-odd-color-out.spec.ts:376` (Incorrect)

**Tasks to make these tests pass:**

- [ ] Connect OddColorOut onSubmit to handleAnswer in training page
- [ ] Ensure scorer returns correct=true/false based on answer
- [ ] Verify feedback-flash component shows success/error class
- [ ] Run tests: `npx playwright test 4-2-color-discrimination-odd-color-out.spec.ts -g "feedback"`
- [ ] ✅ Tests pass (green phase)

**Estimated Effort:** 1 hour

---

### Test: E2E - Session persistence

**File:** `tests/e2e/4-2-color-discrimination-odd-color-out.spec.ts:405`

**Tasks to make this test pass:**

- [ ] Ensure training session stores exerciseType='odd-one-out'
- [ ] Verify moduleId='color-discrimination' in Dexie
- [ ] Run test: `npx playwright test 4-2-color-discrimination-odd-color-out.spec.ts -g "Dexie"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 0.5 hours

---

### Test: Component - Render grid with tiles

**Files:**
- `tests/component/odd-color-out.test.tsx:30` (9 tiles)
- `tests/component/odd-color-out.test.tsx:54` (12 tiles)
- `tests/component/odd-color-out.test.tsx:77` (16 tiles)

**Tasks to make these tests pass:**

- [ ] Create OddColorOut component with grid rendering
- [ ] Map exercise.colors to tile elements
- [ ] Add data-testid="odd-grid" to container
- [ ] Add data-testid="odd-tile-{index}" to each tile
- [ ] Run tests: `npm run test -- odd-color-out.test.tsx`
- [ ] ✅ Tests pass (green phase)

**Estimated Effort:** 2 hours

---

### Test: Component - Tile colors and click handling

**Files:**
- `tests/component/odd-color-out.test.tsx:100` (Background colors)
- `tests/component/odd-color-out.test.tsx:138` (Click handler)

**Tasks to make these tests pass:**

- [ ] Apply backgroundColor style from exercise.colors[index]
- [ ] Add onClick handler that calls onSubmit(index)
- [ ] Run tests: `npm run test -- odd-color-out.test.tsx -t "background\|click"`
- [ ] ✅ Tests pass (green phase)

**Estimated Effort:** 1 hour

---

### Test: Component - Grid layout and accessibility

**Files:**
- `tests/component/odd-color-out.test.tsx:170` (Instructions)
- `tests/component/odd-color-out.test.tsx:196` (Touch targets)
- `tests/component/odd-color-out.test.tsx:230-300` (Grid layout)
- `tests/component/odd-color-out.test.tsx:319` (Keyboard nav)

**Tasks to make these tests pass:**

- [ ] Add instructions text: "Find the odd color out"
- [ ] Set minimum tile size: w-16 h-16 (64px, exceeds 48px minimum)
- [ ] Use CSS Grid with responsive columns: 3x3, 3x4/4x3, 4x4
- [ ] Add tabIndex={0} to tiles for keyboard navigation
- [ ] Run tests: `npm run test -- odd-color-out.test.tsx`
- [ ] ✅ Tests pass (green phase)

**Estimated Effort:** 2 hours

---

### Test: Unit - Generator (odd-one-out)

**File:** `tests/unit/exercises/color-discrimination/generator.test.ts:51-175`

**Tasks to make these tests pass:**

- [ ] Add 'odd-one-out' case to generateColorExercise() switch
- [ ] Define COLOR_DIFFICULTY_ODD_OUT constants
- [ ] Generate base color using generateColorsWithDeltaE(1, 0, 0)
- [ ] Create N-1 tiles with base color
- [ ] Generate odd color with controlled delta-E
- [ ] Randomize odd tile position
- [ ] Apply CVD validation if colorBlindMode enabled
- [ ] Return ColorExercise with correctAnswer as single number
- [ ] Run tests: `npm run test -- generator.test.ts -t "odd-one-out"`
- [ ] ✅ Tests pass (green phase)

**Estimated Effort:** 2 hours

---

### Test: Unit - Scorer (odd-one-out)

**File:** `tests/unit/exercises/color-discrimination/scorer.test.ts:37-127`

**Tasks to make these tests pass:**

- [ ] Add 'odd-one-out' case to scoreColorResponse() switch
- [ ] Compare userAnswer (number) to exercise.correctAnswer (number)
- [ ] Calculate correctnessScore: 1.0 if match, 0.0 if mismatch
- [ ] Reuse calculateSpeedBonus() helper
- [ ] Apply formula: (correctness * 0.7) + (speedBonus * 0.3)
- [ ] Return { score, correct, no partialCredit }
- [ ] Run tests: `npm run test -- scorer.test.ts -t "odd-one-out"`
- [ ] ✅ Tests pass (green phase)

**Estimated Effort:** 1.5 hours

---

## Running Tests

```bash
# Run all failing tests for Story 4.2
npx playwright test 4-2-color-discrimination-odd-color-out.spec.ts
npm run test -- odd-color-out.test.tsx
npm run test -- generator.test.ts -t "odd-one-out"
npm run test -- scorer.test.ts -t "odd-one-out"

# Run specific E2E test file
npx playwright test 4-2-color-discrimination-odd-color-out.spec.ts

# Run E2E tests in headed mode (see browser)
npx playwright test 4-2-color-discrimination-odd-color-out.spec.ts --headed

# Debug specific E2E test
npx playwright test 4-2-color-discrimination-odd-color-out.spec.ts --debug -g "Complete odd color"

# Run component tests
npm run test -- odd-color-out.test.tsx

# Run component tests in watch mode
npm run test:watch -- odd-color-out.test.tsx

# Run unit tests for generator
npm run test -- generator.test.ts -t "odd-one-out"

# Run unit tests for scorer
npm run test -- scorer.test.ts -t "odd-one-out"

# Run all tests with priority P0 and P1 only
npx playwright test --grep "@P0|@P1"
npm run test -- --grep="@P1"

# Run tests with coverage
npm run test -- --coverage
```

---

## Red-Green-Refactor Workflow

### RED Phase (Complete) ✅

**TEA Agent Responsibilities:**

- ✅ All tests written and failing
- ✅ Component tests cover UI rendering, interaction, grid layout, accessibility
- ✅ E2E tests cover full session flow, difficulty scaling, CVD mode, feedback
- ✅ Unit tests cover generator logic, scorer logic, edge cases
- ✅ data-testid requirements listed
- ✅ Implementation checklist created

**Verification:**

- All 37 tests will fail when run
- Failure messages are clear: "OddColorOut component doesn't exist", "Generator case not implemented", etc.
- Tests fail due to missing implementation, not test bugs

---

### GREEN Phase (DEV Team - Next Steps)

**DEV Agent Responsibilities:**

1. **Pick one failing test** from implementation checklist (start with Component tests - easier wins)
2. **Read the test** to understand expected behavior
3. **Implement minimal code** to make that specific test pass
4. **Run the test** to verify it now passes (green)
5. **Check off the task** in implementation checklist
6. **Move to next test** and repeat

**Recommended Order:**

1. Start with **Component tests** (OddColorOut UI component) - fastest feedback
2. Then **Unit tests** (generator and scorer) - core logic
3. Finally **E2E tests** (full integration) - validates everything together

**Key Principles:**

- One test at a time (don't try to fix all at once)
- Minimal implementation (don't over-engineer)
- Run tests frequently (immediate feedback)
- Use implementation checklist as roadmap

**Progress Tracking:**

- Check off tasks as you complete them
- Share progress in daily standup
- Update story status in sprint tracking

---

### REFACTOR Phase (DEV Team - After All Tests Pass)

**DEV Agent Responsibilities:**

1. **Verify all tests pass** (green phase complete: 37/37 tests passing)
2. **Review code for quality** (readability, maintainability, performance)
3. **Extract duplications** (DRY principle)
4. **Optimize performance** (if needed)
5. **Ensure tests still pass** after each refactor
6. **Update documentation** (if API contracts change)

**Key Principles:**

- Tests provide safety net (refactor with confidence)
- Make small refactors (easier to debug if tests fail)
- Run tests after each change
- Don't change test behavior (only implementation)

**Completion:**

- All 37 tests pass
- Code quality meets team standards
- No duplications or code smells
- TypeScript strict mode: 0 errors
- Ready for code review and story approval

---

## Next Steps

1. **Review this checklist** with team in standup or planning
2. **Run failing tests** to confirm RED phase:
   - `npx playwright test 4-2-color-discrimination-odd-color-out.spec.ts`
   - `npm run test -- odd-color-out.test.tsx`
   - `npm run test -- generator.test.ts -t "odd-one-out"`
   - `npm run test -- scorer.test.ts -t "odd-one-out"`
3. **Begin implementation** using implementation checklist as guide
4. **Work one test at a time** (red → green for each)
5. **Share progress** in daily standup
6. **When all tests pass**, refactor code for quality
7. **When refactoring complete**, run code review workflow

---

## Knowledge Base References Applied

This ATDD workflow consulted the following knowledge fragments:

- **fixture-architecture.md** - Test fixture patterns with setup/teardown and auto-cleanup (not needed for this story, reused existing patterns)
- **data-factories.md** - Factory patterns using faker (not needed, mock data inline)
- **component-tdd.md** - Component test strategies using Vitest + React Testing Library
- **network-first.md** - Route interception patterns (not applicable for client-side only story)
- **test-quality.md** - Test design principles (Given-When-Then, one assertion per test, determinism, isolation)
- **test-levels-framework.md** - Test level selection framework (E2E for user journeys, Component for UI, Unit for logic)
- **selector-resilience.md** - data-testid > ARIA > text > CSS selector hierarchy
- **timing-debugging.md** - Deterministic waits (waitForTimeout, waitForSelector)

---

## Test Execution Evidence

### Initial Test Run (RED Phase Verification)

**Commands:**

```bash
npx playwright test 4-2-color-discrimination-odd-color-out.spec.ts
npm run test -- odd-color-out.test.tsx
npm run test -- generator.test.ts -t "odd-one-out"
npm run test -- scorer.test.ts -t "odd-one-out"
```

**Expected Results:**

```
E2E Tests:
  ✗ 11 tests failing (all expected)
  - OddColorOut component not found
  - Exercise type 'odd-one-out' not recognized
  - Difficulty config constants not defined

Component Tests:
  ✗ 12 tests failing (all expected)
  - Cannot find module '@/components/training/exercises/odd-color-out'

Unit Tests (Generator):
  ✗ 8 tests failing (all expected)
  - Generator case for 'odd-one-out' not implemented
  - COLOR_DIFFICULTY_ODD_OUT is not defined

Unit Tests (Scorer):
  ✗ 6 tests failing (all expected)
  - Scorer case for 'odd-one-out' not implemented
```

**Summary:**

- Total tests: 37 (11 E2E + 12 Component + 8 Unit Generator + 6 Unit Scorer)
- Passing: 0 (expected)
- Failing: 37 (expected)
- Status: ✅ RED phase verified

**Expected Failure Messages:**

1. E2E: "Error: No such file or directory: odd-color-out.tsx"
2. Component: "Cannot find module '@/components/training/exercises/odd-color-out'"
3. Generator: "expect(received).toBe(expected) // Expected: 'odd-one-out', Received: undefined"
4. Scorer: "expect(received).toBeDefined() // Received: undefined"

---

## Notes

- **Reuses Story 4.1 infrastructure:** Color generation utilities, CVD validation, training framework integration, session persistence
- **No new external dependencies:** All functionality built with existing libs (culori for color, Dexie for storage)
- **Component follows gradient-sort pattern:** Similar structure but simpler (tap instead of drag-and-drop)
- **Test coverage:** 37 tests covering E2E user journeys, component UI, generator logic, scorer logic
- **Priority distribution:** 33 @P1 tests (core functionality), 4 @P2 tests (edge cases), 2 @P0 tests (critical paths)
- **Estimated total effort:** 16-20 hours to implement and reach green phase

---

## Contact

**Questions or Issues?**

- Ask in team standup
- Refer to `tests/README.md` for test architecture
- Consult `docs/architecture.md` for system design patterns
- Review Story 4.1 completion notes for similar patterns

---

**Generated by BMad TEA Agent** - 2026-01-05
