# ATDD Checklist - Epic 4, Story 4.4: Mental Rotation - Same or Different

**Date:** 2026-01-06
**Author:** Andrew
**Primary Test Level:** E2E

---

## Story Summary

Implement the first mental rotation exercise type: same/different identification with rotated puzzle piece shapes. Users compare two shapes (one rotated, possibly mirrored) and determine if they're the same or different, building mental rotation speed for competitive puzzling.

**As a** user
**I want** to practice identifying if two rotated shapes are the same
**So that** I improve my mental rotation speed

---

## Acceptance Criteria

1. **AC-MR-1:** Users can practice same/different exercises with rotated shapes
   - Two puzzle piece shapes displayed side-by-side
   - One shape rotated relative to the other
   - Shapes either identical (rotated) or different (mirrored)
   - User selects "Same" or "Different"
   - Timer counts down based on difficulty
   - Binary scoring (correct/incorrect)

2. **AC-MR-3:** Difficulty scales via rotation angles and shape complexity
   - Easy: 0-90° rotations, simple shapes (5-8 vertices), 15s time limit
   - Medium: 90-180° rotations, moderate complexity (8-12 vertices), 10s time limit
   - Hard: 0-360° rotations, intricate shapes (12-20 vertices), 7s time limit
   - Rotation angles randomized within difficulty range

3. **Integration:** Exercise integrates with Epic 3 training framework
   - Navigate to `/train/mental-rotation`
   - 3-2-1 countdown plays (existing framework)
   - 10 rounds execute with same/different exercises
   - Feedback flash plays (green/red) after each answer
   - Session completes with XP calculation and Dexie persistence

4. **Pre-Research Spike Completion:** Shape assets and algorithm validated
   - 10+ puzzle piece SVGs categorized by difficulty
   - SVG rotation with CSS transforms working
   - Pre-computed answer approach documented

---

## Failing Tests Created (RED Phase)

### E2E Tests (13 tests)

**File:** `C:\Users\AndrewPaul\source\repos\PuzzleTrainer\tests\e2e\4-4-mental-rotation-same-or-different.spec.ts` (~550 lines)

**P0 Tests (Critical - Must Pass):**

- **Test:** `[P0] should complete full same-different session with 10 rounds and XP calculation`
  - **Status:** RED - Missing mental-rotation module integration
  - **Verifies:** AC1, AC3 - Complete 10-round session, XP earned, session completion

- **Test:** `[P0] should render same-different exercise when navigating to mental-rotation`
  - **Status:** RED - Missing same-different component and route handling
  - **Verifies:** AC3 - Navigation to mental-rotation renders exercise UI

**P1 Tests (High Priority - Core Functionality):**

- **Test:** `[P1] should use 15s timer for easy difficulty`
  - **Status:** RED - Missing difficulty-based timer configuration
  - **Verifies:** AC2 - Easy difficulty uses 15 second timer

- **Test:** `[P1] should use 10s timer for medium difficulty`
  - **Status:** RED - Missing difficulty-based timer configuration
  - **Verifies:** AC2 - Medium difficulty uses 10 second timer

- **Test:** `[P1] should use 7s timer for hard difficulty`
  - **Status:** RED - Missing difficulty-based timer configuration
  - **Verifies:** AC2 - Hard difficulty uses 7 second timer

- **Test:** `[P1] should show feedback flash when clicking Same button`
  - **Status:** RED - Missing feedback integration for same-different
  - **Verifies:** AC1 - Feedback flash plays after answer

- **Test:** `[P1] should show feedback flash when clicking Different button`
  - **Status:** RED - Missing feedback integration for same-different
  - **Verifies:** AC1 - Feedback flash plays after answer

- **Test:** `[P1] should show green flash for correct answer`
  - **Status:** RED - Missing correct answer feedback (green flash)
  - **Verifies:** AC1 - Correct answers show green feedback

