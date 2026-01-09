# Story 5.2: Assessment Exercise Flow

Status: review

## Story

As a **user**,
I want **to complete a series of diagnostic exercises across all skill categories**,
So that **my cognitive strengths and weaknesses can be accurately measured and I receive personalized training recommendations**.

## Acceptance Criteria

1. **AC-5.2.1:** User completes 2-3 exercises per skill category
   - Given I start the assessment from the assessment hub
   - When I work through the assessment
   - Then I complete exactly 2 exercises for each of the 4 skill categories (Pattern Recognition, Color Discrimination, Mental Rotation, Visual Search)
   - And each exercise uses existing exercise generators from Epic 3-4
   - And all exercises use medium difficulty as baseline
   - And total assessment time is 5-10 minutes

2. **AC-5.2.2:** Exercises are simplified versions of training exercises
   - Given I am in an assessment exercise
   - When the exercise loads
   - Then the exercise reuses the generator from the corresponding training module
   - And the exercise parameters are set to medium difficulty
   - And the exercise has appropriate time limits per exercise type
   - And the exercise follows the same interaction patterns as training mode

3. **AC-5.2.3:** Progress bar shows overall assessment completion
   - Given I am working through the assessment
   - When I complete each exercise
   - Then I see a progress indicator showing "X of 8 exercises" or "Skill Y of 4"
   - And the progress bar updates after each exercise completion
   - And I can see which skill category I'm currently assessing
   - And progress is persistent (saved to Dexie after each exercise)

4. **AC-5.2.4:** No score displayed during assessment
   - Given I am in an assessment exercise
   - When I complete a round
   - Then I do NOT see whether I answered correctly or incorrectly
   - And I do NOT see my current score or accuracy
   - And I do NOT receive visual/audio feedback per round
   - And this reduces pressure and prevents gaming the assessment

5. **AC-5.2.5:** Exit option saves partial progress
   - Given I am in the middle of an assessment
   - When I click the "Exit" button
   - Then I see a confirmation dialog "Exit assessment? Your progress will be saved."
   - And if I confirm, partial progress is saved to Dexie
   - And I am navigated back to /assessment
   - And when I return, I can continue from where I left off (AC-5.1.3)

## Tasks / Subtasks

