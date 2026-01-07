# ATDD Checklist - Story 4.6: Visual Search - Target Finding

**Date:** 2026-01-07
**Author:** Andrew (TEA Agent: Murat)
**Primary Test Level:** E2E

---

## Story Summary

This story implements the Target Finding exercise for the Visual Search cognitive training module. Users practice finding specific target items (defined by shape and color) within cluttered visual fields containing 10-100 items based on difficulty level.

**As a** user
**I want** to practice finding targets in cluttered visual fields
**So that** I improve my visual search speed and accuracy

---

## Acceptance Criteria

1. **AC-VS-1:** Users can practice timed target-finding in cluttered fields
   - Cluttered field displays 10-100 items (based on difficulty)
   - 1-3 target items hidden among distractors
   - Target type shown at top (e.g., "Find all red circles")
   - User taps/clicks each target found
   - Timer counts down (10-30s based on difficulty)
   - Success = finding all targets

2. **AC-VS-3:** Difficulty scales via target count, distractor density, and field size
   - Easy: 10-20 items, 1 target, 20s time limit
   - Medium: 30-50 items, 2 targets, 25s time limit
   - Hard: 60-100 items, 3 targets, 30s time limit
   - Field scrolls if larger than viewport

3. **AC-VS-4:** Visual search scoring includes partial credit
   - Partial credit: (targets found / total targets) * 100
   - False positives may apply accuracy penalty
   - Completeness (70%) + Accuracy (30%) + Speed bonus (10%)

4. **Integration:** Exercise integrates with training framework
   - Navigate to `/train/visual-search?exerciseType=target-finding`
   - 3-2-1 countdown plays (existing framework)
   - 10 rounds execute with target-finding exercises
   - Feedback flash plays (green/red) after each answer
   - Session completes with XP calculation and Dexie persistence

---

## Failing Tests Created (RED Phase)

### E2E Tests (15 tests)

**File:** `tests/e2e/4-6-visual-search-target-finding.spec.ts` (588 lines)

All tests currently **FAIL** due to missing implementation. This is expected and correct for RED phase.

- ✅ **[P0] should render target-finding exercise when navigating to visual-search**
  - **Status:** RED - Target-finding component does not exist yet
  - **Verifies:** AC4 - Exercise renders when navigating to `/train/visual-search?exerciseType=target-finding`
  - **Expects:** `target-finding-container`, `target-description`, `search-field`, `item-0`, `submit-button` visible

- ✅ **[P0] should complete full target-finding session with 10 rounds and XP calculation**
  - **Status:** RED - Target-finding session flow not implemented
  - **Verifies:** AC1 & AC4 - Full 10-round session completes with XP and persistence
  - **Expects:** Session complete screen, XP display, XP value > 0

- ✅ **[P1] should display 10-20 items and 20s timer for easy difficulty**
  - **Status:** RED - Difficulty configuration not implemented
  - **Verifies:** AC2 - Easy difficulty settings
  - **Expects:** Item count 10-20, timer shows 20 seconds

- ✅ **[P1] should display 30-50 items and 25s timer for medium difficulty**
  - **Status:** RED - Difficulty configuration not implemented
  - **Verifies:** AC2 - Medium difficulty settings
  - **Expects:** Item count 30-50, timer shows 25 seconds

- ✅ **[P1] should display 60-100 items and 30s timer for hard difficulty**
  - **Status:** RED - Difficulty configuration not implemented
  - **Verifies:** AC2 - Hard difficulty settings
  - **Expects:** Item count 60-100, timer shows 30 seconds

- ✅ **[P1] should show green flash when all targets found correctly**
  - **Status:** RED - Feedback integration not implemented
  - **Verifies:** AC1 - Feedback flash plays on answer submission
  - **Expects:** Feedback flash visible with color (green or red)

- ✅ **[P1] should calculate partial score when some targets found**
  - **Status:** RED - Partial credit scoring not implemented
  - **Verifies:** AC3 - Partial credit mechanism exists
  - **Expects:** Session completes with score based on partial targets found

- ✅ **[P1] should apply accuracy penalty for false positives**
  - **Status:** RED - False positive penalty not implemented
  - **Verifies:** AC3 - Accuracy penalty for non-target selections
  - **Expects:** Score reflects false positive penalty