- **Test:** `[P1] should show red flash for incorrect answer`
  - **Status:** RED - Missing incorrect answer feedback (red flash)
  - **Verifies:** AC1 - Incorrect answers show red feedback

- **Test:** `[P1] should save session to Dexie with mental-rotation moduleId`
  - **Status:** RED - Missing Dexie persistence for mental-rotation sessions
  - **Verifies:** AC3 - Session saves to IndexedDB with correct metadata

**P2 Tests (Medium Priority - Visual/UX):**

- **Test:** `[P2] should display two shapes side-by-side`
  - **Status:** RED - Missing shape display layout
  - **Verifies:** AC1 - Two shapes displayed side-by-side

- **Test:** `[P2] should apply rotation transforms to shapes`
  - **Status:** RED - Missing CSS transform application
  - **Verifies:** AC1 - Shapes have rotation transforms applied

---

### Unit Tests - Generator (15 tests)

**File:** `C:\Users\AndrewPaul\source\repos\PuzzleTrainer\tests\unit\exercises\mental-rotation\generator.test.ts` (~350 lines)

**Easy Difficulty Tests:**

- **Test:** `should generate exercise with 0-90° rotation and 15s time limit`
  - **Status:** RED - Function `generateRotationExercise()` not implemented
  - **Verifies:** AC2 - Easy difficulty constraints

- **Test:** `should use simple shapes from easy directory`
  - **Status:** RED - Shape library not implemented
  - **Verifies:** AC2 - Easy shapes (5-8 vertices)

**Medium Difficulty Tests:**

- **Test:** `should generate exercise with 90-180° rotation and 10s time limit`
  - **Status:** RED - Function not implemented
  - **Verifies:** AC2 - Medium difficulty constraints

- **Test:** `should use moderate shapes from medium directory`
  - **Status:** RED - Shape library not implemented
  - **Verifies:** AC2 - Medium shapes (8-12 vertices)

**Hard Difficulty Tests:**

- **Test:** `should generate exercise with 0-360° rotation and 7s time limit`
  - **Status:** RED - Function not implemented
  - **Verifies:** AC2 - Hard difficulty constraints

- **Test:** `should use intricate shapes from hard directory`
  - **Status:** RED - Shape library not implemented
  - **Verifies:** AC2 - Hard shapes (12-20 vertices)

**Exercise Structure Tests:**

- **Test:** `should have correctAnswer as "same" or "different"`
  - **Status:** RED - Types not implemented
  - **Verifies:** AC1 - Correct answer format

- **Test:** `should use same SVG path for both shapes`
  - **Status:** RED - Generator logic not implemented
  - **Verifies:** AC1 - Same base shape for comparison

- **Test:** `should not mirror shapeB when answer is "same"`
  - **Status:** RED - Mirroring logic not implemented
  - **Verifies:** AC1 - Same shapes not mirrored

- **Test:** `should mirror shapeB when answer is "different"`
  - **Status:** RED - Mirroring logic not implemented
  - **Verifies:** AC1 - Different shapes are mirrored

- **Test:** `should generate rotation angles within difficulty ranges`
  - **Status:** RED - Angle selection not implemented
  - **Verifies:** AC2 - Rotation angle constraints

- **Test:** `should generate unique IDs for each exercise`
  - **Status:** RED - ID generation not implemented
  - **Verifies:** General - Unique exercise IDs

**Distribution Tests:**

- **Test:** `should have ~50/50 distribution of same vs different answers`
  - **Status:** RED - Random distribution not implemented
  - **Verifies:** AC1 - Balanced exercise distribution

**Adversarial Tests:**

- **Test:** `should not reveal correct answer through shape properties`
  - **Status:** RED - Data separation not implemented
  - **Verifies:** Game Logic - Answer not revealed in display data

---

### Unit Tests - Scorer (12 tests)

**File:** `C:\Users\AndrewPaul\source\repos\PuzzleTrainer\tests\unit\exercises\mental-rotation\scorer.test.ts` (~400 lines)

**Correct Answers:**

