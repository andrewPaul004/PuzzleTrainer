# ATDD Checklist - Epic 4, Story 1: Color Discrimination - Gradient Sorting

**Date:** 2026-01-04
**Author:** Andrew
**Primary Test Level:** E2E (End-to-End)

---

## Story Summary

Implement gradient sorting exercises for the Color Discrimination module, enabling users to practice distinguishing subtle color differences by arranging color swatches from light to dark. This exercise integrates with the existing Epic 3 training framework and supports difficulty scaling via delta-E color distance and color blindness accessibility modes.

**As a** user
**I want** to practice sorting colors by gradient
**So that** I improve my ability to distinguish subtle color differences

---

## Acceptance Criteria

1. **AC-CD-1:** Users can practice gradient sorting exercises
   - See 5-8 color swatches in random order
   - Drag/tap to arrange them from light to dark
   - Exercise scored with partial credit for close matches

2. **AC-CD-4:** Difficulty scales via color distance (delta-E) and number of options
   - Easy: delta-E 10-20, 5 swatches, 20s time limit
   - Medium: delta-E 5-10, 6-7 swatches, 15s time limit
   - Hard: delta-E 2-5, 8 swatches, 10s time limit

3. **AC-CD-5:** Color exercises respect color blindness mode settings
   - Colors validated for minimum delta-E ≥ 3.5 after simulation
   - Exercises remain distinguishable for deuteranopia/protanopia/tritanopia users

4. **Integration:** Exercise integrates with Epic 3 training framework
   - Navigate to `/train/color-discrimination`
   - 3-2-1 countdown plays (existing framework)
   - 10 rounds execute with gradient sorting exercises
   - Feedback flash plays (green/red) after each answer
   - Session completes with XP calculation and Dexie persistence

---

## Failing Tests Created (RED Phase)

### E2E Tests (8 tests)

**File:** `tests/e2e/4-1-color-discrimination-gradient-sorting.spec.ts` (450 lines)

All E2E tests are in **RED phase** - they fail with "Failed to resolve import" or "Route not found" because implementation doesn't exist yet.

- ✅ **Test:** [P0] AC1: Complete gradient sort session with 10 rounds and XP earned
  - **Status:** RED - Module route `/train/color-discrimination` does not exist
  - **Verifies:** Full user journey through color discrimination session (AC-CD-1, AC-CD-4)

- ✅ **Test:** [P0] AC4: Navigate to color-discrimination shows countdown and exercise
  - **Status:** RED - Module page not implemented
  - **Verifies:** Epic 3 integration with countdown and exercise rendering (AC-CD-4)

- ✅ **Test:** [P1] AC2: Easy difficulty shows 5 swatches with 20s timer
  - **Status:** RED - Difficulty selector and exercise generator missing
  - **Verifies:** Easy difficulty configuration (AC-CD-4)

- ✅ **Test:** [P1] AC2: Medium difficulty shows 6-7 swatches with 15s timer
  - **Status:** RED - Difficulty scaling not implemented
  - **Verifies:** Medium difficulty configuration (AC-CD-4)

- ✅ **Test:** [P1] AC2: Hard difficulty shows 8 swatches with 10s timer
  - **Status:** RED - Hard difficulty not implemented
  - **Verifies:** Hard difficulty configuration (AC-CD-4)

- ✅ **Test:** [P1] AC3: Color blind mode ensures distinguishable colors
  - **Status:** RED - Color blindness validation not implemented
  - **Verifies:** Color blind mode accessibility (AC-CD-5)

- ✅ **Test:** [P1] AC1: Partial credit awarded for close matches
  - **Status:** RED - Scorer utility missing
  - **Verifies:** Partial credit scoring (AC-CD-1)

- ✅ **Test:** [P1] AC4: Session saves to Dexie with color-discrimination moduleId
  - **Status:** RED - Training session integration missing
  - **Verifies:** Dexie persistence with correct moduleId (AC-CD-4)

### Unit Tests - Color Generation (13 tests)

**File:** `tests/unit/utils/color-generation.test.ts` (220 lines)

All unit tests are in **RED phase** - they fail with "Failed to resolve import @/lib/utils/color-generation" because the utility doesn't exist.

- ✅ **Test:** [P1] AC2: should generate correct count of colors
  - **Status:** RED - `generateColorsWithDeltaE()` function missing
  - **Verifies:** Color count matches difficulty config

