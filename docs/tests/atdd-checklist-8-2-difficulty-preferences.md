# ATDD Checklist: Story 8.2 - Difficulty Preferences

**Story:** As a user, I want to set my preferred default difficulty level for training sessions, so that training modules start at my skill level without manual selection every time.

**Status:** RED (Tests written, implementation pending)

**Test File:** `tests/e2e/8-2-difficulty-preferences.spec.ts`

---

## Acceptance Criteria Test Coverage

### AC-8.2.1: Difficulty Selector UI Visibility ✅
**Priority:** P0
**Requirement:** Difficulty selector (Easy/Medium/Hard) visible in Settings page (Preferences tab)

**Test Scenarios:**
- [P0] ✅ Should display difficulty selector with three options in Preferences tab
- [P1] ✅ Should highlight current default difficulty selection
- [P1] ✅ Should be keyboard accessible (Tab + Arrow keys + Enter)

**Implementation Checklist:**
- [ ] Create `DifficultySelector` component (`src/components/settings/difficulty-selector.tsx`)
- [ ] Install shadcn/ui Select component (`npx shadcn@latest add select`)
- [ ] Add difficulty selector to Settings page Preferences tab
- [ ] Implement keyboard accessibility (native Select component provides this)
- [ ] Add test IDs: `difficulty-selector`, `difficulty-selector-label`

---

### AC-8.2.2: Persistence to localStorage ✅
**Priority:** P0
**Requirement:** Selection persists immediately to localStorage via settingsStore

**Test Scenarios:**
- [P0] ✅ Should persist difficulty selection to localStorage immediately
- [P0] ✅ Should update settingsStore.defaultDifficulty when selection changes
- [P2] ✅ Should persist across page navigation

**Implementation Checklist:**
- [ ] Extend `settingsStore` with `defaultDifficulty: 'easy' | 'medium' | 'hard'` field
- [ ] Add `setDefaultDifficulty` action to store
- [ ] Verify persist middleware includes defaultDifficulty field
- [ ] Test localStorage updates synchronously (no loading spinner)
- [ ] Verify persistence across page reloads

---

### AC-8.2.3: Training Sessions Start with Default Difficulty ✅
**Priority:** P0
**Requirement:** New training sessions start with default difficulty

**Test Scenarios:**
- [P0] ✅ Should start training session with default difficulty
- [P1] ✅ Should generate exercises with default difficulty parameters
- [P1] ✅ Should not require difficulty selection on session start

**Implementation Checklist:**
- [ ] Update training session initialization to read `defaultDifficulty` from settingsStore
- [ ] Pass defaultDifficulty to `startSession()` or session initialization function
- [ ] Verify exercise generators receive difficulty parameter
- [ ] Test that sessions start seamlessly with default (no required selection)
- [ ] Add test ID: `session-difficulty-indicator` (optional, for debugging)
- [ ] Add test helper: `window.__TEST_SESSION_DIFFICULTY__` (optional, for E2E testing)

---

### AC-8.2.4: Per-Session Override on Module Intro ✅
**Priority:** P1
**Requirement:** User can override per-session on module intro screen

**Test Scenarios:**
- [P1] ✅ Should allow difficulty override on module intro screen
- [P0] ✅ Should NOT persist per-session override to settings

**Implementation Checklist:**
- [ ] Create or extend module intro component (`src/components/training/module-intro.tsx`)
- [ ] Add difficulty selector to intro screen (reuse DifficultySelector or inline)
- [ ] Pre-populate selector with defaultDifficulty from settingsStore
- [ ] Store selected difficulty in component state (NOT settingsStore)
- [ ] Pass selected difficulty to session initialization on Start
- [ ] Test that override does NOT persist to settings
- [ ] Add test IDs: `intro-difficulty-selector`, `start-session-button`

---

### AC-8.2.5: Current Default Shown on Module Intro ✅
**Priority:** P1
**Requirement:** Current default shown on training module intro

**Test Scenarios:**
- [P1] ✅ Should display current default difficulty on module intro
- [P1] ✅ Should pre-populate intro selector with default difficulty
- [P2] ✅ Should indicate difficulty is changeable on module intro

**Implementation Checklist:**
- [ ] Display default difficulty indicator on module intro (e.g., "Default: Medium")
- [ ] Pre-populate intro selector with defaultDifficulty value
- [ ] Add help text indicating difficulty is changeable for this session only
- [ ] Add test ID: `default-difficulty-indicator`

---

### AC-8.2.6: Default is Medium for New Users ✅
**Priority:** P1
**Requirement:** Default is "Medium" for new users