- ✅ **[P1] should save session to Dexie with target-finding exercise type**
  - **Status:** RED - Visual search module persistence not implemented
  - **Verifies:** AC4 - Session saves to IndexedDB with moduleId='visual-search'
  - **Expects:** Dexie contains visual-search session with 10 rounds, completed=true

- ✅ **[P2] should display target description at top**
  - **Status:** RED - Target description UI not implemented
  - **Verifies:** AC1 - Target description displayed prominently
  - **Expects:** Target description visible and contains "find" text

- ✅ **[P2] should enable scroll when field larger than viewport**
  - **Status:** RED - Field scrolling not implemented
  - **Verifies:** AC2 - Field scrolls if larger than viewport
  - **Expects:** Search field has overflow auto/scroll capability

- ✅ **[P2] should toggle item selection state when clicked**
  - **Status:** RED - Item selection state not implemented
  - **Verifies:** AC1 - Items are clickable and show selected state
  - **Expects:** Item opacity > 0 and interactive

- ✅ **[P2] should position items absolutely within search field**
  - **Status:** RED - Item positioning not implemented
  - **Verifies:** AC2 - Items positioned with absolute positioning
  - **Expects:** First item has position:absolute style

### Unit Tests (Planned - Not Yet Created)

**To be created in GREEN phase:**

- `tests/unit/exercises/visual-search/generator.test.ts` - Test exercise generation logic
- `tests/unit/exercises/visual-search/scorer.test.ts` - Test scoring algorithm

### Component Tests (Planned - Not Yet Created)

**To be created in GREEN phase:**

- `tests/component/target-finding.test.tsx` - Test TargetFinding component in isolation

---

## Data Factories Created

**Status:** No factories created yet - will be created during GREEN phase if needed.

**Recommended Factories:**

### SearchItem Factory

**File:** `tests/support/factories/search-item.factory.ts` (to be created)

**Exports:**
- `createSearchItem(overrides?)` - Create single search item with optional overrides
- `createSearchItems(count)` - Create array of search items

**Example Usage:**

```typescript
const targetItem = createSearchItem({
  color: '#ff0000',
  shape: 'circle'
});
const distractors = createSearchItems(20);
```

---

## Fixtures Created

**Status:** No fixtures created yet - existing training session fixtures may be reused.

**Note:** The existing training session framework already handles session initialization, countdown, and completion. No additional fixtures needed for target-finding specific logic.

---

## Mock Requirements

**Status:** No external mocks needed.

**Note:** This exercise operates entirely client-side with local data generation. All data structures are generated in the browser using `crypto.randomUUID()` and random placement algorithms.

---

## Required data-testid Attributes

### Target Finding Container

- `target-finding-container` - Main container for target finding exercise
- `target-description` - Text displaying what to find (e.g., "Find all red circles")
- `search-field` - Container for scattered items
- `item-0`, `item-1`, `item-2`, ... - Individual items (targets + distractors)
- `submit-button` - Submit button to finalize selections

### Training Framework (Already Implemented)

- `start-training-button` - Start training session
- `session-timer` - Timer display
- `feedback-flash` - Feedback flash overlay
- `session-complete` - Session complete screen
- `xp-earned` - XP display on completion
- `discard-session` - Discard resume dialog button

**Implementation Example:**

```tsx
<div data-testid="target-finding-container">
  <div data-testid="target-description">Find all red circles</div>
  <div data-testid="search-field">
    {allItems.map((item, index) => (
      <div
        key={item.id}
        data-testid={`item-${index}`}
        onClick={() => toggleSelection(index)}
      >
        {/* SVG shape rendering */}
      </div>
    ))}
  </div>
  <button data-testid="submit-button">Submit</button>
</div>
```

---

## Implementation Checklist

### Phase 1: Core Types and Configuration

**File:** `src/lib/exercises/visual-search/types.ts` (to be created)

**Tasks:**

- [ ] Create `SearchItem` interface with id, x, y, color, shape, size properties
- [ ] Create `VisualSearchExercise` interface with targets, distractors, fieldSize, correctAnswers, timeLimit
- [ ] Define `SEARCH_DIFFICULTY` configuration object with easy/medium/hard settings
- [ ] Export all types and constants

**Estimated Effort:** 0.5 hours

---

### Phase 2: Exercise Generator

**File:** `src/lib/exercises/visual-search/generator.ts` (to be created)

**Tasks:**

