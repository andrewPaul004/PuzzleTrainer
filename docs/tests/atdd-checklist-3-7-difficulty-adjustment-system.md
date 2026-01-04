# ATDD Checklist: Story 3.7 - Difficulty Adjustment System

**Story:** 3.7 - Difficulty Adjustment System
**Status:** RED Phase (Tests written, implementation pending)
**Generated:** 2026-01-04
**Test Framework:** Playwright (E2E), Vitest (Unit/Integration/Component)

---

## Test Summary

| Test Level | Test Count | Priority Distribution | Status |
|------------|------------|-----------------------|--------|
| **E2E Tests** | 17 tests | 3 P0, 8 P1, 4 P2, 2 P3 | ❌ RED (Not implemented) |
| **Unit Tests** | 18 tests | 14 P1, 4 P2 | ❌ RED (Not implemented) |
| **Integration Tests** | 13 tests | 8 P1, 5 P2 | ❌ RED (Not implemented) |
| **Component Tests** | 12 tests | 9 P1, 3 P2 | ❌ RED (Not implemented) |
| **TOTAL** | **60 tests** | 3 P0, 39 P1, 16 P2, 2 P3 | ❌ RED |

---

## Acceptance Criteria Coverage

| AC | Description | E2E | Unit | Integration | Component | Status |
|----|-------------|-----|------|-------------|-----------|--------|
| **AC1** | Difficulty selector with three options on module intro | ✅ 2 tests | ✅ 3 tests | - | ✅ 1 test | ❌ RED |
| **AC2** | Exercises adjust parameters (time, complexity) | ✅ 5 tests | - | - | - | ❌ RED |
| **AC3** | Difficulty preference persists to settingsStore | ✅ 2 tests | - | ✅ 5 tests | ✅ 2 tests | ❌ RED |
| **AC4** | Difficulty badge displayed during session | ✅ 3 tests | - | - | - | ❌ RED |
| **AC5** | Can change difficulty between sessions | ✅ 2 tests | - | - | ✅ 1 test | ❌ RED |
| **AC6** | Module intro pre-selects saved difficulty | ✅ 1 test | - | ✅ 1 test | ✅ 2 tests | ❌ RED |
| **AC7** | Defaults to "Medium" when no preference | ✅ 1 test | - | ✅ 1 test | ✅ 1 test | ❌ RED |
| **AC8** | All generators respect difficulty | ✅ 5 tests | - | - | - | ❌ RED |

**Coverage:** 100% - All 8 acceptance criteria have test coverage

---

## E2E Tests (17 tests)

**File:** `tests/e2e/3-7-difficulty-adjustment.spec.ts`

### AC1: Difficulty Selector on Module Intro Screen (2 tests)

- [P1] ❌ should display difficulty selector with three options on module intro screen
- [P2] ❌ should show descriptive labels for each difficulty level

### AC6 & AC7: Default Difficulty Selection (2 tests)

- [P0] ❌ should default to "Medium" difficulty when no preference saved
- [P1] ❌ should pre-select saved default difficulty from settingsStore

### AC3: Difficulty Preference Persistence (2 tests)

- [P0] ❌ should persist difficulty selection to settingsStore and localStorage
- [P1] ❌ should maintain difficulty preference across page refreshes

### AC4: Difficulty Badge During Active Session (3 tests)

- [P1] ❌ should display difficulty badge during active training session
- [P2] ❌ should use appropriate badge color for each difficulty level
- [P3] ❌ should include accessibility label on difficulty badge

### AC5: Change Difficulty Between Sessions (2 tests)

- [P1] ❌ should allow changing difficulty after completing a session
- [P2] ❌ should not allow changing difficulty during active session

### AC2 & AC8: Exercise Parameters Adjust Based on Difficulty (5 tests)

- [P1] ❌ should use longer time limits for Easy difficulty (Fragment Matching)
- [P1] ❌ should use shorter time limits for Hard difficulty (Find the Piece)
- [P1] ❌ should adjust visual complexity for Easy difficulty (Find the Piece)
- [P1] ❌ should adjust visual complexity for Hard difficulty (Find the Piece)
- [P2] ❌ should adjust Fragment Matching options count based on difficulty

### UI/UX and Accessibility (2 tests)

- [P3] ❌ should support keyboard navigation for difficulty selector
- [P2] ❌ should provide visual feedback when difficulty changes

### Integration with Training Flow (1 test)

- [P0] ❌ should pass selected difficulty to training session

---

## Unit Tests (18 tests)

**File:** `tests/unit/components/training/difficulty-selector.test.tsx`

### Core Rendering (3 tests)

- [P1] ❌ should render three difficulty buttons
- [P1] ❌ should display labels for each difficulty level
- [P1] ❌ should display descriptive text for each difficulty level

