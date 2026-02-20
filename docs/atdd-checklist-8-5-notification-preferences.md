# ATDD Checklist - Story 8.5: Notification Preferences

**Story:** As a user who wants control over app notifications, I want to customize in-app toast notifications and future push notification settings, so that I receive only the notifications I want without being overwhelmed or distracted during training.

**Status:** RED (Tests written, implementation pending)

---

## Acceptance Criteria Breakdown

### AC-8.5.1: In-App Toast Toggle Visible in Settings

**Priority:** P0 (Critical - Core functionality)

**Given:** I navigate to `/settings`
**When:** I view the "Preferences" tab
**Then:**
- I see a "Notifications" section
- I see a toggle labeled "In-App Notifications" with description
- The toggle shows current state (ON by default)
- I can toggle it ON/OFF with immediate effect
- The toggle is keyboard accessible

**Test Scenarios:**

- [ ] **[P0]** Notifications section is visible in Preferences tab
  - Navigate to `/settings`
  - Click Preferences tab
  - Verify "Notifications" section heading visible
  - Verify section appears after Theme section

- [ ] **[P0]** In-App Notifications toggle renders with correct label
  - Navigate to Settings → Preferences
  - Verify toggle labeled "In-App Notifications"
  - Verify descriptive text explaining what it controls
  - Verify toggle has data-testid="in-app-toasts-toggle"

- [ ] **[P0]** Toggle shows current state (default ON)
  - Fresh user (no localStorage)
  - Navigate to Settings → Preferences → Notifications
  - Verify toggle is in ON state
  - Verify visual indicator shows enabled

- [ ] **[P0]** Toggle can be switched OFF with immediate effect
  - Navigate to Settings → Preferences → Notifications
  - Click In-App Notifications toggle to OFF
  - Verify toggle state changes to OFF immediately
  - Verify settingsStore.inAppToastsEnabled = false

- [ ] **[P1]** Toggle can be switched ON with immediate effect
  - Set toggle to OFF
  - Click toggle to ON
  - Verify toggle state changes to ON immediately
  - Verify settingsStore.inAppToastsEnabled = true

- [ ] **[P1]** Toggle is keyboard accessible
  - Navigate to Settings → Preferences → Notifications
  - Tab to In-App Notifications toggle
  - Press Space or Enter key
  - Verify toggle state changes
  - Verify focus visible on toggle

---

### AC-8.5.2: Toasts Respect inAppToastsEnabled Setting

**Priority:** P0 (Critical - Core functionality)

**Given:** I have set inAppToastsEnabled to false in settings
**When:** A toast notification is triggered (e.g., achievement unlock, level-up, session complete)
**Then:**
- The toast does NOT appear
- No visual toast notification is shown
- When I set inAppToastsEnabled to true, toast notifications appear normally

**Test Scenarios:**

- [ ] **[P0]** Toast does not appear when inAppToastsEnabled is false
  - Disable In-App Notifications in Settings
  - Trigger a toast (e.g., complete a session)
  - Verify no toast notification appears on screen
  - Verify DOM has no toast elements

- [ ] **[P0]** Achievement unlock toasts respect setting
  - Disable In-App Notifications
  - Trigger achievement unlock (from Epic 7)
  - Verify achievement unlocked but no toast shown
  - Enable In-App Notifications
  - Trigger another achievement
  - Verify toast appears

- [ ] **[P0]** Level-up toasts respect setting
  - Disable In-App Notifications
  - Trigger level-up event (from Epic 7)
  - Verify level increased but no toast shown
  - Enable In-App Notifications
  - Trigger another level-up
  - Verify toast appears

- [ ] **[P1]** Session complete toasts respect setting
  - Disable In-App Notifications
  - Complete a training session
  - Verify session recorded but no toast shown
  - Enable In-App Notifications
  - Complete another session
  - Verify toast appears with XP/score

- [ ] **[P1]** Streak milestone toasts respect setting
  - Disable In-App Notifications
  - Trigger streak milestone (from Epic 7)
  - Verify streak updated but no toast shown
  - Enable In-App Notifications
  - Trigger another milestone
  - Verify toast appears

