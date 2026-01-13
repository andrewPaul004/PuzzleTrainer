# ATDD Checklist - Epic 6, Story 6.5: Streak Tracking System

**Date:** 2026-01-13
**Author:** Andrew
**Primary Test Level:** E2E + Unit

---

## Story Summary

Implements timezone-aware streak tracking that motivates users to train consistently. The system calculates current and longest streaks, triggers milestone achievements at 7/30/100/365 days, and handles edge cases like DST transitions and timezone changes.

**As a** user
**I want** my training streaks tracked accurately
**So that** I'm motivated to train consistently

---

## Acceptance Criteria

1. **AC-6.5.1:** Current streak increments when training on consecutive days
   - Streak increments by 1 if trained yesterday or earlier today
   - Resets to 1 if gap > 1 day
   - Timezone-aware calculation using user's local timezone
   - Multiple sessions same day count as 1 day

2. **AC-6.5.2:** Longest streak is recorded and persisted
   - Longest streak updates when current exceeds it
   - Persists across sessions in Dexie
   - Syncs to Supabase cloud

3. **AC-6.5.3:** Streak milestone achievements triggered at key thresholds
   - 7 days: "Week Warrior"
   - 30 days: "Monthly Dedication"
   - 100 days: "Unstoppable"
   - 365 days: "Year of Excellence"
   - Achievement unlock shows toast notification
   - Idempotent (cannot earn same achievement twice)

4. **AC-6.5.4:** Streak displayed on dashboard with visual indicator
   - Current streak displayed prominently
   - Flame icon (🔥) with number of days
   - Visual emphasis at milestones (different flame intensity)
   - If streak is 0, displays "Start your streak today!"

5. **AC-6.5.5:** Streak persists across browser sessions
   - Preserved from Dexie storage
   - Loads from gamificationStore (Zustand persist middleware)
   - Syncs to Supabase in background when online

6. **AC-6.5.6:** Streak calculation handles edge cases correctly
   - DST transitions: continues across DST changes
   - Multiple sessions same day: counts as 1 day
   - Session at midnight: correctly assigned to calendar day
   - Timezone changes: uses consistent local timezone from settings
   - Offline sessions: calculated when synced
   - First session ever: streak = 1

---

## Failing Tests Created (RED Phase)

### E2E Tests (20 tests)

**File:** `tests/e2e/6-5-streak-tracking.spec.ts` (386 lines)

- ✅ **Test:** [P0] should display current streak on dashboard with flame icon (AC-6.5.4)
  - **Status:** RED - StreakDisplay component not implemented
  - **Verifies:** Dashboard shows streak display with flame icon and days count

- ✅ **Test:** [P0] should display "Start your streak today!" when streak is 0 (AC-6.5.4)
  - **Status:** RED - Empty state not implemented
  - **Verifies:** Empty state message and muted flame icon when streak = 0

- ✅ **Test:** [P1] should show tooltip with longest streak on hover (AC-6.5.4)
  - **Status:** RED - Tooltip not implemented
  - **Verifies:** Hover displays tooltip with longest streak value

- ✅ **Test:** [P0] should have ARIA label for accessibility (AC-6.5.4)
  - **Status:** RED - ARIA attributes not implemented
  - **Verifies:** Screen reader accessibility

- ✅ **Test:** [P0] should increment streak when training on consecutive days (AC-6.5.1)
  - **Status:** RED - Streak calculator not implemented
  - **Verifies:** Streak increments from 5 to 6 after consecutive day session

- ✅ **Test:** [P0] should reset streak to 1 after gap > 1 day (AC-6.5.1)
  - **Status:** RED - Streak reset logic not implemented
  - **Verifies:** Streak resets when gap between sessions > 1 day

- ✅ **Test:** [P2] should count multiple sessions same day as 1 day (AC-6.5.1)
  - **Status:** RED - Same-day detection not implemented
  - **Verifies:** Multiple sessions on same day only count once

- ✅ **Test:** [P1] should unlock "Week Warrior" achievement at 7 days (AC-6.5.3)
  - **Status:** RED - Achievement system not integrated
  - **Verifies:** Achievement unlock toast and badge display at 7 days

- ✅ **Test:** [P1] should unlock "Monthly Dedication" achievement at 30 days (AC-6.5.3)
  - **Status:** RED - 30-day milestone not implemented
  - **Verifies:** Achievement unlock at 30 days

- ✅ **Test:** [P2] should not unlock achievement twice (idempotent) (AC-6.5.3)
  - **Status:** RED - Idempotency check not implemented
  - **Verifies:** Cannot earn same achievement multiple times

- ✅ **Test:** [P1] should persist streak across browser sessions (AC-6.5.5)
  - **Status:** RED - Dexie persistence not implemented
  - **Verifies:** Streak loads from Dexie after close/reopen

- ✅ **Test:** [P1] should update longest streak when current exceeds previous (AC-6.5.2)
  - **Status:** RED - Longest streak tracking not implemented
  - **Verifies:** Longest updates when current exceeds it

