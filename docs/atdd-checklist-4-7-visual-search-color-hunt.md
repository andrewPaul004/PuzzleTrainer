# ATDD Checklist - Epic 4, Story 4.7: Visual Search - Color Hunt

**Date:** 2026-01-07
**Author:** Andrew (TEA Agent - Murat)
**Primary Test Level:** E2E Tests with Unit and Component support

---

## Story Summary

Story 4.7 extends the Visual Search module with a second exercise type: Color Hunt. Users practice finding items by color only (regardless of shape), improving their ability to quickly spot puzzle pieces by color patterns.

**As a** user
**I want** to practice finding specific colored items quickly
**So that** I improve my ability to spot puzzle pieces by color

---

## Acceptance Criteria

1. **AC-VS-2:** Users can practice color target hunts
   - Given I select the Visual Search module
   - When a Color Hunt exercise loads
   - Then I see a field of colored shapes (10-100 based on difficulty)
   - And instruction shows "Find all [color name] items" (e.g., "Find all red items")
   - And target items are all one specific color (any shape)
   - And I can tap/click each target I find
   - And the timer counts down (10-30s based on difficulty)
   - And success = finding all targets without false positives

2. **AC-VS-3:** Difficulty scales via target count, distractor density, and field size (inherited from 4.6)
   - Given I select difficulty level (easy/medium/hard)
   - Then Easy has 10-20 items, 1-2 targets of target color, 20s time limit
   - And Medium has 30-50 items, 3-5 targets of target color, 25s time limit
   - And Hard has 60-100 items, 6-10 targets of target color, 30s time limit
   - And field scrolls if larger than viewport

3. **AC-VS-4:** Visual search scoring includes partial credit (inherited from 4.6)
   - Given I complete a color hunt exercise
   - When I found some but not all targets
   - Then I receive partial credit: (targets found / total targets) * 100
   - And false positives apply accuracy penalty

4. **Integration:** Exercise integrates with training framework
   - Given I navigate to `/train/visual-search?exerciseType=color-hunt`
   - When I start a Color Hunt session
   - Then 3-2-1 countdown plays (existing framework)
   - And 10 rounds execute with color-hunt exercises
   - And feedback flash plays (green/red) after each answer
   - And session completes with XP calculation and Dexie persistence

---

## Failing Tests Created (RED Phase)

### E2E Tests (12 tests)

**File:** `tests/e2e/4-7-visual-search-color-hunt.spec.ts` (561 lines)

- **Test:** [P0] should render color-hunt exercise when navigating to visual-search
  - **Status:** RED - ColorHunt component not yet created
  - **Verifies:** AC4 - Navigation to color-hunt exercise renders UI correctly

- **Test:** [P0] should complete full color-hunt session with 10 rounds and XP calculation
  - **Status:** RED - ColorHunt component not yet created
  - **Verifies:** AC1 & AC4 - Full session completes with XP and persistence

- **Test:** [P1] should display 10-20 items with 1-2 targets and 20s timer for easy difficulty
  - **Status:** RED - generateColorHuntExercise() not implemented
  - **Verifies:** AC2 - Easy difficulty scaling

- **Test:** [P1] should display 30-50 items with 3-5 targets and 25s timer for medium difficulty
  - **Status:** RED - generateColorHuntExercise() not implemented
  - **Verifies:** AC2 - Medium difficulty scaling

- **Test:** [P1] should display 60-100 items with 6-10 targets and 30s timer for hard difficulty
  - **Status:** RED - generateColorHuntExercise() not implemented
  - **Verifies:** AC2 - Hard difficulty scaling

- **Test:** [P1] should show green flash when all color targets found correctly
  - **Status:** RED - ColorHunt integration not complete
  - **Verifies:** AC1 - Correct answer feedback

- **Test:** [P1] should calculate partial score when some color targets found
  - **Status:** RED - Scorer integration not complete
  - **Verifies:** AC3 - Partial credit scoring

- **Test:** [P1] should apply accuracy penalty for false positives (wrong color)
  - **Status:** RED - Scorer integration not complete
  - **Verifies:** AC3 - False positive penalty

- **Test:** [P2] should display target description with color name
  - **Status:** RED - ColorHunt component not yet created
  - **Verifies:** AC1 - Target description clarity

- **Test:** [P2] should enable scroll when field larger than viewport
  - **Status:** RED - ColorHunt component not yet created
  - **Verifies:** AC2 - Large field scrolling

### Unit Tests (34 tests for generator, 4 tests for scorer)

**File:** `tests/unit/exercises/visual-search/generator.test.ts` (extended from 184 to 374 lines)

**Generator Tests (24 new tests):**