- [ ] Task 1: Create Assessment Skill Exercise Page (AC: #1, #2)
  - [ ] Subtask 1.1: Create `src/app/(main)/assessment/[skillId]/page.tsx`
  - [ ] Subtask 1.2: Add page metadata (title based on skillId, description)
  - [ ] Subtask 1.3: Extract skillId from route params
  - [ ] Subtask 1.4: Validate skillId is one of 4 valid skills (pattern-recognition, color-discrimination, mental-rotation, visual-search)
  - [ ] Subtask 1.5: Set up assessment session state (current exercise, results array)
  - [ ] Subtask 1.6: Define assessment exercise sequence: 2 exercises per skill
  - [ ] Subtask 1.7: Use existing exercise generators from Epic 3-4 at medium difficulty
  - [ ] Subtask 1.8: Implement exercise presentation flow (countdown → exercise → next)
  - [ ] Subtask 1.9: Add data-testid="assessment-exercise-page"

- [ ] Task 2: Implement Exercise Generator Integration (AC: #1, #2)
  - [ ] Subtask 2.1: Create `getAssessmentExercise(skillId: string, exerciseNumber: number)` helper in `src/lib/utils/assessment-helpers.ts`
  - [ ] Subtask 2.2: Map skill IDs to exercise types:
    - pattern-recognition → FragmentMatching (ex1), FindThePiece (ex2)
    - color-discrimination → GradientSorting (ex1), OddColorOut (ex2)
    - mental-rotation → SameOrDifferent (ex1), AngleMatching (ex2)
    - visual-search → TargetFinding (ex1), ColorHunt (ex2)
  - [ ] Subtask 2.3: Import exercise generators from `src/lib/exercises/{module}/generator.ts`
  - [ ] Subtask 2.4: Always use 'medium' difficulty for assessment exercises
  - [ ] Subtask 2.5: Generate exercises with appropriate parameters (rounds: 10, timeLimit varies by type)
  - [ ] Subtask 2.6: Return exercise data in standard Exercise interface
  - [ ] Subtask 2.7: Add error handling for invalid skillId or exerciseNumber
  - [ ] Subtask 2.8: Test helper returns correct exercise types for each skill

- [ ] Task 3: Create Assessment Progress Tracking (AC: #3, #5)
  - [ ] Subtask 3.1: Create assessment state type:
    ```typescript
    interface AssessmentState {
      userId: string;
      startedAt: Date;
      completedSkills: string[];
      currentSkill: string;
      currentExercise: number; // 1 or 2
      exerciseResults: ExerciseResult[];
      status: 'in-progress' | 'completed';
    }
    ```
  - [ ] Subtask 3.2: Save assessment state to Dexie after each exercise completion
  - [ ] Subtask 3.3: Load incomplete assessment on page load (if exists)
  - [ ] Subtask 3.4: Track exercise results: accuracy, averageResponseTime, roundResults
  - [ ] Subtask 3.5: Update completedSkills array when both exercises for a skill are done
  - [ ] Subtask 3.6: Mark assessment as completed when all 4 skills done
  - [ ] Subtask 3.7: Create `saveAssessmentProgress()` helper function
  - [ ] Subtask 3.8: Create `loadIncompleteAssessment(userId)` helper function

- [ ] Task 4: Create Assessment Progress Component (AC: #3)
  - [ ] Subtask 4.1: Create `src/components/assessment/assessment-progress.tsx`
  - [ ] Subtask 4.2: Add 'use client' directive
  - [ ] Subtask 4.3: Define props:
    ```typescript
    interface AssessmentProgressProps {
      currentSkill: string;
      currentExercise: number; // 1-2
      totalExercises: number; // 8
      completedExercises: number;
    }
    ```
  - [ ] Subtask 4.4: Display progress bar: "Exercise X of 8"
  - [ ] Subtask 4.5: Display current skill: "Assessing: Pattern Recognition"
  - [ ] Subtask 4.6: Use shadcn/ui Progress component
  - [ ] Subtask 4.7: Calculate percentage: (completedExercises / totalExercises) * 100
  - [ ] Subtask 4.8: Style with primary color, positioned at top of exercise page
  - [ ] Subtask 4.9: Add data-testid="assessment-progress-bar"
  - [ ] Subtask 4.10: Ensure component is responsive across breakpoints

- [ ] Task 5: Modify Exercise Components for Assessment Mode (AC: #2, #4)
  - [ ] Subtask 5.1: Add `assessmentMode: boolean` prop to ExerciseContainer component
  - [ ] Subtask 5.2: When assessmentMode is true, disable feedback:
    - No green/red flash after answers
    - No correct/incorrect audio
    - No score display during session
    - No "Session Complete" screen between exercises
  - [ ] Subtask 5.3: Still collect round results (correct/incorrect, responseTime) but don't show to user
  - [ ] Subtask 5.4: Replace feedback with neutral "Next exercise..." transition
  - [ ] Subtask 5.5: Maintain timer countdown (users still see time pressure)
  - [ ] Subtask 5.6: Test assessment mode vs training mode behavior differences
  - [ ] Subtask 5.7: Ensure no visual/audio leaks that could reveal correctness

- [ ] Task 6: Implement Exercise Completion Flow (AC: #1, #3)
  - [ ] Subtask 6.1: After each exercise completes, save results to assessment state
  - [ ] Subtask 6.2: Increment currentExercise counter (1 → 2)
  - [ ] Subtask 6.3: If currentExercise = 2 after completion, move to next skill:
    - Add currentSkill to completedSkills array
    - Get next skill using getNextAssessmentSkill()
    - Reset currentExercise to 1
  - [ ] Subtask 6.4: Navigate to next skill page: `/assessment/{nextSkill}`
  - [ ] Subtask 6.5: If all 4 skills completed, mark assessment as done
  - [ ] Subtask 6.6: Calculate skill scores using calculateSkillScore() from AC-5.3
  - [ ] Subtask 6.7: Navigate to `/assessment/results` with completed assessment ID
  - [ ] Subtask 6.8: Test complete flow: exercise 1 → exercise 2 → next skill → ... → results

- [ ] Task 7: Implement Exit Functionality (AC: #5)
  - [ ] Subtask 7.1: Add "Exit" button to assessment exercise page (top-left corner)
  - [ ] Subtask 7.2: Use shadcn/ui Dialog component for confirmation
  - [ ] Subtask 7.3: Dialog text: "Exit assessment? Your progress will be saved."
  - [ ] Subtask 7.4: Dialog actions: "Continue Assessment" (cancel), "Exit" (confirm)
  - [ ] Subtask 7.5: On confirm, save current assessment state to Dexie
  - [ ] Subtask 7.6: Navigate to /assessment hub page
  - [ ] Subtask 7.7: Test exit from different points (exercise 1, exercise 2, different skills)
  - [ ] Subtask 7.8: Test resume flow after exit (Story 5.1 AC-5.1.3)
  - [ ] Subtask 7.9: Add data-testid="exit-assessment-button"

- [ ] Task 8: Create Assessment Navigation Helper (AC: #1)
  - [ ] Subtask 8.1: Create `getAssessmentSkillSequence()` function returning skill order array
  - [ ] Subtask 8.2: Create `getNextAssessmentExercise(state: AssessmentState)` function:
    - Returns { skillId, exerciseNumber } for next exercise
    - Handles transition between exercises within a skill
    - Handles transition between skills
    - Returns null if assessment complete
  - [ ] Subtask 8.3: Create `isAssessmentComplete(state: AssessmentState)` function
  - [ ] Subtask 8.4: Test navigation logic for all transitions
  - [ ] Subtask 8.5: Add unit tests for helper functions

- [ ] Task 9: Add Navigation Link to Assessment (AC: deferred from 5.1)
  - [ ] Subtask 9.1: Add "Assessment" link to desktop header navigation (`src/components/layout/header.tsx`)
  - [ ] Subtask 9.2: Add "Assessment" tab to mobile bottom navigation (`src/components/layout/mobile-nav.tsx`)
  - [ ] Subtask 9.3: Use appropriate icon (clipboard-check, chart-bar, or gauge)
  - [ ] Subtask 9.4: Highlight active state when on /assessment routes
  - [ ] Subtask 9.5: Position between "Train" and "Progress" in navigation order
  - [ ] Subtask 9.6: Test navigation from all app sections
  - [ ] Subtask 9.7: Verify responsive behavior (mobile/desktop)

- [ ] Task 10: Unit Tests for Assessment Helpers (AC: #1, #2, #3) @P1
  - [ ] Subtask 10.1: Create `tests/unit/utils/assessment-exercise-helpers.test.ts`
  - [ ] Subtask 10.2: Test getAssessmentExercise() returns correct exercise types for each skill
  - [ ] Subtask 10.3: Test getAssessmentExercise() always uses medium difficulty
  - [ ] Subtask 10.4: Test getNextAssessmentExercise() handles within-skill transitions
  - [ ] Subtask 10.5: Test getNextAssessmentExercise() handles between-skill transitions
  - [ ] Subtask 10.6: Test isAssessmentComplete() returns true when all skills done
  - [ ] Subtask 10.7: Test saveAssessmentProgress() writes to Dexie correctly
  - [ ] Subtask 10.8: Test loadIncompleteAssessment() retrieves correct state
  - [ ] Subtask 10.9: Mock Dexie with fake-indexeddb
  - [ ] Subtask 10.10: Run tests with `npm run test`

- [ ] Task 11: Component Tests for Assessment Exercise Page (AC: #1, #2, #4) @P1
  - [ ] Subtask 11.1: Create `tests/component/assessment-exercise-page.test.tsx`
  - [ ] Subtask 11.2: Test page renders exercise for valid skillId
  - [ ] Subtask 11.3: Test page shows assessment progress bar
  - [ ] Subtask 11.4: Test exercise uses medium difficulty
  - [ ] Subtask 11.5: Test no feedback shown in assessment mode (correct/incorrect)
  - [ ] Subtask 11.6: Test exit button appears and shows confirmation dialog
  - [ ] Subtask 11.7: Test navigation to next skill after completing 2 exercises
  - [ ] Subtask 11.8: Mock exercise generators to return test data
  - [ ] Subtask 11.9: Use @testing-library/react for component testing

- [ ] Task 12: E2E Tests for Assessment Flow (AC: #1, #2, #3, #4, #5) @P0
  - [ ] Subtask 12.1: Create `tests/e2e/5-2-assessment-exercise-flow.spec.ts`
  - [ ] Subtask 12.2: Test [P0] AC1: Complete full assessment (8 exercises across 4 skills)
  - [ ] Subtask 12.3: Test [P0] AC3: Progress bar updates after each exercise
  - [ ] Subtask 12.4: Test [P0] AC4: No score/feedback shown during assessment
  - [ ] Subtask 12.5: Test [P1] AC2: Each exercise matches expected type for skill
  - [ ] Subtask 12.6: Test [P1] AC5: Exit saves progress, resume continues from last point
  - [ ] Subtask 12.7: Test [P1] Navigation: All 4 skills accessible via [skillId] route
  - [ ] Subtask 12.8: Test [P2] Assessment time: Completes within 10 minutes
  - [ ] Subtask 12.9: Test [P2] Edge case: Invalid skillId shows 404
  - [ ] Subtask 12.10: Use Playwright fixtures for Dexie setup
  - [ ] Subtask 12.11: Seed test data for user and assessment state
  - [ ] Subtask 12.12: Map all tests to ACs with priority tags (@P0, @P1, @P2)

## Dev Notes

### Requirements Context Summary

**From Epics (epics.md:1252-1280):**

Story 5.2 implements the core assessment exercise flow where users complete 2-3 exercises per skill category to measure cognitive performance.

**As a user, I want to complete a series of diagnostic exercises, so that my skill levels across categories can be measured.**

**Key Requirements:**
- 2-3 exercises per skill category (4 categories = 8-12 exercises total)
- Simplified versions of training exercises (reuse generators)
- Progress bar shows overall assessment completion
- No score shown during assessment (reduce pressure)
- Exit option saves partial progress to Dexie

**From Tech Spec (tech-spec-epic-5.md:431-436):**
- **AC-5.2:** User completes 2-3 exercises per skill category
- **AC-5.2:** Each exercise is simplified version of training exercises
- **AC-5.2:** Progress bar shows overall assessment completion (X of 4 skills)
- **AC-5.2:** No score displayed during assessment (reduce pressure)
- **AC-5.2:** "Exit" option saves partial progress

**Assessment Exercise Mapping (Tech Spec, lines 146-158):**
```typescript
export function generateAssessmentExercise(skillId: string, exerciseNumber: number) {
  const difficulty = 'medium'; // fixed for assessment
  switch (skillId) {
    case 'pattern-recognition':
      return exerciseNumber === 1
        ? new FragmentMatchingGenerator().generate(difficulty)
        : new FindThePieceGenerator().generate(difficulty);
    case 'color-discrimination':
      return exerciseNumber === 1
        ? new GradientSortingGenerator().generate(difficulty)
        : new OddColorOut().generate(difficulty);
    // ... similar for mental-rotation, visual-search
  }
}
```

**From Architecture (architecture.md):**
- Assessment exercise route: `src/app/(main)/assessment/[skillId]/page.tsx`
- Dynamic route with skillId param
- Reuse ExerciseContainer from Epic 3 with assessmentMode prop
- Dexie saves progress after each exercise
- No audio/visual feedback in assessment mode

**From Previous Stories Context:**

**Story 5.1 (Assessment Hub Introduction):**
- Assessment hub at /assessment provides entry point
- "Start Assessment" navigates to /assessment/pattern-recognition
- "Continue Assessment" navigates to next incomplete skill
- getNextAssessmentSkill() helper determines skill order
- REUSE: Skill sequence logic, navigation pattern

**Story 3.2 (Training Session Container & Flow):**
- ExerciseContainer component at `src/components/training/exercise-container.tsx`
- Exercise flow: countdown → exercise rounds → completion
- Timer, round counter, exit button patterns established
- ADAPT: Add assessmentMode prop to disable feedback

**Story 3.3 (Exercise Feedback System):**
- FeedbackFlash component shows green/red on correct/incorrect
- Audio plays on each answer
- DISABLE in assessment mode: No feedback to reduce pressure

**Epic 3-4 Exercise Generators:**
- Pattern Recognition: FragmentMatching, FindThePiece generators
- Color Discrimination: GradientSorting, OddColorOut generators
- Mental Rotation: SameOrDifferent, AngleMatching generators
- Visual Search: TargetFinding, ColorHunt generators
- REUSE: All generators at medium difficulty

### Learnings from Previous Story

**From Story 5.1 (Assessment Hub Introduction) - Status: done (Code Review Approved 2026-01-09)**

#### New Services/Patterns Created - REUSE:

**Assessment Helper Functions:**
- ✅ `checkAssessmentStatus(userId)` in `src/lib/utils/assessment-helpers.ts`
  - Returns { status: 'none' | 'completed' | 'incomplete', lastDate?, skillsCompleted? }
  - **Use in 5.2:** Check for incomplete assessment on exercise page load
- ✅ `getNextAssessmentSkill(completedSkills: string[])`
  - Skill order: ['pattern-recognition', 'color-discrimination', 'mental-rotation', 'visual-search']
  - Returns first skill not in completedSkills array
  - **Use in 5.2:** Navigate between skills during assessment

**Assessment Progress Component:**
- ✅ `src/components/assessment/assessment-progress-indicator.tsx`
  - Shows "X of Y skills completed" with checkmarks
  - Highlights next skill
  - **Adapt for 5.2:** New component for exercise-level progress (X of 8 exercises)

**Dexie Patterns:**
- ✅ useLiveQuery with defaultValue for loading states
- ✅ User store: `useUserStore(s => s.user.id)` for current user
- ✅ Assessment table structure defined in Story 1.4
- **Apply to 5.2:** Same reactive query pattern for saving exercise results

#### Files Created - EXTEND:

**Files to EXTEND:**
- `src/lib/utils/assessment-helpers.ts` - Add exercise helpers (getAssessmentExercise, saveAssessmentProgress, etc.)
- `src/components/assessment/` - Add assessment-progress.tsx (exercise-level, not skill-level)

**Files ALREADY EXIST (NO CHANGES from 5.1):**
- `src/app/(main)/assessment/page.tsx` - Assessment hub (done in 5.1)
- `src/components/assessment/assessment-progress-indicator.tsx` - Skill-level progress (done in 5.1)

#### Architectural Decisions - MAINTAIN:

**Quality Standards (from Code Review):**
- ✅ TypeScript strict mode: 0 errors (REQUIRED)
- ✅ Unit tests: 100% coverage (14/14 in 5.1)
- ✅ Component tests: 100% coverage (20/20 in 5.1)
- ✅ E2E tests: @P0 and @P1 passing
- ✅ Production build: SUCCESS
- ✅ ATDD workflow: RED → GREEN → REFACTOR
- **Apply same quality bar to Story 5.2**

**Navigation Patterns:**
- ✅ Next.js router: `useRouter()` from next/navigation
- ✅ Route params: Extract skillId from dynamic route [skillId]
- ✅ Sequential navigation: Skill 1 → Skill 2 → Skill 3 → Skill 4 → Results
- **Replicate for 5.2:** Exercise navigation within skills

#### Technical Debt from 5.1 - ADDRESS IN 5.2:

**Items to RESOLVE:**
1. **Navigation Link (from Subtask 1.8):**
   - Story 5.1 deferred adding assessment link to main navigation
   - AC-5.1.4 noted: "Navigation menu link will be added in Story 5.2"
   - **Action in 5.2:** Add "Assessment" link to header.tsx and mobile-nav.tsx (Task 9)

2. **Skipped E2E Tests (from review):**
   - 4 E2E tests in 5-1-assessment-hub.spec.ts skipped due to missing assessment data
   - Tests for retake, continue, and navigation scenarios
   - **Action in 5.2:** Create complete assessment data structure, re-enable skipped tests

3. **Assessment Data Schema:**
   - Story 5.1 created helpers but didn't implement full assessment entity
   - Need to create Assessment entity with skillScores, exerciseResults arrays
   - **Action in 5.2:** Implement complete assessment data model (Task 3)

**No Other Blockers:**
- All previous story patterns work well
- Dexie schema from Story 1.4 is sufficient
- ExerciseContainer from Story 3.2 is ready to extend with assessmentMode prop

### Project Structure Notes

**Story 5.2 File Creation Plan:**

**Files to CREATE:**
1. `src/app/(main)/assessment/[skillId]/page.tsx` - Dynamic route for skill-specific assessment exercises
2. `src/components/assessment/assessment-progress.tsx` - Exercise-level progress bar (X of 8 exercises)
3. `tests/unit/utils/assessment-exercise-helpers.test.ts` - Unit tests for exercise helpers
4. `tests/component/assessment-exercise-page.test.tsx` - Component tests for exercise page
5. `tests/e2e/5-2-assessment-exercise-flow.spec.ts` - E2E tests for full assessment flow

**Files to MODIFY:**
1. `src/lib/utils/assessment-helpers.ts` - Add exercise generation, progress saving, navigation helpers
2. `src/components/training/exercise-container.tsx` - Add assessmentMode prop to disable feedback
3. `src/components/layout/header.tsx` - Add assessment navigation link (desktop)
4. `src/components/layout/mobile-nav.tsx` - Add assessment tab (mobile)

**Files that ALREADY EXIST (NO CHANGES):**
- `src/lib/db/index.ts` - Dexie database (assessments table exists)
- `src/lib/db/schema.ts` - Assessment interface (may need to extend with exerciseResults)
- `src/lib/stores/user-store.ts` - User state store
- `src/lib/exercises/{module}/generator.ts` - All exercise generators (Epic 3-4)
- `src/components/training/countdown-timer.tsx` - Reuse for assessment
- `src/components/training/session-timer.tsx` - Reuse for assessment

**Folder Structure After Story 5.2:**
```
src/app/(main)/assessment/
├── page.tsx                           # ✅ EXISTS (Story 5.1) - Assessment hub
└── [skillId]/
    └── page.tsx                       # 🆕 CREATE - Skill-specific assessment

src/components/assessment/
├── assessment-progress-indicator.tsx  # ✅ EXISTS (Story 5.1) - Skill-level progress
├── assessment-progress.tsx            # 🆕 CREATE - Exercise-level progress
└── results-chart.tsx                  # Future (Story 5.5)

src/components/training/
├── exercise-container.tsx             # 🔧 MODIFY - Add assessmentMode prop
├── countdown-timer.tsx                # ✅ REUSE (no changes)
├── session-timer.tsx                  # ✅ REUSE (no changes)
└── feedback-flash.tsx                 # ✅ REUSE (disabled in assessment mode)

src/components/layout/
├── header.tsx                         # 🔧 MODIFY - Add assessment link
└── mobile-nav.tsx                     # 🔧 MODIFY - Add assessment tab

src/lib/utils/
└── assessment-helpers.ts              # 🔧 EXTEND - Add exercise helpers

tests/unit/utils/
├── assessment-helpers.test.ts         # ✅ EXISTS (Story 5.1)
└── assessment-exercise-helpers.test.ts # 🆕 CREATE

tests/component/
├── assessment-hub.test.tsx            # ✅ EXISTS (Story 5.1)
├── assessment-progress-indicator.test.tsx # ✅ EXISTS (Story 5.1)
└── assessment-exercise-page.test.tsx  # 🆕 CREATE

tests/e2e/
├── 5-1-assessment-hub.spec.ts         # ✅ EXISTS (Story 5.1, re-enable skipped tests)
└── 5-2-assessment-exercise-flow.spec.ts # 🆕 CREATE
```

**Integration Points:**

1. **Exercise Generators:** Reuse all generators from Epic 3-4
   - Import from `src/lib/exercises/{module}/generator.ts`
   - Always call with 'medium' difficulty
   - Generate 10 rounds per exercise

2. **ExerciseContainer:** Extend with assessment mode
   - Add `assessmentMode?: boolean` prop
   - When true: disable feedback, hide score, silent mode
   - When false: normal training mode (existing behavior)

3. **Navigation:** Connect assessment to main app nav
   - Desktop header: Add link between "Train" and "Progress"
   - Mobile tabs: Add tab at position 3 (after Train, before Progress)
   - Active state highlighting for /assessment routes

4. **Dexie Schema:** Extend Assessment entity
   ```typescript
   interface Assessment {
     id: string;
     userId: string;
     startedAt: Date;
     completedAt?: Date; // undefined if in-progress
     skillScores?: Record<string, number>; // calculated in Story 5.3
     exerciseResults: ExerciseResult[];
     status: 'in-progress' | 'completed';
   }

   interface ExerciseResult {
     skillId: string;
     exerciseType: string;
     accuracy: number; // 0-100
     averageResponseTime: number; // milliseconds
     roundResults: { correct: boolean; responseTime: number; }[];
   }
   ```

5. **State Management:** Assessment progress tracking
   - Save to Dexie after EACH exercise completion
   - Track current skill, current exercise number (1-2)
   - Update completedSkills array after both exercises per skill
   - Mark assessment complete when all 4 skills done

**Key Design Decisions:**

1. **Assessment Structure:** 2 exercises per skill × 4 skills = 8 total exercises
   - Reduces assessment time compared to 3 per skill
   - Still provides sufficient data for skill scoring (Story 5.3)
   - Target time: 5-10 minutes total

2. **No Feedback During Assessment:**
   - Prevents users from gaming results
   - Reduces pressure and anxiety
   - More accurate measurement of natural performance
   - Feedback only shown at end (Story 5.5)

3. **Progress Persistence:**
   - Save after EACH exercise (not just at end)
   - Prevents data loss on browser crash
   - Enables true resume functionality
   - Dexie provides offline-first reliability

4. **Exercise Selection:**
   - Pattern Recognition: FragmentMatching, FindThePiece
   - Color Discrimination: GradientSorting, OddColorOut
   - Mental Rotation: SameOrDifferent, AngleMatching
   - Visual Search: TargetFinding, ColorHunt
   - Chosen for variety and comprehensive skill coverage

### References

- **Epics:** [docs/epics.md](../../epics.md#story-52-assessment-exercise-flow)
  - Story 5.2 requirements: lines 1252-1280
  - Epic 5 overview: lines 1212-1220
  - Prerequisites: Story 5.1 (Assessment Hub)

- **PRD:** [docs/prd.md](../../prd.md)
  - Assessment exercises: FR7 (comprehensive assessment), FR8 (covers all skill categories)
  - No scoring shown: User experience principle (line 119)

- **Tech Spec:** [tech-spec-epic-5.md](./tech-spec-epic-5.md)
  - Assessment Exercise Page: lines 55-66
  - Exercise Generator Wrappers: lines 146-158
  - Assessment Flow: lines 189-238
  - Acceptance criteria: lines 431-436
  - Data models: lines 69-92

- **Architecture:** [docs/architecture.md](../../architecture.md)
  - Assessment routes: lines 80-86
  - Exercise components: lines 119-130
  - Dexie patterns: lines 251-297
  - Dynamic routing: Next.js App Router with [param]

- **UX Design:** [docs/ux-design-specification.md](../../ux-design-specification.md)
  - Training drill interface: lines 91-110
  - Progress patterns: lines 323-330
  - Assessment-specific: No feedback during exercises

- **Previous Stories:**
  - [5-1-assessment-hub-introduction.md](./5-1-assessment-hub-introduction.md) - Hub page, navigation, helpers (EXTEND)
  - [3-2-training-session-container-flow.md](./3-2-training-session-container-flow.md) - ExerciseContainer component (MODIFY)
  - [3-3-exercise-feedback-system.md](./3-3-exercise-feedback-system.md) - Feedback patterns (DISABLE in assessment)
  - Epic 3-4 stories - All exercise generators (REUSE)

- **Epic 5 Tech Context:**
  - [tech-spec-epic-5.md](./tech-spec-epic-5.md) - Complete Epic 5 technical specification
  - Assessment flow diagram: lines 189-238

## Dev Agent Record

### Context Reference

- Story Context XML: `docs/sprint-artifacts/5-2-assessment-exercise-flow.context.xml` (Generated 2026-01-09)

### Agent Model Used

Claude Sonnet 4.5 (claude-sonnet-4-5-20250929)

### Debug Log References

**2026-01-09 - TDD RED-GREEN-REFACTOR Cycle 1: Assessment Helper Functions**

STRATEGY: Following ATDD workflow - wrote unit tests first (RED), now implementing helpers (GREEN).

GREEN PHASE - Implemented assessment helper functions in `src/lib/utils/assessment-helpers.ts`:
- ✅ getAssessmentExercise(): Maps skill+exercise to generator, always uses medium difficulty
- ✅ getNextAssessmentExercise(): Handles within-skill (1→2) and between-skill transitions
- ✅ isAssessmentComplete(): Checks if all 4 skills completed
- ✅ saveAssessmentProgress(): Saves to Dexie + queues for sync
- ✅ loadIncompleteAssessment(): Loads incomplete assessment for resume

SCHEMA UPDATES - Extended `src/lib/db/schema.ts`:
- ✅ Assessment interface: Added startedAt, exerciseResults[], status fields
- ✅ ExerciseResult interface: New type for tracking exercise performance data
- ✅ SyncOperation interface: Fixed createdAt type (string), added synced field

Dynamic imports used for all exercise generators to reduce bundle size and enable lazy loading.

### Completion Notes List

### File List

**Modified:**
- `src/lib/utils/assessment-helpers.ts` - Added 5 new helper functions for Story 5.2
- `src/lib/db/schema.ts` - Extended Assessment interface, added ExerciseResult type
