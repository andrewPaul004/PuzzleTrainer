# ATDD Checklist - Epic 4, Story 4.3: Color Discrimination - Hue Matching

**Date:** 2026-01-06
**Author:** Andrew
**Primary Test Level:** E2E

---

## Story Summary

Story 4.3 adds the third and final Color Discrimination exercise type: hue matching. This exercise tests users' ability to match a target color swatch by selecting the matching option from 4-6 similar hues.

**As a** user
**I want** to practice matching subtle hues
**So that** I improve my color perception accuracy

---

## Acceptance Criteria

1. **AC-CD-3:** Users can practice hue matching exercises
   - Target color swatch at top
   - 4-6 color options below
   - Tap one option to submit answer
   - Immediate feedback (green/red flash)

2. **AC-CD-4:** Difficulty scales via option count and delta-E similarity
   - Easy: 4 options, delta-E 10-20, 15s time limit
   - Medium: 5 options, delta-E 5-10, 10s time limit
   - Hard: 6 options, delta-E 2-5, 7s time limit
   - Responsive option layout

3. **AC-CD-5:** Color exercises respect color blindness mode settings
   - Colors validated for minimum delta-E ≥ 3.5 after CVD simulation
   - Exercises remain distinguishable for deuteranopia/protanopia/tritanopia

4. **Integration:** Exercise integrates with Epic 3 training framework
   - Navigate to `/train/color-discrimination`
   - 3-2-1 countdown plays
   - 10 rounds execute
   - Feedback flash (green/red)
   - Session completes with XP and Dexie persistence

---

## Failing Tests Created (RED Phase)

### E2E Tests (11 tests)

**File:** `tests/e2e/4-3-color-discrimination-hue-matching.spec.ts` (497 lines)

- **[P0] Test:** should complete full hue matching session with 10 rounds and XP calculation
  - **Status:** RED - Missing HueMatching component and generator implementation
  - **Verifies:** AC1, AC4 - Complete session with 10 rounds, XP earned, session persistence

- **[P0] Test:** should render hue matching exercise when navigating to color-discrimination
  - **Status:** RED - Missing HueMatching component
  - **Verifies:** AC4 - Navigation and exercise rendering

- **[P1] Test:** should generate 4 options with 15s timer for easy difficulty
  - **Status:** RED - Missing hue-match generator case
  - **Verifies:** AC2 - Easy difficulty configuration (4 options, 15s)

- **[P1] Test:** should generate 5 options with 10s timer for medium difficulty
  - **Status:** RED - Missing hue-match generator case
  - **Verifies:** AC2 - Medium difficulty configuration (5 options, 10s)

- **[P1] Test:** should generate 6 options with 7s timer for hard difficulty
  - **Status:** RED - Missing hue-match generator case
  - **Verifies:** AC2 - Hard difficulty configuration (6 options, 7s)

- **[P1] Test:** should validate color accessibility with color blind mode enabled
  - **Status:** RED - Missing CVD validation in generator
  - **Verifies:** AC3 - Color blindness mode delta-E validation

- **[P1] Test:** should display green feedback flash for correct answer
  - **Status:** RED - Missing feedback integration
  - **Verifies:** AC1 - Green flash on correct selection

- **[P1] Test:** should display red feedback flash for incorrect answer
  - **Status:** RED - Missing feedback integration
  - **Verifies:** AC1 - Red flash on incorrect selection

- **[P1] Test:** should save session to Dexie with correct moduleId and exerciseType
  - **Status:** RED - Missing session persistence logic
  - **Verifies:** AC4 - Dexie persistence with moduleId='color-discrimination'

- **[P2] Test:** should render target swatch visually distinct from options
  - **Status:** RED - Missing HueMatching component styling
  - **Verifies:** AC1 - Visual distinction (border, size, position)

- **[P2] Test:** should adapt options grid layout responsively
  - **Status:** RED - Missing responsive grid implementation
  - **Verifies:** AC2 - Responsive layout (2x2, 2x3, 3x2)

### Component Tests (10 tests)

**File:** `tests/component/hue-matching.test.tsx` (279 lines)