- [ ] **[P2]** Daily challenge toasts respect setting
  - Disable In-App Notifications
  - Complete daily challenge
  - Verify challenge complete but no toast shown
  - Enable In-App Notifications
  - Complete another challenge
  - Verify toast appears

- [ ] **[P2]** Error toasts respect setting
  - Disable In-App Notifications
  - Trigger error condition
  - Verify error handled but no toast shown
  - (Note: Critical errors may bypass this - to be determined)

---

### AC-8.5.3: Push Notification Toggle Visible (For Future Use)

**Priority:** P1 (High - UI preparation)

**Given:** I navigate to Settings > Preferences > Notifications
**When:** I view the section
**Then:**
- I see a toggle labeled "Push Notifications (Coming Soon)"
- The toggle is initially disabled/grayed out
- A description indicates this feature is not yet available
- The setting persists but has no current effect

**Test Scenarios:**

- [ ] **[P1]** Push Notifications toggle is visible
  - Navigate to Settings → Preferences → Notifications
  - Verify toggle labeled "Push Notifications (Coming Soon)"
  - Verify toggle appears below In-App Notifications toggle

- [ ] **[P1]** Push toggle is disabled/grayed out
  - Navigate to Settings → Preferences → Notifications
  - Verify Push Notifications toggle has disabled attribute
  - Verify visual styling indicates disabled state
  - Verify toggle cannot be clicked

- [ ] **[P1]** Description indicates feature not yet available
  - Navigate to Settings → Preferences → Notifications
  - Verify description text: "Push notifications will be available when PWA backend is implemented"
  - Verify "(Coming Soon)" label visible

- [ ] **[P2]** Setting persists but has no effect
  - Verify settingsStore.pushNotificationsEnabled field exists
  - Verify default value is false
  - Verify value can be set programmatically (for future)
  - Verify no side effects when value changes

---

### AC-8.5.4: Push Toggle Requests Browser Permission When Enabled

**Priority:** P1 (High - Deferred functionality)

**Given:** Push notifications are implemented in a future story
**When:** I enable the "Push Notifications" toggle
**Then:**
- The browser permission dialog appears (Notification API)
- If I grant permission, the toggle remains ON
- If I deny permission, the toggle reverts to OFF with explanation message

**Test Scenarios:**

- [ ] **[P3]** DEFERRED: Browser permission dialog appears
  - (Implementation deferred until PWA push notification backend)
  - Enable Push Notifications toggle
  - Verify Notification.requestPermission() called
  - Verify browser permission dialog appears

- [ ] **[P3]** DEFERRED: Grant permission keeps toggle ON
  - (Implementation deferred until PWA push notification backend)
  - Enable toggle → Grant permission
  - Verify toggle remains ON
  - Verify settingsStore.pushNotificationsEnabled = true

- [ ] **[P3]** DEFERRED: Deny permission reverts toggle to OFF
  - (Implementation deferred until PWA push notification backend)
  - Enable toggle → Deny permission
  - Verify toggle reverts to OFF
  - Verify explanation toast appears
  - Verify settingsStore.pushNotificationsEnabled = false

---

### AC-8.5.5: Default: In-App ON, Push OFF

**Priority:** P1 (High - Default behavior)

**Given:** I am a new user who has never visited Settings
**When:** I check settingsStore
**Then:**
- settingsStore.inAppToastsEnabled equals true (toasts enabled by default)
- settingsStore.pushNotificationsEnabled equals false (push disabled by default)

**Test Scenarios:**

- [ ] **[P0]** Fresh user has inAppToastsEnabled = true
  - Clear localStorage
  - Load app
  - Check settingsStore.inAppToastsEnabled
  - Verify value is true (default)

- [ ] **[P1]** Fresh user has pushNotificationsEnabled = false
  - Clear localStorage
  - Load app
  - Check settingsStore.pushNotificationsEnabled
  - Verify value is false (default)