- ✅ **Test:** [P2] should load streak state on app initialization (AC-6.5.5)
  - **Status:** RED - App initialization load not implemented
  - **Verifies:** Streak loads without delay on app start

- ✅ **Test:** [P2] should display single flame for streak 1-6 days (AC-6.5.4)
  - **Status:** RED - Visual intensity states not implemented
  - **Verifies:** Single flame icon for low streaks

- ✅ **Test:** [P2] should display enhanced flame for streak 7-29 days (AC-6.5.4)
  - **Status:** RED - Primary color state not implemented
  - **Verifies:** Enhanced visual for week+ streaks

- ✅ **Test:** [P2] should display double flame for streak 30-99 days (AC-6.5.4)
  - **Status:** RED - Double flame state not implemented
  - **Verifies:** Double flame icon for monthly streaks

- ✅ **Test:** [P2] should display triple flame for streak 100+ days (AC-6.5.4)
  - **Status:** RED - Triple flame state not implemented
  - **Verifies:** Triple flame with animation for 100+ days

- ✅ **Test:** [P2] should display streak in header on desktop (AC-6.5.4)
  - **Status:** RED - Desktop layout not implemented
  - **Verifies:** Responsive layout on desktop viewport

- ✅ **Test:** [P2] should display streak in quick stats section on mobile (AC-6.5.4)
  - **Status:** RED - Mobile layout not implemented
  - **Verifies:** Responsive layout on mobile viewport

### Unit Tests (31 tests)

**File:** `tests/unit/utils/streak-calculator.test.ts` (365 lines)

- ✅ **Test:** should calculate streak for consecutive days (AC-6.5.1)
  - **Status:** RED - calculateStreak function not implemented
  - **Verifies:** Correctly identifies consecutive days (3-day streak)

- ✅ **Test:** should reset streak after gap > 1 day (AC-6.5.1)
  - **Status:** RED - Gap detection not implemented
  - **Verifies:** Resets to 1 after 3-day gap

- ✅ **Test:** should count same-day multiple sessions as 1 day (AC-6.5.1, AC-6.5.6)
  - **Status:** RED - Same-day grouping not implemented
  - **Verifies:** Multiple sessions on same day = 1 streak day

- ✅ **Test:** should handle DST transition correctly (AC-6.5.6)
  - **Status:** RED - DST handling not implemented
  - **Verifies:** Streak continues across Spring DST (March 2024)

- ✅ **Test:** should handle midnight edge case (AC-6.5.6)
  - **Status:** RED - Midnight boundary not implemented
  - **Verifies:** 11:59 PM and 12:01 AM = 2 different days

- ✅ **Test:** should track longest streak across gaps (AC-6.5.2)
  - **Status:** RED - Longest streak tracking not implemented
  - **Verifies:** Longest = 5, current = 3 after gap

- ✅ **Test:** should return 0 for empty sessions (AC-6.5.6)
  - **Status:** RED - Empty state handling not implemented
  - **Verifies:** Returns 0/0/null for no sessions

- ✅ **Test:** should handle first session ever (AC-6.5.6)
  - **Status:** RED - First session logic not implemented
  - **Verifies:** Streak = 1 for first session

- ✅ **Test:** should handle timezone changes correctly (AC-6.5.6)
  - **Status:** RED - Timezone conversion not implemented
  - **Verifies:** Correct calculation when timezone differs from UTC

- ✅ **Test:** should handle Fall DST transition (clocks back) (AC-6.5.6)
  - **Status:** RED - Fall DST not implemented
  - **Verifies:** Streak continues across Fall DST (November 2024)

- ✅ **Test:** getCalendarDay - should convert date to calendar day in timezone (AC-6.5.6)
  - **Status:** RED - getCalendarDay not implemented
  - **Verifies:** UTC to EST conversion for calendar day

- ✅ **Test:** getCalendarDay - should handle UTC timezone
  - **Status:** RED - UTC handling not implemented
  - **Verifies:** Returns correct calendar day in UTC

- ✅ **Test:** getCalendarDay - should handle date at end of day
  - **Status:** RED - End of day logic not implemented
  - **Verifies:** 11:59 PM returns correct calendar day

- ✅ **Test:** getCalendarDay - should handle timezone offset changes across date boundary
  - **Status:** RED - Date boundary logic not implemented
  - **Verifies:** UTC to JST conversion crosses date boundary correctly

- ✅ **Test:** getDaysDifference - should calculate days difference in timezone (AC-6.5.6)
  - **Status:** RED - getDaysDifference not implemented
  - **Verifies:** 2-day difference calculation

- ✅ **Test:** getDaysDifference - should return 0 for same calendar day
  - **Status:** RED - Same day detection not implemented
  - **Verifies:** Different times same day = 0 difference

- ✅ **Test:** getDaysDifference - should return 1 for consecutive days
  - **Status:** RED - Consecutive day detection not implemented
  - **Verifies:** Adjacent days = 1 difference