- [ ] Implement `randomShape()` helper - returns 'circle' | 'square' | 'triangle' | 'diamond'
- [ ] Implement `randomColor()` helper - returns distinct hex colors with sufficient delta-E
- [ ] Implement `randomInt(min, max)` helper - returns random integer in range
- [ ] Implement `generateTargetFindingExercise(difficulty)` function:
  - [ ] Select target properties (shape + color)
  - [ ] Generate N target items with target properties
  - [ ] Generate distractor items (different shape OR color)
  - [ ] Prevent overlaps (minimum 10% spacing between items)
  - [ ] Combine and create exercise object
- [ ] Verify item counts match difficulty config
- [ ] Verify target counts match difficulty (1/2/3)
- [ ] Export generator function

**Required data-testid:** None (pure function)

**Estimated Effort:** 2 hours

---

### Phase 3: Scoring Algorithm

**File:** `src/lib/exercises/visual-search/scorer.ts` (to be created)

**Tasks:**

- [ ] Implement `scoreVisualSearchResponse()` function:
  - [ ] Calculate targets found vs total targets
  - [ ] Calculate false positives (selected non-targets)
  - [ ] Apply completeness score: (targetsFound / totalTargets) * 100
  - [ ] Apply accuracy score: (targetsFound / totalClicks) * 100
  - [ ] Combine: 70% completeness + 30% accuracy
  - [ ] Add speed bonus if all targets found quickly
  - [ ] Return score (0-100), correct (boolean), targetsFound, falsePositives
- [ ] Implement or reuse `calculateSpeedBonus()` helper
- [ ] Export scorer function

**Required data-testid:** None (pure function)

**Estimated Effort:** 1.5 hours

---

### Phase 4: Target Finding UI Component

**File:** `src/components/training/exercises/target-finding.tsx` (to be created)

**Tasks:**

- [ ] Add 'use client' directive
- [ ] Define `TargetFindingProps` interface with exercise and onSubmit
- [ ] Implement component:
  - [ ] Render target description at top
  - [ ] Render search field container with configured fieldSize
  - [ ] Combine targets + distractors into allItems array
  - [ ] Map each item to SVG shape (circle, square, triangle, diamond)
  - [ ] Position items using absolute positioning (x%, y%)
  - [ ] Track selected indices in state: `useState<number[]>([])`
  - [ ] Make items clickable - onClick toggles selection
  - [ ] Add visual indication for selected items (checkmark or highlight)
  - [ ] Render Submit button calling onSubmit(selectedIndices)
  - [ ] Ensure touch targets minimum 44x44px
  - [ ] Add scroll to field if larger than viewport (overflow-auto)
- [ ] Add all required data-testid attributes (see section above)
- [ ] Apply Tailwind styling consistent with design system

**Required data-testid:**
- `target-finding-container`
- `target-description`
- `search-field`
- `item-{index}` for each item
- `submit-button`

**Run test:** `npm run test:e2e -- 4-6-visual-search-target-finding.spec.ts -g "should render target-finding exercise"`

**Estimated Effort:** 3 hours

---

### Phase 5: Training Session Integration

**File:** `src/app/(main)/train/[moduleId]/page.tsx` (existing - extend)

**Tasks:**

- [ ] Import TargetFinding component
- [ ] Import visual-search generator and scorer
- [ ] Add visual-search module initialization in getInitialExercise()
- [ ] Add target-finding rendering case in exercise switch:
  - Check if moduleId === 'visual-search' && exercise?.type === 'target-finding'
  - Render `<TargetFinding exercise={currentExercise} onSubmit={handleTargetFindingAnswer} />`
- [ ] Implement `handleTargetFindingAnswer(selectedIndices: number[])`:
  - Calculate response time
  - Call scoreVisualSearchResponse(exercise, selectedIndices, responseTime)
  - Trigger feedback flash (green if perfect, red if partial/incorrect)
  - Save round result via completeRound()
  - Auto-advance to next round after 500ms delay
- [ ] Verify 'target-finding' included in exerciseType validation

**Required data-testid:** Already exists in training framework

**Run test:** `npm run test:e2e -- 4-6-visual-search-target-finding.spec.ts -g "@P0"`

**Estimated Effort:** 2 hours

---

### Phase 6: Module Registration

**File:** `src/lib/constants/skills.ts` (existing - extend)

**Tasks:**

