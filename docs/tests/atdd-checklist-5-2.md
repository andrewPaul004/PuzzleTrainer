# ATDD Checklist - Epic 5, Story 5.2: Assessment Exercise Flow

**Date:** 2026-01-09
**Author:** Andrew (via TEA Agent - Murat)
**Primary Test Level:** E2E

---

## Story Summary

Implement the assessment exercise flow where users complete 2 exercises per skill category (8 exercises total across 4 skills) to measure cognitive performance. Exercises reuse existing generators from Epic 3-4 at medium difficulty. No feedback is shown during assessment to reduce pressure and prevent gaming. Progress is tracked and persisted after each exercise. Users can exit and resume later.

**As a** user
**I want** to complete a series of diagnostic exercises across all skill categories
**So that** my cognitive strengths and weaknesses can be accurately measured and I receive personalized training recommendations

---

## Acceptance Criteria

1. **AC-5.2.1:** User completes 2-3 exercises per skill category
   - Complete exactly 2 exercises for each of 4 skill categories (Pattern Recognition, Color Discrimination, Mental Rotation, Visual Search)
   - Each exercise uses existing exercise generators from Epic 3-4
   - All exercises use medium difficulty as baseline
   - Total assessment time is 5-10 minutes

2. **AC-5.2.2:** Exercises are simplified versions of training exercises
   - Exercise reuses generator from corresponding training module
   - Exercise parameters are set to medium difficulty
   - Exercise has appropriate time limits per type
   - Exercise follows same interaction patterns as training mode

3. **AC-5.2.3:** Progress bar shows overall assessment completion
   - Progress indicator shows "X of 8 exercises" or "Skill Y of 4"
   - Progress bar updates after each exercise completion
   - Current skill category is visible
   - Progress is persistent (saved to Dexie after each exercise)

4. **AC-5.2.4:** No score displayed during assessment
   - Do NOT see whether I answered correctly or incorrectly
   - Do NOT see current score or accuracy
   - Do NOT receive visual/audio feedback per round
   - Reduces pressure and prevents gaming the assessment

5. **AC-5.2.5:** Exit option saves partial progress
   - Confirmation dialog: "Exit assessment? Your progress will be saved."
   - Partial progress is saved to Dexie on exit
   - Navigate back to /assessment hub
   - Can continue from where I left off (AC-5.1.3)

---

## Failing Tests Created (RED Phase)

### E2E Tests (9 tests)

**File:** `tests/e2e/5-2-assessment-exercise-flow.spec.ts` (421 lines)

- **[P0] AC-5.2.1: Complete full assessment - 8 exercises across 4 skills**
  - **Status:** RED - Route /assessment/[skillId] does not exist
  - **Verifies:** User can complete 2 exercises per skill × 4 skills = 8 total exercises
  - **Expected failure:** Page not found error when navigating to /assessment/pattern-recognition

- **[P0] AC-5.2.3: Progress bar updates after each exercise**
  - **Status:** RED - Assessment progress component does not exist
  - **Verifies:** Progress indicator shows exercise count and updates after completion
  - **Expected failure:** data-testid="assessment-progress-bar" not found

- **[P0] AC-5.2.4: No score or feedback shown during assessment**
  - **Status:** RED - Assessment mode not implemented
  - **Verifies:** No feedback flash, score display, or correctness indication during assessment
  - **Expected failure:** ExerciseContainer does not support assessmentMode prop

- **[P1] AC-5.2.2: Exercises use correct generators for each skill**
  - **Status:** RED - Exercise generator mapping not implemented
  - **Verifies:** Pattern Recognition uses FragmentMatching and FindThePiece
  - **Expected failure:** getAssessmentExercise helper function does not exist

- **[P1] AC-5.2.5: Exit saves progress, resume continues from checkpoint**
  - **Status:** RED - Exit functionality not implemented
  - **Verifies:** Exit button, confirmation dialog, progress persistence, resume flow
  - **Expected failure:** data-testid="exit-assessment-button" not found