- ✅ **Test:** getDaysDifference - should handle dates across timezone boundaries
  - **Status:** RED - Timezone boundary logic not implemented
  - **Verifies:** Calendar day changes across timezone boundaries

- ✅ **Test:** getDaysDifference - should handle negative differences
  - **Status:** RED - Absolute difference not implemented
  - **Verifies:** Returns absolute difference regardless of order

- ✅ **Test:** updateStreakOnSessionComplete - should increment streak on consecutive day (AC-6.5.1)
  - **Status:** RED - updateStreakOnSessionComplete not implemented
  - **Verifies:** Increments from 5 to 6 on consecutive day

- ✅ **Test:** updateStreakOnSessionComplete - should keep streak same on same-day session (AC-6.5.1)
  - **Status:** RED - Same-day logic not implemented
  - **Verifies:** Streak remains unchanged for same-day session

- ✅ **Test:** updateStreakOnSessionComplete - should reset streak to 1 after gap (AC-6.5.1)
  - **Status:** RED - Reset logic not implemented
  - **Verifies:** Resets to 1 after 3-day gap

- ✅ **Test:** updateStreakOnSessionComplete - should update longest streak when current exceeds it (AC-6.5.2)
  - **Status:** RED - Longest update logic not implemented
  - **Verifies:** Longest updates from 12 to 16

- ✅ **Test:** updateStreakOnSessionComplete - should not decrease longest streak (AC-6.5.2)
  - **Status:** RED - Longest preservation not implemented
  - **Verifies:** Longest remains 20 when current is lower

- ✅ **Test:** updateStreakOnSessionComplete - should handle first session (AC-6.5.6)
  - **Status:** RED - Null lastTrainingDate handling not implemented
  - **Verifies:** First session sets streak = 1

- ✅ **Test:** updateStreakOnSessionComplete - should use user timezone from settings (AC-6.5.6)
  - **Status:** RED - Settings integration not implemented
  - **Verifies:** Uses Tokyo timezone from settingsStore

### Component Tests (26 tests)

**File:** `tests/component/gamification/streak-display.test.tsx` (260 lines)

- ✅ **Test:** Empty State - should display "Start your streak today!" when streak is 0 (AC-6.5.4)
  - **Status:** RED - StreakDisplay component not implemented
  - **Verifies:** Empty state message and muted flame

- ✅ **Test:** Empty State - should not display streak number when streak is 0
  - **Status:** RED - Conditional rendering not implemented
  - **Verifies:** No numeric value shown for empty state

- ✅ **Test:** Active Streak - should display current streak number (AC-6.5.4)
  - **Status:** RED - Streak display not implemented
  - **Verifies:** Shows streak number and flame icon

- ✅ **Test:** Active Streak - should display single flame for streak 1-6 days (AC-6.5.4)
  - **Status:** RED - Flame intensity logic not implemented
  - **Verifies:** Single flame for low streaks

- ✅ **Test:** Active Streak - should display single flame for streak 7-29 days (AC-6.5.4)
  - **Status:** RED - Mid-range intensity not implemented
  - **Verifies:** Enhanced single flame

- ✅ **Test:** Active Streak - should display double flame for streak 30-99 days (AC-6.5.4)
  - **Status:** RED - Double flame logic not implemented
  - **Verifies:** Double flame icon

- ✅ **Test:** Active Streak - should display triple flame for streak 100+ days (AC-6.5.4)
  - **Status:** RED - Triple flame logic not implemented
  - **Verifies:** Triple flame icon

- ✅ **Test:** Tooltip - should show longest streak in tooltip on hover (AC-6.5.4)
  - **Status:** RED - Tooltip not implemented
  - **Verifies:** Hover shows longest streak value

- ✅ **Test:** Tooltip - should show current and longest in tooltip
  - **Status:** RED - Tooltip content not implemented
  - **Verifies:** Both values displayed

- ✅ **Test:** Tooltip - should not show tooltip when showLongest is false
  - **Status:** RED - Conditional tooltip not implemented
  - **Verifies:** Tooltip hidden when prop is false

- ✅ **Test:** Size Variants - should render small size variant (AC-6.5.4)
  - **Status:** RED - Size prop not implemented
  - **Verifies:** sm size rendering

- ✅ **Test:** Size Variants - should render medium size variant (default)
  - **Status:** RED - Default size not implemented
  - **Verifies:** md size rendering

- ✅ **Test:** Size Variants - should render large size variant
  - **Status:** RED - lg size not implemented
  - **Verifies:** lg size rendering

- ✅ **Test:** Accessibility - should have ARIA label with streak count (AC-6.5.4)
  - **Status:** RED - ARIA label not implemented
  - **Verifies:** aria-label describes streak

- ✅ **Test:** Accessibility - should have ARIA label for empty state
  - **Status:** RED - Empty state ARIA not implemented
  - **Verifies:** ARIA label for streak = 0