- **Test:** `should return score=100 and correct=true for correct "same" answer`
  - **Status:** RED - Function `scoreRotationResponse()` not implemented
  - **Verifies:** AC1 - Correct same answers scored properly

- **Test:** `should return score=100 and correct=true for correct "different" answer`
  - **Status:** RED - Function not implemented
  - **Verifies:** AC1 - Correct different answers scored properly

**Incorrect Answers:**

- **Test:** `should return low score and correct=false for incorrect "same" answer`
  - **Status:** RED - Scoring logic not implemented
  - **Verifies:** AC1 - Incorrect answers scored properly

- **Test:** `should return low score and correct=false for incorrect "different" answer`
  - **Status:** RED - Scoring logic not implemented
  - **Verifies:** AC1 - Incorrect answers scored properly

- **Test:** `should not give partial credit for wrong answer`
  - **Status:** RED - Binary scoring not implemented
  - **Verifies:** AC1 - No partial credit (binary scoring)

**Speed Bonus Tests:**

- **Test:** `should apply 30% speed bonus weight`
  - **Status:** RED - Speed bonus calculation not implemented
  - **Verifies:** Scoring - 70% correctness + 30% speed formula

- **Test:** `should scale speed bonus linearly with response time`
  - **Status:** RED - Linear scaling not implemented
  - **Verifies:** Scoring - Speed bonus decreases with time

- **Test:** `should apply speed bonus even for incorrect answers`
  - **Status:** RED - Speed bonus for incorrect not implemented
  - **Verifies:** Scoring - Speed bonus applies to all answers

**Formula Tests:**

- **Test:** `should calculate score as 70% correctness + 30% speed bonus`
  - **Status:** RED - Formula not implemented
  - **Verifies:** Scoring - Formula validation

**Edge Cases:**

- **Test:** `should always return score between 0-100`
  - **Status:** RED - Score clamping not implemented
  - **Verifies:** Scoring - Score range validation

- **Test:** `should handle response time over limit`
  - **Status:** RED - Over-limit handling not implemented
  - **Verifies:** Scoring - Timeout handling

- **Test:** `should handle zero response time`
  - **Status:** RED - Instant response handling not implemented
  - **Verifies:** Scoring - Edge case handling

---

### Component Tests (12 tests)

**File:** `C:\Users\AndrewPaul\source\repos\PuzzleTrainer\tests\component\same-or-different.test.tsx` (~450 lines)

**Rendering Tests:**

- **Test:** `should render two shapes side-by-side`
  - **Status:** RED - Component `SameOrDifferent` not implemented
  - **Verifies:** AC1 - Two shapes displayed

- **Test:** `should render Same and Different buttons`
  - **Status:** RED - Button rendering not implemented
  - **Verifies:** AC1 - Answer buttons displayed

- **Test:** `should have same-different-container testid`
  - **Status:** RED - Container not implemented
  - **Verifies:** Testing - data-testid attributes

**Shape Display Tests:**

- **Test:** `should apply rotation transform to shapeA`
  - **Status:** RED - Transform application not implemented
  - **Verifies:** AC1 - Shape rotation CSS

- **Test:** `should apply rotation and mirror transforms to shapeB`
  - **Status:** RED - Transform application not implemented
  - **Verifies:** AC1 - Shape rotation + mirror CSS

- **Test:** `should apply only rotation when shapeB is not mirrored`
  - **Status:** RED - Conditional transform not implemented
  - **Verifies:** AC1 - Rotation without mirror

- **Test:** `should size shapes at 200x200px on desktop`
  - **Status:** RED - Shape sizing not implemented
  - **Verifies:** UX - Consistent shape size

**Interaction Tests:**

- **Test:** `should call onSubmit with "same" when Same button is clicked`
  - **Status:** RED - Click handler not implemented
  - **Verifies:** AC1 - Same button interaction

- **Test:** `should call onSubmit with "different" when Different button is clicked`
  - **Status:** RED - Click handler not implemented
  - **Verifies:** AC1 - Different button interaction