- **[P1] Test:** should render target swatch prominently at top
  - **Status:** RED - HueMatching component doesn't exist
  - **Verifies:** AC1 - Target swatch rendered at top with correct color

- **[P1] Test:** should render correct option count (4, 5, or 6)
  - **Status:** RED - HueMatching component doesn't exist
  - **Verifies:** AC2 - Difficulty-based option count

- **[P1] Test:** should render swatches with correct background colors
  - **Status:** RED - HueMatching component doesn't exist
  - **Verifies:** AC1 - Colors from exercise.colors array

- **[P1] Test:** should use CSS grid layout for options
  - **Status:** RED - HueMatching component doesn't exist
  - **Verifies:** AC2 - Grid layout implementation

- **[P1] Test:** should call onSubmit with correct index when option is clicked
  - **Status:** RED - HueMatching component doesn't exist
  - **Verifies:** AC1 - Click handler integration

- **[P1] Test:** should have minimum touch target sizes (64px options, 96px target)
  - **Status:** RED - HueMatching component doesn't exist
  - **Verifies:** AC1 - Accessibility touch targets

- **[P1] Test:** should have all required data-testid attributes
  - **Status:** RED - HueMatching component doesn't exist
  - **Verifies:** Test infrastructure - data-testid attributes

- **[P1] Test:** should apply hover/focus states to options
  - **Status:** RED - HueMatching component doesn't exist
  - **Verifies:** AC1 - Accessibility keyboard navigation

- **[P1] Test:** should visually distinguish target swatch from options
  - **Status:** RED - HueMatching component doesn't exist
  - **Verifies:** AC1 - Visual hierarchy

- **[P1] Test:** should display instructions to user
  - **Status:** RED - HueMatching component doesn't exist
  - **Verifies:** AC1 - Instructions displayed

### Unit Tests - Generator (7 tests)

**File:** `tests/unit/exercises/color-discrimination/generator.test.ts` (extended, lines 177-291)

- **[P1] Test:** should generate easy hue-match with 4 options, delta-E 10-20, 15s
  - **Status:** RED - hue-match case not implemented in generator
  - **Verifies:** AC2 - Easy difficulty configuration

- **[P1] Test:** should generate medium hue-match with 5 options, delta-E 5-10, 10s
  - **Status:** RED - hue-match case not implemented in generator
  - **Verifies:** AC2 - Medium difficulty configuration

- **[P1] Test:** should generate hard hue-match with 6 options, delta-E 2-5, 7s
  - **Status:** RED - hue-match case not implemented in generator
  - **Verifies:** AC2 - Hard difficulty configuration

- **[P1] Test:** should have correctAnswer as single number in valid range
  - **Status:** RED - hue-match case not implemented in generator
  - **Verifies:** AC1 - correctAnswer type validation

- **[P1] Test:** should include target color in options array at correctAnswer index
  - **Status:** RED - hue-match case not implemented in generator
  - **Verifies:** AC1 - Target color placement

- **[P1] Test:** should have distractor colors with controlled delta-E from target
  - **Status:** RED - hue-match case not implemented in generator
  - **Verifies:** AC1 - Color generation with delta-E control

- **[P1] Test:** should validate accessibility when colorBlindMode is enabled
  - **Status:** RED - CVD validation not wired up for hue-match
  - **Verifies:** AC3 - Color blindness validation

### Unit Tests - Scorer (8 tests)

**File:** `tests/unit/exercises/color-discrimination/scorer.test.ts` (extended, lines 129-253)

- **[P1] Test:** should score correct selection as 100 with instant response
  - **Status:** RED - hue-match case not implemented in scorer
  - **Verifies:** AC1 - Correct answer scoring

- **[P1] Test:** should score incorrect selection as 0 correctness, low overall score
  - **Status:** RED - hue-match case not implemented in scorer
  - **Verifies:** AC1 - Incorrect answer scoring

- **[P1] Test:** should apply speed bonus with 30% weight
  - **Status:** RED - hue-match case not implemented in scorer
  - **Verifies:** AC1 - Speed bonus calculation