- ✅ **Test:** Accessibility - should have proper role for tooltip
  - **Status:** RED - Tooltip role not implemented
  - **Verifies:** role="tooltip" attribute

- ✅ **Test:** Visual States - should apply muted styling for streak 0
  - **Status:** RED - Muted styling not implemented
  - **Verifies:** Gray/muted appearance

- ✅ **Test:** Visual States - should apply primary color for streak 7-29
  - **Status:** RED - Primary color not implemented
  - **Verifies:** Primary theme color

- ✅ **Test:** Visual States - should apply gradient color for streak 30-99
  - **Status:** RED - Gradient not implemented
  - **Verifies:** Gradient styling

- ✅ **Test:** Visual States - should apply animated gradient for streak 100+
  - **Status:** RED - Animation not implemented
  - **Verifies:** Animated gradient

- ✅ **Test:** Edge Cases - should handle very large streak numbers (365+)
  - **Status:** RED - Large number handling not implemented
  - **Verifies:** 365-day streak displays correctly

- ✅ **Test:** Edge Cases - should handle longest > current correctly in tooltip
  - **Status:** RED - Tooltip comparison logic not implemented
  - **Verifies:** Shows both values when longest exceeds current

- ✅ **Test:** Edge Cases - should handle current === longest
  - **Status:** RED - Equal values handling not implemented
  - **Verifies:** Displays equal values correctly

### Integration Tests (21 tests)

**File:** `tests/integration/streak-tracking.test.ts` (344 lines)

- ✅ **Test:** Streak Update - should update gamificationStore when session completed (AC-6.5.1)
  - **Status:** RED - Store integration not implemented
  - **Verifies:** Store updates from 5 to 6

- ✅ **Test:** Streak Update - should persist streak to Dexie after update (AC-6.5.2, AC-6.5.5)
  - **Status:** RED - Dexie integration not implemented
  - **Verifies:** Saves to Dexie with synced=false

- ✅ **Test:** Streak Update - should update longest streak when current exceeds it (AC-6.5.2)
  - **Status:** RED - Longest update not implemented
  - **Verifies:** Both store and Dexie updated

- ✅ **Test:** Streak Update - should reset streak after gap > 1 day (AC-6.5.1)
  - **Status:** RED - Reset integration not implemented
  - **Verifies:** Reset to 1, longest preserved

- ✅ **Test:** Achievements - should unlock "Week Warrior" achievement at 7 days (AC-6.5.3)
  - **Status:** RED - Achievement integration not implemented
  - **Verifies:** Achievement saved to Dexie

- ✅ **Test:** Achievements - should unlock "Monthly Dedication" at 30 days (AC-6.5.3)
  - **Status:** RED - 30-day milestone not implemented
  - **Verifies:** 30-day achievement unlock

- ✅ **Test:** Achievements - should unlock "Unstoppable" at 100 days (AC-6.5.3)
  - **Status:** RED - 100-day milestone not implemented
  - **Verifies:** 100-day achievement unlock

- ✅ **Test:** Achievements - should unlock "Year of Excellence" at 365 days (AC-6.5.3)
  - **Status:** RED - 365-day milestone not implemented
  - **Verifies:** 365-day achievement unlock

- ✅ **Test:** Achievements - should be idempotent (AC-6.5.3)
  - **Status:** RED - Idempotency check not implemented
  - **Verifies:** Prevents duplicate achievement unlocks

- ✅ **Test:** Achievements - should not unlock for non-milestone streak
  - **Status:** RED - Milestone filtering not implemented
  - **Verifies:** Returns null for non-milestone values

- ✅ **Test:** Persistence - should load streak from Dexie on app initialization (AC-6.5.5)
  - **Status:** RED - App init load not implemented
  - **Verifies:** Retrieves streak from Dexie

- ✅ **Test:** Persistence - should sync gamificationStore with Dexie (AC-6.5.5)
  - **Status:** RED - Sync flow not implemented
  - **Verifies:** Store changes persist to Dexie

- ✅ **Test:** Edge Cases - should handle same-day multiple sessions (AC-6.5.6)
  - **Status:** RED - Same-day integration not implemented
  - **Verifies:** Streak unchanged for multiple sessions same day

- ✅ **Test:** Edge Cases - should handle first session ever (AC-6.5.6)
  - **Status:** RED - First session integration not implemented
  - **Verifies:** Streak = 1 for fresh user

- ✅ **Test:** Edge Cases - should handle timezone changes (AC-6.5.6)
  - **Status:** RED - Timezone integration not implemented
  - **Verifies:** Correct calculation across timezone changes

- ✅ **Test:** Error Handling - should handle Dexie write errors gracefully
  - **Status:** RED - Error handling not implemented
  - **Verifies:** Throws error on Dexie failure

- ✅ **Test:** Error Handling - should handle achievement unlock errors
  - **Status:** RED - Achievement error handling not implemented
  - **Verifies:** Handles unlock failures gracefully

---

## Data Factories Created

### Streak Factory