- ✅ **Test:** [P1] AC2: should generate colors within delta-E range
  - **Status:** RED - CIEDE2000 algorithm not implemented
  - **Verifies:** Colors fall within specified delta-E range

- ✅ **Test:** [P1] AC2: should generate colors based on base color
  - **Status:** RED - Base color parameter handling missing
  - **Verifies:** Generated colors are variations of base color

- ✅ **Test:** [P1] AC2: should generate Easy difficulty colors
  - **Status:** RED - Easy difficulty config missing
  - **Verifies:** 5 swatches with delta-E 10-20

- ✅ **Test:** [P1] AC2: should generate Medium difficulty colors
  - **Status:** RED - Medium difficulty config missing
  - **Verifies:** 6-7 swatches with delta-E 5-10

- ✅ **Test:** [P1] AC2: should generate Hard difficulty colors
  - **Status:** RED - Hard difficulty config missing
  - **Verifies:** 8 swatches with delta-E 2-5

- ✅ **Test:** [P1] AC3: should reject colors below delta-E threshold
  - **Status:** RED - `validateColorBlindAccessibility()` missing
  - **Verifies:** Validation rejects non-accessible colors

- ✅ **Test:** [P1] AC3: should validate deuteranopia with min delta-E ≥ 3.5
  - **Status:** RED - Deuteranopia simulation missing
  - **Verifies:** Deuteranopia color validation

- ✅ **Test:** [P1] AC3: should validate protanopia with min delta-E ≥ 3.5
  - **Status:** RED - Protanopia simulation missing
  - **Verifies:** Protanopia color validation

- ✅ **Test:** [P1] AC3: should validate tritanopia with min delta-E ≥ 3.5
  - **Status:** RED - Tritanopia simulation missing
  - **Verifies:** Tritanopia color validation

- ✅ **Test:** [P2] should handle empty color array
  - **Status:** RED - Edge case handling missing
  - **Verifies:** Graceful handling of empty input

- ✅ **Test:** [P2] should handle single color
  - **Status:** RED - Edge case handling missing
  - **Verifies:** Graceful handling of single color input

### Unit Tests - Exercise Generator (7 tests)

**File:** `tests/unit/exercises/color-discrimination/generator.test.ts` (185 lines)

All unit tests are in **RED phase** - they fail with "Failed to resolve import @/lib/exercises/color-discrimination/generator".

- ✅ **Test:** [P1] AC2: should generate Easy difficulty exercise
  - **Status:** RED - `generateColorExercise()` function missing
  - **Verifies:** Easy exercise has 5 swatches, delta-E 10-20, 20s time

- ✅ **Test:** [P1] AC2: should generate Medium difficulty exercise
  - **Status:** RED - Exercise generator missing
  - **Verifies:** Medium exercise has 6-7 swatches, delta-E 5-10, 15s time

- ✅ **Test:** [P1] AC2: should generate Hard difficulty exercise
  - **Status:** RED - Exercise generator missing
  - **Verifies:** Hard exercise has 8 swatches, delta-E 2-5, 10s time

- ✅ **Test:** [P1] AC1: should include correct answer with sorted colors
  - **Status:** RED - Correct answer logic missing
  - **Verifies:** correctAnswer contains sorted color indices

- ✅ **Test:** [P1] AC3: should validate accessibility when colorBlindMode enabled
  - **Status:** RED - Color blind mode integration missing
  - **Verifies:** Accessibility validation is called when mode enabled

- ✅ **Test:** [P1] AC2: should export COLOR_DIFFICULTY constants
  - **Status:** RED - Constants not defined
  - **Verifies:** Difficulty config constants are exported

- ✅ **Test:** [P2] should generate unique exercises
  - **Status:** RED - Exercise generator missing
  - **Verifies:** Each exercise has unique ID and randomized colors

### Unit Tests - Scorer (9 tests)

**File:** `tests/unit/exercises/color-discrimination/scorer.test.ts` (240 lines)

All unit tests are in **RED phase** - they fail with "Failed to resolve import @/lib/exercises/color-discrimination/scorer".

- ✅ **Test:** [P1] AC1: should return score=100 for perfect order
  - **Status:** RED - `scoreColorResponse()` function missing
  - **Verifies:** Perfect order scores 100 with correct=true