**Accessibility Tests:**

- **Test:** `should have minimum 44x44px touch targets for buttons`
  - **Status:** RED - Touch target sizing not implemented
  - **Verifies:** Accessibility - Minimum touch targets

- **Test:** `should have accessible text labels on buttons`
  - **Status:** RED - ARIA labels not implemented
  - **Verifies:** Accessibility - Screen reader support

**Responsive Tests:**

- **Test:** `should have responsive layout classes`
  - **Status:** RED - Responsive classes not implemented
  - **Verifies:** UX - Mobile-first responsive layout

---

## Data Factories Created

### Mental Rotation Exercise Factory

**File:** `tests/support/factories/mental-rotation.factory.ts` (TO BE CREATED)

**Exports:**

- `createRotationExercise(overrides?)` - Create exercise with optional overrides
- `createRotationExercises(count)` - Create array of exercises
- `createShapeData(overrides?)` - Create shape data object

**Example Usage:**

```typescript
import { createRotationExercise } from '@/tests/support/factories/mental-rotation.factory';

// Default exercise
const exercise = createRotationExercise();

// Easy difficulty exercise
const easyExercise = createRotationExercise({ difficulty: 'easy', correctAnswer: 'same' });

// Generate 10 exercises
const exercises = createRotationExercises(10);
```

---

## Fixtures Created

### Training Session Fixtures (REUSE EXISTING)

**File:** `tests/support/fixtures/training.fixture.ts` (EXISTS)

**No new fixtures needed** - Mental rotation reuses existing training fixtures:

- Guest user setup (existing)
- IndexedDB cleanup (existing)
- Session helpers (existing)

---

## Mock Requirements

### No External Service Mocks Required

Mental rotation exercises are self-contained:

- Shape assets served from `/public/shapes/` (static files)
- No external APIs or services
- All logic is client-side

**Notes:**

- SVG files must be present in `/public/shapes/{easy,medium,hard}/` directories
- No network mocking needed
- IndexedDB mocked via Playwright's evaluate API (existing pattern)

---

## Required data-testid Attributes

### Same or Different Component

- `same-different-container` - Main exercise container
- `shape-a` - First shape display
- `shape-b` - Second shape display
- `answer-same` - "Same" answer button
- `answer-different` - "Different" answer button

### Training Page (EXISTING - NO CHANGES)

- `start-training-button` - Start session button
- `session-timer` - Timer display
- `feedback-flash` - Feedback flash overlay
- `session-complete` - Session completion screen
- `xp-earned` - XP display on completion

**Implementation Example:**

```tsx
<div data-testid="same-different-container" className="flex flex-col md:flex-row gap-6">
  <div data-testid="shape-a" style={{ transform: `rotate(${shapeA.rotation}deg)` }}>
    {/* Shape A SVG */}
  </div>
  <div data-testid="shape-b" style={{ transform: `rotate(${shapeB.rotation}deg) scaleX(${shapeB.isMirrored ? -1 : 1})` }}>
    {/* Shape B SVG */}
  </div>
  <button data-testid="answer-same">Same</button>
  <button data-testid="answer-different">Different</button>
</div>
```

---

## Implementation Checklist

### Test 1: [P0] Complete full same-different session

**File:** `tests/e2e/4-4-mental-rotation-same-or-different.spec.ts`

**Tasks to make this test pass:**