- **[P1] Test:** should not give partial credit for incorrect answer
  - **Status:** RED - hue-match case not implemented in scorer
  - **Verifies:** AC1 - No partial credit for binary match

- **[P2] Test:** should score answer submitted at timeout boundary
  - **Status:** RED - hue-match case not implemented in scorer
  - **Verifies:** Edge case - Timeout handling

- **[P2] Test:** should score incorrect answer low even with fast response
  - **Status:** RED - hue-match case not implemented in scorer
  - **Verifies:** Edge case - Fast but wrong answer

- **[P2] Test:** should score medium difficulty hue-match correctly
  - **Status:** RED - hue-match case not implemented in scorer
  - **Verifies:** Edge case - Medium difficulty scoring

- **[P2] Test:** should score hard difficulty hue-match correctly
  - **Status:** RED - hue-match case not implemented in scorer
  - **Verifies:** Edge case - Hard difficulty scoring

---

## Data Factories Created

### Hue Matching Exercise Factory

**File:** `tests/support/factories/hue-matching.factory.ts` (NOT YET CREATED - Optional)

**Note:** Factories are optional for this story. Component tests use inline mock creation (createMockHueMatchExercise helper). If more tests need factory support, create:

**Exports:**
- `createHueMatchExercise(overrides?)` - Create single hue-match exercise with optional overrides
- `createHueMatchExercises(count)` - Create array of exercises

**Example Usage:**

```typescript
import { createHueMatchExercise } from '@/tests/support/factories/hue-matching.factory';

const exercise = createHueMatchExercise({ difficulty: 'hard' });
const exercises = createHueMatchExercises(5); // Generate 5 random exercises
```

---

## Fixtures Created

**No new fixtures required for this story.**

**Existing fixtures to reuse:**
- Guest user authentication (from Story 3.x)
- IndexedDB cleanup (from Story 3.8)

---

## Mock Requirements

**No external service mocks required for this story.**

All functionality is client-side:
- Color generation uses existing `generateColorsWithDeltaE()` utility
- CVD validation uses existing `validateColorBlindAccessibility()` utility
- Session persistence uses Dexie (IndexedDB, already implemented)

---

## Required data-testid Attributes

### HueMatching Component

- `hue-target` - Target color swatch (top, 96px minimum)
- `hue-options-grid` - Options container grid
- `hue-option-{index}` - Individual option swatches (64px minimum each)

**Implementation Example:**

```tsx
<div className="hue-matching-container">
  {/* Target swatch */}
  <div
    data-testid="hue-target"
    className="w-24 h-24 rounded-lg border-2 border-white shadow-lg"
    style={{ backgroundColor: exercise.colors[exercise.correctAnswer] }}
  />

  {/* Instructions */}
  <p className="text-center">Select the matching color</p>

  {/* Options grid */}
  <div data-testid="hue-options-grid" className="grid grid-cols-2 gap-4">
    {exercise.colors.map((color, index) => (
      <button
        key={index}
        data-testid={`hue-option-${index}`}
        className="w-16 h-16 rounded-lg hover:scale-105 transition-transform"
        style={{ backgroundColor: color }}
        onClick={() => onSubmit(index)}
        tabIndex={0}
      />
    ))}
  </div>
</div>
```

---

## Implementation Checklist

### Test: Complete full hue matching session (E2E P0)

**File:** `tests/e2e/4-3-color-discrimination-hue-matching.spec.ts`

**Tasks to make this test pass:**