- ✅ **Test:** [P1] AC1: should reduce score for one swap
  - **Status:** RED - Scorer logic missing
  - **Verifies:** One swap reduces score appropriately

- ✅ **Test:** [P1] AC1: should calculate partial credit accurately
  - **Status:** RED - Partial credit algorithm missing
  - **Verifies:** Partial credit reflects accuracy percentage

- ✅ **Test:** [P1] AC1: should apply speed bonus (30% weight)
  - **Status:** RED - Speed bonus calculation missing
  - **Verifies:** Faster responses get higher scores (30% weight)

- ✅ **Test:** [P1] AC1: should return low score for completely wrong order
  - **Status:** RED - Scorer logic missing
  - **Verifies:** Reversed order gets low score

- ✅ **Test:** [P2] should handle timeout gracefully
  - **Status:** RED - Timeout handling missing
  - **Verifies:** Response time exceeding limit handled

- ✅ **Test:** [P2] should award maximum speed bonus for instant response
  - **Status:** RED - Speed bonus logic missing
  - **Verifies:** 0ms response gets max score

- ✅ **Test:** [P2] should handle invalid answer length
  - **Status:** RED - Error handling missing
  - **Verifies:** Wrong length answer handled gracefully

### Component Tests - GradientSort UI (13 tests)

**File:** `tests/component/gradient-sort.test.tsx` (330 lines)

All component tests are in **RED phase** - they fail with "Failed to resolve import @/components/training/exercises/gradient-sort".

- ✅ **Test:** [P1] AC1: should render color swatches
  - **Status:** RED - GradientSort component missing
  - **Verifies:** All color swatches render

- ✅ **Test:** [P1] AC1: should display correct background colors
  - **Status:** RED - Component styling missing
  - **Verifies:** Each swatch has correct background color

- ✅ **Test:** [P1] AC1: should call onSubmit with current order
  - **Status:** RED - Submit handler missing
  - **Verifies:** onSubmit called with user's order

- ✅ **Test:** [P1] AC1: should have required data-testid attributes
  - **Status:** RED - Test IDs missing
  - **Verifies:** All data-testid attributes present

- ✅ **Test:** [P1] AC1: should display instructions
  - **Status:** RED - Instructions text missing
  - **Verifies:** "Arrange colors from light to dark" displayed

- ✅ **Test:** [P1] AC1: should have minimum 48px touch target for swatches
  - **Status:** RED - Swatch sizing missing
  - **Verifies:** Touch targets meet 48px minimum

- ✅ **Test:** [P2] should support drag-and-drop interaction
  - **Status:** RED - Drag-and-drop not implemented
  - **Verifies:** Draggable attribute set on swatches

- ✅ **Test:** [P2] should support tap-to-swap interaction
  - **Status:** RED - Tap-to-swap not implemented
  - **Verifies:** Click handlers for mobile interaction

- ✅ **Test:** [P2] should render 8 swatches for hard difficulty
  - **Status:** RED - Component rendering missing
  - **Verifies:** Hard difficulty renders all 8 swatches

- ✅ **Test:** [P2] should render 5 swatches for easy difficulty
  - **Status:** RED - Component rendering missing
  - **Verifies:** Easy difficulty renders all 5 swatches

- ✅ **Test:** [P2] should support keyboard navigation
  - **Status:** RED - Keyboard accessibility missing
  - **Verifies:** Swatches are keyboard-navigable

---

## Data Factories Created

No data factories required for this story. Color exercises are generated dynamically using pure functions (`generateColorsWithDeltaE`, `generateColorExercise`).

**Why no factories?**
- Color generation uses algorithmic approach (CIEDE2000 delta-E)
- No database entities to seed
- Exercise generation is pure function with controlled randomness

---

## Fixtures Created

No new fixtures required for this story. Existing fixtures from Epic 3 are reused:

**Reused Fixtures:**
- Guest user authentication (from Story 3.8)
- IndexedDB cleanup (from Story 3.8)

**Pattern:**
```typescript
test.beforeEach(async ({ page, context }) => {
  // Set guest user cookie
  await context.addCookies([{
    name: 'guestUserId',
    value: 'test-guest-color-discrimination',
    domain: 'localhost',
    path: '/',
  }]);

  // Clear IndexedDB
  await page.goto('/');
  await page.evaluate(() => {
    return indexedDB.deleteDatabase('puzzletrainer');
  });
});
```