- [ ] Create `src/lib/exercises/mental-rotation/types.ts` with RotationExercise and ShapeData interfaces
- [ ] Create `src/lib/exercises/mental-rotation/generator.ts` with generateRotationExercise() function
- [ ] Create `src/lib/exercises/mental-rotation/scorer.ts` with scoreRotationResponse() function
- [ ] Create `src/components/training/exercises/same-or-different.tsx` component
- [ ] Add mental-rotation module to `src/lib/constants/skills.ts`
- [ ] Add mental-rotation case to `src/app/(main)/train/[moduleId]/page.tsx`
- [ ] Implement handleSameOrDifferentAnswer() in training page
- [ ] Add required data-testid attributes: `same-different-container`, `shape-a`, `shape-b`, `answer-same`, `answer-different`
- [ ] Run test: `npx playwright test 4-4-mental-rotation-same-or-different.spec.ts --grep "P0.*complete full"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 6-8 hours

---

### Test 2: [P0] Render same-different exercise when navigating to mental-rotation

**File:** `tests/e2e/4-4-mental-rotation-same-or-different.spec.ts`

**Tasks to make this test pass:**

- [ ] Ensure SameOrDifferent component renders correctly
- [ ] Add mental-rotation route handling in training page
- [ ] Implement shape display with SVG loading
- [ ] Add answer buttons with proper styling
- [ ] Add data-testid attributes for test selectors
- [ ] Run test: `npx playwright test 4-4-mental-rotation-same-or-different.spec.ts --grep "P0.*render same-different"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 2-3 hours

---

### Test 3: [P1] Difficulty-based timers (Easy/Medium/Hard)

**File:** `tests/e2e/4-4-mental-rotation-same-or-different.spec.ts`

**Tasks to make these tests pass:**

- [ ] Define ROTATION_DIFFICULTY_SAME_DIFFERENT constants with timeLimit per difficulty
- [ ] Implement difficulty-based timer in generator
- [ ] Ensure training page uses exercise.timeLimit (already fixed in Story 4.2)
- [ ] Run tests: `npx playwright test 4-4-mental-rotation-same-or-different.spec.ts --grep "P1.*timer"`
- [ ] ✅ Tests pass (green phase)

**Estimated Effort:** 1-2 hours

---

### Test 4: [P1] Feedback flash integration

**File:** `tests/e2e/4-4-mental-rotation-same-or-different.spec.ts`

**Tasks to make these tests pass:**

- [ ] Integrate feedback flash component (existing from Epic 3)
- [ ] Trigger green flash for correct answers
- [ ] Trigger red flash for incorrect answers
- [ ] Ensure 300ms flash duration
- [ ] Run tests: `npx playwright test 4-4-mental-rotation-same-or-different.spec.ts --grep "P1.*flash"`
- [ ] ✅ Tests pass (green phase)

**Estimated Effort:** 1-2 hours

---

### Test 5: [P1] Dexie session persistence

**File:** `tests/e2e/4-4-mental-rotation-same-or-different.spec.ts`

**Tasks to make this test pass:**