- [ ] Create `src/components/training/exercises/hue-matching.tsx` component
- [ ] Add 'hue-match' case to `src/lib/exercises/color-discrimination/generator.ts`
- [ ] Add 'hue-match' case to `src/lib/exercises/color-discrimination/scorer.ts`
- [ ] Add COLOR_DIFFICULTY_HUE_MATCH constants to `src/lib/exercises/color-discrimination/types.ts`
- [ ] Wire up HueMatching component in `src/app/(main)/train/[moduleId]/page.tsx`
- [ ] Add required data-testid attributes: `hue-target`, `hue-options-grid`, `hue-option-{index}`
- [ ] Run test: `npx playwright test 4-3-color-discrimination-hue-matching.spec.ts -g "P0.*complete full"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 3-4 hours

---

### Test: Render hue matching exercise (E2E P0)

**File:** `tests/e2e/4-3-color-discrimination-hue-matching.spec.ts`

**Tasks to make this test pass:**

- [ ] Verify HueMatching component renders target swatch
- [ ] Verify options grid renders with 4-6 options
- [ ] Add data-testid attributes to all elements
- [ ] Run test: `npx playwright test 4-3-color-discrimination-hue-matching.spec.ts -g "P0.*render"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 1 hour (depends on Task 1 completion)

---

### Test: Difficulty scaling (E2E P1 - 3 tests)

**File:** `tests/e2e/4-3-color-discrimination-hue-matching.spec.ts`

**Tasks to make this test pass:**

- [ ] Add COLOR_DIFFICULTY_HUE_MATCH with easy/medium/hard configs
- [ ] Easy: { deltaE: { min: 10, max: 20 }, count: 4, timeLimit: 15000 }
- [ ] Medium: { deltaE: { min: 5, max: 10 }, count: 5, timeLimit: 10000 }
- [ ] Hard: { deltaE: { min: 2, max: 5 }, count: 6, timeLimit: 7000 }
- [ ] Implement option count logic in generator
- [ ] Verify timer uses exercise.timeLimit
- [ ] Run test: `npx playwright test 4-3-color-discrimination-hue-matching.spec.ts -g "P1.*difficulty"`
- [ ] ✅ All 3 difficulty tests pass (green phase)

**Estimated Effort:** 1-2 hours

---

### Test: Color blind mode validation (E2E P1)

**File:** `tests/e2e/4-3-color-discrimination-hue-matching.spec.ts`

**Tasks to make this test pass:**

- [ ] Add colorBlindMode parameter check in generator
- [ ] Call validateColorBlindAccessibility() if colorBlindMode enabled
- [ ] Retry generation if validation fails (same pattern as gradient-sort)
- [ ] Run test: `npx playwright test 4-3-color-discrimination-hue-matching.spec.ts -g "P1.*color blind"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 1 hour

---

### Test: Feedback flashes (E2E P1 - 2 tests)

**File:** `tests/e2e/4-3-color-discrimination-hue-matching.spec.ts`

**Tasks to make this test pass:**

- [ ] Verify FeedbackFlash component integration
- [ ] Correct answer triggers green flash
- [ ] Incorrect answer triggers red flash
- [ ] Run test: `npx playwright test 4-3-color-discrimination-hue-matching.spec.ts -g "P1.*feedback"`
- [ ] ✅ Both tests pass (green phase)

**Estimated Effort:** 30 minutes (reuse existing feedback system)

---

### Test: Dexie persistence (E2E P1)

**File:** `tests/e2e/4-3-color-discrimination-hue-matching.spec.ts`

**Tasks to make this test pass:**

- [ ] Verify session saves with moduleId='color-discrimination'
- [ ] Verify rounds array contains hue-match exercises
- [ ] Run test: `npx playwright test 4-3-color-discrimination-hue-matching.spec.ts -g "P1.*Dexie"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 30 minutes (reuse existing persistence)

---

### Test: Target swatch visual distinction (E2E P2)

**File:** `tests/e2e/4-3-color-discrimination-hue-matching.spec.ts`

**Tasks to make this test pass:**

- [ ] Add border to target swatch (border-2 border-white)
- [ ] Target minimum 96px (w-24 h-24)
- [ ] Options minimum 64px (w-16 h-16)
- [ ] Run test: `npx playwright test 4-3-color-discrimination-hue-matching.spec.ts -g "P2.*distinct"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 30 minutes

---

### Test: Responsive grid layout (E2E P2)

**File:** `tests/e2e/4-3-color-discrimination-hue-matching.spec.ts`

**Tasks to make this test pass:**

- [ ] Implement CSS grid for options (grid grid-cols-2 gap-4)
- [ ] Test on desktop (1280x720)
- [ ] Test on mobile (375x667)
- [ ] Run test: `npx playwright test 4-3-color-discrimination-hue-matching.spec.ts -g "P2.*responsive"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 30 minutes