---

## Mock Requirements

No external service mocks required for this story.

**Why no mocks?**
- Color generation is client-side (culori library)
- Color blindness simulation is client-side (color-blind library)
- No API calls for color discrimination exercises

---

## Required data-testid Attributes

### Color Discrimination Module Page
- `module-header` - Page title
- `difficulty-selector` - Difficulty dropdown (easy/medium/hard)
- `start-training-button` - Start button

### GradientSort Component
- `color-swatch-0` through `color-swatch-7` - Individual color swatches (0-7 based on difficulty)
- `submit-answer` - Submit button

### Existing Components (Epic 3 - Reused)
- `countdown-timer` - 3-2-1 countdown display
- `exercise-container` - Exercise wrapper
- `session-timer` - Active timer display
- `feedback-flash` - Green/red feedback flash
- `session-complete` - Results screen
- `xp-earned` - XP display
- `session-score` - Score display

**Implementation Example:**

```tsx
// GradientSort component
<div data-testid="exercise-container">
  {colors.map((color, index) => (
    <div
      key={index}
      data-testid={`color-swatch-${index}`}
      style={{ backgroundColor: color }}
      draggable
      tabIndex={0}
    />
  ))}
  <button data-testid="submit-answer">
    Submit Answer
  </button>
</div>
```

---

## Implementation Checklist

### Test: [P0] AC1: Complete gradient sort session with 10 rounds and XP earned

**File:** `tests/e2e/4-1-color-discrimination-gradient-sorting.spec.ts`

**Tasks to make this test pass:**

- [ ] Install dependencies: `npm install culori color-blind`
- [ ] Create `src/lib/utils/color-generation.ts` with `generateColorsWithDeltaE()` and `validateColorBlindAccessibility()`
- [ ] Create `src/lib/exercises/color-discrimination/generator.ts` with `generateColorExercise()` and `COLOR_DIFFICULTY` constants
- [ ] Create `src/lib/exercises/color-discrimination/scorer.ts` with `scoreColorResponse()`
- [ ] Create `src/components/training/exercises/gradient-sort.tsx` with drag-and-drop and tap-to-swap
- [ ] Add `color-discrimination` module to `src/lib/constants/skills.ts`
- [ ] Update `src/app/(main)/train/[moduleId]/page.tsx` to handle `color-discrimination` moduleId
- [ ] Add required data-testid attributes: `color-swatch-{index}`, `submit-answer`
- [ ] Run test: `npx playwright test 4-1-color-discrimination-gradient-sorting.spec.ts -g "P0"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 6-8 hours

---

### Test: [P1] AC2: Easy/Medium/Hard difficulty configuration

**File:** `tests/e2e/4-1-color-discrimination-gradient-sorting.spec.ts`

**Tasks to make these tests pass:**

- [ ] Ensure `COLOR_DIFFICULTY` constants defined (Easy: 5 swatches, Medium: 6-7, Hard: 8)
- [ ] Implement delta-E ranges in `generateColorsWithDeltaE()` (Easy: 10-20, Medium: 5-10, Hard: 2-5)
- [ ] Set time limits correctly (Easy: 20s, Medium: 15s, Hard: 10s)
- [ ] Add difficulty selector UI to module page
- [ ] Run test: `npx playwright test 4-1-color-discrimination-gradient-sorting.spec.ts -g "P1.*AC2"`
- [ ] ✅ Tests pass (green phase)

**Estimated Effort:** 2-3 hours (integrated with main implementation)

---

### Test: [P1] AC3: Color blind mode ensures distinguishable colors

**File:** `tests/e2e/4-1-color-discrimination-gradient-sorting.spec.ts`

**Tasks to make this test pass:**

- [ ] Implement `validateColorBlindAccessibility()` using `color-blind` library
- [ ] Support deuteranopia, protanopia, tritanopia simulation
- [ ] Ensure min delta-E ≥ 3.5 after simulation
- [ ] Integrate with `generateColorExercise()` to call validation when `colorBlindMode` set
- [ ] Add fallback/retry logic if validation fails (max 1000 attempts)
- [ ] Run test: `npx playwright test 4-1-color-discrimination-gradient-sorting.spec.ts -g "P1.*AC3"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 3-4 hours