- **Easy difficulty:** 4 tests
  - RED - generateColorHuntExercise() not implemented
  - Verifies: Item count 10-20, target count 1-2, time limit 20s, field size 600x400

- **Medium difficulty:** 4 tests
  - RED - generateColorHuntExercise() not implemented
  - Verifies: Item count 30-50, target count 3-5, time limit 25s, field size 800x600

- **Hard difficulty:** 4 tests
  - RED - generateColorHuntExercise() not implemented
  - Verifies: Item count 60-100, target count 6-10, time limit 30s, field size 1000x800

- **Color target properties:** 5 tests
  - RED - generateColorHuntExercise() not implemented
  - Verifies: All targets same color, different shapes allowed, distractors different colors, correct answers, description format

- **Item validation:** 3 tests
  - RED - generateColorHuntExercise() not implemented
  - Verifies: Unique IDs, position bounds, size ranges

- **Exercise structure:** 3 tests
  - RED - generateColorHuntExercise() not implemented
  - Verifies: Type "color-hunt", difficulty property, unique ID

- **generateVisualSearchExercise integration:** 1 test
  - RED - Switch case for "color-hunt" not implemented
  - Verifies: Main generator function routes to color-hunt

**File:** `tests/unit/exercises/visual-search/scorer.test.ts` (extended from 196 to 276 lines)

**Scorer Tests (4 new tests):**

- **Test:** should score color-hunt with all color targets found → score=100, correct=true
  - **Status:** GREEN (scorer already works for color-hunt)
  - **Verifies:** AC3 - Perfect score calculation

- **Test:** should score color-hunt with partial color targets found → partial score
  - **Status:** GREEN (scorer already works for color-hunt)
  - **Verifies:** AC3 - Partial credit formula

- **Test:** should score color-hunt with false positives (wrong color) → accuracy penalty
  - **Status:** GREEN (scorer already works for color-hunt)
  - **Verifies:** AC3 - Accuracy penalty

- **Test:** should score color-hunt with no targets found → score=0
  - **Status:** GREEN (scorer already works for color-hunt)
  - **Verifies:** AC3 - Zero score edge case

### Component Tests (10 tests)

**File:** `tests/component/color-hunt.test.tsx` (218 lines)

- **Test:** should render target description with color name
  - **Status:** RED - ColorHunt component not created
  - **Verifies:** AC1 - Target description rendering

- **Test:** should render search field with correct item count
  - **Status:** RED - ColorHunt component not created
  - **Verifies:** AC1 - Field rendering

- **Test:** should render all target items with same color
  - **Status:** RED - ColorHunt component not created
  - **Verifies:** AC1 - Color consistency

- **Test:** should render submit button
  - **Status:** RED - ColorHunt component not created
  - **Verifies:** AC1 - Submit button present

- **Test:** should have data-testid attributes on all key elements
  - **Status:** RED - ColorHunt component not created
  - **Verifies:** Test stability requirements

- **Test:** should position items with x%, y% absolute positioning
  - **Status:** RED - ColorHunt component not created
  - **Verifies:** AC1 - Item positioning

- **Test:** should toggle selection state when item is clicked
  - **Status:** RED - ColorHunt component not created
  - **Verifies:** AC1 - Selection interaction

- **Test:** should allow multiple items to be selected
  - **Status:** RED - ColorHunt component not created
  - **Verifies:** AC1 - Multi-selection

- **Test:** should call onSubmit with selected indices when submit button clicked
  - **Status:** RED - ColorHunt component not created
  - **Verifies:** AC1 - Submit behavior

- **Test:** should have minimum 44x44px touch targets
  - **Status:** RED - ColorHunt component not created
  - **Verifies:** Accessibility requirement

---

## Data Factories Created

No new data factories required. Story 4.7 reuses existing visual search test patterns from Story 4.6.

---

## Fixtures Created

No new fixtures required. E2E tests use inline mock data with guest user cookie for authentication bypass.

---

## Mock Requirements

No external services require mocking. Story 4.7 uses:
- IndexedDB (real, cleared between tests)
- Client-side exercise generation (no API calls)
- Local state management (Zustand)

---

## Required data-testid Attributes

### ColorHunt Component (src/components/training/exercises/color-hunt.tsx)

- `color-hunt-container` - Main container div
- `target-description` - Description text (e.g., "Find all red items")
- `search-field` - Scrollable field containing items
- `item-{index}` - Each clickable item (0-indexed)
- `submit-button` - Submit selections button

**Implementation Example:**

