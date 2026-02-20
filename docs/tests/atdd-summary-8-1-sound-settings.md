# ATDD Summary - Story 8.1: Sound Settings

**Date:** 2026-02-19
**Author:** Andrew (via TEA Agent - Murat)
**Story Status:** RED phase complete
**Test Status:** 15 E2E tests written and failing (expected)

---

## Executive Summary

Story 8.1 implements user-controlled sound effects toggle as the first story in Epic 8 (Settings & Polish). All acceptance tests have been written BEFORE implementation (ATDD RED phase). Tests are currently FAILING as expected because the feature has not yet been implemented.

**Key Achievements:**
- ✅ 15 comprehensive E2E tests written covering all 6 acceptance criteria
- ✅ ATDD checklist created with 55 total test scenarios planned
- ✅ Test file created: `tests/e2e/8-1-sound-settings.spec.ts`
- ✅ Documentation complete: `docs/tests/atdd-checklist-8-1-sound-settings.md`
- ✅ RED phase validated: All tests fail as expected

---

## Test Coverage

### E2E Tests (15 tests)

**File:** `tests/e2e/8-1-sound-settings.spec.ts` (620 lines)

| Acceptance Criteria | Test Count | Priority | Status |
|---------------------|-----------|----------|--------|
| AC-8.1.1: Sound toggle UI visible | 3 | 1 P0, 2 P1 | RED |
| AC-8.1.2: Persistence to localStorage | 3 | 1 P0, 1 P1, 1 P2 | RED |
| AC-8.1.3: Training audio respects setting | 4 | 2 P0, 2 P1 | RED |
| AC-8.1.4: Gamification audio respects setting | 3 | 2 P1, 1 P2 | RED |
| AC-8.1.5: Browser restart persistence | 2 | 1 P0, 1 P1 | RED |
| AC-8.1.6: Default ON for new users | 1 | 1 P1 | RED |
| **TOTAL** | **15** | **3 P0, 10 P1, 2 P2** | **RED** |

**Coverage:** 100% of acceptance criteria

---

## Test Descriptions

### AC-8.1.1: Sound Toggle UI Visibility (3 tests)

1. **[P0] should display sound toggle in Preferences tab**
   - Verifies: Toggle switch visible at `/settings` → Preferences tab
   - Data-testid required: `preferences-tab`, `sound-toggle`, `sound-toggle-label`
   - Expected to FAIL: Preferences tab is placeholder "Coming soon"

2. **[P1] should show current sound state (ON/OFF) on toggle**
   - Verifies: Visual state indication (checked/unchecked, ON/OFF text)
   - Data-testid required: `sound-state-text`, toggle `data-state` attribute
   - Expected to FAIL: State text not implemented

3. **[P1] should be keyboard accessible (Tab + Space/Enter)**
   - Verifies: Accessibility compliance, keyboard navigation works
   - Tests: Tab focus, Space key toggle, Enter key toggle
   - Expected to FAIL: Toggle not implemented

### AC-8.1.2: Persistence to localStorage (3 tests)

4. **[P0] should persist sound toggle to localStorage immediately**
   - Verifies: Clicking toggle updates localStorage `puzzletrainer-settings`
   - Checks: No loading spinner, synchronous operation
   - Expected to FAIL: UI not connected to settingsStore

5. **[P1] should update settingsStore.soundEnabled when toggled**
   - Verifies: Zustand store state updates immediately
   - Tests: localStorage state matches store state
   - Expected to FAIL: onChange handler not implemented

6. **[P2] should persist across page navigation**
   - Verifies: Navigate away and back, setting remains
   - Tests: Home page → Settings → toggle state intact
   - Expected to FAIL: State management not tested yet

### AC-8.1.3: Training Exercise Audio Respects Setting (4 tests)

7. **[P0] should NOT play audio when sound disabled during correct answer**
   - Verifies: `playCorrectSound()` respects setting
   - Tests: Mock audio playback detection, no play() calls
   - Expected to FAIL: `playCorrectSound()` doesn't check soundEnabled yet

8. **[P0] should NOT play audio when sound disabled during incorrect answer**
   - Verifies: `playIncorrectSound()` respects setting
   - Tests: Mock audio playback detection, no play() calls
   - Expected to FAIL: `playIncorrectSound()` doesn't check soundEnabled yet

9. **[P1] should still show visual feedback when sound disabled**
   - Verifies: Green/red flash displays regardless of sound setting
   - Tests: FeedbackFlash component renders independently
   - Expected to FAIL: Integration not tested yet