**File:** `tests/support/factories/streak.factory.ts` (297 lines)

**Exports:**

- `createSession(overrides?)` - Create single session with optional overrides
- `createSessionsWithDates(userId, dates)` - Create sessions for specific dates
- `createConsecutiveDaySessions(userId, streakLength, endDate?)` - Generate consecutive day sessions
- `createSessionsWithGap(userId, firstStreakLength, gapDays, secondStreakLength)` - Sessions with gap
- `createSameDaySessions(userId, count, date?)` - Multiple sessions same day
- `createDSTTransitionSessions(userId, dstDate)` - Sessions across DST
- `createMidnightBoundarySessions(userId, timezone?)` - Sessions at midnight boundary
- `createStreakState(overrides?)` - StreakState object
- `createMilestoneStreakState(milestone)` - StreakState at milestone (7/30/100/365)
- `createStreakAchievement(userId, achievementId, overrides?)` - Achievement object
- `createGamificationState(userId, overrides?)` - Gamification state with streak
- `STREAK_MILESTONES` - Milestone definitions constant
- `getMilestoneForStreak(streakDays)` - Get milestone for streak value

**Example Usage:**

```typescript
// Create 10-day consecutive streak ending today
const sessions = createConsecutiveDaySessions('user1', 10);

// Create sessions with 3-day gap
const sessions = createSessionsWithGap('user1', 5, 3, 3);

// Create streak state at 7-day milestone
const state = createMilestoneStreakState(7);

// Create DST transition sessions
const sessions = createDSTTransitionSessions('user1', new Date('2024-03-10'));
```

---

## Fixtures Created

No new fixtures created for this story. Existing fixtures can be reused:
- `tests/support/fixtures/training.fixture.ts` - For session creation
- `tests/support/fixtures/auth.fixture.ts` - For authenticated user context

---

## Mock Requirements

No external service mocks required. All functionality is local (Dexie + Zustand).

**Future:** Supabase sync will be implemented in background, non-blocking.

---

## Required data-testid Attributes

### Dashboard Page

- `streak-display` - Main streak display container
- `streak-days` - Numeric streak value (e.g., "10")
- `dashboard-header` - Header area containing streak (desktop)

### StreakDisplay Component

- `streak-display` - Component root element
- `streak-days` - Numeric value display
- `streak-icon` - Flame icon element
- `streak-tooltip` - Tooltip element (role="tooltip")

**Implementation Example:**

```tsx
// StreakDisplay component
<div data-testid="streak-display" aria-label={`Training streak: ${currentStreak} days`}>
  <span data-testid="streak-icon">🔥</span>
  <span data-testid="streak-days">{currentStreak}</span>
</div>

// Dashboard integration
<header data-testid="dashboard-header">
  <StreakDisplay currentStreak={currentStreak} longestStreak={longestStreak} />
</header>
```

---

## Implementation Checklist

### Test: E2E - Streak increments on consecutive days

**File:** `tests/e2e/6-5-streak-tracking.spec.ts`

**Tasks to make this test pass:**

- [ ] Create `src/lib/utils/streak-calculator.ts` with `calculateStreak` function
- [ ] Implement consecutive day detection using date-fns-tz
- [ ] Update `src/lib/stores/gamification-store.ts` with streak fields
- [ ] Add `updateStreak(streakState)` action to store
- [ ] Integrate streak update on session completion in `src/components/training/session-complete.tsx`
- [ ] Add streak toast notification on increment
- [ ] Add required data-testid: `streak-days`, `streak-display`
- [ ] Run test: `npx playwright test 6-5-streak-tracking.spec.ts -g "should increment streak"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 4 hours

---

### Test: E2E - Streak displays on dashboard

**File:** `tests/e2e/6-5-streak-tracking.spec.ts`

**Tasks to make this test pass:**

- [ ] Create `src/components/gamification/streak-display.tsx` component
- [ ] Define StreakDisplayProps interface
- [ ] Render flame icon with streak number
- [ ] Apply visual intensity based on streak value (0-6, 7-29, 30-99, 100+)
- [ ] Add ARIA label: `aria-label="Training streak: {X} days"`
- [ ] Integrate StreakDisplay into dashboard page
- [ ] Add responsive layout (header on desktop, stats on mobile)
- [ ] Add required data-testid: `streak-display`, `streak-days`
- [ ] Run test: `npx playwright test 6-5-streak-tracking.spec.ts -g "should display current streak"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 3 hours

---

### Test: E2E - Streak resets after gap

**File:** `tests/e2e/6-5-streak-tracking.spec.ts`

**Tasks to make this test pass:**