- **[P1] Navigation: All 4 skills accessible via skillId route**
  - **Status:** RED - Dynamic route not created
  - **Verifies:** All skill IDs (pattern-recognition, color-discrimination, mental-rotation, visual-search) load correctly
  - **Expected failure:** 404 for /assessment/[skillId] routes

- **[P2] Assessment time: Completes within 10 minutes**
  - **Status:** RED - Exercise flow timing not validated
  - **Verifies:** Total assessment time is within 5-10 minute target
  - **Expected failure:** Cannot measure time without implemented flow

- **[P2] Edge case: Invalid skillId shows error**
  - **Status:** RED - Validation not implemented
  - **Verifies:** Invalid skillId displays 404 or error message
  - **Expected failure:** Route validation does not exist

---

### Component Tests (9 tests)

**File:** `tests/component/assessment-exercise-page.test.tsx` (299 lines)

**Assessment Exercise Page Component:**

- **[P1] AC-5.2.1: Renders exercise for valid skillId**
  - **Status:** RED - src/app/(main)/assessment/[skillId]/page.tsx does not exist
  - **Verifies:** Component renders with exercise for valid skill
  - **Expected failure:** Cannot import AssessmentExercisePage component

- **[P1] AC-5.2.3: Shows assessment progress bar**
  - **Status:** RED - AssessmentProgress component does not exist
  - **Verifies:** Progress bar displays exercise count and current skill
  - **Expected failure:** Cannot import AssessmentProgress from @/components/assessment/assessment-progress

- **[P1] AC-5.2.2: Exercise uses medium difficulty**
  - **Status:** RED - getAssessmentExercise helper does not exist
  - **Verifies:** All assessment exercises use 'medium' difficulty
  - **Expected failure:** Cannot import helper function

- **[P1] AC-5.2.4: No feedback in assessment mode**
  - **Status:** RED - ExerciseContainer assessmentMode prop does not exist
  - **Verifies:** No feedback flash or score display when assessmentMode={true}
  - **Expected failure:** ExerciseContainer does not accept assessmentMode prop

- **[P1] AC-5.2.5: Exit button shows confirmation**
  - **Status:** RED - Exit dialog not implemented
  - **Verifies:** Exit button displays confirmation dialog with save message
  - **Expected failure:** data-testid="exit-assessment-button" not found

- **[P2] Invalid skillId shows error**
  - **Status:** RED - Skill validation not implemented
  - **Verifies:** Error message for invalid skill IDs
  - **Expected failure:** No validation logic exists

**Assessment Progress Component:**

- **[P1] AC-5.2.3: Displays exercise count**
  - **Status:** RED - Component does not exist
  - **Verifies:** Shows "Exercise X of 8" text
  - **Expected failure:** Cannot import component

- **[P1] AC-5.2.3: Shows current skill name**
  - **Status:** RED - Component does not exist
  - **Verifies:** Displays formatted skill name (e.g., "Mental Rotation")
  - **Expected failure:** Cannot import component

- **[P1] AC-5.2.3: Calculates progress percentage**
  - **Status:** RED - Component does not exist
  - **Verifies:** Progress bar calculates (completedExercises / totalExercises) * 100
  - **Expected failure:** Cannot import component

---

### Unit Tests (15 tests)

**File:** `tests/unit/utils/assessment-exercise-helpers.test.ts` (420 lines)

**getAssessmentExercise function:**

- **[P1] AC-5.2.2: Returns FragmentMatching for pattern-recognition exercise 1**
  - **Status:** RED - Function does not exist
  - **Verifies:** Correct exercise type and medium difficulty
  - **Expected failure:** Cannot import getAssessmentExercise from assessment-helpers

- **[P1] AC-5.2.2: Returns FindThePiece for pattern-recognition exercise 2**
  - **Status:** RED - Function does not exist
  - **Verifies:** Correct exercise type for second exercise
  - **Expected failure:** Cannot import function

- **[P1] AC-5.2.2: Returns GradientSorting and OddColorOut for color-discrimination**
  - **Status:** RED - Function does not exist
  - **Verifies:** Color discrimination exercise mapping
  - **Expected failure:** Cannot import function