### Selection and Highlighting (3 tests)

- [P1] ❌ should highlight the selected difficulty button (Easy)
- [P1] ❌ should highlight the selected difficulty button (Medium)
- [P1] ❌ should highlight the selected difficulty button (Hard)

### Click Interactions (4 tests)

- [P1] ❌ should call onDifficultyChange when Easy button is clicked
- [P1] ❌ should call onDifficultyChange when Medium button is clicked
- [P1] ❌ should call onDifficultyChange when Hard button is clicked
- [P1] ❌ should allow clicking same difficulty button (idempotent)

### Keyboard Accessibility (3 tests)

- [P2] ❌ should support keyboard navigation with Enter key
- [P2] ❌ should support keyboard navigation with Space key
- [P2] ❌ should have proper tab order for all difficulty buttons

### Styling and Visual States (2 tests)

- [P2] ❌ should apply primary color styling to selected button
- [P2] ❌ should accept optional className prop for layout flexibility

### Component Props Interface (1 test)

- [P1] ❌ should accept all valid difficulty levels as selectedDifficulty

---

## Integration Tests (13 tests)

**File:** `tests/integration/settings-store-difficulty.test.ts`

### Initial State and Defaults (2 tests)

- [P1] ❌ should initialize with defaultDifficulty="medium" on first load
- [P1] ❌ should have setDefaultDifficulty action available

### Difficulty Selection and Persistence (4 tests)

- [P1] ❌ should update defaultDifficulty when setDefaultDifficulty is called
- [P1] ❌ should persist difficulty to localStorage immediately when changed
- [P1] ❌ should persist difficulty to localStorage when changed to "hard"
- [P1] ❌ should allow changing difficulty multiple times and persist each change

### Reading Persisted State (2 tests)

- [P1] ❌ should read persisted difficulty from localStorage on subsequent loads
- [P1] ❌ should maintain difficulty preference across simulated page reloads

### Edge Cases and Validation (2 tests)

- [P2] ❌ should handle setting difficulty to same value (idempotent)
- [P2] ❌ should not interfere with other settings when changing difficulty
- [P2] ❌ should preserve difficulty when other settings are changed

### localStorage Sync Validation (3 tests)

- [P2] ❌ should use correct localStorage key "puzzletrainer-settings"
- [P2] ❌ should store settings in correct JSON structure for persist middleware
- [P2] ❌ should include all expected settings fields in persisted state

---

## Component Tests (12 tests)

**File:** `tests/component/module-intro-difficulty.test.tsx`

### Display and Initial State (4 tests)

- [P1] ❌ should display DifficultySelector on module intro screen
- [P1] ❌ should pre-select Medium difficulty when no preference is saved
- [P1] ❌ should pre-select saved difficulty from settingsStore
- [P1] ❌ should pre-select "Hard" difficulty when saved in settingsStore

### Difficulty Selection and Store Updates (3 tests)

- [P1] ❌ should update settingsStore when difficulty is changed to Easy
- [P1] ❌ should update settingsStore when difficulty is changed to Hard
- [P1] ❌ should persist difficulty change to localStorage immediately

### Start Training Integration (3 tests)

- [P1] ❌ should pass selected difficulty to startSession when Start Training is clicked
- [P1] ❌ should pass Easy difficulty to session when selected
- [P1] ❌ should use default Medium difficulty if user starts without changing

### State Synchronization (2 tests)

- [P2] ❌ should maintain selected difficulty when component re-renders
- [P2] ❌ should reflect settingsStore changes in UI immediately

### Edge Cases (2 tests)

- [P2] ❌ should handle clicking same difficulty button (idempotent)
- [P2] ❌ should allow changing difficulty multiple times before starting

---

## ATDD Workflow Progress

### Phase 1: RED ✅ COMPLETE

**Goal:** Write comprehensive failing tests that define acceptance criteria

- ✅ E2E tests written (17 tests covering all ACs)
- ✅ Unit tests written (18 tests for DifficultySelector component)
- ✅ Integration tests written (13 tests for settings store persistence)
- ✅ Component tests written (12 tests for module intro integration)
- ✅ All tests are failing (components/features not yet implemented)
- ✅ Test coverage: 100% of acceptance criteria
- ✅ ATDD checklist created

**Next Phase:** GREEN (Implement features to make tests pass)

### Phase 2: GREEN ⏳ PENDING

**Goal:** Implement minimum code to make all tests pass

**Tasks:**
1. Create `DifficultySelector` component (`src/components/training/difficulty-selector.tsx`)
2. Integrate `DifficultySelector` into module intro screen
3. Add difficulty badge to `SessionTimer` or `ExerciseContainer`
4. Verify settings store difficulty persistence (already implemented)
5. Verify training store difficulty tracking (already implemented)
6. Run tests and iterate until all pass