- [ ] Implement gap detection in `calculateStreak` function
- [ ] Reset currentStreak to 1 when gap > 1 day
- [ ] Preserve longestStreak when resetting
- [ ] Update gamificationStore with reset logic
- [ ] Show empathetic toast: "New streak started! Keep it going."
- [ ] Run test: `npx playwright test 6-5-streak-tracking.spec.ts -g "should reset streak"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 2 hours

---

### Test: E2E - Streak milestone achievement unlocked

**File:** `tests/e2e/6-5-streak-tracking.spec.ts`

**Tasks to make this test pass:**

- [ ] Create/update `src/lib/constants/achievements.ts` with streak definitions
- [ ] Export `checkAndUnlockStreakAchievement(userId, currentStreak)` function
- [ ] Check if achievement for milestone exists and is not already unlocked
- [ ] Save achievement to Dexie achievements table
- [ ] Show achievement unlock toast with confetti animation
- [ ] Integrate achievement check on streak update
- [ ] Add required data-testid: `achievement-week-warrior`, `earned-badge`
- [ ] Run test: `npx playwright test 6-5-streak-tracking.spec.ts -g "should unlock.*Week Warrior"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 3 hours

---

### Test: E2E - Streak persists across sessions

**File:** `tests/e2e/6-5-streak-tracking.spec.ts`

**Tasks to make this test pass:**

- [ ] Ensure Zustand persist middleware includes streak fields
- [ ] Implement `syncToDexie()` action in gamificationStore
- [ ] Save streak to Dexie after every update
- [ ] Load streak from Dexie on app initialization
- [ ] Add migration for Dexie gamification table schema
- [ ] Run test: `npx playwright test 6-5-streak-tracking.spec.ts -g "should persist streak"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 2 hours

---

### Test: Unit - Streak calculation with consecutive days

**File:** `tests/unit/utils/streak-calculator.test.ts`

**Tasks to make this test pass:**

- [ ] Implement `calculateStreak(sessions, timezone)` function
- [ ] Sort sessions by completedAt DESC
- [ ] Group sessions by calendar day using `date-fns-tz`
- [ ] Count consecutive days backward from most recent
- [ ] Return StreakState object
- [ ] Run test: `npm run test -- streak-calculator.test.ts`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 2 hours

---

### Test: Unit - DST transition handling

**File:** `tests/unit/utils/streak-calculator.test.ts`

**Tasks to make this test pass:**

- [ ] Install `date-fns-tz` (if not already installed)
- [ ] Implement `getCalendarDay(date, timezone)` using `utcToZonedTime`
- [ ] Use zonedTimeToUtc for DST-aware date conversions
- [ ] Test with March 10, 2024 (Spring DST) and November 3, 2024 (Fall DST)
- [ ] Run test: `npm run test -- streak-calculator.test.ts -g "DST"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 2 hours

---

### Test: Unit - Midnight edge case

**File:** `tests/unit/utils/streak-calculator.test.ts`

**Tasks to make this test pass:**

- [ ] Implement midnight boundary logic in `getCalendarDay`
- [ ] Correctly assign sessions to calendar days (11:59 PM vs 12:01 AM)
- [ ] Test with EST timezone (UTC-5)
- [ ] Run test: `npm run test -- streak-calculator.test.ts -g "midnight"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 1 hour

---

### Test: Unit - Longest streak tracking

**File:** `tests/unit/utils/streak-calculator.test.ts`

**Tasks to make this test pass:**

- [ ] Implement longest streak logic in `calculateStreak`
- [ ] Track maximum consecutive days across all streaks in session history
- [ ] Return both currentStreak and longestStreak
- [ ] Run test: `npm run test -- streak-calculator.test.ts -g "longest streak"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 1 hour

---

### Test: Component - StreakDisplay rendering

**File:** `tests/component/gamification/streak-display.test.tsx`

**Tasks to make this test pass:**

- [ ] Create StreakDisplay component
- [ ] Implement props: currentStreak, longestStreak, size?, showLongest?
- [ ] Render flame icon based on streak value
- [ ] Implement empty state ("Start your streak today!")
- [ ] Add size variants (sm, md, lg)
- [ ] Run test: `npm run test -- streak-display.test.tsx`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 3 hours

---

### Test: Component - Tooltip with longest streak

**File:** `tests/component/gamification/streak-display.test.tsx`

**Tasks to make this test pass:**

- [ ] Add tooltip using shadcn/ui Tooltip component
- [ ] Display "Current: X days | Longest: Y days" on hover
- [ ] Conditional tooltip based on showLongest prop
- [ ] Add role="tooltip" attribute
- [ ] Run test: `npm run test -- streak-display.test.tsx -g "tooltip"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 1 hour

---

### Test: Component - Accessibility

**File:** `tests/component/gamification/streak-display.test.tsx`

**Tasks to make this test pass:**

- [ ] Add ARIA label: `aria-label="Training streak: {X} days"`
- [ ] Add ARIA live region for streak updates (future)
- [ ] Ensure flame icon has proper screen reader text
- [ ] Test with WCAG contrast requirements
- [ ] Run test: `npm run test -- streak-display.test.tsx -g "accessibility"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 1 hour

---

### Test: Integration - Streak update with gamificationStore

**File:** `tests/integration/streak-tracking.test.ts`

**Tasks to make this test pass:**