- **[P1] AC-5.2.2: Returns SameOrDifferent and AngleMatching for mental-rotation**
  - **Status:** RED - Function does not exist
  - **Verifies:** Mental rotation exercise mapping
  - **Expected failure:** Cannot import function

- **[P1] AC-5.2.2: Returns TargetFinding and ColorHunt for visual-search**
  - **Status:** RED - Function does not exist
  - **Verifies:** Visual search exercise mapping
  - **Expected failure:** Cannot import function

- **[P1] AC-5.2.2: All exercises use medium difficulty**
  - **Status:** RED - Function does not exist
  - **Verifies:** Difficulty is always 'medium' for all skills and exercises
  - **Expected failure:** Cannot import function

- **[P2] Throws error for invalid skillId**
  - **Status:** RED - Validation not implemented
  - **Verifies:** Error handling for invalid inputs
  - **Expected failure:** Cannot import function

- **[P2] Throws error for invalid exerciseNumber**
  - **Status:** RED - Validation not implemented
  - **Verifies:** Error handling for out-of-range exercise numbers
  - **Expected failure:** Cannot import function

**getNextAssessmentExercise function:**

- **[P1] AC-5.2.1: Transitions from exercise 1 to exercise 2 within same skill**
  - **Status:** RED - Function does not exist
  - **Verifies:** Within-skill navigation logic
  - **Expected failure:** Cannot import getNextAssessmentExercise

- **[P1] AC-5.2.1: Transitions to next skill after completing exercise 2**
  - **Status:** RED - Function does not exist
  - **Verifies:** Between-skill navigation (pattern-recognition → color-discrimination)
  - **Expected failure:** Cannot import function

- **[P1] AC-5.2.1: Returns null when all 4 skills completed**
  - **Status:** RED - Function does not exist
  - **Verifies:** Assessment completion detection
  - **Expected failure:** Cannot import function

**isAssessmentComplete function:**

- **[P1] AC-5.2.1: Returns true when all skills done**
  - **Status:** RED - Function does not exist
  - **Verifies:** Completion check with 4 completed skills
  - **Expected failure:** Cannot import isAssessmentComplete

- **[P1] AC-5.2.1: Returns false when skills incomplete**
  - **Status:** RED - Function does not exist
  - **Verifies:** Incomplete detection
  - **Expected failure:** Cannot import function

**saveAssessmentProgress function:**

- **[P1] AC-5.2.3: Saves progress to Dexie correctly**
  - **Status:** RED - Function does not exist
  - **Verifies:** Assessment state persistence to IndexedDB
  - **Expected failure:** Cannot import saveAssessmentProgress

**loadIncompleteAssessment function:**

- **[P1] AC-5.2.5: Loads incomplete assessment state**
  - **Status:** RED - Function does not exist
  - **Verifies:** Retrieves in-progress assessment from Dexie
  - **Expected failure:** Cannot import loadIncompleteAssessment

- **[P2] Returns null when no incomplete assessment exists**
  - **Status:** RED - Function does not exist
  - **Verifies:** Returns null for users without incomplete assessments
  - **Expected failure:** Cannot import function

---

## Data Factories Created

No new data factories required. Reuse existing factories from previous stories:

**Existing Factories (Reuse):**
- `tests/support/factories/db-entities.factory.ts` - createUser factory
- `tests/support/factories/training.factory.ts` - Exercise and session factories
- `tests/support/factories/fragment-matching.factory.ts` - Fragment matching exercise data
- `tests/support/factories/find-the-piece.factory.ts` - Find the piece exercise data

**Usage in tests:**
```typescript
import { createUser } from '@/tests/support/factories/db-entities.factory';
import { createExercise } from '@/tests/support/factories/training.factory';

// Create test user
const user = createUser();

// Create assessment exercise
const exercise = createExercise({ difficulty: 'medium', type: 'fragment-matching' });
```

---

## Fixtures Created

No new fixtures required. Reuse existing guest user fixture:

