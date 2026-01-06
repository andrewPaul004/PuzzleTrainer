# Story 4.4: Mental Rotation - Same or Different

Status: ready-for-dev

## Story

As a **user**,
I want **to practice identifying if two rotated shapes are the same**,
So that **I improve my mental rotation speed**.

## Acceptance Criteria

1. **AC-MR-1:** Users can practice same/different exercises with rotated shapes
   - Given I select the Mental Rotation module
   - When a Same/Different exercise loads
   - Then I see two puzzle piece shapes side-by-side
   - And one shape is rotated relative to the other
   - And shapes are either identical (rotated) or different (mirrored)
   - And I can select "Same" or "Different"
   - And the timer counts down based on difficulty
   - And I receive binary scoring (correct/incorrect)

2. **AC-MR-3:** Difficulty scales via rotation angles and shape complexity
   - Given I select difficulty level (easy/medium/hard)
   - Then Easy uses 0-90° rotations, simple shapes (5-8 vertices), 15s time limit
   - And Medium uses 90-180° rotations, moderate complexity (8-12 vertices), 10s time limit
   - And Hard uses 0-360° rotations, intricate shapes (12-20 vertices), 7s time limit
   - And rotation angles are randomized within difficulty range

3. **Integration:** Exercise integrates with Epic 3 training framework
   - Given I navigate to `/train/mental-rotation`
   - When I start a Same/Different session
   - Then 3-2-1 countdown plays (existing framework)
   - And 10 rounds execute with same/different exercises
   - And feedback flash plays (green/red) after each answer
   - And session completes with XP calculation and Dexie persistence

4. **Pre-Research Spike Completion:** Shape assets and algorithm validated
   - Given the research spike has been completed
   - Then 10+ puzzle piece SVGs are categorized by difficulty
   - And SVG rotation with CSS transforms is working
   - And pre-computed answer approach is documented

## Tasks / Subtasks