```tsx
<div data-testid="color-hunt-container">
  <div data-testid="target-description">{exercise.targetDescription}</div>
  <div data-testid="search-field">
    {allItems.map((item, index) => (
      <button
        key={item.id}
        data-testid={`item-${index}`}
        aria-pressed={selectedIndices.includes(index)}
      >
        {/* SVG shape with item.color */}
      </button>
    ))}
  </div>
  <button data-testid="submit-button">Submit</button>
</div>
```

---

## Implementation Checklist

### Test Group 1: Generator - generateColorHuntExercise() [P0]

**File to modify:** `src/lib/exercises/visual-search/generator.ts`

**Tasks to make tests pass:**

- [ ] Add helper function: `getColorHuntTargetCount(difficulty)` returns 1-2 (easy), 3-5 (medium), 6-10 (hard)
- [ ] Add helper function: `getColorName(hexColor)` maps common hex colors to readable names
- [ ] Implement `generateColorHuntExercise(difficulty)` function:
  - Select target color randomly
  - Generate N targets with same color, random shapes (N from getColorHuntTargetCount)
  - Generate distractors with different colors
  - Prevent item overlaps (reuse logic from target-finding)
  - Return VisualSearchExercise with type "color-hunt"
- [ ] Update `generateVisualSearchExercise()` switch to handle "color-hunt" case
- [ ] Add required data-testid attributes: (generator is server-side, no testids needed)
- [ ] Export `generateColorHuntExercise` from generator.ts
- [ ] Run test: `npm run test -- tests/unit/exercises/visual-search/generator.test.ts`
- [ ] ✅ All 24 generator tests pass (green phase)

**Estimated Effort:** 2 hours

---

### Test Group 2: Component - ColorHunt UI [P1]

**File to create:** `src/components/training/exercises/color-hunt.tsx`

**Tasks to make tests pass:**

- [ ] Create `src/components/training/exercises/color-hunt.tsx` file
- [ ] Add 'use client' directive
- [ ] Define `ColorHuntProps` interface (exercise, onSubmit)
- [ ] Implement ColorHunt component:
  - Render container with `data-testid="color-hunt-container"`
  - Render target description with `data-testid="target-description"`
  - Render search field with `data-testid="search-field"` and scroll
  - Combine targets + distractors into allItems array
  - Map items to SVG shapes with colors
  - Position items absolutely (x%, y%)
  - Make items clickable with selection state (useState)
  - Show visual indication for selected items (ring or border)
  - Render submit button with `data-testid="submit-button"`
  - Call onSubmit with selected indices on submit
- [ ] Add required data-testid attributes: `color-hunt-container`, `target-description`, `search-field`, `item-{index}`, `submit-button`
- [ ] Set minimum 44x44px touch targets
- [ ] Add aria-pressed for selection state
- [ ] Run test: `npm run test -- tests/component/color-hunt.test.tsx`
- [ ] ✅ All 10 component tests pass (green phase)

**Estimated Effort:** 3 hours

---

### Test Group 3: Integration - Training Page [P0]

**File to modify:** `src/app/(main)/train/[moduleId]/page.tsx`

**Tasks to make tests pass:**

- [ ] Import ColorHunt component
- [ ] Add rendering logic for color-hunt:
  - Check if `moduleId === 'visual-search' && exercise?.type === 'color-hunt'`
  - Render `<ColorHunt exercise={currentExercise} onSubmit={handleColorHuntAnswer} />`
- [ ] Implement `handleColorHuntAnswer()` handler:
  - Accept answer: number[] (selected indices)
  - Call scorer: `scoreVisualSearchResponse(exercise, selectedIndices, responseTime)`
  - Trigger feedback flash (green if correct, red otherwise)
  - Save round result via `completeRound()`
  - Auto-advance to next round after 500ms delay
- [ ] Verify 'color-hunt' included in exerciseType query parameter validation
- [ ] Run test: `npx playwright test tests/e2e/4-7-visual-search-color-hunt.spec.ts --grep "@P0"`
- [ ] ✅ P0 tests pass (green phase)

**Estimated Effort:** 2 hours

---

### Test Group 4: E2E Full Coverage [P1]

**File:** `tests/e2e/4-7-visual-search-color-hunt.spec.ts`

**Tasks to make tests pass:**

- [ ] Verify all P0 tests passing from previous group
- [ ] Run full E2E suite: `npx playwright test tests/e2e/4-7-visual-search-color-hunt.spec.ts`
- [ ] ✅ All 12 E2E tests pass (green phase)
- [ ] Verify session saves to Dexie with correct moduleId
- [ ] Verify XP calculation works correctly
- [ ] Verify difficulty scaling (easy/medium/hard)
- [ ] Verify partial credit scoring
- [ ] Verify false positive penalty