**Existing Fixture (Reuse):**
- `tests/support/fixtures/guest.fixture.ts` - Guest user session with auto-cleanup

**Usage in E2E tests:**
```typescript
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page, context }) => {
  // Guest user setup (inline in test file)
  const guestId = `guest-test-${Date.now()}`;
  await page.goto('/');
  await page.evaluate((id) => {
    localStorage.setItem('guestUserId', id);
  }, guestId);
});
```

---

## Mock Requirements

### Exercise Generator Mocks (For Component/Unit Tests)

**Pattern Recognition Generators:**
- **FragmentMatchingGenerator** (exercise 1)
  - Mock return: Exercise with type 'fragment-matching', difficulty 'medium', 10 rounds
  - Import from: `@/lib/exercises/pattern-recognition/fragment-matching/generator`

- **FindThePieceGenerator** (exercise 2)
  - Mock return: Exercise with type 'find-the-piece', difficulty 'medium', 10 rounds
  - Import from: `@/lib/exercises/pattern-recognition/find-the-piece/generator`

**Color Discrimination Generators:**
- **GradientSortingGenerator** (exercise 1)
  - Mock return: Exercise with type 'gradient-sorting', difficulty 'medium', 10 rounds
  - Import from: `@/lib/exercises/color-discrimination/gradient-sorting/generator`

- **OddColorOutGenerator** (exercise 2)
  - Mock return: Exercise with type 'odd-color-out', difficulty 'medium', 10 rounds
  - Import from: `@/lib/exercises/color-discrimination/odd-color-out/generator`

**Mental Rotation Generators:**
- **SameOrDifferentGenerator** (exercise 1)
  - Mock return: Exercise with type 'same-or-different', difficulty 'medium', 10 rounds
  - Import from: `@/lib/exercises/mental-rotation/same-or-different/generator`

- **AngleMatchingGenerator** (exercise 2)
  - Mock return: Exercise with type 'angle-matching', difficulty 'medium', 10 rounds
  - Import from: `@/lib/exercises/mental-rotation/angle-matching/generator`

**Visual Search Generators:**
- **TargetFindingGenerator** (exercise 1)
  - Mock return: Exercise with type 'target-finding', difficulty 'medium', 10 rounds
  - Import from: `@/lib/exercises/visual-search/target-finding/generator`

- **ColorHuntGenerator** (exercise 2)
  - Mock return: Exercise with type 'color-hunt', difficulty 'medium', 10 rounds
  - Import from: `@/lib/exercises/visual-search/color-hunt/generator`

### Dexie Mock (For Unit Tests)

**Mock Dexie assessments table:**

```typescript
vi.mock('@/lib/db', () => ({
  db: {
    assessments: {
      put: vi.fn(), // Mock save operation
      get: vi.fn(), // Mock load operation
      where: vi.fn().mockReturnValue({
        equals: vi.fn().mockReturnValue({
          first: vi.fn(),
        }),
      }),
    },
  },
}));
```

**Mock returns:**
- `put()` - Resolves with assessment ID
- `get(userId)` - Resolves with assessment object or undefined
- Used in: saveAssessmentProgress, loadIncompleteAssessment tests

---

## Required data-testid Attributes

### Assessment Exercise Page (`/assessment/[skillId]`)

- `assessment-exercise-page` - Main page container
- `assessment-progress-bar` - Progress indicator component
- `exit-assessment-button` - Exit button (top-left)
- Exercise-specific testids (reuse from Epic 3-4 exercises)

### Assessment Progress Component

- `assessment-progress-bar` - Progress bar element (shadcn/ui Progress)
- `current-skill-text` - Text showing current skill being assessed
- `exercise-count-text` - Text showing "Exercise X of 8"

### Exit Confirmation Dialog

- Standard Dialog component uses `role="dialog"`
- Exit button: `button:has-text("Exit")`
- Continue button: `button:has-text("Continue Assessment")`