- [ ] **[P1]** Defaults match story requirements
  - Verify in-app toasts ON by default (non-intrusive)
  - Verify push notifications OFF by default (explicit opt-in)

---

### AC-8.5.6: Setting Persists Across Sessions

**Priority:** P1 (High - Data persistence)

**Given:** I disable in-app toasts in Settings
**When:** I reload the browser or restart the app
**Then:**
- The setting remains OFF
- Toasts do not appear
- The toggle shows OFF state in Settings

**Test Scenarios:**

- [ ] **[P0]** Disabled in-app toasts persist after reload
  - Navigate to Settings → Preferences → Notifications
  - Disable In-App Notifications toggle
  - Reload page (hard refresh)
  - Navigate back to Settings → Preferences → Notifications
  - Verify toggle still shows OFF state
  - Trigger toast → Verify no toast appears

- [ ] **[P1]** Enabled in-app toasts persist after reload
  - Disable toggle → Reload
  - Re-enable toggle → Reload again
  - Navigate to Settings
  - Verify toggle shows ON state
  - Trigger toast → Verify toast appears

- [ ] **[P1]** Push notification setting persists after reload
  - Set pushNotificationsEnabled programmatically
  - Reload page
  - Verify settingsStore.pushNotificationsEnabled matches previous value

- [ ] **[P1]** localStorage contains notification settings
  - Change in-app toasts setting
  - Inspect localStorage key "puzzletrainer-settings"
  - Verify inAppToastsEnabled field present
  - Verify pushNotificationsEnabled field present
  - Verify values match current state

---

## Implementation Checklist

### Phase 1: Settings Store Extension

- [ ] **Task 1.1:** Add inAppToastsEnabled field to SettingsState interface
- [ ] **Task 1.2:** Add pushNotificationsEnabled field to SettingsState interface
- [ ] **Task 1.3:** Set default inAppToastsEnabled: true
- [ ] **Task 1.4:** Set default pushNotificationsEnabled: false
- [ ] **Task 1.5:** Add setInAppToastsEnabled action
- [ ] **Task 1.6:** Add setPushNotificationsEnabled action
- [ ] **Task 1.7:** Verify persist middleware includes new fields

### Phase 2: Toast Wrapper Utility

- [ ] **Task 2.1:** Create src/lib/utils/toast-wrapper.ts
- [ ] **Task 2.2:** Import toast from sonner and useSettingsStore
- [ ] **Task 2.3:** Implement showToast() function that checks inAppToastsEnabled
- [ ] **Task 2.4:** Export typed functions: success, error, info, warning
- [ ] **Task 2.5:** Match sonner toast API signature exactly

### Phase 3: Replace Direct Toast Calls

- [ ] **Task 3.1:** Search codebase for all "import { toast }" from sonner
- [ ] **Task 3.2:** Replace with "import { showToast }" from toast-wrapper
- [ ] **Task 3.3:** Update achievement unlock toasts (Epic 7)
- [ ] **Task 3.4:** Update level-up celebration toasts (Epic 7)
- [ ] **Task 3.5:** Update session complete toasts (Epic 3)
- [ ] **Task 3.6:** Update streak milestone toasts (Epic 7)
- [ ] **Task 3.7:** Update daily challenge toasts (Epic 7)
- [ ] **Task 3.8:** Update all other toast notifications

### Phase 4: Notification Toggle Component

- [ ] **Task 4.1:** Create src/components/settings/notification-toggle.tsx
- [ ] **Task 4.2:** Import Switch from shadcn/ui
- [ ] **Task 4.3:** Create InAppToastsToggle component
- [ ] **Task 4.4:** Bind to settingsStore.inAppToastsEnabled
- [ ] **Task 4.5:** Add change handler calling setInAppToastsEnabled
- [ ] **Task 4.6:** Create PushNotificationsToggle component (disabled)
- [ ] **Task 4.7:** Add "(Coming Soon)" label and disabled state

### Phase 5: Settings Page Integration