- [ ] Task 1: **[RESEARCH SPIKE]** Acquire and Organize Shape Assets (AC: #4)
  - [ ] Subtask 1.1: Visit [FreeSVG.org puzzle templates](https://freesvg.org/puzzle-template) and download 10-15 puzzle piece SVGs
  - [ ] Subtask 1.2: Create directories: `public/shapes/easy/`, `public/shapes/medium/`, `public/shapes/hard/`
  - [ ] Subtask 1.3: Categorize shapes by complexity:
    - Easy: 5-8 vertices, simple outline (4-5 shapes)
    - Medium: 8-12 vertices, moderate complexity (4-5 shapes)
    - Hard: 12-20 vertices, intricate puzzle pieces (4-5 shapes)
  - [ ] Subtask 1.4: Rename files: `easy-1.svg`, `easy-2.svg`, ..., `medium-1.svg`, ..., `hard-1.svg`, etc.
  - [ ] Subtask 1.5: Test SVG rotation prototype:
    - Create test HTML with CSS transforms: `transform: rotate(${angle}deg)`
    - Test mirroring: `transform: scaleX(-1)`
    - Validate rendering at multiple screen sizes (mobile, tablet, desktop)
  - [ ] Subtask 1.6: Document shape asset organization in Dev Notes section

- [ ] Task 2: Create Mental Rotation Types and Constants (AC: #2, #4)
  - [ ] Subtask 2.1: Create `src/lib/exercises/mental-rotation/types.ts`
  - [ ] Subtask 2.2: Define `RotationExercise` interface per Tech Spec:
    ```typescript
    interface RotationExercise {
      id: string;
      type: 'same-different' | 'angle-match';
      difficulty: 'easy' | 'medium' | 'hard';
      shapeA: ShapeData;
      shapeB: ShapeData;
      options?: ShapeData[];  // For angle-match only
      correctAnswer: 'same' | 'different' | number;
      rotationAngle: number;  // Degrees
      timeLimit: number;
    }
    ```
  - [ ] Subtask 2.3: Define `ShapeData` interface:
    ```typescript
    interface ShapeData {
      svgPath: string;
      rotation: number;  // Degrees
      isMirrored: boolean;
    }
    ```
  - [ ] Subtask 2.4: Define `ROTATION_DIFFICULTY` constants:
    ```typescript
    const ROTATION_DIFFICULTY_SAME_DIFFERENT = {
      easy: { angles: [0, 30, 60, 90], shapeComplexity: 'easy', timeLimit: 15000 },
      medium: { angles: [90, 120, 150, 180], shapeComplexity: 'medium', timeLimit: 10000 },
      hard: { angles: Array.from({length: 24}, (_, i) => i * 15), shapeComplexity: 'hard', timeLimit: 7000 }
    };
    ```
  - [ ] Subtask 2.5: Export all types and constants

- [ ] Task 3: Create Shape Library Utilities (AC: #4)
  - [ ] Subtask 3.1: Create `src/lib/exercises/mental-rotation/shapes.ts`
  - [ ] Subtask 3.2: Implement `getRandomShape()` function:
    - Accept difficulty parameter: 'easy' | 'medium' | 'hard'
    - Randomly select shape file from corresponding directory
    - Return shape metadata: { svgPath: string, complexity: number }
  - [ ] Subtask 3.3: Implement `loadShapeSVG()` helper:
    - Read SVG content from public folder
    - Return SVG path string (e.g., `/shapes/easy/easy-1.svg`)
  - [ ] Subtask 3.4: Implement shape complexity counting:
    - Parse SVG path data to count vertices/control points
    - Validate complexity matches difficulty tier (5-8, 8-12, 12-20)
  - [ ] Subtask 3.5: Export shape utilities

- [ ] Task 4: Create Same/Different Generator (AC: #1, #2)
  - [ ] Subtask 4.1: Create `src/lib/exercises/mental-rotation/generator.ts`
  - [ ] Subtask 4.2: Implement `generateRotationExercise()` main function:
    ```typescript
    export function generateRotationExercise(
      difficulty: 'easy' | 'medium' | 'hard',
      type: 'same-different' | 'angle-match'
    ): RotationExercise
    ```
  - [ ] Subtask 4.3: Implement `generateSameDifferentExercise()` helper:
    - Get difficulty config from ROTATION_DIFFICULTY_SAME_DIFFERENT
    - Select random shape using getRandomShape(difficulty)
    - Select random rotation angle from difficulty.angles array
    - Randomly choose same (50%) or different (50%)
    - If same: shapeB = { svgPath: shapeA.svgPath, rotation: angle, isMirrored: false }
    - If different: shapeB = { svgPath: shapeA.svgPath, rotation: angle, isMirrored: true }
    - Set correctAnswer: 'same' or 'different'
    - Return RotationExercise object
  - [ ] Subtask 4.4: Add switch statement for exercise types (same-different case only for Story 4.4)
  - [ ] Subtask 4.5: Ensure 50/50 distribution of same vs different exercises
  - [ ] Subtask 4.6: Set timeLimit from difficulty config
  - [ ] Subtask 4.7: Generate unique ID using crypto.randomUUID()

- [ ] Task 5: Create Mental Rotation Scorer (AC: #1)
  - [ ] Subtask 5.1: Create `src/lib/exercises/mental-rotation/scorer.ts`
  - [ ] Subtask 5.2: Import `scoreExactMatch()` and `calculateSpeedBonus()` from `color-discrimination/scorer.ts` (reuse pattern)
  - [ ] Subtask 5.3: Implement `scoreRotationResponse()` function:
    ```typescript
    export function scoreRotationResponse(
      exercise: RotationExercise,
      userAnswer: 'same' | 'different' | number,
      responseTime: number
    ): { score: number; correct: boolean }
    ```
  - [ ] Subtask 5.4: Add same-different case to switch statement:
    - Compare userAnswer ('same'|'different') to exercise.correctAnswer
    - Exact match = 100% correctness, wrong = 0%
    - Apply 70% correctness weight + 30% speed bonus (same as color-discrimination)
    - Return score (0-100) and correct (boolean)
  - [ ] Subtask 5.5: Reuse speed bonus calculation from existing `calculateSpeedBonus()` helper

- [ ] Task 6: Create Same/Different UI Component (AC: #1, #2)
  - [ ] Subtask 6.1: Create `src/components/training/exercises/same-or-different.tsx`
  - [ ] Subtask 6.2: Add 'use client' directive (client component for interactivity)
  - [ ] Subtask 6.3: Define props interface:
    ```typescript
    interface SameOrDifferentProps {
      exercise: RotationExercise;
      onSubmit: (answer: 'same' | 'different') => void;
    }
    ```
  - [ ] Subtask 6.4: Render two side-by-side shape containers (responsive: column on mobile, row on tablet+)
  - [ ] Subtask 6.5: Render shapeA: Display SVG using Next.js Image or inline SVG with CSS transform
    - Apply rotation: `style={{ transform: 'rotate(${shapeA.rotation}deg)' }}`
    - Apply mirroring if needed: `style={{ transform: 'rotate(...) scaleX(-1)' }}`
  - [ ] Subtask 6.6: Render shapeB: Same pattern as shapeA with its own rotation/mirror
  - [ ] Subtask 6.7: Render "Same" and "Different" buttons below shapes (full-width on mobile, side-by-side on desktop)
  - [ ] Subtask 6.8: On button click: call onSubmit('same') or onSubmit('different') immediately
  - [ ] Subtask 6.9: Add data-testid attributes:
    - `same-different-container`
    - `shape-a`
    - `shape-b`
    - `answer-same`
    - `answer-different`
  - [ ] Subtask 6.10: Add instructions text: "Are these shapes the same or different?"
  - [ ] Subtask 6.11: Style shapes with consistent size (200px × 200px on desktop, 150px on mobile)
  - [ ] Subtask 6.12: Add hover/focus states for buttons (accessibility)
  - [ ] Subtask 6.13: Ensure touch targets minimum 44x44px

- [ ] Task 7: Integrate Same/Different into Training Session (AC: #3)
  - [ ] Subtask 7.1: Open `src/app/(main)/train/[moduleId]/page.tsx`
  - [ ] Subtask 7.2: Import SameOrDifferent component
  - [ ] Subtask 7.3: Add mental-rotation module rendering logic:
    - Check if moduleId === 'mental-rotation'
    - Check if exercise?.type === 'same-different'
    - Render `<SameOrDifferent exercise={currentExercise} onSubmit={handleSameOrDifferentAnswer} />`
  - [ ] Subtask 7.4: Implement `handleSameOrDifferentAnswer()` handler:
    - Accept answer: 'same' | 'different'
    - Call scorer: `scoreRotationResponse(exercise, answer, responseTime)`
    - Trigger feedback flash (green if correct, red if incorrect)
    - Save round result via `completeRound()`
    - Auto-advance to next round after 500ms delay
  - [ ] Subtask 7.5: Add 'same-different' to exerciseType query parameter validation (for E2E tests)
  - [ ] Subtask 7.6: Verify countdown, timer, feedback, session complete components work as-is (no changes needed)

- [ ] Task 8: Add Mental Rotation to Module Metadata (AC: #3)
  - [ ] Subtask 8.1: Open `src/lib/constants/skills.ts`
  - [ ] Subtask 8.2: Add mental-rotation module metadata:
    ```typescript
    {
      id: 'mental-rotation',
      name: 'Mental Rotation',
      category: 'Spatial Reasoning',
      description: 'Improve your ability to mentally rotate objects and recognize pieces at various angles',
      iconName: 'rotate-3d',
      isAvailable: true,
      moduleId: 'mental-rotation',
      exercises: ['same-different', 'angle-match']
    }
    ```
  - [ ] Subtask 8.3: Verify module appears in training module browser

- [ ] Task 9: Unit Tests for Shape Utilities (AC: #4) @P2
  - [ ] Subtask 9.1: Create `tests/unit/exercises/mental-rotation/shapes.test.ts`
  - [ ] Subtask 9.2: Test: `getRandomShape()` returns shape for each difficulty level
  - [ ] Subtask 9.3: Test: Easy shapes have 5-8 vertices complexity
  - [ ] Subtask 9.4: Test: Medium shapes have 8-12 vertices complexity
  - [ ] Subtask 9.5: Test: Hard shapes have 12-20 vertices complexity
  - [ ] Subtask 9.6: Test: Shape selection is random (call 10 times, verify variance)
  - [ ] Subtask 9.7: Test: loadShapeSVG() returns valid SVG path string

- [ ] Task 10: Unit Tests for Same/Different Generator (AC: #1, #2) @P1
  - [ ] Subtask 10.1: Create `tests/unit/exercises/mental-rotation/generator.test.ts`
  - [ ] Subtask 10.2: Test: Easy difficulty generates 0-90° rotation, simple shape, 15s time limit
  - [ ] Subtask 10.3: Test: Medium difficulty generates 90-180° rotation, moderate shape, 10s time limit
  - [ ] Subtask 10.4: Test: Hard difficulty generates 0-360° rotation, intricate shape, 7s time limit
  - [ ] Subtask 10.5: Test: correctAnswer is 'same' or 'different' (string type)
  - [ ] Subtask 10.6: Test: shapeA and shapeB have same svgPath
  - [ ] Subtask 10.7: Test: If answer is 'same', shapeB.isMirrored === false
  - [ ] Subtask 10.8: Test: If answer is 'different', shapeB.isMirrored === true
  - [ ] Subtask 10.9: Test: Rotation angle is within difficulty range
  - [ ] Subtask 10.10: Test: 50/50 distribution of same vs different (run 100 times, verify ratio ~45-55%)
  - [ ] Subtask 10.11: Test: Exercise has unique ID (crypto.randomUUID())

- [ ] Task 11: Unit Tests for Mental Rotation Scorer (AC: #1) @P1
  - [ ] Subtask 11.1: Create `tests/unit/exercises/mental-rotation/scorer.test.ts`
  - [ ] Subtask 11.2: Test: Correct 'same' answer → score=100, correct=true
  - [ ] Subtask 11.3: Test: Incorrect 'same' answer (when answer is 'different') → low score, correct=false
  - [ ] Subtask 11.4: Test: Correct 'different' answer → score=100, correct=true
  - [ ] Subtask 11.5: Test: Incorrect 'different' answer → low score, correct=false
  - [ ] Subtask 11.6: Test: Speed bonus applied correctly (30% weight)
  - [ ] Subtask 11.7: Test: No partial credit for wrong answer

- [ ] Task 12: Component Tests for Same/Different UI (AC: #1, #2) @P1
  - [ ] Subtask 12.1: Create `tests/component/same-or-different.test.tsx`
  - [ ] Subtask 12.2: Test: Component renders two shapes side-by-side
  - [ ] Subtask 12.3: Test: ShapeA displays with correct rotation (style transform)
  - [ ] Subtask 12.4: Test: ShapeB displays with correct rotation and mirror (if applicable)
  - [ ] Subtask 12.5: Test: "Same" and "Different" buttons render
  - [ ] Subtask 12.6: Test: Clicking "Same" button calls onSubmit('same')
  - [ ] Subtask 12.7: Test: Clicking "Different" button calls onSubmit('different')
  - [ ] Subtask 12.8: Test: Shape containers have consistent size (200px × 200px desktop)
  - [ ] Subtask 12.9: Test: data-testid attributes present (same-different-container, shape-a, shape-b, answer-same, answer-different)
  - [ ] Subtask 12.10: Test: Hover/focus states visible on buttons
  - [ ] Subtask 12.11: Test: Touch targets minimum 44x44px
  - [ ] Subtask 12.12: Test: Responsive layout (column on mobile, row on desktop)

- [ ] Task 13: E2E Tests for Same/Different Session (AC: #1, #2, #3) @P0
  - [ ] Subtask 13.1: Create `tests/e2e/05-mental-rotation.spec.ts`
  - [ ] Subtask 13.2: Test [P0] AC3: Navigate to /train/mental-rotation → same-different exercise renders
  - [ ] Subtask 13.3: Test [P0] AC1: Complete 10-round same-different session → XP earned, session saved to Dexie
  - [ ] Subtask 13.4: Test [P1] AC2: Easy difficulty → 0-90° rotation, 15s timer
  - [ ] Subtask 13.5: Test [P1] AC2: Medium difficulty → 90-180° rotation, 10s timer
  - [ ] Subtask 13.6: Test [P1] AC2: Hard difficulty → 0-360° rotation, 7s timer
  - [ ] Subtask 13.7: Test [P1] AC1: Clicking "Same" button → feedback flash plays
  - [ ] Subtask 13.8: Test [P1] AC1: Clicking "Different" button → feedback flash plays
  - [ ] Subtask 13.9: Test [P1] AC1: Correct answer → green flash
  - [ ] Subtask 13.10: Test [P1] AC1: Incorrect answer → red flash
  - [ ] Subtask 13.11: Test [P1] AC3: Session saves to Dexie with moduleId='mental-rotation' and exercise type='same-different'
  - [ ] Subtask 13.12: Test [P2] AC1: Two shapes displayed side-by-side
  - [ ] Subtask 13.13: Test [P2] AC1: Shapes have different rotations
  - [ ] Subtask 13.14: Map all tests to ACs with priority tags (@P0, @P1, @P2)

## Dev Notes

### Requirements Context Summary

**From Tech Spec (tech-spec-epic-4.md):**

Epic 4 implements Mental Rotation (FR29-31) as one of four MVP training modules. Story 4.4 adds the first of two mental rotation exercise types: same/different identification.

**Mental Rotation Module Overview (lines 18-34):**
- 2 exercise types: **same/different (4.4)**, angle matching (4.5)
- SVG-based shape rotation with CSS transforms (zero dependencies)
- Difficulty scaling via rotation angles and shape complexity
- Integration with Epic 3 training framework (session flow, feedback, XP, persistence)
- Pre-computed answers at generation time (not runtime shape matching)

**From Acceptance Criteria (lines 445-466):**

**AC-MR-1: Same/Different exercise**
- Two puzzle piece shapes side-by-side
- One rotated relative to the other
- Shapes either identical (rotated) or different (mirrored)
- User selects "Same" or "Different"
- Timer counts down (5-20s based on difficulty)

**AC-MR-3: Difficulty scaling**
- Easy: 0-90° rotations, simple shapes (5-8 vertices), 15s time limit
- Medium: 90-180° rotations, moderate complexity (8-12 vertices), 10s time limit
- Hard: 0-360° rotations, intricate shapes (12-20 vertices), 7s time limit

**From Data Models (lines 91-108):**

```typescript
interface RotationExercise {
  id: string;
  type: 'same-different' | 'angle-match';
  difficulty: 'easy' | 'medium' | 'hard';
  shapeA: ShapeData;
  shapeB: ShapeData;
  options?: ShapeData[];         // For angle-match only
  correctAnswer: 'same' | 'different' | number;
  rotationAngle: number;         // Degrees
  timeLimit: number;
}

interface ShapeData {
  svgPath: string;
  rotation: number;              // Degrees
  isMirrored: boolean;
}

const ROTATION_DIFFICULTY_SAME_DIFFERENT = {
  easy: { angles: [0, 30, 60, 90], shapeComplexity: 'easy', timeLimit: 15000 },
  medium: { angles: [90, 120, 150, 180], shapeComplexity: 'medium', timeLimit: 10000 },
  hard: { angles: Array.from({length: 24}, (_, i) => i * 15), shapeComplexity: 'hard', timeLimit: 7000 }
};
```

**From Workflows (lines 278-295):**

**Same or Different Flow:**
1. Select random puzzle piece SVG (complexity based on difficulty)
2. Rotation angle selected from difficulty angles
3. If "same": rotate shapeA → shapeB (same path)
4. If "different": mirror shapeA (scaleX(-1)) → shapeB
5. Render both shapes side-by-side
6. User selects "Same" or "Different"
7. Score: correct/incorrect (binary)

**From Research Document (docs/epic-4-prep/mental-rotation-research.md):**
- SVG chosen over Canvas for performance and simplicity
- CSS transforms: `rotate(${angle}deg)` for rotation, `scaleX(-1)` for mirroring
- Shape assets from FreeSVG.org (public domain puzzle pieces)
- Pre-computed correct answers at generation time

**From Epics (epics.md:1034-1092):**

**Story 4.4: Mental Rotation - Same or Different**

As a user, I want to practice identifying if two rotated shapes are the same, so that I improve my mental rotation speed.

**Acceptance Criteria:**
- Two shapes side by side
- One shape rotated relative to the other
- Shapes either identical (just rotated) or different (mirrored/altered)
- "Same" or "Different" selection
- Timer counts down (5-20s based on difficulty)
- Difficulty affects: Easy (simple shapes, 0-90°), Medium (complex, 90-180°), Hard (intricate, 0-360°, mirroring)
- Shapes are puzzle-piece-like for relevance

**Prerequisites:** Story 3.2 (Training framework), Story 3.3 (Feedback system)

**Technical Notes from Epics:**
- SVG shapes from `public/shapes/` with CSS transforms
- Pre-compute correct answers at generation time (not runtime matching)
- Apply rotation: `style={{ transform: 'rotate(${angle}deg)' }}`
- Apply mirroring: `style={{ transform: 'scaleX(-1)' }}`
- Ensure 50/50 same vs different distribution
- Rotation angles: Easy (0-90°), Medium (90-180°), Hard (0-360° in 15° steps)

### Learnings from Previous Story

**From Story 4.3 (Color Discrimination - Hue Matching) - Status: done**

#### Services/Patterns Created - REUSE:

**Training Framework Integration (REUSE ALL, NO CHANGES):**
- ✅ **Training page supports multiple exercise modules** via dynamic routing
- ✅ **Query parameter support for E2E tests** (`exerciseType` query param)
- ✅ **Timer uses exercise.timeLimit** (fixed in Story 4.2, reused in 4.3)
- ✅ **Race condition prevention** (null check before rendering ExerciseContainer)
- ✅ **Session completion flow** with XP calculation and Dexie persistence
- **Pattern to REUSE:** All Epic 3 framework components work as-is for mental rotation

**Exercise Generator Pattern (APPLY TO MENTAL ROTATION):**
- ✅ **Pure function generators** with difficulty scaling
- ✅ **Deterministic generation** (same seed → same exercise)
- ✅ **Configuration objects per difficulty level** (COLOR_DIFFICULTY constants pattern)
- **Pattern to FOLLOW:** Create mental-rotation/generator.ts following same architecture

**Scorer Pattern (REUSE FOR MENTAL ROTATION):**
- ✅ **scoreExactMatch()** - Binary correct/incorrect scoring (70% correctness + 30% speed bonus)
- ✅ **calculateSpeedBonus()** - Reusable speed bonus calculation
- **Pattern to REUSE:** Mental rotation scoring identical to odd-color-out/hue-match (binary, no partial credit)

**Component Pattern (APPLY TO MENTAL ROTATION):**
- ✅ **Client component with 'use client' directive**
- ✅ **Props interface:** `exercise` and `onSubmit` handler
- ✅ **data-testid attributes** for all interactive elements
- ✅ **Responsive layout** (mobile-first, adapt to tablet/desktop)
- ✅ **Accessibility:** min touch targets (44x44px), hover/focus states, ARIA labels
- **Pattern to FOLLOW:** SameOrDifferent component follows HueMatching structure

#### Files Created in Stories 4.1-4.3 - REUSE Patterns:

**Color Discrimination Infrastructure (PATTERN REFERENCE, NOT REUSED):**
- ✅ `src/lib/utils/color-generation.ts` - Color-specific, NOT reused for mental rotation
- ✅ `src/lib/exercises/color-discrimination/generator.ts` - Module-specific generator pattern
- ✅ `src/lib/exercises/color-discrimination/scorer.ts` - Scorer pattern with scoreExactMatch()
- ✅ `src/components/training/exercises/hue-matching.tsx` - Component structure pattern
- **Pattern to APPLY:** Create mental-rotation/ directory with same structure

**Training Framework (EXTEND, NO MODIFICATIONS):**
- ✅ `src/app/(main)/train/[moduleId]/page.tsx` - Add mental-rotation rendering case
- ✅ `src/lib/constants/skills.ts` - Add mental-rotation module metadata
- **Pattern to EXTEND:** Add mental-rotation module, reuse all Epic 3 framework components

**Test Infrastructure (PATTERN REFERENCE):**
- ✅ Unit tests: generator, scorer, component with 100% pass rate in Stories 4.1-4.3
- ✅ E2E tests: Priority tags (@P0, @P1, @P2), test infrastructure issues acceptable
- ✅ Adversarial testing: Game logic correctness validation (from Story 4.3 review)
- **Pattern to FOLLOW:** Same test structure for mental rotation

#### Architectural Patterns from Stories 4.1-4.3:

**Established Pattern (APPLY TO STORY 4.4):**
- Exercise generator: switch statement with type cases
- Scorer: routes to appropriate scoring function (scoreExactMatch for binary)
- UI component: React component with exercise display + interaction
- Training integration: exercise type routing with query param support
- **For Story 4.4:** Follow EXACT same architecture for Mental Rotation module

#### Critical Fixes from Previous Stories - Apply Proactively:

**From Story 4.3 Review (APPROVED, targetColor fix):**
- ✅ **Separate display data from answer data** (targetColor field pattern)
  - For hue matching: Added targetColor field to prevent revealing correctAnswer position
  - For mental rotation: NOT applicable (correctAnswer is 'same'|'different', not an index)
- ✅ **Adversarial testing for game logic correctness**
  - Added test: "should use targetColor field and not reveal correct answer position"
  - For mental rotation: Add test: "should not reveal correctAnswer through shape display"
- ✅ **TypeScript strict mode: 0 errors before approval**
- ✅ **E2E test infrastructure issues are non-blocking if unit/component tests pass**
- **For Story 4.4:** Apply adversarial testing pattern, TypeScript strict mode compliance

**From Story 4.2 Review (APPROVED, score 95/100):**
- ✅ **Exercise type query parameter** for E2E control (`exerciseType=same-different`)
- ✅ **Timer fix:** Always use exercise.timeLimit, not hardcoded session timer
- ✅ **Race condition prevention** in training page (null check before render)
- ✅ **data-testid attributes** for all interactive elements
- **For Story 4.4:** These fixes already in place in training page, reuse as-is

#### Review Standards - Apply to Story 4.4:

**Quality Bar (from Stories 4.1-4.3 APPROVED reviews):**
- TypeScript strict mode: 0 errors required
- Accessibility: data-testid, aria-labels, min touch targets (44x44px)
- Testing: Unit, component, E2E with priority tags (@P0, @P1, @P2)
- P0 tests must pass before approval (complete session + navigation)
- E2E test failures acceptable if test infrastructure issues (not code defects)
- 100% unit/component test pass rate expected

**Test Automation Patterns:**
- Selector resilience via stable data-testid
- Proper wait conditions for exercise rendering
- Data model validation (exercise structure, answer types)
- Adversarial tests for game logic (prevent answer reveal)

**Pre-Commit Hook Compliance:**
- TypeScript pre-commit hook enforces 0 errors (from Epic 4 prep)
- Pre-submission checklist (.github/STORY_CHECKLIST.md)
- Expected to prevent recurring blockers

### Generator Pattern for Mental Rotation

```typescript
// src/lib/exercises/mental-rotation/generator.ts
export function generateRotationExercise(
  difficulty: 'easy' | 'medium' | 'hard',
  type: 'same-different' | 'angle-match'
): RotationExercise {
  if (type === 'same-different') {
    return generateSameDifferentExercise(difficulty);
  }
  // 'angle-match' case will be added in Story 4.5
  throw new Error(`Unsupported exercise type: ${type}`);
}

function generateSameDifferentExercise(difficulty: 'easy' | 'medium' | 'hard'): RotationExercise {
  const config = ROTATION_DIFFICULTY_SAME_DIFFERENT[difficulty];

  // Select random shape from difficulty tier
  const shape = getRandomShape(config.shapeComplexity);

  // Select random rotation angle from difficulty range
  const rotationAngle = config.angles[Math.floor(Math.random() * config.angles.length)];

  // 50/50 same vs different
  const isSame = Math.random() < 0.5;

  const shapeA: ShapeData = {
    svgPath: shape.svgPath,
    rotation: 0,  // Base rotation
    isMirrored: false
  };

  const shapeB: ShapeData = {
    svgPath: shape.svgPath,
    rotation: rotationAngle,
    isMirrored: !isSame  // If different, mirror the shape
  };

  return {
    id: crypto.randomUUID(),
    type: 'same-different',
    difficulty,
    shapeA,
    shapeB,
    correctAnswer: isSame ? 'same' : 'different',
    rotationAngle,
    timeLimit: config.timeLimit
  };
}
```

**Scorer Pattern Extension:**

```typescript
// src/lib/exercises/mental-rotation/scorer.ts
import { scoreExactMatch, calculateSpeedBonus } from '../color-discrimination/scorer';

export function scoreRotationResponse(
  exercise: RotationExercise,
  userAnswer: 'same' | 'different' | number,
  responseTime: number
): { score: number; correct: boolean } {
  if (exercise.type === 'same-different') {
    // Binary scoring: same logic as odd-color-out and hue-match
    const isCorrect = userAnswer === exercise.correctAnswer;
    const correctness = isCorrect ? 1.0 : 0.0;
    const speedBonus = calculateSpeedBonus(responseTime, exercise.timeLimit);
    const score = Math.round(correctness * 70 + speedBonus * 30);
    return { score, correct: isCorrect };
  }
  // 'angle-match' case will be added in Story 4.5
  throw new Error(`Unsupported exercise type: ${exercise.type}`);
}
```

### Structure Alignment Summary

**New Module for Story 4.4 - Mental Rotation:**

**Files to CREATE:**
```
src/lib/exercises/mental-rotation/
├── types.ts                       # 🆕 RotationExercise, ShapeData, difficulty config
├── generator.ts                   # 🆕 generateRotationExercise(), generateSameDifferentExercise()
├── scorer.ts                      # 🆕 scoreRotationResponse() (reuse scoreExactMatch pattern)
└── shapes.ts                      # 🆕 getRandomShape(), shape library utilities

src/components/training/exercises/
└── same-or-different.tsx          # 🆕 SameOrDifferent UI component

public/shapes/
├── easy/                          # 🆕 4-5 simple puzzle piece SVGs (5-8 vertices)
├── medium/                        # 🆕 4-5 moderate complexity SVGs (8-12 vertices)
└── hard/                          # 🆕 4-5 intricate puzzle piece SVGs (12-20 vertices)

tests/unit/exercises/mental-rotation/
├── generator.test.ts              # 🆕 Generator unit tests
├── scorer.test.ts                 # 🆕 Scorer unit tests
└── shapes.test.ts                 # 🆕 Shape utilities tests

tests/component/
└── same-or-different.test.tsx     # 🆕 Component tests

tests/e2e/
└── 05-mental-rotation.spec.ts     # 🆕 E2E tests
```

**Files to EXTEND:**
```
src/app/(main)/train/[moduleId]/page.tsx  # ✅ Add mental-rotation rendering case
src/lib/constants/skills.ts               # ✅ Add mental-rotation module metadata
```

**No Changes Needed (REUSE AS-IS):**
```
src/lib/exercises/color-discrimination/scorer.ts  # ✅ scoreExactMatch(), calculateSpeedBonus() reused
src/components/training/
├── countdown-timer.tsx                            # ✅ Reuse as-is
├── session-timer.tsx                              # ✅ Reuse as-is
├── feedback-flash.tsx                             # ✅ Reuse as-is
└── session-complete.tsx                           # ✅ Reuse as-is
```

**No Conflicts Detected:**
- Mental Rotation is new module, no overlap with Color Discrimination (Stories 4.1-4.3)
- Reuses all Epic 3 training framework components (no modifications needed)
- Follows same generator/scorer/UI architecture as Stories 4.1-4.3
- Shape assets separate from color generation utilities
- Scorer reuses scoreExactMatch() pattern from color-discrimination
- Training page extends with new module case (no changes to existing modules)

### Project Structure Notes

**Alignment with unified project structure:**
- New mental-rotation directory at `src/lib/exercises/mental-rotation/` follows exercise organization pattern
- Shape assets at `public/shapes/` follow public asset convention
- SameOrDifferent component at `src/components/training/exercises/` follows training component pattern
- Follows architecture.md exercise organization (lines 162-174)
- Maintains separation of concerns: generator (pure) → scorer (pure) → UI (React)

**Detected conflicts or variances:** None

### References

- **Epics:** [docs/epics.md](../epics.md#story-44-mental-rotation---same-or-different)
  - Story 4.4 requirements: lines 1034-1092
  - Prerequisites: Story 3.2 (Training framework), Story 3.3 (Feedback system)

- **PRD:** [docs/prd.md](../prd.md)
  - Mental rotation training: FR29 (same/different identification)
  - Difficulty scaling: FR31

- **Architecture:** [docs/architecture.md](../architecture.md)
  - Exercise generator pattern: lines 162-174
  - Dexie session persistence: lines 251-297
  - Offline-first pattern: lines 352-374

- **Tech Spec:** [docs/sprint-artifacts/tech-spec-epic-4.md](./tech-spec-epic-4.md)
  - Mental Rotation overview: lines 18-34
  - Data models: lines 91-108
  - Same/different workflow: lines 278-295
  - Acceptance criteria: lines 445-466

- **Research Document:** [docs/epic-4-prep/mental-rotation-research.md](../epic-4-prep/mental-rotation-research.md)
  - SVG vs Canvas decision (SVG chosen)
  - CSS transform implementation
  - Shape complexity categorization
  - Pre-computed answer approach

- **Previous Stories:**
  - [4-3-color-discrimination-hue-matching.md](./4-3-color-discrimination-hue-matching.md) - Training integration patterns, scoreExactMatch() reuse, APPROVED
  - [4-2-color-discrimination-odd-color-out.md](./4-2-color-discrimination-odd-color-out.md) - Training page fixes, query params, timer, APPROVED
  - [4-1-color-discrimination-gradient-sorting.md](./4-1-color-discrimination-gradient-sorting.md) - Exercise generator pattern, APPROVED
  - [3-3-exercise-feedback-system.md](./3-3-exercise-feedback-system.md) - Feedback flash component
  - [3-2-training-session-container-flow.md](./3-2-training-session-container-flow.md) - Session state machine

## Dev Agent Record

### Context Reference

<!-- Path(s) to story context XML will be added here by context workflow -->

### Agent Model Used

{{agent_model_name_version}}

### Debug Log References

### Completion Notes List

### File List