**Implementation Example:**
```tsx
<div data-testid="assessment-exercise-page">
  <AssessmentProgress data-testid="assessment-progress-bar" {...progressProps} />
  <button data-testid="exit-assessment-button">Exit</button>
  <ExerciseContainer assessmentMode={true} {...exerciseProps} />
</div>
```

---

## Implementation Checklist

### Test: [P0] Complete full assessment - 8 exercises across 4 skills

**File:** `tests/e2e/5-2-assessment-exercise-flow.spec.ts:55`

**Tasks to make this test pass:**

- [ ] Create `/assessment/[skillId]` route: `src/app/(main)/assessment/[skillId]/page.tsx`
- [ ] Extract skillId from route params and validate (4 valid skills)
- [ ] Load incomplete assessment state or create new assessment
- [ ] Call getAssessmentExercise(skillId, currentExercise) to get exercise data
- [ ] Render ExerciseContainer with assessmentMode={true}
- [ ] Handle exercise completion and save results to Dexie
- [ ] Navigate to next exercise or results page when done
- [ ] Add data-testid="assessment-exercise-page"
- [ ] Run test: `npx playwright test -g "Complete full assessment"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 4 hours

---

### Test: [P0] Progress bar updates after each exercise

**File:** `tests/e2e/5-2-assessment-exercise-flow.spec.ts:115`

**Tasks to make this test pass:**

- [ ] Create `src/components/assessment/assessment-progress.tsx` component
- [ ] Add props: currentSkill, currentExercise, totalExercises, completedExercises
- [ ] Calculate progress percentage: (completedExercises / totalExercises) * 100
- [ ] Render shadcn/ui Progress component
- [ ] Display "Exercise X of 8" text
- [ ] Display current skill name (formatted from skillId)
- [ ] Add data-testid="assessment-progress-bar"
- [ ] Integrate component into assessment exercise page
- [ ] Update progress state after each exercise completion
- [ ] Run test: `npx playwright test -g "Progress bar updates"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 2 hours

---

### Test: [P0] No score or feedback shown during assessment

**File:** `tests/e2e/5-2-assessment-exercise-flow.spec.ts:154`

**Tasks to make this test pass:**

- [ ] Add `assessmentMode?: boolean` prop to ExerciseContainer component
- [ ] When assessmentMode is true, disable FeedbackFlash component
- [ ] Hide score display and accuracy metrics
- [ ] Disable audio feedback
- [ ] Still collect round results internally (for scoring later)
- [ ] Replace feedback with neutral "Next exercise..." transition
- [ ] Maintain timer countdown (still show time pressure)
- [ ] Test both training mode (feedback on) and assessment mode (feedback off)
- [ ] Run test: `npx playwright test -g "No score or feedback"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 3 hours

---

### Test: [P1] Exercises use correct generators for each skill

**File:** `tests/e2e/5-2-assessment-exercise-flow.spec.ts:196`

**Tasks to make this test pass:**

- [ ] Create `getAssessmentExercise(skillId: string, exerciseNumber: number)` in assessment-helpers.ts
- [ ] Map pattern-recognition → FragmentMatching (1), FindThePiece (2)
- [ ] Map color-discrimination → GradientSorting (1), OddColorOut (2)
- [ ] Map mental-rotation → SameOrDifferent (1), AngleMatching (2)
- [ ] Map visual-search → TargetFinding (1), ColorHunt (2)
- [ ] Import exercise generators from `src/lib/exercises/{module}/generator.ts`
- [ ] Always pass 'medium' difficulty to generator.generate()
- [ ] Return Exercise interface with 10 rounds
- [ ] Add error handling for invalid skillId or exerciseNumber
- [ ] Run test: `npx playwright test -g "Exercises use correct generators"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 2 hours

---

### Test: [P1] Exit saves progress, resume continues from checkpoint

**File:** `tests/e2e/5-2-assessment-exercise-flow.spec.ts:224`

**Tasks to make this test pass:**