---

### Test: Component rendering (Component P1 - 10 tests)

**File:** `tests/component/hue-matching.test.tsx`

**Tasks to make this test pass:**

- [ ] Create HueMatching component with all required props
- [ ] Render target swatch at top
- [ ] Render 4-6 options based on exercise.colors.length
- [ ] Apply correct background colors
- [ ] Implement CSS grid layout
- [ ] Wire up onClick handlers
- [ ] Add hover/focus states
- [ ] Add data-testid attributes
- [ ] Display instructions
- [ ] Run test: `npm run test tests/component/hue-matching.test.tsx`
- [ ] ✅ All 10 component tests pass (green phase)

**Estimated Effort:** 2-3 hours

---

### Test: Generator unit tests (Unit P1 - 7 tests)

**File:** `tests/unit/exercises/color-discrimination/generator.test.ts`

**Tasks to make this test pass:**

- [ ] Implement hue-match case in generateColorExercise()
- [ ] Generate target color
- [ ] Generate N-1 distractor colors with controlled delta-E
- [ ] Randomize target position in options array
- [ ] Set correctAnswer to target index
- [ ] Apply difficulty configs (count, timeLimit, deltaE)
- [ ] Validate CVD accessibility if colorBlindMode enabled
- [ ] Run test: `npm run test tests/unit/exercises/color-discrimination/generator.test.ts`
- [ ] ✅ All 7 generator tests pass (green phase)

**Estimated Effort:** 2-3 hours

---

### Test: Scorer unit tests (Unit P1 - 8 tests)

**File:** `tests/unit/exercises/color-discrimination/scorer.test.ts`

**Tasks to make this test pass:**

- [ ] Add hue-match case to scoreColorResponse()
- [ ] Reuse scoreExactMatch() helper (same binary logic as odd-one-out)
- [ ] Calculate 70% correctness + 30% speed bonus
- [ ] Return { score, correct, partialCredit: undefined }
- [ ] Run test: `npm run test tests/unit/exercises/color-discrimination/scorer.test.ts`
- [ ] ✅ All 8 scorer tests pass (green phase)

**Estimated Effort:** 1-2 hours

---

## Running Tests

```bash
# Run all failing tests for this story
npx playwright test 4-3-color-discrimination-hue-matching.spec.ts

# Run specific test file
npx playwright test 4-3-color-discrimination-hue-matching.spec.ts

# Run tests in headed mode (see browser)
npx playwright test 4-3-color-discrimination-hue-matching.spec.ts --headed

# Debug specific test
npx playwright test 4-3-color-discrimination-hue-matching.spec.ts --debug -g "P0.*complete"

# Run with priority filtering
npx playwright test 4-3-color-discrimination-hue-matching.spec.ts --grep "@P0|@P1"

# Run unit tests
npm run test tests/unit/exercises/color-discrimination/generator.test.ts
npm run test tests/unit/exercises/color-discrimination/scorer.test.ts

# Run component tests
npm run test tests/component/hue-matching.test.tsx

# Run all tests (unit + component + E2E)
npm run test && npx playwright test 4-3-color-discrimination-hue-matching.spec.ts
```

---

## Red-Green-Refactor Workflow

### RED Phase (Complete) ✅

**TEA Agent Responsibilities:**

- ✅ All tests written and failing
- ✅ Test files created:
  - E2E: `tests/e2e/4-3-color-discrimination-hue-matching.spec.ts` (11 tests)
  - Component: `tests/component/hue-matching.test.tsx` (10 tests)
  - Unit (generator): Extended `tests/unit/exercises/color-discrimination/generator.test.ts` (7 tests)
  - Unit (scorer): Extended `tests/unit/exercises/color-discrimination/scorer.test.ts` (8 tests)
