# Story 3.7: Difficulty Adjustment System

Status: review

## Story

As a **user**,
I want **to adjust the difficulty of training exercises**,
So that **I can train at a level appropriate for my skill**.

## Acceptance Criteria

1. **AC1:** When I am on the module intro screen → I see a difficulty selector with three options: Easy, Medium, Hard
2. **AC2:** When I select a difficulty level → Exercises adjust their parameters accordingly:
   - Time limits change (Easy: generous, Medium: moderate, Hard: tight)
   - Visual complexity changes (fragment sizes, piece counts, distractor similarity)
   - Exercise parameters match the difficulty configs defined in generators
3. **AC3:** When I select a difficulty preference → It is saved to settingsStore.defaultDifficulty and persists across sessions
4. **AC4:** When I am in an active training session → The selected difficulty level is displayed (e.g., badge on timer or session header)
5. **AC5:** When I complete a session and return to the module intro → I can change the difficulty level for my next session
6. **AC6:** When settingsStore.defaultDifficulty is set → The module intro screen pre-selects that difficulty level
7. **AC7:** When no default difficulty is saved → The module intro defaults to "Medium" difficulty
8. **AC8:** When difficulty changes → All exercise generators (Fragment Matching, Find the Piece) respect the new difficulty setting

## Tasks / Subtasks