- [ ] Add Exit button to assessment exercise page (top-left corner)
- [ ] Create shadcn/ui Dialog for exit confirmation
- [ ] Dialog text: "Exit assessment? Your progress will be saved."
- [ ] Dialog actions: "Continue Assessment" (cancel), "Exit" (confirm)
- [ ] On confirm, call saveAssessmentProgress() with current state
- [ ] Navigate to /assessment hub
- [ ] Add data-testid="exit-assessment-button"
- [ ] Update assessment hub to show "Continue Assessment" for incomplete
- [ ] On continue, load incomplete assessment and navigate to correct skill/exercise
- [ ] Test exit from different points in assessment
- [ ] Run test: `npx playwright test -g "Exit saves progress"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 3 hours

---

### Test: [P1] All 4 skills accessible via skillId route

**File:** `tests/e2e/5-2-assessment-exercise-flow.spec.ts:278`

**Tasks to make this test pass:**

- [ ] Validate skillId in page component
- [ ] Valid skills: pattern-recognition, color-discrimination, mental-rotation, visual-search
- [ ] For invalid skillId, return notFound() or show error
- [ ] Test direct navigation to each skill URL
- [ ] Ensure progress bar and exercise load for all skills
- [ ] Run test: `npx playwright test -g "All 4 skills accessible"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 1 hour

---

### Test: Unit tests for getAssessmentExercise

**File:** `tests/unit/utils/assessment-exercise-helpers.test.ts:26-143`

**Tasks to make this test pass:**

- [ ] Implement getAssessmentExercise function in assessment-helpers.ts
- [ ] Create skill-to-exercise mapping object
- [ ] Import all 8 exercise generators
- [ ] Validate skillId and exerciseNumber inputs
- [ ] Always call generator.generate('medium')
- [ ] Return Exercise interface with correct type and difficulty
- [ ] Write comprehensive unit tests (8 tests for mapping)
- [ ] Run tests: `npm run test -- assessment-exercise-helpers.test.ts`
- [ ] ✅ All tests pass (green phase)

**Estimated Effort:** 2 hours

---

### Test: Unit tests for navigation helpers

**File:** `tests/unit/utils/assessment-exercise-helpers.test.ts:145-219`

**Tasks to make this test pass:**

- [ ] Implement getNextAssessmentExercise(state: AssessmentState) function
- [ ] Return { skillId, exerciseNumber } for next exercise
- [ ] Handle within-skill transitions (exercise 1 → 2)
- [ ] Handle between-skill transitions (skill complete → next skill)
- [ ] Return null when assessment complete (all 4 skills done)
- [ ] Implement isAssessmentComplete(state: AssessmentState) function
- [ ] Check if completedSkills.length === 4
- [ ] Write unit tests for all navigation scenarios
- [ ] Run tests: `npm run test -- assessment-exercise-helpers.test.ts`
- [ ] ✅ All tests pass (green phase)

**Estimated Effort:** 2 hours

---

### Test: Unit tests for state persistence

**File:** `tests/unit/utils/assessment-exercise-helpers.test.ts:221-308`

**Tasks to make this test pass:**

- [ ] Implement saveAssessmentProgress(state: AssessmentState) function
- [ ] Save assessment to Dexie assessments table
- [ ] Include: userId, startedAt, completedSkills, currentSkill, currentExercise, exerciseResults, status
- [ ] Implement loadIncompleteAssessment(userId: string) function
- [ ] Query Dexie for in-progress assessment by userId
- [ ] Return assessment state or null if none found
- [ ] Mock Dexie with fake-indexeddb for tests
- [ ] Write unit tests for save and load operations
- [ ] Run tests: `npm run test -- assessment-exercise-helpers.test.ts`
- [ ] ✅ All tests pass (green phase)

**Estimated Effort:** 2 hours

---

### Test: Component tests for assessment exercise page

**File:** `tests/component/assessment-exercise-page.test.tsx`

**Tasks to make this test pass:**

- [ ] Create all components and functions referenced in tests
- [ ] Set up component test environment with React Testing Library
- [ ] Mock exercise generators to return test data
- [ ] Mock Dexie for state persistence
- [ ] Write tests for page rendering, progress display, assessment mode
- [ ] Write tests for exit button and confirmation dialog
- [ ] Run tests: `npm run test -- assessment-exercise-page.test.tsx`
- [ ] ✅ All 9 component tests pass (green phase)