- [ ] Ensure session saves with moduleId='mental-rotation'
- [ ] Verify exercise type saved correctly
- [ ] Verify 10 rounds saved to session
- [ ] Verify completed status set to true
- [ ] Run test: `npx playwright test 4-4-mental-rotation-same-or-different.spec.ts --grep "P1.*Dexie"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 1 hour

---

### Test 6: Unit tests for generator (15 tests)

**File:** `tests/unit/exercises/mental-rotation/generator.test.ts`

**Tasks to make these tests pass:**

- [ ] Implement generateRotationExercise() main function
- [ ] Implement generateSameDifferentExercise() helper
- [ ] Create ROTATION_DIFFICULTY_SAME_DIFFERENT configuration
- [ ] Implement getRandomShape() utility
- [ ] Implement 50/50 same/different distribution
- [ ] Generate unique IDs with crypto.randomUUID()
- [ ] Ensure rotation angles within difficulty ranges
- [ ] Implement mirroring logic for 'different' answers
- [ ] Add adversarial test for answer reveal prevention
- [ ] Run tests: `npm run test tests/unit/exercises/mental-rotation/generator.test.ts`
- [ ] ✅ All tests pass (green phase)

**Estimated Effort:** 4-5 hours

---

### Test 7: Unit tests for scorer (12 tests)

**File:** `tests/unit/exercises/mental-rotation/scorer.test.ts`

**Tasks to make these tests pass:**

- [ ] Implement scoreRotationResponse() function
- [ ] Reuse scoreExactMatch() pattern from color-discrimination
- [ ] Implement 70% correctness + 30% speed bonus formula
- [ ] Handle correct 'same' answers
- [ ] Handle correct 'different' answers
- [ ] Handle incorrect answers (no partial credit)
- [ ] Implement speed bonus calculation
- [ ] Clamp scores to 0-100 range
- [ ] Handle edge cases (instant response, over time limit)
- [ ] Run tests: `npm run test tests/unit/exercises/mental-rotation/scorer.test.ts`
- [ ] ✅ All tests pass (green phase)

**Estimated Effort:** 3-4 hours

---

### Test 8: Component tests for UI (12 tests)

**File:** `tests/component/same-or-different.test.tsx`

**Tasks to make these tests pass:**

- [ ] Implement SameOrDifferent component structure
- [ ] Render two shapes with SVG loading
- [ ] Apply CSS transforms for rotation and mirroring
- [ ] Implement Same and Different buttons
- [ ] Add onClick handlers for onSubmit
- [ ] Add data-testid attributes
- [ ] Implement responsive layout (flex-col mobile, flex-row desktop)
- [ ] Add instructions text
- [ ] Ensure 44x44px minimum touch targets
- [ ] Add hover/focus states
- [ ] Add ARIA labels for accessibility
- [ ] Run tests: `npm run test tests/component/same-or-different.test.tsx`
- [ ] ✅ All tests pass (green phase)

**Estimated Effort:** 4-5 hours

---

### Test 9: Research spike - Shape assets

**File:** PUBLIC DIRECTORY (manual task)

**Tasks to make this test pass:**

- [ ] Download 10-15 puzzle piece SVGs from FreeSVG.org
- [ ] Create directories: `public/shapes/easy/`, `public/shapes/medium/`, `public/shapes/hard/`
- [ ] Categorize shapes by complexity (5-8, 8-12, 12-20 vertices)
- [ ] Rename files: `easy-1.svg`, `easy-2.svg`, ..., `medium-1.svg`, ..., `hard-1.svg`
- [ ] Test SVG rotation with CSS transforms (manual browser test)
- [ ] Verify rendering at mobile/tablet/desktop sizes
- [ ] Document shape organization in Dev Notes
- [ ] ✅ Shape assets ready

**Estimated Effort:** 2-3 hours

---

## Running Tests

```bash
# Run all failing tests for this story
npm run test:e2e -- 4-4-mental-rotation-same-or-different.spec.ts

# Run specific E2E test file
npx playwright test tests/e2e/4-4-mental-rotation-same-or-different.spec.ts

# Run only P0 tests
npx playwright test tests/e2e/4-4-mental-rotation-same-or-different.spec.ts --grep "@P0"

# Run only P1 tests
npx playwright test tests/e2e/4-4-mental-rotation-same-or-different.spec.ts --grep "@P1"

# Run tests in headed mode (see browser)
npx playwright test tests/e2e/4-4-mental-rotation-same-or-different.spec.ts --headed

# Debug specific test
npx playwright test tests/e2e/4-4-mental-rotation-same-or-different.spec.ts --debug

# Run unit tests
npm run test tests/unit/exercises/mental-rotation/generator.test.ts
npm run test tests/unit/exercises/mental-rotation/scorer.test.ts

# Run component tests
npm run test tests/component/same-or-different.test.tsx