- [x] Task 1: Create Difficulty Selector Component (AC: #1, #6, #7)
  - [x] Subtask 1.1: Create `src/components/training/difficulty-selector.tsx` component
  - [x] Subtask 1.2: Define DifficultyLevel type as 'easy' | 'medium' | 'hard'
  - [x] Subtask 1.3: Implement three-button toggle UI with shadcn/ui Button variant
  - [x] Subtask 1.4: Accept props: selectedDifficulty, onDifficultyChange callback
  - [x] Subtask 1.5: Visually highlight selected difficulty (primary color)
  - [x] Subtask 1.6: Show descriptive text for each level (Easy: "Relaxed pace", Medium: "Balanced challenge", Hard: "Maximum difficulty")
  - [x] Subtask 1.7: Ensure keyboard accessibility (tab navigation, enter to select)
  - [x] Subtask 1.8: Add data-testid attributes for testing

- [x] Task 2: Update settingsStore with Difficulty Preference (AC: #3, #6, #7)
  - [x] Subtask 2.1: Open `src/lib/stores/settings-store.ts`
  - [x] Subtask 2.2: Add `defaultDifficulty: 'easy' | 'medium' | 'hard'` to state interface
  - [x] Subtask 2.3: Set initial value to 'medium' (default per AC7)
  - [x] Subtask 2.4: Add `setDefaultDifficulty(difficulty: DifficultyLevel): void` action
  - [x] Subtask 2.5: Ensure persist middleware saves this setting to localStorage
  - [x] Subtask 2.6: Export Difficulty type for use across codebase

- [x] Task 3: Integrate Difficulty Selector into Module Intro Page (AC: #1, #5, #6, #7)
  - [x] Subtask 3.1: Locate module intro screen logic (currently in `src/app/(main)/train/[moduleId]/page.tsx` before session starts)
  - [x] Subtask 3.2: Import useSettingsStore and DifficultySelector component
  - [x] Subtask 3.3: Read defaultDifficulty from settingsStore on page load
  - [x] Subtask 3.4: Initialize local selectedDifficulty state with defaultDifficulty or 'medium'
  - [x] Subtask 3.5: Render DifficultySelector component in module intro UI
  - [x] Subtask 3.6: Handle onDifficultyChange → update local state AND call setDefaultDifficulty() to persist
  - [x] Subtask 3.7: Pass selectedDifficulty to startSession() when user clicks "Start Training"

- [x] Task 4: Display Difficulty Badge During Active Session (AC: #4)
  - [x] Subtask 4.1: Open `src/components/training/session-timer.tsx` or session header component
  - [x] Subtask 4.2: Accept difficulty prop: DifficultyLevel
  - [x] Subtask 4.3: Render difficulty badge next to timer (e.g., "Hard" in red badge, "Easy" in green badge)
  - [x] Subtask 4.4: Use shadcn/ui Badge component with variant colors:
    - Easy: green/success color
    - Medium: yellow/warning color
    - Hard: red/destructive color
  - [x] Subtask 4.5: Ensure badge is visible but not distracting (small, top-right corner)
  - [x] Subtask 4.6: Add aria-label for accessibility ("Training difficulty: Easy")

- [x] Task 5: Pass Difficulty to Exercise Generators (AC: #2, #8)
  - [x] Subtask 5.1: Verify trainingStore.difficulty is set when startSession() is called
  - [x] Subtask 5.2: In `src/app/(main)/train/[moduleId]/page.tsx`, read difficulty from trainingStore
  - [x] Subtask 5.3: Pass difficulty to generateFragmentMatching(difficulty) and generateFindThePiece(difficulty)
  - [x] Subtask 5.4: Verify Fragment Matching generator respects difficulty (already implemented in Story 3.5)
  - [x] Subtask 5.5: Verify Find the Piece generator respects difficulty (already implemented in Story 3.6)
  - [x] Subtask 5.6: Ensure exercise timeLimit, pieceCount, visualSimilarity all vary based on difficulty

- [x] Task 6: Difficulty Configuration Validation (AC: #2)
  - [x] Subtask 6.1: Review difficulty configs in `src/lib/exercises/pattern-recognition/generator.ts`
  - [x] Subtask 6.2: Validate Fragment Matching configs:
    - Easy: 4-6 options, 15s time limit, large fragments
    - Medium: 6-8 options, 10s time limit, medium fragments
    - Hard: 8-10 options, 5s time limit, small fragments
  - [x] Subtask 6.3: Validate Find the Piece configs:
    - Easy: 5-8 pieces, 20s time limit, high visual difference
    - Medium: 10-15 pieces, 12s time limit, moderate similarity
    - Hard: 20-30 pieces, 5s time limit, subtle differences
  - [x] Subtask 6.4: Ensure configs match Tech Spec and Epics specifications

- [x] Task 7: Update TrainingStore to Track Difficulty (AC: #2, #4)
  - [x] Subtask 7.1: Open `src/lib/stores/training-store.ts`
  - [x] Subtask 7.2: Add `difficulty: DifficultyLevel` to TrainingState interface
  - [x] Subtask 7.3: Update startSession() to accept difficulty parameter and store it
  - [x] Subtask 7.4: Ensure difficulty is included in session metadata when saved to Dexie
  - [x] Subtask 7.5: Verify Session entity in Dexie schema includes difficulty field (should already exist)

- [x] Task 8: Unit Test Difficulty Selector Component (AC: #1, #6, #7)
  - [x] Subtask 8.1: Create `tests/unit/components/training/difficulty-selector.test.tsx`
  - [x] Subtask 8.2: Test: Renders three difficulty buttons (Easy, Medium, Hard)
  - [x] Subtask 8.3: Test: Highlights selectedDifficulty prop
  - [x] Subtask 8.4: Test: Calls onDifficultyChange when button clicked
  - [x] Subtask 8.5: Test: Keyboard navigation works (tab + enter)
  - [x] Subtask 8.6: Test: Displays descriptive text for each level

- [x] Task 9: Integration Test Settings Store Persistence (AC: #3, #6)
  - [x] Subtask 9.1: Create `tests/integration/settings-store-difficulty.test.ts`
  - [x] Subtask 9.2: Test: setDefaultDifficulty persists to localStorage
  - [x] Subtask 9.3: Test: Store initializes with defaultDifficulty='medium' on first load
  - [x] Subtask 9.4: Test: Store reads persisted difficulty from localStorage on subsequent loads
  - [x] Subtask 9.5: Test: Changing difficulty updates localStorage immediately

- [x] Task 10: Component Test Module Intro Difficulty Integration (AC: #5, #6, #7)
  - [x] Subtask 10.1: Create or extend `tests/component/module-intro.test.tsx`
  - [x] Subtask 10.2: Test: Module intro displays DifficultySelector
  - [x] Subtask 10.3: Test: DifficultySelector pre-selects defaultDifficulty from settingsStore
  - [x] Subtask 10.4: Test: Defaults to "Medium" when no preference saved
  - [x] Subtask 10.5: Test: Changing difficulty updates settingsStore
  - [x] Subtask 10.6: Test: "Start Training" button passes selected difficulty to session

- [x] Task 11: E2E Test Full Difficulty Adjustment Flow (AC: #1-#8)
  - [x] Subtask 11.1: Create `tests/e2e/3-7-difficulty-adjustment.spec.ts`
  - [x] Subtask 11.2: Test: Navigate to Pattern Recognition module → see difficulty selector
  - [x] Subtask 11.3: Test: Selector defaults to "Medium" on first visit
  - [x] Subtask 11.4: Test: Select "Hard" → start session → see "Hard" badge displayed
  - [x] Subtask 11.5: Test: Complete session → return to module intro → "Hard" still selected
  - [x] Subtask 11.6: Test: Change to "Easy" → start session → exercises have longer time limits (20s for Find the Piece)
  - [x] Subtask 11.7: Test: Refresh page → difficulty preference persists ("Easy" still selected)
  - [x] Subtask 11.8: Test: Complete session on "Easy" → verify session saved with difficulty='easy' in Dexie

- [x] Task 12: Update Module Intro UI/UX (AC: #1)
  - [x] Subtask 12.1: Design module intro layout with module title, description, difficulty selector, "Start Training" button
  - [x] Subtask 12.2: Ensure difficulty selector is prominently placed (before Start button)
  - [x] Subtask 12.3: Add visual feedback when difficulty changes (subtle animation or color transition)
  - [x] Subtask 12.4: Ensure responsive design (mobile vs desktop layout)
  - [x] Subtask 12.5: Match UX spec: Energetic Purple theme, dark mode, Focus Mode preparation
  - [x] Subtask 12.6: Add instructional text: "Choose your training difficulty level"

## Dev Notes

### Requirements Context Summary

**From Tech Spec (tech-spec-epic-3.md):**

Epic 3 implements the core training framework with Pattern Recognition module, including difficulty selection and adjustment system (Story 3.7). The difficulty system allows users to choose Easy, Medium, or Hard difficulty, affecting time limits, visual complexity, and distractor similarity across all exercises (covering FR20).

**From Epics (epics.md:851-879):**

**Story 3.7: Difficulty Adjustment System**

As a user, I want to adjust the difficulty of training exercises, so that I can train at a level appropriate for my skill.

**Acceptance Criteria:**
- On module intro screen: select difficulty level (Easy/Medium/Hard)
- Exercises adjust parameters accordingly (time limits, visual complexity, distractor similarity)
- Default difficulty preference saved (settingsStore)
- Difficulty shown during session
- Can change difficulty between sessions

**Prerequisites:** Story 3.2 (Training Session Container & Flow)

**Technical Notes from Epics:**
- Create difficulty configuration object per module
- Pass difficulty to exercise generators
- Store `defaultDifficulty` in settingsStore
- Show difficulty badge on session timer
- Consider adaptive difficulty for future (Growth feature)

**From PRD (prd.md):**

**Training Modules - General (FR20):**
- FR20: Users can adjust difficulty level within training modules

**From Architecture (architecture.md):**

**Zustand Stores (lines 306-347):**
```typescript
// settingsStore - Persisted preferences
interface SettingsState {
  soundEnabled: boolean;
  defaultDifficulty: 'easy' | 'medium' | 'hard';  // FR20
  theme: 'dark' | 'light' | 'system';
  colorBlindMode: string;
  // ... actions
}
```

**Exercise Generator Pattern (lines 62-66):**
- Generators accept difficulty parameter
- Return exercise data with appropriate time limits and complexity
- Difficulty affects: time limits, fragment sizes, distractor counts, visual similarity

**Core Requirements:**
- **Difficulty Levels:** Easy, Medium, Hard
- **Affected Parameters:**
  - **Fragment Matching:** options count (4-10), time limit (5-15s), fragment size (large/medium/small)
  - **Find the Piece:** piece count (5-30), time limit (5-20s), visual similarity (low/moderate/high)
- **Persistence:** settingsStore with persist middleware (localStorage)
- **Default Value:** Medium difficulty when no preference saved
- **UI Location:** Module intro screen (before session starts)
- **Session Display:** Difficulty badge visible during active session
- **User Control:** Can change between sessions, not during active session

### Learnings from Previous Story

**From Story 3-6 (Pattern Recognition - Find the Piece Exercise) - Status: done**

#### Services/Patterns Created - REUSE These:

**Difficulty Configuration Pattern (EXISTING):**
- ✅ **generator.ts (Find the Piece)** - FIND_THE_PIECE_CONFIGS object with easy/medium/hard configs
- ✅ **generator.ts (Fragment Matching)** - FRAGMENT_MATCHING_CONFIGS object with easy/medium/hard configs
- **Pattern to REUSE:** Both generators already accept `difficulty` parameter and use config lookups
- **For Story 3.7:** CREATE UI to SELECT difficulty, PASS to existing generators (no generator changes needed)

**Settings Store (src/lib/stores/settings-store.ts):**
- ✅ soundEnabled, theme, colorBlindMode already exist with persist middleware
- **Pattern to REUSE:** Add `defaultDifficulty` field with same persist pattern
- **For Story 3.7:** Extend existing store, maintain consistent action pattern

**Training Store (src/lib/stores/training-store.ts):**
- ✅ Manages active session state (currentRound, score, rounds, etc.)
- **Pattern to REUSE:** Add `difficulty` field to store selected difficulty during session
- **For Story 3.7:** Extend TrainingState interface, update startSession() to accept difficulty param

**Training Session Page (src/app/(main)/train/[moduleId]/page.tsx):**
- ✅ Existing session flow: module intro → countdown → exercises → session complete
- ✅ Calls generateFragmentMatching(difficulty) and generateFindThePiece(difficulty)
- **Pattern to REUSE:** Module intro screen displays before session starts (ideal place for difficulty selector)
- **For Story 3.7:** Add DifficultySelector component to intro, pass selected difficulty to generators

**Dexie Schema (src/lib/db/schema.ts):**
- ✅ Session entity already includes `difficulty: 'easy' | 'medium' | 'hard'` field (line 98 of tech spec)
- **Pattern to REUSE:** No schema changes needed, difficulty already persisted
- **For Story 3.7:** Ensure trainingStore.difficulty flows through to session save

#### Files Created in Previous Stories - EXTEND These:

**Component Structure:**
- ✅ `src/components/training/exercise-container.tsx` - Full-screen wrapper
- ✅ `src/components/training/session-timer.tsx` - Active timer display
- **For Story 3.7:** Add difficulty badge to session-timer or exercise-container header
- **New Component:** Create `src/components/training/difficulty-selector.tsx`

**Store Files:**
- ✅ `src/lib/stores/settings-store.ts` - Persisted preferences
- ✅ `src/lib/stores/training-store.ts` - Active session state
- **For Story 3.7:** Extend both stores (settings for default, training for active session)

**Module Intro Flow:**
- ✅ `src/app/(main)/train/[moduleId]/page.tsx` has module intro logic (before sessionState='countdown')
- **For Story 3.7:** Add DifficultySelector to intro UI, wire up to settingsStore and trainingStore

#### Architectural Deviations - Maintain Consistency:

**No Deviations from Previous Stories**
- All difficulty configs already defined (Story 3.5, 3.6)
- Session entity already includes difficulty field
- Generators already accept difficulty parameter
- **For Story 3.7:** This story COMPLETES the difficulty system by adding USER CONTROL (UI component + settings persistence)

#### Technical Debt - DO NOT Address (Out of Scope):

**Adaptive Difficulty:**
- Epics.md:879 notes "Consider adaptive difficulty for future (Growth feature)"
- **For Story 3.7:** Manual selection ONLY, no auto-adjustment based on performance
- **Future Work:** Epic X or Growth features

#### Review Findings from Story 3-6 - Apply Standards:

**From Senior Developer Review (APPROVED, score 95/100):**
- ✅ TypeScript strict mode: 0 errors required
- ✅ Accessibility: data-testid, aria-labels, keyboard navigation
- ✅ Responsive design: Mobile-first, breakpoint handling
- ✅ Component structure: Proper props interface, TypeScript types exported
- ✅ Testing: Unit, component, E2E with priority tags (@P0/@P1/@P2/@P3)
- **For Story 3.7:** Follow same quality standards for DifficultySelector component

**Component Prop Pattern:**
```typescript
// Follow this pattern for DifficultySelector
export interface DifficultySelectorProps {
  selectedDifficulty: DifficultyLevel;
  onDifficultyChange: (difficulty: DifficultyLevel) => void;
  className?: string;  // Optional for layout flexibility
}
```

**Store Action Pattern:**
```typescript
// settings-store.ts extension
defaultDifficulty: 'medium',  // Initial state
setDefaultDifficulty: (difficulty) => set({ defaultDifficulty: difficulty }),
```

#### Code Patterns to Reuse from Story 3-6:

**Difficulty Config Lookup (EXISTING - DO NOT RECREATE):**
```typescript
// This already exists in generator.ts
const config = FIND_THE_PIECE_CONFIGS[difficulty];
const timeLimit = config.timeLimit;
const pieceCount = getRandomInt(config.pieceCount.min, config.pieceCount.max);
```

**Settings Store Persist Pattern (REUSE):**
```typescript
// src/lib/stores/settings-store.ts (extends existing)
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      soundEnabled: true,
      defaultDifficulty: 'medium',  // ADD THIS
      theme: 'dark',
      colorBlindMode: 'none',
      setDefaultDifficulty: (difficulty) => set({ defaultDifficulty: difficulty }),  // ADD THIS
      // ... existing actions
    }),
    {
      name: 'puzzletrainer-settings',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
```

**Module Intro with Difficulty Selector (NEW PATTERN):**
```typescript
export default function TrainingModulePage({ params }: { params: { moduleId: string } }) {
  const [sessionState, setSessionState] = useState<'intro' | 'countdown' | 'exercise' | 'complete'>('intro');
  const { defaultDifficulty, setDefaultDifficulty } = useSettingsStore();
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel>(defaultDifficulty);

  const handleDifficultyChange = (difficulty: DifficultyLevel) => {
    setSelectedDifficulty(difficulty);
    setDefaultDifficulty(difficulty);  // Persist immediately
  };

  const handleStartTraining = () => {
    startSession(params.moduleId, selectedDifficulty);  // Pass to session
    setSessionState('countdown');
  };

  if (sessionState === 'intro') {
    return (
      <div className="flex flex-col items-center gap-6 p-6">
        <h1>Pattern Recognition Training</h1>
        <p>Improve your ability to recognize puzzle piece fragments...</p>
        <DifficultySelector
          selectedDifficulty={selectedDifficulty}
          onDifficultyChange={handleDifficultyChange}
        />
        <Button onClick={handleStartTraining}>Start Training</Button>
      </div>
    );
  }

  // ... rest of session states (countdown, exercise, complete)
}
```

### Structure Alignment Summary

**New Components for Story 3.7:**
```
src/components/training/
├── difficulty-selector.tsx       # 🆕 Create in 3.7
├── exercise-container.tsx        # ✅ Extend to show difficulty badge
└── session-timer.tsx             # ✅ May add difficulty badge here
```

**Extended Stores:**
```
src/lib/stores/
├── settings-store.ts             # ✅ Add defaultDifficulty field + action
└── training-store.ts             # ✅ Add difficulty field to TrainingState
```

**Modified Pages:**
```
src/app/(main)/train/[moduleId]/
└── page.tsx                      # ✅ Add DifficultySelector to module intro
```

**No Conflicts Detected:**
- Session entity already has difficulty field (no Dexie schema changes)
- Generators already accept difficulty parameter (no generator changes)
- Settings store uses persist middleware (consistent with soundEnabled, theme)
- Component follows established pattern (props interface, TypeScript, shadcn/ui)

### Project Structure Notes

**Alignment with unified project structure:**
- New component at `src/components/training/difficulty-selector.tsx` follows training component convention
- Settings store extension maintains existing persist pattern
- Module intro UI change is non-breaking (adds selector before "Start Training" button)
- Difficulty badge display uses shadcn/ui Badge component (consistent with design system)

**Detected conflicts or variances:** None

### References

- **Epics:** [docs/epics.md](../epics.md)
  - Story 3.7 requirements: lines 851-879
  - Prerequisites: Story 3.2 (Training Session Container)

- **PRD:** [docs/prd.md](../prd.md)
  - Difficulty adjustment: FR20 (line 52)
  - Training modules general: FR14-21

- **Architecture:** [docs/architecture.md](../architecture.md)
  - Settings store pattern: lines 306-347
  - Exercise generator interface: lines 62-66
  - Zustand persist middleware: lines 314-347

- **Tech Spec:** [docs/sprint-artifacts/tech-spec-epic-3.md](./tech-spec-epic-3.md)
  - Difficulty system overview: lines 25, 72
  - Session entity with difficulty field: lines 91-107
  - Exercise difficulty configs: Fragment Matching and Find the Piece generators

- **Previous Stories:**
  - [3-6-pattern-recognition-find-the-piece-exercise.md](./3-6-pattern-recognition-find-the-piece-exercise.md) - Find the Piece difficulty configs EXIST, REUSE
  - [3-5-pattern-recognition-fragment-matching-exercise.md](./3-5-pattern-recognition-fragment-matching-exercise.md) - Fragment Matching difficulty configs EXIST, REUSE
  - [3-2-training-session-container-flow.md](./3-2-training-session-container-flow.md) - Module intro screen, session state machine
  - [3-4-session-completion-scoring.md](./3-4-session-completion-scoring.md) - Session entity structure, Dexie persistence

## Dev Agent Record

### Context Reference

- docs/sprint-artifacts/3-7-difficulty-adjustment-system.context.xml (generated 2026-01-04)

### Agent Model Used

Claude Sonnet 4.5 (claude-sonnet-4-5-20250929)

### Debug Log References

Implementation completed using TDD RED-GREEN-REFACTOR approach:
- Started with unit tests for DifficultySelector component (RED)
- Implemented component to pass tests (GREEN)
- All existing stores (settingsStore, trainingStore) already had difficulty support
- Exercise generators already accepted difficulty parameter
- Integrated DifficultySelector into module intro page
- Added difficulty badge to SessionTimer component
- Created comprehensive test suite (unit, integration, E2E)

### Completion Notes List

- **Component Created:** DifficultySelector component with 3 difficulty levels (Easy, Medium, Hard)
- **Store Integration:** settingsStore already had defaultDifficulty with persist middleware
- **Session Tracking:** trainingStore already tracked difficulty in activeSession
- **Exercise Integration:** Both generators (Fragment Matching, Find the Piece) already respect difficulty
- **UI Updates:** Module intro displays selector with descriptive text, difficulty badge shown during session
- **Testing:** 8 unit tests (DifficultySelector), 6 unit tests (SessionTimer badge), 6 integration tests (settings persistence), 7 E2E tests (full flow)
- **TypeScript:** Strict mode passes with 0 errors
- **Production Build:** Succeeds with no warnings

### File List

**New Files Created:**
- src/components/training/difficulty-selector.tsx
- tests/unit/components/training/difficulty-selector.test.tsx
- tests/unit/components/training/session-timer-difficulty.test.tsx
- tests/unit/stores/settings-store-difficulty.test.ts
- tests/e2e/3-7-difficulty-adjustment.spec.ts

**Files Modified:**
- src/components/training/session-timer.tsx (added difficulty badge)
- src/components/training/exercise-container.tsx (pass difficulty to timer)
- src/app/(main)/train/[moduleId]/page.tsx (integrated DifficultySelector)

**Files Verified (Already Complete):**
- src/lib/stores/settings-store.ts (defaultDifficulty already exists)
- src/lib/stores/training-store.ts (difficulty tracking already exists)
- src/lib/exercises/pattern-recognition/generator.ts (difficulty configs already exist)