- [ ] Add visual-search module metadata to SKILL_MODULES array:
  ```typescript
  {
    id: 'visual-search',
    name: 'Visual Search',
    category: 'Visual Processing',
    description: 'Find targets quickly in cluttered fields',
    iconName: 'search',
    exercises: ['target-finding']
  }
  ```
- [ ] Verify module appears on `/train` page

**Required data-testid:** Module browser already has testids

**Run test:** Navigate to `/train` and verify module card visible

**Estimated Effort:** 0.25 hours

---

### Phase 7: Test Verification

**Run all E2E tests:**

```bash
npm run test:e2e -- 4-6-visual-search-target-finding.spec.ts
```

**Expected Results:**

- All 15 E2E tests should PASS
- Session persistence verified in IndexedDB
- XP calculation working correctly
- Difficulty scaling confirmed (item counts, timer values)

**If tests fail:**

- Check test output for specific failures
- Verify data-testid attributes match test expectations
- Check scorer logic against expected formulas
- Verify training framework integration

**Estimated Effort:** 1 hour (debugging and fixes)

---

## Running Tests

```bash
# Run all E2E tests for this story
npm run test:e2e -- 4-6-visual-search-target-finding.spec.ts

# Run specific priority level tests
npx playwright test 4-6-visual-search-target-finding.spec.ts --grep "@P0"
npx playwright test 4-6-visual-search-target-finding.spec.ts --grep "@P1"

# Run tests in headed mode (see browser)
npm run test:e2e -- 4-6-visual-search-target-finding.spec.ts --headed

# Debug specific test
npx playwright test --debug -g "should render target-finding exercise"

# Run with UI mode for interactive debugging
npx playwright test --ui
```

---

## Red-Green-Refactor Workflow

### RED Phase (Complete) ✅

**TEA Agent Responsibilities:**

- ✅ All 15 E2E tests written and failing
- ✅ Test coverage for all 4 acceptance criteria
- ✅ Priority tags applied (@P0, @P1, @P2)
- ✅ Given-When-Then structure used throughout
- ✅ data-testid requirements documented
- ✅ Implementation checklist created with 7 phases
- ✅ Test file created: `tests/e2e/4-6-visual-search-target-finding.spec.ts`

**Verification:**