**Estimated Effort:** 1 hour (mostly verification)

---

## Running Tests

```bash
# Run all failing tests for this story
npm run test -- tests/unit/exercises/visual-search/generator.test.ts
npm run test -- tests/unit/exercises/visual-search/scorer.test.ts
npm run test -- tests/component/color-hunt.test.tsx
npx playwright test tests/e2e/4-7-visual-search-color-hunt.spec.ts

# Run specific test file
npm run test -- tests/unit/exercises/visual-search/generator.test.ts

# Run E2E tests in headed mode (see browser)
npx playwright test tests/e2e/4-7-visual-search-color-hunt.spec.ts --headed

# Debug specific test
npx playwright test --debug -g "should render color-hunt exercise"

# Run by priority
npx playwright test tests/e2e/4-7-visual-search-color-hunt.spec.ts --grep "@P0"
npx playwright test tests/e2e/4-7-visual-search-color-hunt.spec.ts --grep "@P0|@P1"
```

---

## Red-Green-Refactor Workflow

### RED Phase (Complete) ✅

**TEA Agent Responsibilities:**

- ✅ All tests written and failing
- ✅ 12 E2E tests covering all acceptance criteria
- ✅ 24 unit tests for generator (color-hunt specific)
- ✅ 4 unit tests for scorer (color-hunt specific) - ALREADY GREEN
- ✅ 10 component tests for ColorHunt UI
- ✅ Mock requirements documented (none needed)
- ✅ data-testid requirements listed
- ✅ Implementation checklist created

**Verification:**

```bash
# Generator tests - 24 failing (expected)
npm run test -- tests/unit/exercises/visual-search/generator.test.ts
# Output: 22 passing, 24 failing (color-hunt tests)

# Scorer tests - 4 passing (already works!)
npm run test -- tests/unit/exercises/visual-search/scorer.test.ts
# Output: All passing (scorer is generic)

# Component tests - 10 failing (expected)
npm run test -- tests/component/color-hunt.test.tsx
# Output: 10 failing (ColorHunt component not created)

# E2E tests - 12 failing (expected)
npx playwright test tests/e2e/4-7-visual-search-color-hunt.spec.ts
# Output: 12 failing (ColorHunt not integrated)
```

**Failure messages are clear and actionable:**
- Generator: "generateColorHuntExercise is not a function"
- Component: "ColorHunt component not found"
- E2E: "color-hunt-container not visible"

---

### GREEN Phase (DEV Team - Next Steps)

**DEV Agent Responsibilities:**

1. **Start with Generator** (highest priority, foundational):
   - Implement `generateColorHuntExercise()` function
   - Add helper functions: `getColorHuntTargetCount()`, `getColorName()`
   - Update `generateVisualSearchExercise()` switch
   - Run tests: `npm run test -- tests/unit/exercises/visual-search/generator.test.ts`
   - Verify all 24 color-hunt generator tests pass

2. **Create ColorHunt Component** (depends on generator):
   - Create `src/components/training/exercises/color-hunt.tsx`
   - Implement UI with data-testid attributes
   - Run tests: `npm run test -- tests/component/color-hunt.test.tsx`
   - Verify all 10 component tests pass

3. **Integrate with Training Page** (depends on component):
   - Add ColorHunt rendering to page.tsx
   - Implement handleColorHuntAnswer handler
   - Run P0 E2E tests: `npx playwright test --grep "@P0"`
   - Verify P0 tests pass

4. **Full E2E Verification** (final step):
   - Run all E2E tests: `npx playwright test tests/e2e/4-7-visual-search-color-hunt.spec.ts`
   - Verify all 12 tests pass
   - Run production build: `npm run build`
   - Verify build succeeds with no errors

**Key Principles:**