- [ ] **Task 5.1:** Open src/app/(main)/settings/page.tsx
- [ ] **Task 5.2:** Add "Notifications" section in Preferences tab
- [ ] **Task 5.3:** Place after "Appearance" section (after ThemeSwitcher)
- [ ] **Task 5.4:** Import and render InAppToastsToggle
- [ ] **Task 5.5:** Import and render PushNotificationsToggle
- [ ] **Task 5.6:** Add section heading and description
- [ ] **Task 5.7:** Add data-testid attributes for E2E testing

---

## Test Coverage Summary

### Unit Tests (Vitest)

**Settings Store Tests** (`tests/unit/stores/settings-store.test.ts`):
- [ ] Default inAppToastsEnabled is true
- [ ] Default pushNotificationsEnabled is false
- [ ] setInAppToastsEnabled updates store state
- [ ] setPushNotificationsEnabled updates store state
- [ ] Persist middleware saves notification settings
- [ ] Rehydrate from localStorage restores settings

**Toast Wrapper Tests** (`tests/unit/lib/utils/toast-wrapper.test.ts`):
- [ ] showToast calls toast() when enabled
- [ ] showToast does NOT call toast() when disabled
- [ ] showToast.success respects setting
- [ ] showToast.error respects setting
- [ ] showToast.info respects setting
- [ ] showToast.warning respects setting
- [ ] Function signature matches sonner API

### Component Tests (Vitest + Testing Library)

**Notification Toggle Tests** (`tests/component/settings/notification-toggle.test.tsx`):
- [ ] InAppToastsToggle renders with correct initial state
- [ ] Toggling calls setInAppToastsEnabled
- [ ] PushNotificationsToggle renders disabled
- [ ] Push toggle has "(Coming Soon)" label
- [ ] Toggles are keyboard accessible (tab + space/enter)

### Integration Tests

**Toast Suppression Tests** (`tests/integration/notifications/toast-suppression.test.ts`):
- [ ] Achievement unlock respects setting
- [ ] Level-up respects setting
- [ ] Session complete respects setting
- [ ] Toasts appear when enabled
- [ ] Toasts suppressed when disabled

### E2E Tests (Playwright)

**Full Flow Tests** (`tests/e2e/8-5-notification-preferences.spec.ts`):
- [ ] **[P0]** Navigate to Settings → Preferences → Notifications visible
- [ ] **[P0]** Toggle in-app toasts OFF → complete session → no toast
- [ ] **[P0]** Toggle in-app toasts ON → complete session → toast appears
- [ ] **[P0]** Reload page → setting persists
- [ ] **[P1]** Push notifications toggle visible but disabled
- [ ] **[P1]** Fresh user defaults: in-app ON, push OFF
- [ ] **[P2]** Keyboard accessibility for toggles

---

## Acceptance Criteria Traceability Matrix

| AC ID | Description | Unit Tests | Component Tests | Integration Tests | E2E Tests | Status |
|-------|-------------|------------|-----------------|-------------------|-----------|--------|
| AC-8.5.1 | In-app toast toggle visible | ✅ Store tests | ✅ Toggle tests | N/A | ✅ UI flow | RED |
| AC-8.5.2 | Toasts respect setting | ✅ Wrapper tests | N/A | ✅ Suppression tests | ✅ Session flow | RED |
| AC-8.5.3 | Push toggle visible (future) | ✅ Store tests | ✅ Toggle tests | N/A | ✅ UI flow | RED |
| AC-8.5.4 | Push toggle browser permission | N/A (deferred) | N/A (deferred) | N/A (deferred) | N/A (deferred) | DEFERRED |
| AC-8.5.5 | Default: in-app ON, push OFF | ✅ Store tests | N/A | N/A | ✅ Fresh user | RED |
| AC-8.5.6 | Setting persists | ✅ Store tests | N/A | N/A | ✅ Reload flow | RED |

---

## Definition of Done