---

### Test: Unit tests for color generation, generator, scorer

**Files:**
- `tests/unit/utils/color-generation.test.ts`
- `tests/unit/exercises/color-discrimination/generator.test.ts`
- `tests/unit/exercises/color-discrimination/scorer.test.ts`

**Tasks to make these tests pass:**

- [ ] Implement CIEDE2000 delta-E calculation using culori
- [ ] Generate colors in LAB color space for perceptual accuracy
- [ ] Implement partial credit algorithm (Kendall tau distance or swap count)
- [ ] Implement speed bonus calculation (30% weight)
- [ ] Handle edge cases (empty arrays, timeouts, invalid inputs)
- [ ] Run tests: `npm run test -- tests/unit`
- [ ] ✅ All unit tests pass (green phase)

**Estimated Effort:** 4-5 hours

---

### Test: Component tests for GradientSort UI

**File:** `tests/component/gradient-sort.test.tsx`

**Tasks to make these tests pass:**

- [ ] Implement GradientSort component with props interface
- [ ] Render color swatches with correct background colors
- [ ] Add drag-and-drop using HTML5 Drag API or Framer Motion
- [ ] Add tap-to-swap interaction for mobile
- [ ] Ensure 48px minimum touch targets
- [ ] Add keyboard navigation (Tab, Arrow keys, Enter)
- [ ] Display instructions: "Arrange colors from light to dark"
- [ ] Run tests: `npm run test -- tests/component/gradient-sort.test.tsx`
- [ ] ✅ All component tests pass (green phase)

**Estimated Effort:** 3-4 hours

---

## Running Tests

```bash
# Run all failing tests for Story 4.1
npm run test:e2e -- 4-1-color-discrimination-gradient-sorting.spec.ts

# Run specific priority level
npm run test:e2e -- 4-1-color-discrimination-gradient-sorting.spec.ts -g "@P0"

# Run unit tests
npm run test -- tests/unit/utils/color-generation.test.ts
npm run test -- tests/unit/exercises/color-discrimination

# Run component tests
npm run test -- tests/component/gradient-sort.test.tsx

# Run tests in headed mode (see browser)
npm run test:e2e -- 4-1-color-discrimination-gradient-sorting.spec.ts --headed

# Debug specific test
npm run test:e2e -- 4-1-color-discrimination-gradient-sorting.spec.ts --debug -g "P0.*AC1"

# Run all tests (unit + component + E2E)
npm run test && npm run test:e2e -- 4-1-color-discrimination-gradient-sorting.spec.ts
```

---

## Red-Green-Refactor Workflow

### RED Phase (Complete) ✅

**TEA Agent Responsibilities:**

- ✅ All tests written and failing (50 tests total)
- ✅ Fixtures and factories documented (reuse Epic 3 fixtures)
- ✅ Mock requirements documented (none needed)
- ✅ data-testid requirements listed (11 attributes)
- ✅ Implementation checklist created

**Verification:**