- One test group at a time (generator → component → integration → E2E)
- Minimal implementation (don't over-engineer)
- Run tests frequently (immediate feedback)
- Use implementation checklist as roadmap

**Progress Tracking:**

- Check off tasks as you complete them
- Share progress in daily standup
- Update story status when GREEN phase complete

---

### REFACTOR Phase (DEV Team - After All Tests Pass)

**DEV Agent Responsibilities:**

1. **Review code for quality** (readability, maintainability, performance)
2. **Extract duplications** between ColorHunt and TargetFinding components
3. **Consider creating shared search field component** if significant overlap
4. **Optimize color name mapping** (consider using color library if needed)
5. **Ensure tests still pass** after each refactor
6. **Update documentation** if helper functions are reusable

**Key Principles:**

- Tests provide safety net (refactor with confidence)
- Make small refactors (easier to debug if tests fail)
- Run tests after each change
- Don't change test behavior (only implementation)

**Completion:**

- All tests pass (186 existing + 50 new = 236 total)
- Code quality meets team standards
- No duplications or code smells
- Ready for code review and story approval

---

## Next Steps

1. **Review this checklist** with team in standup or planning
2. **Run failing tests** to confirm RED phase:
   ```bash
   npm run test -- tests/unit/exercises/visual-search/generator.test.ts
   npm run test -- tests/component/color-hunt.test.tsx
   npx playwright test tests/e2e/4-7-visual-search-color-hunt.spec.ts
   ```
3. **Begin implementation** using implementation checklist as guide (start with generator)
4. **Work one test group at a time** (generator → component → integration → E2E)
5. **Share progress** in daily standup
6. **When all tests pass**, refactor code for quality
7. **When refactoring complete**, run `bmad sm story-done` to move story to DONE

---

## Knowledge Base References Applied

This ATDD workflow consulted the following testing best practices:

- **test-levels-framework.md** - E2E as primary level for user-facing features
- **test-quality.md** - Given-When-Then structure, one assertion focus, determinism
- **data-factories.md** - Factory patterns (not needed for this story, reusing Story 4.6 patterns)
- **fixture-architecture.md** - Playwright fixture patterns (not needed, using inline setup)
- **component-tdd.md** - Component testing with @testing-library/react
- **network-first.md** - No network needed (offline-first with IndexedDB)
- **test-priorities-matrix.md** - @P0/@P1/@P2 tagging for risk-based execution

See `.bmad/bmm/testarch/knowledge/tea-index.csv` for complete knowledge fragment mapping.

---

## Test Execution Evidence

### Initial Test Run (RED Phase Verification)

**Command:** `npm run test -- tests/unit/exercises/visual-search/generator.test.ts`

**Results:**

```
PASS: 22 tests (target-finding tests)
FAIL: 24 tests (color-hunt tests)

Error: "(0, __vite_ssr_import_1__.generateColorHuntExercise) is not a function"
```

**Command:** `npm run test -- tests/component/color-hunt.test.tsx`

**Results:**

```
FAIL: 10 tests (ColorHunt component tests)

Error: "Cannot find module '@/components/training/exercises/color-hunt'"
```

**Summary:**

- Total tests created: 50 (12 E2E + 24 unit generator + 4 unit scorer + 10 component)
- Passing: 4 (scorer tests already work with generic logic)
- Failing: 46 (expected - implementation not started)
- Status: ✅ RED phase verified

**Expected Failure Messages:**

- Generator: `generateColorHuntExercise is not a function`
- Component: `Cannot find module '@/components/training/exercises/color-hunt'`
- E2E: `locator.waitFor: Timeout 5000ms exceeded` (color-hunt-container not found)

---

## Notes

### Story 4.7 Context

- **Story Type:** EXTENSION (not new infrastructure)
- **Reuses from Story 4.6:**
  - types.ts (VisualSearchExercise interface)
  - scorer.ts (scoreVisualSearchResponse function) - NO CHANGES NEEDED
  - Training page routing and session flow
  - SEARCH_DIFFICULTY constants
  - Overlap prevention logic

- **Key Differences from Story 4.6:**
  - **Target Finding:** Targets match shape AND color (e.g., "Find all red circles")
  - **Color Hunt:** Targets match color ONLY (e.g., "Find all red items", any shape)
  - **Simplification:** Only one attribute to match (color)
  - **Challenge:** Similar distractor colors require focused color discrimination

- **Quality Bar:** Maintain 100/100 standard from Story 4.6
  - Zero TypeScript errors (strict mode)
  - 100% test coverage for new functions
  - All acceptance criteria verified
  - Production build succeeds

### Test Strategy

- **Primary:** E2E tests (user journeys, @P0/@P1/@P2 priorities)
- **Supporting:** Unit tests (generator logic, scorer logic)
- **Supporting:** Component tests (UI interaction, selection state)
- **No Integration tests needed:** Scorer already works for color-hunt

### Performance Notes

- Color-hunt exercises may have 60-100 items (hard difficulty)
- Ensure rendering performance is acceptable (SVG shapes are lightweight)
- Consider virtualization if performance issues arise (out of scope for Story 4.7)

---

## Contact

**Questions or Issues?**

- Ask in team standup
- Tag @Murat (TEA Agent) for test-related questions
- Refer to `.bmad/bmm/docs/tea-README.md` for workflow documentation
- Consult `.bmad/bmm/testarch/knowledge` for testing best practices

---

**Generated by BMad TEA Agent (Murat)** - 2026-01-07

**RED Phase Complete** - Ready for GREEN phase implementation