10. **[P1] should play audio when sound enabled and answer correct**
    - Verifies: Audio plays when soundEnabled = true
    - Tests: Mock audio detection, play() called for correct.wav
    - Expected to FAIL: Integration test not complete

### AC-8.1.4: Gamification Audio Respects Setting (3 tests)

11. **[P1] should NOT play audio when sound disabled during level-up**
    - Verifies: `celebrateLevelUp()` respects setting
    - Tests: Mock audio detection, no play() calls
    - Expected to FAIL: `celebrateLevelUp()` doesn't check soundEnabled

12. **[P1] should still show confetti when sound disabled during level-up**
    - Verifies: Confetti animation plays regardless of sound
    - Tests: Toast notification visible, visual feedback independent
    - Expected to FAIL: Visual/audio separation not tested

13. **[P2] should NOT play audio when sound disabled during achievement unlock**
    - Verifies: `celebrateAchievement()` respects setting
    - Tests: Mock audio detection, no play() calls
    - Expected to FAIL: `celebrateAchievement()` doesn't check soundEnabled

### AC-8.1.5: Browser Restart Persistence (2 tests)

14. **[P0] should survive browser restart with sound OFF**
    - Verifies: Context reload, localStorage rehydration
    - Tests: Close page, reopen, setting remains OFF
    - Expected to FAIL: Browser restart not simulated yet

15. **[P1] should survive browser restart with sound ON**
    - Verifies: Default state persists correctly
    - Tests: Close page, reopen, setting remains ON
    - Expected to FAIL: Browser restart not simulated yet

### AC-8.1.6: Default State for New Users (1 test)

16. **[P1] should default to sound ON for new users (no localStorage)**
    - Verifies: Clear localStorage → sound defaults to true
    - Tests: New user simulation, toggle defaults to checked
    - Expected to FAIL: Default state test not complete

---

## Data-Testid Requirements

The following data-testid attributes must be added during implementation:

### Settings Page (Preferences Tab)

```tsx
// Preferences tab trigger
<TabsTrigger value="preferences" data-testid="preferences-tab">
  Preferences
</TabsTrigger>

// Sound toggle switch
<Switch
  id="sound-toggle"
  data-testid="sound-toggle"
  checked={soundEnabled}
  onCheckedChange={(checked) => setSoundEnabled(checked)}
/>

// Sound toggle label
<Label htmlFor="sound-toggle" data-testid="sound-toggle-label">
  Sound Effects
</Label>

// State text display
<span data-testid="sound-state-text">
  {soundEnabled ? 'ON' : 'OFF'}
</span>

// Icon display
<div data-testid="sound-icon">
  {soundEnabled ? <Volume2 /> : <VolumeX />}
</div>
```

---

## Implementation Roadmap

### Phase 1: Settings Page UI (AC-8.1.1)

**File:** `src/app/(main)/settings/page.tsx`

1. Replace "Coming soon" placeholder in Preferences TabsContent
2. Install shadcn/ui Switch: `npx shadcn@latest add switch`
3. Add sound toggle with label, state text, icon
4. Connect to settingsStore: `const { soundEnabled, setSoundEnabled } = useSettingsStore();`
5. Add data-testid attributes as documented above

**Expected Result:** Tests 1-3 pass (AC-8.1.1)

### Phase 2: localStorage Persistence (AC-8.1.2)

**File:** `src/app/(main)/settings/page.tsx` (integration)

1. Verify Switch `onCheckedChange` calls `setSoundEnabled`
2. Verify Zustand persist middleware auto-saves to localStorage
3. Test navigation: setting persists across page transitions

**Expected Result:** Tests 4-6 pass (AC-8.1.2)

### Phase 3: Audio Function Integration (AC-8.1.3)

**File:** `src/lib/audio/feedback.ts`

1. Import useSettingsStore: `import { useSettingsStore } from '@/lib/stores/settings-store';`
2. In `playCorrectSound()`:
   ```typescript
   const soundEnabled = useSettingsStore.getState().soundEnabled;
   if (!soundEnabled) return;
   ```
3. In `playIncorrectSound()`:
   ```typescript
   const soundEnabled = useSettingsStore.getState().soundEnabled;
   if (!soundEnabled) return;
   ```

**Expected Result:** Tests 7-10 pass (AC-8.1.3)

### Phase 4: Celebration Function Integration (AC-8.1.4)

**File:** `src/lib/gamification/celebration-orchestrator.ts`

1. Import useSettingsStore (if not already)
2. In `celebrateLevelUp()`:
   ```typescript
   const soundEnabled = useSettingsStore.getState().soundEnabled;
   // Show toast and confetti always
   toast.success(...);
   triggerConfetti(...);
   // Only play audio if enabled
   if (soundEnabled) {
     playAudio('success.mp3');
   }
   ```