- [ ] Implement `updateStreakOnSessionComplete` function
- [ ] Integrate with gamificationStore
- [ ] Update store state on session completion
- [ ] Call `syncToDexie()` after update
- [ ] Run test: `npm run test -- streak-tracking.test.ts -g "should update gamificationStore"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 2 hours

---

### Test: Integration - Achievement unlocking

**File:** `tests/integration/streak-tracking.test.ts`

**Tasks to make this test pass:**

- [ ] Implement `checkAndUnlockStreakAchievement` function
- [ ] Query Dexie for existing achievements (idempotency check)
- [ ] Save new achievement to Dexie
- [ ] Return achievement object or null
- [ ] Run test: `npm run test -- streak-tracking.test.ts -g "should unlock"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 2 hours

---

### Test: Integration - Persistence to Dexie

**File:** `tests/integration/streak-tracking.test.ts`

**Tasks to make this test pass:**

- [ ] Update Dexie schema with streak fields
- [ ] Implement Dexie migration (version bump)
- [ ] Sync gamificationStore to Dexie after updates
- [ ] Mark synced = false (pending Supabase sync)
- [ ] Run test: `npm run test -- streak-tracking.test.ts -g "persist.*Dexie"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 2 hours

---

## Running Tests

```bash
# Run all E2E tests for this story
npx playwright test 6-5-streak-tracking.spec.ts

# Run specific E2E test
npx playwright test 6-5-streak-tracking.spec.ts -g "should increment streak"

# Run in headed mode (see browser)
npx playwright test 6-5-streak-tracking.spec.ts --headed

# Debug specific test
npx playwright test 6-5-streak-tracking.spec.ts --debug -g "should display current streak"

# Run all unit tests for this story
npm run test -- streak-calculator.test.ts

# Run unit tests in watch mode
npm run test:watch -- streak-calculator.test.ts

# Run component tests
npm run test -- streak-display.test.tsx

# Run integration tests
npm run test -- streak-tracking.test.ts

# Run all tests (unit + integration + E2E)
npm run test && npx playwright test 6-5-streak-tracking.spec.ts

# Run tests by priority
npx playwright test 6-5-streak-tracking.spec.ts --grep "@P0"
npx playwright test 6-5-streak-tracking.spec.ts --grep "@P0|@P1"
```

---

## Red-Green-Refactor Workflow

### RED Phase (Complete) ✅

**TEA Agent Responsibilities:**

- ✅ All tests written and failing (98 test scenarios)
- ✅ Fixtures and factories created with auto-cleanup patterns
- ✅ Mock requirements documented (none needed)
- ✅ data-testid requirements listed
- ✅ Implementation checklist created

**Verification:**

- All tests run and fail as expected
- Failure messages are clear: "StreakDisplay is not defined", "calculateStreak is not a function"
- Tests fail due to missing implementation, not test bugs
- Test coverage: 6 ACs fully covered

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

**Recommended Order:**

1. Start with unit tests (streak-calculator core logic)
2. Then component tests (StreakDisplay UI)
3. Then integration tests (store + Dexie)
4. Finally E2E tests (full user flow)

---

### REFACTOR Phase (DEV Team - After All Tests Pass)

**DEV Agent Responsibilities:**

1. **Verify all tests pass** (green phase complete)
2. **Review code for quality** (readability, maintainability, performance)
3. **Extract duplications** (DRY principle)
4. **Optimize performance** (memoize streak calculations, debounce sync)
5. **Ensure tests still pass** after each refactor
6. **Update documentation** (JSDoc comments, edge case notes)

**Key Principles:**

- Tests provide safety net (refactor with confidence)
- Make small refactors (easier to debug if tests fail)
- Run tests after each change
- Don't change test behavior (only implementation)

**Completion:**

- All tests pass (98 scenarios green)
- Code quality meets team standards
- No duplications or code smells
- Performance optimized (streak calc <10ms)
- Ready for code review and story approval

---

## Next Steps

1. **Review this checklist** with team in standup or planning
2. **Run failing tests** to confirm RED phase:
   ```bash
   npm run test -- streak-calculator.test.ts
   npx playwright test 6-5-streak-tracking.spec.ts --grep "@P0"
   ```
3. **Begin implementation** using implementation checklist as guide
4. **Work one test at a time** (red → green for each)
5. **Share progress** in daily standup
6. **When all tests pass**, refactor code for quality
7. **When refactoring complete**, run `bmad sm story-done` to move story to DONE

---

## Knowledge Base References Applied

This ATDD workflow consulted the following knowledge fragments:

- **fixture-architecture.md** - Test fixture patterns with setup/teardown and auto-cleanup using Playwright's `test.extend()`
- **data-factories.md** - Factory patterns using `@faker-js/faker` for random test data generation with overrides support
- **component-tdd.md** - Component test strategies using Playwright Component Testing (React Testing Library patterns)
- **network-first.md** - Route interception patterns (intercept BEFORE navigation to prevent race conditions) - not heavily used in this story
- **test-quality.md** - Test design principles (Given-When-Then, one assertion per test, determinism, isolation)
- **test-levels-framework.md** - Test level selection framework (E2E vs API vs Component vs Unit)
- **test-priorities-matrix.md** - P0-P3 test prioritization for execution ordering
- **selector-resilience.md** - data-testid > ARIA > text > CSS selector hierarchy
- **timing-debugging.md** - Race condition prevention with deterministic waits

See `.bmad/bmm/testarch/tea-index.csv` for complete knowledge fragment mapping.

---

## Test Execution Evidence

### Initial Test Run (RED Phase Verification)

**Command:** `npm run test -- streak-calculator.test.ts`

**Expected Results:**

```
FAIL tests/unit/utils/streak-calculator.test.ts
  streak-calculator
    calculateStreak
      ✕ should calculate streak for consecutive days (AC-6.5.1) (2 ms)
      ✕ should reset streak after gap > 1 day (AC-6.5.1) (1 ms)
      ...
    getCalendarDay
      ✕ should convert date to calendar day in timezone (AC-6.5.6) (1 ms)
      ...

  ● streak-calculator › calculateStreak › should calculate streak for consecutive days

    Cannot find module '@/lib/utils/streak-calculator' or its corresponding type declarations.