**Definition of Done:**
- All 60 tests pass (GREEN)
- No TypeScript errors
- No linting errors
- All acceptance criteria validated

### Phase 3: REFACTOR ⏳ PENDING

**Goal:** Improve code quality while keeping tests green

**Focus Areas:**
- Component structure and reusability
- Performance optimization (memoization if needed)
- Accessibility enhancements
- Code documentation
- Remove duplication

---

## Running Tests

### Run All Story 3.7 Tests

```bash
# E2E tests
npx playwright test tests/e2e/3-7-difficulty-adjustment.spec.ts

# Unit tests
npm run test -- tests/unit/components/training/difficulty-selector.test.tsx

# Integration tests
npm run test -- tests/integration/settings-store-difficulty.test.ts

# Component tests
npm run test -- tests/component/module-intro-difficulty.test.tsx

# Run all Story 3.7 tests
npx playwright test 3-7-difficulty-adjustment.spec.ts
npm run test -- difficulty
```

### Run by Priority

```bash
# P0 + P1 tests only (critical path)
npx playwright test 3-7-difficulty-adjustment.spec.ts --grep "@P0|@P1"

# All tests (full regression)
npx playwright test 3-7-difficulty-adjustment.spec.ts
npm run test -- difficulty
```

### Debug Specific Test

```bash
# E2E debug mode
npx playwright test 3-7-difficulty-adjustment.spec.ts --debug -g "should default to Medium"

# Unit/Component watch mode
npm run test:watch -- difficulty-selector.test.tsx
```

---

## Test Quality Standards

### ✅ Tests Follow BMad Best Practices

- **Deterministic:** No random data, explicit waits, controlled state
- **Isolated:** Clean localStorage before each test, no shared state
- **Explicit:** Clear Given-When-Then structure, visible assertions
- **Focused:** Tests grouped by AC, single responsibility per test
- **Maintainable:** Descriptive names, priority tags, consistent patterns

### ✅ Accessibility Coverage

- Keyboard navigation (Tab, Enter, Space)
- ARIA labels on difficulty badge
- Screen reader support via data-testid and semantic HTML

### ✅ Priority Distribution

- **P0 (Critical):** 3 tests - Default behavior, persistence, core flow
- **P1 (High):** 39 tests - All acceptance criteria coverage
- **P2 (Medium):** 16 tests - Edge cases, visual validation
- **P3 (Low):** 2 tests - Keyboard navigation, accessibility

---

## Dependencies

### Required Components (Not Yet Implemented)

- `src/components/training/difficulty-selector.tsx` - NEW
- Badge component integration in `SessionTimer` or `ExerciseContainer` - MODIFY

### Existing Components (Already Implemented)

- ✅ `src/lib/stores/settings-store.ts` - defaultDifficulty field exists
- ✅ `src/lib/stores/training-store.ts` - difficulty field exists
- ✅ `src/lib/exercises/pattern-recognition/generator.ts` - difficulty configs exist
- ✅ `src/app/(main)/train/[moduleId]/page.tsx` - module intro screen exists

### Test Infrastructure

- ✅ Playwright configured
- ✅ Vitest configured
- ✅ Testing Library installed
- ✅ BMad test patterns established

---

## Notes

### Implementation Guidance

**DifficultySelector Component Pattern:**
```typescript
export interface DifficultySelectorProps {
  selectedDifficulty: 'easy' | 'medium' | 'hard';
  onDifficultyChange: (difficulty: 'easy' | 'medium' | 'hard') => void;
  className?: string;
}
```

**Module Intro Integration:**
- Read `defaultDifficulty` from `useSettingsStore()`
- Initialize local state with `defaultDifficulty || 'medium'`
- On difficulty change: Update local state AND call `setDefaultDifficulty()`
- Pass `selectedDifficulty` to `startSession(moduleId, difficulty)`

**Difficulty Badge:**
- Display in `SessionTimer` or `ExerciseContainer` header
- Use shadcn/ui Badge component
- Variants: Easy (success/green), Medium (warning/yellow), Hard (destructive/red)
- Include aria-label: "Training difficulty: [Easy/Medium/Hard]"

### Architectural Alignment

- ✅ Difficulty system already exists in generators (Story 3.5, 3.6)
- ✅ Stores already support difficulty (settingsStore, trainingStore)
- ✅ Session entity includes difficulty field
- ✅ This story COMPLETES the difficulty system by adding UI controls

**No breaking changes expected** - This is purely additive (new component + UI integration)

---

**Generated by BMad TEA Agent**
Following ATDD workflow: RED → GREEN → REFACTOR