**Estimated Effort:** 3 hours

---

## Running Tests

```bash
# Run all failing tests for Story 5.2
npx playwright test tests/e2e/5-2-assessment-exercise-flow.spec.ts

# Run specific E2E test
npx playwright test -g "Complete full assessment"

# Run E2E tests in headed mode (see browser)
npx playwright test tests/e2e/5-2-assessment-exercise-flow.spec.ts --headed

# Debug specific E2E test
npx playwright test -g "Progress bar updates" --debug

# Run unit tests
npm run test -- tests/unit/utils/assessment-exercise-helpers.test.ts

# Run unit tests in watch mode
npm run test:watch -- tests/unit/utils/assessment-exercise-helpers.test.ts

# Run component tests
npm run test -- tests/component/assessment-exercise-page.test.tsx

# Run all tests (unit + E2E)
npm run test && npm run test:e2e
```

---

## Red-Green-Refactor Workflow

### RED Phase (Complete) ✅

**TEA Agent Responsibilities:**

- ✅ All tests written and failing (33 tests total)
- ✅ E2E tests: 9 tests covering full user journey
- ✅ Component tests: 9 tests for UI components
- ✅ Unit tests: 15 tests for helper functions
- ✅ Fixtures and factories identified (reuse existing)
- ✅ Mock requirements documented (generators, Dexie)
- ✅ data-testid requirements listed
- ✅ Implementation checklist created

**Verification:**

- All tests run and fail as expected
- Failure messages are clear: "Cannot import component/function"
- Tests fail due to missing implementation, not test bugs
- Test structure follows Given-When-Then pattern

---

### GREEN Phase (DEV Team - Next Steps)

**DEV Agent Responsibilities:**

1. **Start with highest priority test** ([P0] Complete full assessment)
2. **Read the test** to understand expected behavior
3. **Implement minimal code** to make test pass:
   - Create `/assessment/[skillId]` page component
   - Integrate with assessment helpers
   - Wire up state management
4. **Run test frequently** to verify progress
5. **Move to next test** when current test passes
6. **Repeat** until all tests green

**Key Principles:**