### Code Quality
- [ ] All TypeScript strict mode errors resolved (zero errors)
- [ ] ESLint passing with no warnings
- [ ] All imports use `@/` path aliases
- [ ] Component patterns match existing settings stories (8.1-8.4)
- [ ] Toast wrapper properly typed to match sonner API

### Testing
- [ ] Unit tests passing (15+ tests for store + wrapper)
- [ ] Component tests written (jsdom failures acceptable for Radix UI)
- [ ] Integration tests passing (5+ tests for suppression)
- [ ] E2E tests passing (24+ scenarios, P0+P1 priority)
- [ ] Test coverage for all 6 acceptance criteria

### Integration
- [ ] Settings store extends correctly with notification fields
- [ ] All existing toast calls replaced with wrapper
- [ ] Notifications section added to Preferences tab
- [ ] No regressions in existing settings features
- [ ] localStorage persistence working correctly

### Production Readiness
- [ ] `npm run build` succeeds
- [ ] `npm run type-check` passes
- [ ] `npm run lint` passes
- [ ] `npm run test` passes (all unit tests)
- [ ] `npx playwright test --grep "@P0|@P1"` passes

### Documentation
- [ ] ATDD checklist complete (this file)
- [ ] E2E test file created with comprehensive scenarios
- [ ] Test automation summary updated
- [ ] Story markdown updated with completion notes

---

## Risk Assessment

### High Risk
- **Toast Wrapper Integration:** All toast calls throughout app must be replaced correctly
  - Mitigation: Comprehensive search/replace + integration tests
  - Verify: Run full E2E suite to catch any missed toasts

### Medium Risk
- **Zustand Persist Middleware:** New fields must persist correctly
  - Mitigation: Unit tests for localStorage sync
  - Verify: E2E tests with page reload

### Low Risk
- **Push Notifications Toggle:** Disabled state, no implementation needed yet
  - Mitigation: Clear "(Coming Soon)" labeling
  - Verify: Visual confirmation in E2E tests

---

## Dependencies

### Upstream (Must Complete First)
- ✅ Story 1.5: Zustand Stores Setup (settingsStore exists)
- ✅ Story 8.1: Sound Settings (settings page Preferences tab exists)
- ✅ Story 8.2: Difficulty Preferences (DifficultySelector pattern)
- ✅ Story 8.3: Theme Settings (ThemeSwitcher pattern)
- ✅ Story 8.4: Color Blindness Accessibility (Accessibility tab pattern)
- ✅ Epic 7: Gamification (achievement/level-up/streak toasts to wrap)

### Downstream (Depends on This Story)
- Story 8.6+: Future settings features will follow established pattern
- PWA Push Notifications: Will enable pushNotificationsEnabled toggle
- Story 7.8+: Future gamification notifications will use wrapper

---

## Notes

### Implementation Strategy
1. **Phase 1 (Store):** Extend settingsStore with notification fields
2. **Phase 2 (Wrapper):** Create toast-wrapper utility with showToast function
3. **Phase 3 (Replace):** Search/replace all direct toast() calls with showToast()
4. **Phase 4 (UI):** Create notification toggle components
5. **Phase 5 (Integrate):** Add Notifications section to Settings page
6. **Phase 6 (Test):** Verify all toast notifications respect setting

### Testing Insights from Previous Stories
- Story 8.4: 20 unit tests, 8/18 component tests passing (jsdom/Radix UI limitations acceptable)
- Story 8.3: Theme switching required inline script to prevent FOUT
- Story 8.2: Difficulty selector pattern with Select component
- Story 8.1: Sound toggle pattern with Switch component
- All stories: Zero TypeScript errors, production build must succeed

### Deferred Features
- **AC-8.5.4:** Browser permission flow deferred until PWA push notification backend implemented
- Push toggle will remain disabled with "(Coming Soon)" label
- settingsStore.pushNotificationsEnabled field exists for future use

---

**Last Updated:** 2026-02-20
**ATDD Phase:** RED (Tests written, awaiting implementation)
**Next Step:** Write E2E tests, then implement features to make tests pass
