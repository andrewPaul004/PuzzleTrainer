# Story 4.7: Visual Search - Color Hunt

Status: implementation-complete

## Story

As a **user**,
I want **to practice finding specific colored items quickly**,
So that **I improve my ability to spot puzzle pieces by color**.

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

## Tasks / Subtasks

- [ ] Task 1: Extend Visual Search Generator for Color Hunt (AC: #1, #2)
  - [ ] Subtask 1.1: Open `src/lib/exercises/visual-search/generator.ts`
  - [ ] Subtask 1.2: Implement `generateColorHuntExercise()` function:
    ```typescript
    function generateColorHuntExercise(
      difficulty: 'easy' | 'medium' | 'hard'
    ): VisualSearchExercise {
      const config = SEARCH_DIFFICULTY[difficulty];

      // 1. Select target color
      const targetColor = randomColor();

      // 2. Generate target items (N based on difficulty)
      const targetCount = getColorHuntTargetCount(difficulty); // easy: 1-2, medium: 3-5, hard: 6-10
      const targets: SearchItem[] = [];
      for (let i = 0; i < targetCount; i++) {
        targets.push({
          id: crypto.randomUUID(),
          x: Math.random() * 100,
          y: Math.random() * 100,
          color: targetColor,
          shape: randomShape(),  // Any shape
          size: 32 + Math.random() * 16
        });
      }

      // 3. Generate distractor items with DIFFERENT colors
      const itemCount = randomInt(config.itemCount.min, config.itemCount.max);
      const distractorCount = itemCount - targets.length;
      const distractors: SearchItem[] = [];

      for (let i = 0; i < distractorCount; i++) {
        // Generate color with controlled delta-E from target
        let color = randomColor();
        while (color === targetColor) {
          color = randomColor();
        }

        distractors.push({
          id: crypto.randomUUID(),
          x: Math.random() * 100,
          y: Math.random() * 100,
          color,
          shape: randomShape(),
          size: 32 + Math.random() * 16
        });
      }

      // 4. Prevent overlaps (reuse from target-finding)

      // 5. Combine and create exercise
      const allItems = [...targets, ...distractors];
      const correctAnswers = targets.map((_, idx) => idx);

      return {
        id: crypto.randomUUID(),
        type: 'color-hunt',
        difficulty,
        targets,
        distractors,
        fieldSize: config.fieldSize,
        correctAnswers,
        timeLimit: config.timeLimit,
        targetDescription: `Find all ${getColorName(targetColor)} items`
      };
    }
    ```
  - [ ] Subtask 1.3: Implement helper: `getColorHuntTargetCount(difficulty)` - returns appropriate target count
  - [ ] Subtask 1.4: Implement helper: `getColorName(hexColor)` - maps hex to readable name (e.g., #ff0000 → "red")
  - [ ] Subtask 1.5: Update `generateVisualSearchExercise()` switch to handle 'color-hunt' type
  - [ ] Subtask 1.6: Ensure color distractors have minimum delta-E difference (use culori if needed)
  - [ ] Subtask 1.7: Verify target count matches difficulty (easy: 1-2, medium: 3-5, hard: 6-10)
  - [ ] Subtask 1.8: Reuse overlap prevention logic from target-finding

- [ ] Task 2: Create Color Hunt UI Component (AC: #1, #2)
  - [ ] Subtask 2.1: Create `src/components/training/exercises/color-hunt.tsx`
  - [ ] Subtask 2.2: Add 'use client' directive
  - [ ] Subtask 2.3: Define props interface (same as TargetFinding):
    ```typescript
    interface ColorHuntProps {
      exercise: VisualSearchExercise;
      onSubmit: (selectedIndices: number[]) => void;
    }
    ```
  - [ ] Subtask 2.4: Render target description at top (e.g., "Find all red items")
  - [ ] Subtask 2.5: Render visual search field container with scroll
  - [ ] Subtask 2.6: Combine targets + distractors into allItems array
  - [ ] Subtask 2.7: Map each item to rendered shape (SVG or HTML element)
  - [ ] Subtask 2.8: Position items using absolute positioning (x%, y%)
  - [ ] Subtask 2.9: Make each item clickable: onClick toggles selection
  - [ ] Subtask 2.10: Track selected indices in state: `useState<number[]>([])`
  - [ ] Subtask 2.11: Add visual indication for selected items (checkmark or highlight)
  - [ ] Subtask 2.12: Add "Submit" button that calls `onSubmit(selectedIndices)`
  - [ ] Subtask 2.13: Ensure touch targets minimum 44x44px
  - [ ] Subtask 2.14: Add data-testid attributes:
    - `color-hunt-container`
    - `target-description`
    - `search-field`
    - `item-0`, `item-1`, etc.
    - `submit-button`
  - [ ] Subtask 2.15: Style field: Use exercise.fieldSize for dimensions
  - [ ] Subtask 2.16: Handle field overflow: Add scroll if larger than viewport
  - [ ] Subtask 2.17: Render shapes: Reuse SVG rendering from target-finding
  - [ ] Subtask 2.18: Apply item colors and sizes dynamically

- [ ] Task 3: Integrate Color Hunt into Training Session (AC: #4)
  - [ ] Subtask 3.1: Open `src/app/(main)/train/[moduleId]/page.tsx`
  - [ ] Subtask 3.2: Import ColorHunt component
  - [ ] Subtask 3.3: Add color-hunt rendering logic:
    - Check if moduleId === 'visual-search' && exercise?.type === 'color-hunt'
    - Render `<ColorHunt exercise={currentExercise} onSubmit={handleColorHuntAnswer} />`
  - [ ] Subtask 3.4: Implement `handleColorHuntAnswer()` handler:
    - Accept answer: number[] (selected indices)
    - Call scorer: `scoreVisualSearchResponse(exercise, selectedIndices, responseTime)`
    - Trigger feedback flash (green if correct, red if incorrect or partial)
    - Save round result via `completeRound()`
    - Auto-advance to next round after 500ms delay
  - [ ] Subtask 3.5: Verify 'color-hunt' included in exerciseType query parameter validation
  - [ ] Subtask 3.6: Test with query param: `/train/visual-search?exerciseType=color-hunt`

- [ ] Task 4: Unit Tests for Color Hunt Generator (AC: #1, #2) @P1
  - [ ] Subtask 4.1: Open `tests/unit/exercises/visual-search/generator.test.ts`
  - [ ] Subtask 4.2: Test: Easy difficulty generates 10-20 items, 1-2 targets, 20s time limit
  - [ ] Subtask 4.3: Test: Medium difficulty generates 30-50 items, 3-5 targets, 25s time limit
  - [ ] Subtask 4.4: Test: Hard difficulty generates 60-100 items, 6-10 targets, 30s time limit
  - [ ] Subtask 4.5: Test: All target items have same color
  - [ ] Subtask 4.6: Test: All target items can have different shapes
  - [ ] Subtask 4.7: Test: Distractor items have different colors from target
  - [ ] Subtask 4.8: Test: correctAnswers array contains indices of targets
  - [ ] Subtask 4.9: Test: targetDescription accurately describes target color
  - [ ] Subtask 4.10: Test: All items have unique IDs

- [ ] Task 5: Unit Tests for Color Hunt Scorer (AC: #3) @P1
  - [ ] Subtask 5.1: Verify existing scorer tests in `tests/unit/exercises/visual-search/scorer.test.ts` work for color-hunt
  - [ ] Subtask 5.2: Add test: All color targets found → score=100, correct=true
  - [ ] Subtask 5.3: Add test: Partial color targets found → partial score
  - [ ] Subtask 5.4: Add test: False positives (wrong color) → accuracy penalty
  - [ ] Subtask 5.5: Add test: No targets found → score=0

- [ ] Task 6: Component Tests for Color Hunt UI (AC: #1, #2) @P1
  - [ ] Subtask 6.1: Create `tests/component/color-hunt.test.tsx`
  - [ ] Subtask 6.2: Test: Component renders target description with color name
  - [ ] Subtask 6.3: Test: Search field renders with correct item count
  - [ ] Subtask 6.4: Test: All target items have same color
  - [ ] Subtask 6.5: Test: Clicking item toggles selection state
  - [ ] Subtask 6.6: Test: Submit button calls onSubmit with selected indices
  - [ ] Subtask 6.7: Test: Selected items show visual indication
  - [ ] Subtask 6.8: Test: data-testid attributes present
  - [ ] Subtask 6.9: Test: Touch targets minimum 44x44px

- [ ] Task 7: E2E Tests for Color Hunt Session (AC: #1, #2, #3, #4) @P0
  - [ ] Subtask 7.1: Create `tests/e2e/4-7-visual-search-color-hunt.spec.ts`
  - [ ] Subtask 7.2: Test [P0] AC4: Navigate to /train/visual-search?exerciseType=color-hunt → color-hunt renders
  - [ ] Subtask 7.3: Test [P0] AC1: Complete 10-round color-hunt session → XP earned, session saved to Dexie
  - [ ] Subtask 7.4: Test [P1] AC2: Easy difficulty → 10-20 items, 1-2 targets, 20s timer
  - [ ] Subtask 7.5: Test [P1] AC2: Medium difficulty → 30-50 items, 3-5 targets, 25s timer
  - [ ] Subtask 7.6: Test [P1] AC2: Hard difficulty → 60-100 items, 6-10 targets, 30s timer
  - [ ] Subtask 7.7: Test [P1] AC1: Selecting all color targets → green flash
  - [ ] Subtask 7.8: Test [P1] AC3: Partial targets found → partial score
  - [ ] Subtask 7.9: Test [P1] AC3: False positive (wrong color) → accuracy penalty
  - [ ] Subtask 7.10: Test [P2] AC1: Target description shows color name
  - [ ] Subtask 7.11: Test [P2] AC2: Field scrolls if larger than viewport
  - [ ] Subtask 7.12: Map all tests to ACs with priority tags (@P0, @P1, @P2)

## Dev Notes

### Requirements Context Summary

**From Epics (epics.md:1183-1211):**

Story 4.7 implements the second Visual Search exercise type: Color Hunt.

**As a user, I want to practice finding specific colored items quickly, so that I improve my ability to spot puzzle pieces by color.**

**Key Requirements:**
- Field of colored shapes
- Target instruction: "Find all [specific color] items"
- User taps all matching colored items
- Timer counts down
- Success = finding all targets without false positives
- False positives (wrong colors) penalized
- Similar colors serve as distractors

**From Tech Spec (tech-spec-epic-4.md:477-513):**
- **AC-VS-2:** Color target hunts
- **AC-VS-3:** Difficulty scales via target count, density, field size (same as 4.6)
- **AC-VS-4:** Partial credit scoring (same as 4.6)
- Field generation: Random scatter with color-based targeting (vs shape+color in 4.6)
- Target specification: Color-only matching (simpler than 4.6's shape+color)
- Distractor similarity: Colors with controlled delta-E from target

**From Architecture (architecture.md):**
- Exercise generator pattern: Pure functions with difficulty scaling (reuse from 4.6)
- Scorer pattern: Completeness + accuracy weighting (same as 4.6)
- Dexie persistence: Sessions save with moduleId='visual-search'
- Offline-first pattern: All writes go to IndexedDB first

**From Previous Story 4.6 (Target Finding):**
- Visual search infrastructure already exists: types.ts, generator.ts (partial), scorer.ts
- TargetFinding component demonstrates selection UI pattern
- Training page already integrated with visual-search module
- SEARCH_DIFFICULTY constants defined for all difficulty levels
- Partial credit scoring formula implemented: 70% completeness + 30% accuracy + speed bonus

### Learnings from Previous Story

**From Story 4.6 (Visual Search - Target Finding) - Status: done**

#### Infrastructure REUSE - DO NOT RECREATE:

**Visual Search Module Already Exists:**
- ✅ `src/lib/exercises/visual-search/types.ts` - SearchItem, VisualSearchExercise, SEARCH_DIFFICULTY
- ✅ `src/lib/exercises/visual-search/generator.ts` - Contains generateTargetFindingExercise(), needs color-hunt extension
- ✅ `src/lib/exercises/visual-search/scorer.ts` - scoreVisualSearchResponse() works for both types
- ✅ `src/components/training/exercises/target-finding.tsx` - Selection UI pattern to ADAPT for ColorHunt
- ✅ `src/app/(main)/train/[moduleId]/page.tsx` - visual-search routing EXISTS
- ✅ `src/lib/constants/skills.ts` - visual-search module metadata EXISTS

**CRITICAL: Story 4.7 is an EXTENSION, not new infrastructure**

#### Implementation Strategy:

**Files to MODIFY (not create):**
1. **generator.ts** - Add `generateColorHuntExercise()` function, update main `generateVisualSearchExercise()` switch
2. **page.tsx** - Add color-hunt rendering case (similar to target-finding)

**Files to CREATE:**
1. **color-hunt.tsx** - New component (based on target-finding.tsx pattern)
2. **Unit tests** - Extend existing test files for color-hunt
3. **Component tests** - New file for ColorHunt component
4. **E2E tests** - New file for color-hunt scenarios

**Files that need NO CHANGES:**
- types.ts (VisualSearchExercise type supports color-hunt)
- scorer.ts (same scoring logic applies)
- skills.ts (visual-search already lists color-hunt in exercises array)

#### Key Differences from Story 4.6:

**Target Finding (4.6):**
- Targets defined by shape AND color
- Description: "Find all red circles"
- Complexity: Must match both attributes

**Color Hunt (4.7):**
- Targets defined by COLOR ONLY
- Description: "Find all red items" (any shape)
- Simplification: Only color matching
- Challenge: Similar distractor colors with controlled delta-E

#### Quality Standards from 4.6 - MAINTAIN:

**Exemplary Implementation Quality (100/100):**
- ✅ TypeScript strict mode: 0 errors (REQUIRED)
- ✅ Unit tests: 100% of new functions
- ✅ Component tests: All interaction paths
- ✅ E2E tests: @P0/@P1/@P2 priority tagging
- ✅ Production build: SUCCESS
- ✅ Task checkboxes: Genuinely complete (zero false completions)
- **Apply same quality bar to Story 4.7**

#### Testing Patterns - REUSE:

**ATDD Red-Green-Refactor Workflow:**
1. RED: Write failing tests first (unit + component)
2. GREEN: Implement to pass tests
3. REFACTOR: Optimize while keeping tests green
- **Pattern demonstrated in Story 4.6 - replicate for 4.7**

**Test Priority Tags:**
- @P0: Critical (production build, must pass before deploy)
- @P1: ATDD acceptance criteria tests
- @P2: Edge cases, secondary features
- **Use same tagging system for Story 4.7 E2E tests**

#### Scorer Pattern - REUSE AS-IS:

**From Story 4.6 (Partial Credit Logic):**
- Completeness: (targetsFound / totalTargets) * 100 (70% weight)
- Accuracy: (targetsFound / totalClicks) * 100 (30% weight)
- Base score: completeness * 0.7 + accuracy * 0.3
- Speed bonus: allFound ? calculateSpeedBonus() : 0 (+10 max)
- Final score: baseScore + speedBonus * 10

**Story 4.7:** Use same scorer (scoreVisualSearchResponse) - NO CHANGES NEEDED

#### Training Framework Integration - REUSE:

**From Story 4.6 (Training Page Extension):**
- ✅ Module routing: Works for visual-search module
- ✅ Query parameter: `exerciseType` query param
- ✅ Session flow: Countdown, timer, feedback, completion work as-is (NO CHANGES)
- ✅ Dexie persistence: moduleId pattern (NO CHANGES)
- **Pattern to APPLY for 4.7:** Add color-hunt.tsx component, extend page.tsx with new rendering case

#### Component Patterns - REUSE:

**From Story 4.6 (TargetFinding Component):**
- ✅ 'use client' directive
- ✅ Props interface with exercise + onSubmit callback
- ✅ Absolute positioned items with x%, y%
- ✅ Selection state tracking with useState<number[]>
- ✅ data-testid attributes for testing
- ✅ ARIA labels for accessibility
- ✅ 44px min touch targets
- ✅ SVG shape rendering (circle, square, triangle, diamond)
- **Apply same patterns to ColorHunt component**

#### Files Created in Story 4.6 - REUSE/EXTEND:

**Visual Search Infrastructure (EXTEND for 4.7):**
```
src/lib/exercises/visual-search/
├── types.ts                       # ✅ EXISTS - NO CHANGES
├── generator.ts                   # ⚡ EXTEND - Add generateColorHuntExercise()
└── scorer.ts                      # ✅ EXISTS - NO CHANGES

src/components/training/exercises/
├── target-finding.tsx             # ✅ EXISTS - USE AS REFERENCE
└── color-hunt.tsx                 # 🆕 CREATE - Based on target-finding.tsx

src/app/(main)/train/[moduleId]/
└── page.tsx                       # ⚡ EXTEND - Add color-hunt rendering case

tests/unit/exercises/visual-search/
├── generator.test.ts              # ⚡ EXTEND - Add color-hunt tests
└── scorer.test.ts                 # ⚡ EXTEND - Add color-hunt tests

tests/component/
├── target-finding.test.tsx        # ✅ EXISTS - USE AS REFERENCE
└── color-hunt.test.tsx            # 🆕 CREATE

tests/e2e/
├── 4-6-visual-search-target-finding.spec.ts  # ✅ EXISTS - USE AS REFERENCE
└── 4-7-visual-search-color-hunt.spec.ts      # 🆕 CREATE
```

### Project Structure Notes

**Story 4.7 Implementation Strategy:**

1. **Generator (EXTEND):** Open generator.ts, add generateColorHuntExercise() function, update switch statement
2. **Scorer (NO CHANGES):** Existing scoreVisualSearchResponse() handles color-hunt
3. **UI Component (CREATE):** Create color-hunt.tsx based on target-finding.tsx pattern
4. **Training Page (EXTEND):** Add color-hunt rendering case to existing page.tsx
5. **Tests (CREATE/EXTEND):** Add unit tests, create component tests, create E2E tests

**Critical: This is an EXTENSION of existing visual-search module**
- DO NOT create new types.ts
- DO NOT create new scorer.ts
- DO NOT recreate training page routing
- DO extend generator.ts with color-hunt function
- DO create color-hunt.tsx component
- DO extend page.tsx with color-hunt rendering

### References

- **Epics:** [docs/epics.md](../epics.md#story-47-visual-search---color-hunt)
  - Story 4.7 requirements: lines 1183-1211
  - Prerequisites: Story 4.6 (Visual Search - Target Finding)

- **PRD:** [docs/prd.md](../prd.md)
  - Visual search training: FR33 (color hunt)
  - Difficulty scaling: FR34

- **Tech Spec:** [docs/sprint-artifacts/tech-spec-epic-4.md](./tech-spec-epic-4.md)
  - Visual search module: lines 467-513
  - Data models: lines 110-130
  - Workflows: lines 296-314
  - Traceability: lines 510-512

- **Architecture:** [docs/architecture.md](../architecture.md)
  - Exercise generator pattern: lines 162-174
  - Dexie session persistence: lines 251-297
  - Offline-first pattern: lines 352-374

- **UX Design:** [docs/ux-design-specification.md](../ux-design-specification.md)
  - Training drill interface: lines 92-110
  - Feedback patterns: lines 322-330
  - Responsive design: lines 373-396

- **Previous Stories:**
  - [4-6-visual-search-target-finding.md](./4-6-visual-search-target-finding.md) - Visual Search infrastructure (REUSE), quality standards (100/100), APPROVED
  - [4-5-mental-rotation-angle-matching.md](./4-5-mental-rotation-angle-matching.md) - Quality standards, ATDD workflow
  - [3-3-exercise-feedback-system.md](../sprint-artifacts/3-3-exercise-feedback-system.md) - Feedback flash component
  - [3-2-training-session-container-flow.md](../sprint-artifacts/3-2-training-session-container-flow.md) - Session state machine

## Dev Agent Record

### Context Reference

- [Story Context XML](4-7-visual-search-color-hunt.context.xml) - Generated 2026-01-07 by story-context workflow

### Agent Model Used

Claude Sonnet 4.5 (claude-sonnet-4-5-20250929)

### Debug Log References

### Completion Notes List

### File List

## Change Log

- **2026-01-07:** Story 4.7 drafted by SM agent (create-story workflow)