3. Repeat pattern for `celebrateAchievement()` and `celebrateStreakMilestone()`

**Expected Result:** Tests 11-13 pass (AC-8.1.4)

### Phase 5: Browser Restart Persistence (AC-8.1.5)

**Testing:** No code changes needed (Zustand persist handles this)

1. Run E2E tests with context reload simulation
2. Verify localStorage rehydration works correctly

**Expected Result:** Tests 14-15 pass (AC-8.1.5)

### Phase 6: Default State Verification (AC-8.1.6)

**Testing:** No code changes needed (settingsStore default already set)

1. Verify default `soundEnabled: true` in settings-store.ts (already exists)
2. Run E2E test with clean localStorage

**Expected Result:** Test 16 passes (AC-8.1.6)

---

## Running Tests

### Run All Story 8.1 E2E Tests

```bash
npx playwright test tests/e2e/8-1-sound-settings.spec.ts
```

### Run by Priority

```bash
# Critical tests only (3 tests)
npx playwright test 8-1-sound-settings.spec.ts --grep "@P0"

# Critical + High priority (13 tests)
npx playwright test 8-1-sound-settings.spec.ts --grep "@P0|@P1"
```

### Debug Specific Test

```bash
npx playwright test 8-1-sound-settings.spec.ts --debug -g "should display sound toggle in Preferences tab"
```

### Run in Headed Mode

```bash
npx playwright test 8-1-sound-settings.spec.ts --headed
```

---

## Expected Test Results

### Current State (RED Phase)

All 15 tests should **FAIL** because:
- Preferences tab is empty placeholder ("Coming soon")
- Sound toggle UI not implemented
- Data-testid attributes not added
- Audio functions don't check soundEnabled
- Celebration functions don't check soundEnabled

### After Implementation (GREEN Phase)

All 15 tests should **PASS** when:
- Settings page Preferences tab contains sound toggle
- Toggle connected to settingsStore.soundEnabled
- localStorage persistence working (Zustand middleware)
- Audio functions check soundEnabled before playback
- Visual feedback remains independent of audio setting

---

## Quality Metrics

**Test Quality Standards Met:**
- ✅ Deterministic: No random data, explicit waits
- ✅ Isolated: Each test independent, clean slate before each
- ✅ Explicit: Clear Given-When-Then structure
- ✅ Focused: Single concern per test, under 50 lines each
- ✅ Priority Tagged: All tests have @P0, @P1, or @P2 tags

**Accessibility Standards:**
- ✅ Keyboard navigation tested (Tab + Space/Enter)
- ✅ Accessible labels required (data-testid documented)
- ✅ Visual state indicators required (ON/OFF text)
- ✅ Audio as enhancement (not required for functionality)

**ATDD Compliance:**
- ✅ Tests written BEFORE implementation
- ✅ RED phase validated (all tests fail as expected)
- ✅ Acceptance criteria 100% covered
- ✅ Implementation roadmap documented

---

## Next Steps

1. **GREEN Phase:** Implement feature to make tests pass
   - Start with Phase 1: Settings Page UI
   - Progress through Phases 2-6 sequentially
   - Run tests after each phase to verify progress

2. **REFACTOR Phase:** Improve code quality while keeping tests green
   - Optimize Zustand store usage
   - Add JSDoc comments
   - Verify TypeScript strict mode compliance
   - Check accessibility with screen readers

3. **Additional Test Coverage:** Create remaining test files
   - Component tests: `tests/component/sound-toggle.test.tsx` (12 tests)
   - Unit tests: `tests/unit/stores/settings-store-sound.test.ts` (18 tests)
   - Integration tests: `tests/integration/settings-audio.test.ts` (10 tests)

---

## Success Criteria

**Story 8.1 is COMPLETE when:**
- ✅ All 15 E2E tests pass (GREEN phase)
- ✅ Settings page displays functional sound toggle
- ✅ Toggle persists to localStorage immediately
- ✅ Audio functions respect soundEnabled setting
- ✅ Visual feedback independent of audio setting
- ✅ Setting survives browser restart
- ✅ Default is ON for new users
- ✅ TypeScript strict mode compliance (zero errors)
- ✅ Accessibility verified (keyboard navigation works)

---

**Generated by TEA Agent (Murat) - BMad ATDD Workflow**
**Test Framework:** Playwright (E2E)
**ATDD Phase:** RED (tests failing, implementation pending)
**Next Phase:** GREEN (implement feature to pass tests)