**Test Scenarios:**
- [P1] ✅ Should default to Medium difficulty for new users
- [P1] ✅ Should allow new users to start training with default Medium

**Implementation Checklist:**
- [ ] Set default value in settingsStore: `defaultDifficulty: 'medium'`
- [ ] Test new user flow (no localStorage) defaults to Medium
- [ ] Verify training sessions work immediately for new users
- [ ] Test localStorage initialization creates defaultDifficulty: 'medium'

---

## Test Execution Summary

### Test Counts
- **Total Scenarios:** 13
- **Priority Distribution:**
  - [P0] Critical: 6 tests
  - [P1] High: 5 tests
  - [P2] Medium: 2 tests

### ATDD Workflow Status

#### Phase 1: RED (Write Failing Tests) ✅
- [x] E2E test file created: `tests/e2e/8-2-difficulty-preferences.spec.ts`
- [x] All 13 test scenarios written
- [x] Tests use existing patterns from Story 8.1
- [x] Tests verified to fail (implementation not yet done)

#### Phase 2: GREEN (Implement to Pass Tests) ⏳
- [ ] Extend settingsStore with defaultDifficulty field
- [ ] Create DifficultySelector component
- [ ] Integrate selector into Settings page
- [ ] Update training session initialization
- [ ] Create/extend module intro component
- [ ] Verify all tests pass

#### Phase 3: REFACTOR (Optimize Code) ⏳
- [ ] Refactor duplicated selector logic if needed
- [ ] Optimize localStorage read/write patterns
- [ ] Add inline comments and documentation
- [ ] Review accessibility compliance

---

## Integration Points

### Files to Create
- `src/components/settings/difficulty-selector.tsx` - Reusable difficulty selector component

### Files to Modify
- `src/lib/stores/settings-store.ts` - Add defaultDifficulty field and action
- `src/app/(main)/settings/page.tsx` - Add difficulty selector to Preferences tab
- `src/app/(main)/train/[moduleId]/page.tsx` - Read defaultDifficulty on session init
- `src/components/training/module-intro.tsx` - Add difficulty override capability (may need to create)

### Dependencies
- shadcn/ui Select component (install: `npx shadcn@latest add select`)
- Existing settingsStore from Story 1.5 and 8.1
- Training session flow from Story 3.2

---

## Test Data & Fixtures

### Using Existing Fixtures
- **auth.fixture.ts**: Provides authenticated user for all tests
- Tests use standard localStorage manipulation for settings testing

### Test IDs Required
```typescript
// Settings page
'preferences-tab'
'difficulty-selector'
'difficulty-selector-label'

// Module intro
'intro-difficulty-selector'
'default-difficulty-indicator'
'start-session-button'

// Session (optional, for debugging)
'session-difficulty-indicator'
```

### Test Helpers (Optional)
```typescript
// Expose session difficulty for E2E testing
window.__TEST_SESSION_DIFFICULTY__ = 'easy' | 'medium' | 'hard'
```

---

## Notes

### Key Differences from Story 8.1
- **Integration with Training Flow**: Tests verify interaction between settings and training sessions
- **Per-Session Override**: Tests verify override does NOT persist (unique to difficulty preferences)
- **Module Intro Screen**: New component/screen that displays and allows difficulty override
- **Default Value**: Tests verify 'medium' default for new users (8.1 had 'true' for soundEnabled)

### Test Patterns Followed
- Same structure as `8-1-sound-settings.spec.ts`
- Uses `auth.fixture.ts` for authenticated user setup
- Tests localStorage persistence via Zustand persist middleware
- Priority tags: [P0], [P1], [P2] for risk-based execution
- Organized by acceptance criteria with clear Given/When/Then structure

### Risk Areas
- **Integration with Training**: AC-8.2.3 and AC-8.2.4 test complex integration between settings and training flow
- **Per-Session Override**: AC-8.2.4 ensures override doesn't persist (requires careful state management)
- **New User Experience**: AC-8.2.6 verifies graceful defaults for first-time users

---

## Completion Criteria

Story 8.2 is complete when:
- [ ] All 13 E2E tests pass (GREEN phase)
- [ ] Code is refactored and documented (REFACTOR phase)
- [ ] Manual testing confirms expected behavior
- [ ] Test coverage summary updated in `docs/tests/test-automation-summary.md`
- [ ] Story marked as DONE in `docs/sprint-artifacts/8-2-difficulty-preferences.md`

---

**Generated:** 2026-02-19
**Story:** 8.2 - Difficulty Preferences
**Framework:** ATDD (Acceptance Test-Driven Development)
**Test Tool:** Playwright E2E Testing