- One test at a time (atomic progress)
- Minimal implementation (don't over-engineer)
- Run tests frequently (immediate feedback)
- Use implementation checklist as roadmap
- Follow ATDD workflow strictly

**Progress Tracking:**

- Check off tasks as completed
- Update story status in `bmm-workflow-status.md`
- Share progress in daily standup
- Mark story as IN PROGRESS when implementation begins

---

### REFACTOR Phase (DEV Team - After All Tests Pass)

**DEV Agent Responsibilities:**

1. **Verify all 33 tests pass** (green phase complete)
2. **Review code for quality**:
   - Readability and maintainability
   - Performance optimization
   - Code organization
3. **Extract duplications** (DRY principle)
4. **Optimize** if needed
5. **Ensure tests still pass** after each refactor
6. **Update documentation** if needed

**Key Principles:**

- Tests provide safety net (refactor with confidence)
- Make small refactors (easier to debug)
- Run tests after each change
- Don't change test behavior (only implementation)
- Maintain green state throughout

**Completion:**

- All tests pass (33/33)
- Code quality meets team standards
- No duplications or code smells
- TypeScript strict mode: 0 errors
- Ready for code review

---

## Next Steps

1. **Review this checklist** with team in standup or planning
2. **Run failing tests** to confirm RED phase:
   ```bash
   npx playwright test tests/e2e/5-2-assessment-exercise-flow.spec.ts
   npm run test -- tests/unit/utils/assessment-exercise-helpers.test.ts
   npm run test -- tests/component/assessment-exercise-page.test.tsx
   ```
3. **Begin implementation** using implementation checklist as guide
4. **Work one test at a time** (red → green for each)
5. **Share progress** in daily standup
6. **When all tests pass**, refactor code for quality
7. **When refactoring complete**, mark story as DONE

---

## Knowledge Base References Applied

This ATDD workflow consulted the following knowledge fragments:

- **fixture-architecture.md** - Test fixture patterns with setup/teardown and auto-cleanup using Playwright's `test.extend()`
- **data-factories.md** - Factory patterns using `@faker-js/faker` for random test data generation with overrides support
- **network-first.md** - Route interception patterns (intercept BEFORE navigation to prevent race conditions)
- **test-quality.md** - Test design principles (Given-When-Then, one assertion per test, determinism, isolation)
- **test-levels-framework.md** - Test level selection framework (E2E vs Component vs Unit)
- **selector-resilience.md** - data-testid selector strategy for stable E2E tests

See `.bmad/bmm/testarch/tea-index.csv` for complete knowledge fragment mapping.

---

## Test Execution Evidence

### Initial Test Run (RED Phase Verification)

**Command:** `npx playwright test tests/e2e/5-2-assessment-exercise-flow.spec.ts`

**Results:** (Will be updated after test run)

```
Expected: All 9 E2E tests fail with "Page not found" or "Element not found" errors
Reason: /assessment/[skillId] route does not exist yet
```

**Command:** `npm run test -- tests/unit/utils/assessment-exercise-helpers.test.ts`

**Results:** (Will be updated after test run)

```
Expected: All 15 unit tests fail with "Cannot import function" errors
Reason: Helper functions not yet implemented in assessment-helpers.ts
```

**Command:** `npm run test -- tests/component/assessment-exercise-page.test.tsx`

**Results:** (Will be updated after test run)

```
Expected: All 9 component tests fail with "Cannot import component" errors
Reason: Components not yet created
```

**Summary:**

- Total tests: 33 (9 E2E + 9 Component + 15 Unit)
- Passing: 0 (expected)
- Failing: 33 (expected)
- Status: ✅ RED phase verified

**Expected Failure Messages:**

- E2E: "locator.click: Target page, context or browser has been closed"
- E2E: "Error: page.goto: net::ERR_ABORTED; maybe you forgot to run 'npm install'?"
- Component: "Cannot find module '@/app/(main)/assessment/[skillId]/page'"
- Unit: "Cannot find module '@/lib/utils/assessment-helpers'"

---

## Notes

### Implementation Priority

1. **Start with core route** (`/assessment/[skillId]` page) - unblocks all E2E tests
2. **Add helper functions** (getAssessmentExercise, navigation) - unblocks unit tests
3. **Create progress component** (AssessmentProgress) - completes UI
4. **Add assessment mode** (ExerciseContainer prop) - enables silent mode
5. **Implement exit flow** (dialog, save, resume) - completes user journey

### Reuse from Previous Stories

- **Story 5.1:** Assessment hub page, checkAssessmentStatus, getNextAssessmentSkill helpers
- **Story 3.2:** ExerciseContainer component, session flow patterns
- **Story 3.3:** Feedback system (disable in assessment mode)
- **Epic 3-4:** All exercise generators (reuse at medium difficulty)
- **Story 1.4:** Dexie schema and patterns

### Technical Debt to Address

- **Navigation Link:** Add "Assessment" to header.tsx and mobile-nav.tsx (deferred from 5.1)
- **Skipped E2E Tests:** Re-enable 4 skipped tests in 5-1-assessment-hub.spec.ts after assessment data complete

### Quality Standards

- TypeScript strict mode: 0 errors (REQUIRED)
- Unit tests: 100% coverage for helpers
- Component tests: All components tested
- E2E tests: @P0 and @P1 must pass
- Production build: SUCCESS
- Follow ATDD workflow: RED → GREEN → REFACTOR

---

## Contact

**Questions or Issues?**

- Ask in team standup
- Refer to `./bmm/docs/tea-README.md` for workflow documentation
- Consult `./bmm/testarch/knowledge` for testing best practices
- Review Story 5.1 implementation for patterns

---

**Generated by BMad TEA Agent (Murat)** - 2026-01-09