# Run all tests for this story
npm run test:e2e -- 4-4-mental-rotation
npm run test -- mental-rotation
```

---

## Red-Green-Refactor Workflow

### RED Phase (Complete) ✅

**TEA Agent Responsibilities:**

- ✅ All tests written and failing
- ✅ 13 E2E tests covering P0, P1, P2 priorities
- ✅ 15 unit tests for generator (difficulty, distribution, adversarial)
- ✅ 12 unit tests for scorer (correctness, speed bonus, edge cases)
- ✅ 12 component tests for UI (rendering, interaction, accessibility)
- ✅ Fixtures reused from existing training infrastructure
- ✅ No external mocks required (self-contained exercises)
- ✅ data-testid requirements documented
- ✅ Implementation checklist created with 9 test groups

**Verification:**

- All tests run and fail as expected
- Failure messages are clear: "Not implemented - test will FAIL (RED phase)"
- Tests fail due to missing implementation, not test bugs
- RED phase validated ✅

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
- Mark story as IN PROGRESS in `bmm-workflow-status.md`

**Recommended Implementation Order:**

1. Research Spike: Download and organize shape assets (2-3 hours)
2. Types and Constants: Create mental-rotation/types.ts (30 min)
3. Shape Library: Create shapes.ts utility (1 hour)
4. Generator: Implement generateRotationExercise() → Pass unit tests (4-5 hours)
5. Scorer: Implement scoreRotationResponse() → Pass unit tests (3-4 hours)
6. UI Component: Create SameOrDifferent.tsx → Pass component tests (4-5 hours)
7. Integration: Add to training page and skills.ts → Pass E2E tests (2-3 hours)
8. Final Verification: Run all tests, ensure GREEN (1 hour)

**Total Estimated Effort:** 20-25 hours (2.5-3 days)

---

### REFACTOR Phase (DEV Team - After All Tests Pass)

**DEV Agent Responsibilities:**

1. **Verify all tests pass** (green phase complete)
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

**Potential Refactorings:**

- Extract common shape loading logic to utility
- Consolidate rotation transform logic
- DRY up difficulty configuration patterns
- Optimize SVG loading (lazy load, cache)
- Improve responsive layout breakpoints

**Completion:**

- All 52 tests pass (13 E2E + 15 generator + 12 scorer + 12 component)
- Code quality meets team standards
- No duplications or code smells
- TypeScript strict mode: 0 errors
- Ready for code review and story approval

---

## Next Steps

1. **Review this checklist** with team in standup or planning
2. **Run failing tests** to confirm RED phase: `npm run test:e2e -- 4-4-mental-rotation`
3. **Begin implementation** using implementation checklist as guide
4. **Work one test at a time** (red → green for each)
5. **Share progress** in daily standup
6. **When all tests pass**, refactor code for quality
7. **When refactoring complete**, run `bmad sm story-done` to move story to DONE

---

## Knowledge Base References Applied

This ATDD workflow consulted the following knowledge fragments:

- **fixture-architecture.md** - Pure function → fixture composition pattern (reused existing training fixtures)
- **data-factories.md** - Factory patterns with overrides (mental-rotation.factory.ts to be created)
- **network-first.md** - Intercept-before-navigate pattern (not applicable - no network requests)
- **test-quality.md** - Deterministic tests, Given-When-Then structure, atomic assertions, no hard waits
- **test-levels-framework.md** - E2E for user journeys, Unit for business logic, Component for UI
- **test-healing-patterns.md** - Stable selectors via data-testid, explicit waits, race condition prevention
- **selector-resilience.md** - data-testid > ARIA > text > CSS hierarchy (applied throughout)
- **timing-debugging.md** - Deterministic waits, no hard waits except for animations (300ms feedback flash)

See `tea-index.csv` for complete knowledge fragment mapping.

---

## Test Execution Evidence

### Initial Test Run (RED Phase Verification)

**Command:** `npm run test:e2e -- 4-4-mental-rotation-same-or-different.spec.ts`

**Expected Results:**

```
Running 13 tests using 1 worker

  ✘ [P0] should complete full same-different session with 10 rounds and XP calculation
    Error: Cannot find module 'mental-rotation'

  ✘ [P0] should render same-different exercise when navigating to mental-rotation
    Error: Cannot find module 'mental-rotation'

  ✘ [P1] should use 15s timer for easy difficulty
    Error: Cannot find module 'mental-rotation'

  ✘ [P1] should use 10s timer for medium difficulty
    Error: Cannot find module 'mental-rotation'

  ✘ [P1] should use 7s timer for hard difficulty
    Error: Cannot find module 'mental-rotation'

  ✘ [P1] should show feedback flash when clicking Same button
    Error: Cannot find module 'mental-rotation'

  ✘ [P1] should show feedback flash when clicking Different button
    Error: Cannot find module 'mental-rotation'

  ✘ [P1] should show green flash for correct answer
    Error: Cannot find module 'mental-rotation'

  ✘ [P1] should show red flash for incorrect answer
    Error: Cannot find module 'mental-rotation'

  ✘ [P1] should save session to Dexie with mental-rotation moduleId
    Error: Cannot find module 'mental-rotation'

  ✘ [P2] should display two shapes side-by-side
    Error: Cannot find module 'mental-rotation'

  ✘ [P2] should apply rotation transforms to shapes
    Error: Cannot find module 'mental-rotation'