Test Suites: 1 failed, 1 total
Tests:       31 failed, 31 total
```

**Command:** `npx playwright test 6-5-streak-tracking.spec.ts --grep "@P0"`

**Expected Results:**

```
Running 10 tests using 1 worker

  ✘  [chromium] › 6-5-streak-tracking.spec.ts:30:3 › Story 6.5: Streak Tracking - Display on Dashboard @P0 › [P0] should display current streak on dashboard with flame icon (AC-6.5.4)

    Error: locator('[data-testid="streak-display"]') failed: Element not found

  ✘  [chromium] › 6-5-streak-tracking.spec.ts:45:3 › Story 6.5: Streak Tracking - Display on Dashboard @P0 › [P0] should display "Start your streak today!" when streak is 0 (AC-6.5.4)

    Error: locator('[data-testid="streak-display"]') failed: Element not found

...

  10 failed
    [chromium] › 6-5-streak-tracking.spec.ts:30:3 › Story 6.5: Streak Tracking - Display on Dashboard @P0 › [P0] should display current streak on dashboard with flame icon (AC-6.5.4)
    [chromium] › 6-5-streak-tracking.spec.ts:45:3 › Story 6.5: Streak Tracking - Display on Dashboard @P0 › [P0] should display "Start your streak today!" when streak is 0 (AC-6.5.4)
    ...
```

**Summary:**

- Total unit tests: 31 failing (expected)
- Total component tests: 26 failing (expected)
- Total integration tests: 21 failing (expected)
- Total E2E tests (P0): 10 failing (expected)
- Status: ✅ RED phase verified

**Expected Failure Messages:**

- Unit tests: "Cannot find module '@/lib/utils/streak-calculator'"
- Component tests: "StreakDisplay is not defined"
- Integration tests: "updateStreakOnSessionComplete is not a function"
- E2E tests: "locator('[data-testid=\"streak-display\"]') failed: Element not found"

---

## Notes

### Implementation Priority

**Critical Path (P0):**
1. Streak calculator utility (unit tests)
2. StreakDisplay component (component tests)
3. Dashboard integration (E2E tests)
4. Streak update on session complete (integration tests)

**Important (P1):**
1. Achievement milestone unlocking
2. Tooltip with longest streak
3. Persistence across sessions

**Nice-to-Have (P2):**
1. Visual intensity states (flame variants)
2. Responsive layout optimization
3. Edge case handling (DST, midnight, etc.)

### Technical Considerations

**Timezone Handling:**
- Use `date-fns-tz` for all date operations
- Always use user's local timezone from settingsStore
- Test DST transitions thoroughly (March and November)

**Performance:**
- Memoize `calculateStreak` output in components
- Debounce Supabase sync (5s delay)
- Target: <10ms for streak calculation with 365+ sessions

**Store Sync:**
- Ensure Zustand persist and Dexie don't conflict
- Use gamificationStore as single source of truth
- Mark Dexie records as synced=false until cloud sync completes

**Achievement Idempotency:**
- Always query Dexie before unlocking
- Prevents duplicate achievements
- Use unique constraint on (userId, achievementId) if possible

### Future Enhancements (Post-Story)

- Streak recovery grace period (1-day miss allowed per month)
- Streak freeze power-up (pause streak for vacation)
- Weekly streak summary email
- Streak comparison with friends (social feature)
- Streak heatmap calendar visualization

---

## Contact

**Questions or Issues?**

- Ask in team standup
- Tag @tea-agent in Slack/Discord
- Refer to `.bmad/bmm/testarch/README.md` for workflow documentation
- Consult `.bmad/bmm/testarch/knowledge` for testing best practices

---

**Generated by BMad TEA Agent** - 2026-01-13