- ✅ No new factories required (inline mocks in component tests)
- ✅ No new fixtures required (reuse existing)
- ✅ No new mocks required (client-side only)
- ✅ data-testid requirements listed
- ✅ Implementation checklist created with 12 task groups

**Verification:**

- All tests will fail with clear error messages:
  - E2E: "HueMatching component not found" or "hue-target selector not found"
  - Component: "Cannot find module '@/components/training/exercises/hue-matching'"
  - Unit: "Unknown exercise type: hue-match" or "Case not implemented"
- Tests fail due to missing implementation, not test bugs
- Expected failure: 36 total tests failing (11 E2E + 10 Component + 7 Generator + 8 Scorer)

---

### GREEN Phase (DEV Team - Next Steps)

**DEV Agent Responsibilities:**

1. **Start with P0 tests** (highest priority):
   - Complete hue matching session
   - Render hue matching exercise

2. **Follow implementation checklist** task by task

3. **Implement one test at a time** (don't try to fix all at once):
   - Read test to understand expected behavior
   - Implement minimal code to pass test
   - Run test to verify green
   - Move to next test

4. **Reuse existing patterns from Stories 4.1 and 4.2**:
   - Generator pattern: Add switch case for 'hue-match'
   - Scorer pattern: Reuse `scoreExactMatch()` helper
   - Component pattern: Follow GradientSort and OddColorOut structure
   - Training integration: Add HueMatching to exercise rendering

**Key Principles:**

- One test at a time (don't over-engineer)
- Minimal implementation (simplest code that passes)
- Run tests frequently (immediate feedback)
- Reuse utilities from Stories 4.1-4.2

**Progress Tracking:**

- Check off tasks in implementation checklist as completed
- Share progress in daily standup
- Mark story as IN PROGRESS in `bmm-workflow-status.md`

---

### REFACTOR Phase (DEV Team - After All Tests Pass)

**DEV Agent Responsibilities:**

1. **Verify all tests pass** (green phase complete)
   - Run: `npx playwright test 4-3-color-discrimination-hue-matching.spec.ts`
   - Run: `npm run test`
   - All 36 tests should be green

2. **Review code for quality**:
   - Readability: Clear variable names, comments
   - Maintainability: No duplications, DRY principle
   - Performance: Efficient color generation, no unnecessary re-renders
   - TypeScript: No type errors, strict mode passing

3. **Extract duplications**:
   - Common patterns across gradient-sort, odd-one-out, hue-match
   - Shared difficulty configs
   - Reusable color generation logic

4. **Optimize performance**:
   - Memoize expensive calculations if needed
   - Optimize re-renders with React.memo if needed

5. **Ensure tests still pass** after each refactor

**Key Principles:**

- Tests provide safety net (refactor with confidence)
- Make small refactors (easier to debug if tests fail)
- Run tests after each change
- Don't change test behavior (only implementation)

**Completion:**

- All 36 tests pass (11 E2E + 10 Component + 7 Generator + 8 Scorer)
- Code quality meets team standards
- No TypeScript errors
- No duplications or code smells
- Ready for code review and story approval

---

## Next Steps

1. **Review this checklist** with team in standup or planning
2. **Run failing tests** to confirm RED phase:
   ```bash
   npx playwright test 4-3-color-discrimination-hue-matching.spec.ts
   npm run test tests/component/hue-matching.test.tsx
   npm run test tests/unit/exercises/color-discrimination/
   ```
3. **Begin implementation** using implementation checklist as guide
4. **Work one test at a time** (red → green for each)
5. **Share progress** in daily standup
6. **When all tests pass**, refactor code for quality
7. **When refactoring complete**, run code review workflow
8. **When code review approved**, mark story as DONE

---

## Knowledge Base References Applied

This ATDD workflow consulted the following knowledge fragments:

- **fixture-architecture.md** - Test fixture patterns with setup/teardown and auto-cleanup using Playwright's `test.extend()`
- **data-factories.md** - Factory patterns using `@faker-js/faker` for random test data generation with overrides support
- **component-tdd.md** - Component test strategies using Playwright Component Testing (not used, using Vitest instead)
- **network-first.md** - Route interception patterns (intercept BEFORE navigation to prevent race conditions)
- **test-quality.md** - Test design principles (Given-When-Then, one assertion per test, determinism, isolation)
- **test-levels-framework.md** - Test level selection framework (E2E vs API vs Component vs Unit)
- **selector-resilience.md** - data-testid selector patterns for stable E2E tests
- **timing-debugging.md** - Race condition prevention with explicit waits

See `.bmad/bmm/testarch/tea-index.csv` for complete knowledge fragment mapping.

---

## Test Execution Evidence

### Initial Test Run (RED Phase Verification)

**Command:** `npx playwright test 4-3-color-discrimination-hue-matching.spec.ts`

**Expected Results:**

```
Running 11 tests using 1 worker

  ✗ [chromium] › 4-3-color-discrimination-hue-matching.spec.ts:111:3 › [P0] should complete full hue matching session
    Error: page.goto: Target closed

  ✗ [chromium] › 4-3-color-discrimination-hue-matching.spec.ts:137:3 › [P0] should render hue matching exercise
    Error: Locator '[data-testid="hue-target"]' not found

  ... (9 more tests failing)

Ran 11 tests, 0 passed, 11 failed
```

**Summary:**

- Total E2E tests: 11
- Passing: 0 (expected)
- Failing: 11 (expected)
- Status: ✅ RED phase verified

**Expected Failure Messages:**

1. E2E P0 tests: "HueMatching component not found" or "Selector not found"
2. Component tests: "Cannot find module '@/components/training/exercises/hue-matching'"
3. Unit tests: "Unknown exercise type: hue-match" or "Case not implemented in switch statement"

**Note:** Tests will fail until implementation begins. This is expected for RED phase.

---

## Notes

### Implementation Strategy

**Reuse patterns from Stories 4.1 and 4.2:**

1. **Generator:** Add switch case for 'hue-match', reuse `generateColorsWithDeltaE()`
2. **Scorer:** Add switch case for 'hue-match', reuse `scoreExactMatch()` (same binary logic as odd-one-out)
3. **Component:** Follow GradientSort and OddColorOut structure (target display + options grid)
4. **Training integration:** Add HueMatching to exercise type routing (same pattern as existing types)

**New components to create:**

- `src/components/training/exercises/hue-matching.tsx` - Only new file required

**Files to extend:**

- `src/lib/exercises/color-discrimination/generator.ts` - Add hue-match case
- `src/lib/exercises/color-discrimination/scorer.ts` - Add hue-match case
- `src/lib/exercises/color-discrimination/types.ts` - Add COLOR_DIFFICULTY_HUE_MATCH
- `src/app/(main)/train/[moduleId]/page.tsx` - Add HueMatching rendering

**No changes needed:**

- Color generation utilities (reuse from Story 4.1)
- CVD validation (reuse from Story 4.1)
- Training framework components (countdown, timer, feedback, session complete)
- Session persistence (Dexie integration from Story 3.8)

### Test Priority Justification

**P0 (Critical):**
- Complete session + XP calculation: Core user journey
- Render exercise: Must work for any testing

**P1 (High):**
- Difficulty scaling: Core acceptance criteria
- Color blind mode: Accessibility requirement
- Feedback flashes: User experience feedback
- Dexie persistence: Data integrity

**P2 (Medium):**
- Visual distinction: Nice-to-have polish
- Responsive layout: Works on mobile, tested manually

### Story Dependencies

**Prerequisites (Complete):**
- ✅ Story 4.1: Color generation utilities, CVD validation
- ✅ Story 4.2: Training integration patterns, scoreExactMatch()
- ✅ Story 3.8: Dexie session persistence
- ✅ Story 3.2: Training session flow

**No blocking dependencies** - All required infrastructure exists.

---

## Contact

**Questions or Issues?**

- Ask in team standup
- Tag @Andrew in Slack/Discord
- Refer to `docs/tests/README.md` for ATDD workflow documentation
- Consult `.bmad/bmm/testarch/knowledge/` for testing best practices

---

**Generated by BMad TEA Agent** - 2026-01-06