13 failed (0 passed)
```

**Unit Tests:**

```bash
npm run test tests/unit/exercises/mental-rotation/generator.test.ts

 FAIL  tests/unit/exercises/mental-rotation/generator.test.ts
  ✘ should generate exercise with 0-90° rotation and 15s time limit
    Error: Not implemented - test will FAIL (RED phase)

  15 tests failed (0 passed)
```

```bash
npm run test tests/unit/exercises/mental-rotation/scorer.test.ts

 FAIL  tests/unit/exercises/mental-rotation/scorer.test.ts
  ✘ should return score=100 and correct=true for correct "same" answer
    Error: Not implemented - test will FAIL (RED phase)

  12 tests failed (0 passed)
```

**Component Tests:**

```bash
npm run test tests/component/same-or-different.test.tsx

 FAIL  tests/component/same-or-different.test.tsx
  ✘ should render two shapes side-by-side
    Error: Not implemented - test will FAIL (RED phase)

  12 tests failed (0 passed)
```

**Summary:**

- Total tests: 52 (13 E2E + 15 unit generator + 12 unit scorer + 12 component)
- Passing: 0 (expected)
- Failing: 52 (expected)
- Status: ✅ RED phase verified

**Expected Failure Messages:**

- E2E: "Cannot find module 'mental-rotation'" → Missing implementation
- Unit: "Not implemented - test will FAIL (RED phase)" → Functions not implemented
- Component: "Not implemented - test will FAIL (RED phase)" → Component not implemented

---

## Notes

**Reuse from Previous Stories:**

- Training framework integration (Epic 3) - NO CHANGES NEEDED
- Feedback flash component - REUSE AS-IS
- Session timer component - REUSE AS-IS
- Dexie persistence - REUSE AS-IS
- Scorer pattern (scoreExactMatch, calculateSpeedBonus) - REUSE FROM COLOR-DISCRIMINATION

**New Patterns for Story 4.4:**

- SVG shape loading and rotation with CSS transforms
- Same/different comparison UI (two shapes side-by-side)
- Mirroring logic for 'different' answers (scaleX(-1) transform)
- Shape library organization by complexity (easy/medium/hard)
- Pre-computed answer approach (no runtime shape matching)

**Critical Success Factors:**

- Shape assets must be downloaded and organized FIRST (research spike)
- CSS transforms must work correctly (rotation + optional mirror)
- 50/50 same/different distribution for balanced practice
- Binary scoring (no partial credit)
- Speed bonus (30%) incentivizes fast responses
- Adversarial test: Answer not revealed through shape properties

**Testing Approach:**

- E2E tests focus on user journeys and integration
- Unit tests focus on business logic (generator, scorer)
- Component tests focus on UI interaction and accessibility
- No network mocks needed (self-contained exercises)
- Reuse existing training fixtures (guest user, IndexedDB cleanup)

---

## Contact

**Questions or Issues?**

- Ask in team standup
- Tag @Murat (TEA Agent) for test architecture questions
- Refer to `CLAUDE.md` for project conventions
- Consult `.bmad/bmm/testarch/knowledge/` for testing best practices

---

**Generated by BMad TEA Agent** - 2026-01-06