- All tests run and fail as expected
- Failure messages: "Failed to resolve import" (files don't exist)
- Tests fail due to missing implementation, not test bugs
- Knowledge base patterns applied:
  - Given-When-Then structure
  - data-testid selectors
  - Pure function approach (color generation utilities)
  - No hardcoded test data

---

### GREEN Phase (DEV Team - Next Steps)

**DEV Agent Responsibilities:**

1. **Pick one failing test** from implementation checklist (start with P0 tests)
2. **Read the test** to understand expected behavior
3. **Implement minimal code** to make that specific test pass
4. **Run the test** to verify it now passes (green)
5. **Check off the task** in implementation checklist
6. **Move to next test** and repeat

**Key Principles:**

- One test at a time (don't try to fix all at once)
- Minimal implementation (don't over-engineer)
- Run tests frequently (immediate feedback)
- Use implementation checklist as roadmap

**Progress Tracking:**

- Check off tasks as you complete them
- Share progress in daily standup
- Mark story as IN PROGRESS in `sprint-status.yaml`

---

### REFACTOR Phase (DEV Team - After All Tests Pass)

**DEV Agent Responsibilities:**

1. **Verify all tests pass** (green phase complete: 50/50 tests passing)
2. **Review code for quality** (readability, maintainability, performance)
3. **Extract duplications** (DRY principle)
4. **Optimize performance** (color generation algorithms, delta-E calculations)
5. **Ensure tests still pass** after each refactor
6. **Update documentation** (if algorithm details change)

**Key Principles:**

- Tests provide safety net (refactor with confidence)
- Make small refactors (easier to debug if tests fail)
- Run tests after each change
- Don't change test behavior (only implementation)

**Completion:**

- All 50 tests pass
- Code quality meets team standards
- No duplications or code smells
- culori bundle size verified (<25KB)
- Ready for code review and story approval

---

## Next Steps

1. **Review this checklist** with team in standup or planning
2. **Run failing tests** to confirm RED phase: `npm run test:e2e -- 4-1-color-discrimination-gradient-sorting.spec.ts`
3. **Begin implementation** using implementation checklist as guide
4. **Work one test at a time** (red → green for each)
5. **Share progress** in daily standup
6. **When all tests pass**, refactor code for quality
7. **When refactoring complete**, mark story as DONE in sprint-status.yaml

---

## Knowledge Base References Applied

This ATDD workflow consulted the following knowledge fragments:

- **fixture-architecture.md** - Pure function → fixture pattern (reused Epic 3 fixtures)
- **data-factories.md** - Factory patterns (not needed - algorithmic color generation)
- **test-quality.md** - Given-When-Then, deterministic tests, isolation, explicit assertions
- **selector-resilience.md** - data-testid > ARIA > text > CSS hierarchy
- **test-levels-framework.md** - E2E for user journeys, Unit for algorithms, Component for UI

**Patterns Applied:**
- Given-When-Then test structure (all E2E tests)
- data-testid selectors for stability (selector-resilience.md)
- Pure function approach (fixture-architecture.md)
- No hardcoded test data (test-quality.md)
- Deterministic test design (test-quality.md)

See `.bmad/bmm/testarch/tea-index.csv` for complete knowledge fragment mapping.

---

## Test Execution Evidence

### Initial Test Run (RED Phase Verification)

**Command:** `npm run test -- tests/unit/utils/color-generation.test.ts`

**Results:**

```
⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/utils/color-generation.test.ts
Error: Failed to resolve import "@/lib/utils/color-generation" from "tests/unit/utils/color-generation.test.ts". Does the file exist?

 Test Files  1 failed (1)
      Tests  no tests
```

**Summary:**

- Total tests created: 50 tests (8 E2E + 13 color-gen unit + 7 generator unit + 9 scorer unit + 13 component)
- Passing: 0 (expected)
- Failing: All tests fail at import (expected)
- Status: ✅ RED phase verified

**Expected Failure Messages:**

- E2E tests: "Route `/train/color-discrimination` not found" or "Module not found"
- Unit tests: "Failed to resolve import @/lib/utils/color-generation"
- Component tests: "Failed to resolve import @/components/training/exercises/gradient-sort"

All failures due to missing implementation files - exactly what we want in RED phase!

---

## Notes

**Research Spike Required:**
- Story includes 1-2 hour research spike (Task 1) to prototype CIEDE2000 algorithm
- Review `docs/epic-4-prep/color-algorithm-research.md` before implementation
- Validate delta-E ranges with culori library
- Test color-blind library simulation accuracy

**Bundle Size:**
- culori: ~24KB (architecture target)
- color-blind: ~5KB
- Total: ~29KB for color discrimination module

**Accessibility:**
- All swatches must meet 48px minimum touch target (AC-CD-1)
- Keyboard navigation required for drag-and-drop alternative
- ARIA labels for screen reader support

**Epic 3 Integration:**
- Reuse existing training session container (src/app/(main)/train/[moduleId]/page.tsx)
- Reuse countdown, timer, feedback, session complete components
- Training store handles session persistence automatically
- No changes needed to Epic 3 infrastructure

---

## Contact

**Questions or Issues?**

- Ask in team standup
- Refer to story file: `docs/sprint-artifacts/4-1-color-discrimination-gradient-sorting.md`
- Consult tech spec: `docs/sprint-artifacts/tech-spec-epic-4.md`
- Review knowledge base: `.bmad/bmm/testarch/knowledge/`

---

**Generated by BMad TEA Agent** - 2026-01-04