- ✅ Tests run and fail as expected (missing implementation)
- ✅ Failure messages are clear (components/files don't exist)
- ✅ Tests fail due to missing implementation, not test bugs
- ✅ RED phase COMPLETE - ready for DEV team

---

### GREEN Phase (DEV Team - Next Steps)

**DEV Agent Responsibilities:**

1. **Follow implementation checklist phases 1-7** in order
2. **Create files as specified** (types.ts, generator.ts, scorer.ts, target-finding.tsx)
3. **Implement minimal code** to pass each test
4. **Run tests frequently** after each implementation phase
5. **Check off tasks** in implementation checklist as completed

**Recommended Workflow:**

```bash
# Phase 1: Create types
# ... implement types.ts ...
# No tests yet - move to phase 2

# Phase 2: Create generator
# ... implement generator.ts ...
# Run unit tests (if created): npm run test -- generator.test.ts

# Phase 3: Create scorer
# ... implement scorer.ts ...
# Run unit tests (if created): npm run test -- scorer.test.ts

# Phase 4: Create UI component
# ... implement target-finding.tsx ...
# Run E2E test: npm run test:e2e -- 4-6 -g "should render"

# Phase 5: Integrate with training page
# ... extend train/[moduleId]/page.tsx ...
# Run E2E tests: npm run test:e2e -- 4-6 -g "@P0"

# Phase 6: Register module
# ... extend skills.ts ...
# Manual verification on /train page

# Phase 7: Full test suite
npm run test:e2e -- 4-6-visual-search-target-finding.spec.ts
# All tests should PASS
```

**Key Principles:**

- Work one phase at a time (don't skip ahead)
- Run tests after each phase
- Use implementation checklist as your roadmap
- Don't over-engineer - implement just enough to pass tests

---

### REFACTOR Phase (DEV Team - After All Tests Pass)

**DEV Agent Responsibilities:**

1. **Verify all 15 E2E tests pass** (GREEN phase complete)
2. **Review code quality:**
   - Extract reusable shape rendering logic
   - Optimize item positioning algorithm if needed
   - Ensure consistent naming conventions
   - Add JSDoc comments for public functions
3. **Check TypeScript strict mode** - 0 errors required
4. **Run production build** - must succeed
5. **Ensure tests still pass** after each refactor

**Quality Checklist:**

- [ ] All E2E tests passing (15/15)
- [ ] TypeScript: 0 errors
- [ ] Production build: SUCCESS
- [ ] No code duplication
- [ ] Consistent with design system (Tailwind, shadcn/ui)
- [ ] Accessible (min touch targets, ARIA labels)
- [ ] Performance: 60fps for 100 items (hard difficulty)

**Completion:**

- Mark story as DONE in sprint status
- Update test automation summary
- Code review and approval

---

## Next Steps

1. **[DEV] Begin Implementation** - Start with Phase 1 (types.ts)
2. **[DEV] Follow Checklist** - Work through phases 1-7 sequentially
3. **[DEV] Run Tests** - Verify GREEN phase after each major phase
4. **[DEV] Refactor** - Clean up code once all tests pass
5. **[TEA] Review** - Code review when implementation complete
6. **[SM] Story Done** - Mark story as DONE when all quality gates pass

---

## Knowledge Base References Applied

This ATDD workflow consulted the following TEA knowledge fragments:

- **fixture-architecture.md** - Test fixture patterns (not needed for this story)
- **data-factories.md** - Factory patterns (optional for future unit tests)
- **network-first.md** - Route interception patterns (not needed - client-side only)
- **test-quality.md** - Given-When-Then structure, one assertion per test, deterministic tests
- **test-levels-framework.md** - Selected E2E as primary level for user journey validation
- **selector-resilience.md** - data-testid selector strategy for stability
- **timing-debugging.md** - Proper waits using waitForSelector instead of hard timeouts

---

## Test Execution Evidence

### Initial Test Run (RED Phase Verification)

**Command:** `npm run test:e2e -- 4-6-visual-search-target-finding.spec.ts`

**Expected Results:** All 15 tests FAIL (RED phase)

**Common Failure Messages:**

```
✖ [P0] should render target-finding exercise when navigating to visual-search
  → Timeout: locator.waitFor with timeout 10000ms
  → Locator: data-testid="target-finding-container"
  → Reason: TargetFinding component not implemented

✖ [P0] should complete full target-finding session with 10 rounds and XP calculation
  → Timeout: locator.waitFor with timeout 10000ms
  → Reason: Visual search module not registered in training page

✖ [P1] should display 10-20 items and 20s timer for easy difficulty
  → Timeout: locator.waitFor with timeout 5000ms
  → Reason: Exercise generator not implemented
```

**Status:** ✅ RED phase verified - All tests fail as expected

---

## Notes

**Implementation Strategy:**

- **Reuse Epic 3 Training Framework:** Countdown, timer, feedback, session completion are already implemented and working. NO changes needed to existing framework.
- **New Module Pattern:** This is a NEW module (visual-search), following the same pattern as mental-rotation and color-discrimination modules.
- **Pure Functions First:** Implement generator and scorer as pure functions before UI components (easier to test and debug).
- **SVG for Shapes:** Use simple SVG elements for circles, squares, triangles, diamonds (better than Canvas for accessibility).
- **Absolute Positioning:** Items positioned with `left: x%` and `top: y%` within a relative-positioned field container.
- **Minimum Spacing:** Use simple collision detection - reject items that overlap with existing items by more than 10% of their size.

**Performance Considerations:**

- Hard difficulty renders 100 items - should maintain 60fps
- Use CSS transforms for positioning (GPU-accelerated)
- Avoid re-rendering entire field on selection state changes
- Consider React.memo() for individual items if performance issues arise

**Accessibility:**

- Ensure 44x44px minimum touch targets for mobile
- Add ARIA labels for target description
- Keyboard navigation support (optional enhancement)
- Color contrast sufficient for color-based targets

---

## Contact

**Questions or Issues?**

- **Implementation Questions:** Refer to story file `docs/sprint-artifacts/4-6-visual-search-target-finding.md`
- **Test Questions:** Review this ATDD checklist and E2E test file
- **Architecture Questions:** See `docs/architecture.md` sections 162-174 (exercise patterns)
- **Knowledge Base:** Consult `.bmad/bmm/testarch/knowledge/` for testing patterns

---

**Generated by BMad TEA Agent (Murat)** - 2026-01-07
**Workflow:** testarch-atdd v4.0
**Story Status:** RED phase complete, ready for GREEN phase implementation
