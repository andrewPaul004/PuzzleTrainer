# ATDD Test Automation - Story 6.1: Dashboard Layout & Overview

**Story:** 6.1 - Dashboard Layout & Overview
**Status:** ATDD Phase - RED (Tests Written, Implementation Pending)
**Generated:** 2026-01-11
**Test File:** `tests/e2e/6-1-dashboard-layout-overview.spec.ts`

## Test Summary

| Priority | Total Tests | Status |
|----------|-------------|--------|
| P0 Critical | 6 | ❌ FAILING (Expected - RED Phase) |
| P1 High | 6 | ❌ FAILING (Expected - RED Phase) |
| P2 Medium | 14 | ❌ FAILING (Expected - RED Phase) |
| P3 Low | 4 | ❌ FAILING (Expected - RED Phase) |
| **TOTAL** | **30** | **RED Phase Complete** |

## ATDD Workflow Status

✅ **RED Phase Complete** - Failing acceptance tests written
⏳ **GREEN Phase Pending** - Implementation to make tests pass
⏳ **REFACTOR Phase Pending** - Optimize while keeping tests green

## Acceptance Criteria Coverage

### AC-6.1.1: Dashboard displays greeting with name and level
- **Test:** `[P0] AC-6.1.1: Dashboard displays greeting with name and level`
- **Validates:**
  - Greeting section visible with personalized name
  - Current level displayed from gamificationStore
  - Proper text formatting and accessibility

### AC-6.1.2: XP bar shows progress to next level
- **Test:** `[P0] AC-6.1.2: XP bar shows progress to next level`
- **Validates:**
  - XP bar component renders
  - Current XP and XP to next level displayed
  - Progress bar filled to correct percentage
  - Gradient fill applied per UX spec
  - Accessible with aria-label

### AC-6.1.3: Current streak display visible with flame icon
- **Test:** `[P0] AC-6.1.3: Current streak display visible with flame icon`
- **Validates:**
  - Streak display component visible
  - Flame icon (emoji or SVG) present
  - Current streak count displayed
  - Proper formatting (e.g., "7 days")

### AC-6.1.4: Quick stats show sessions, XP, and time trained
- **Test:** `[P0] AC-6.1.4: Quick stats show sessions, XP, and time trained`
- **Validates:**
  - Three stat cards visible
  - Sessions this week displayed
  - Total XP displayed
  - Time trained displayed with human-readable format
  - Proper labels for each stat

### AC-6.1.5: "Continue Training" CTA shows last or recommended module
- **Tests:**
  - `[P1] AC-6.1.5: "Continue Training" CTA shows last or recommended module`
  - `[P1] "Continue Training" CTA navigates to training module`
  - `[P1] Dashboard shows recommended module if assessment completed`
- **Validates:**
  - CTA visible and prominent
  - Smart text based on user context:
    - Assessment completed → show recommended module
    - Training history exists → show last module
    - No history → show "Start Training"
  - Clicking CTA navigates to appropriate training route
  - Primary action button styling

### AC-6.1.6: Daily challenge card displays if available
- **Tests:**
  - `[P2] AC-6.1.6: Daily challenge card displays if available`
  - `[P2] Daily challenge shows bonus XP reward`
- **Validates:**
  - Challenge card visible when active
  - Challenge description displayed
  - Progress indicator (e.g., "1/3 completed")
  - Bonus XP reward shown
  - Card not displayed if no challenge today

### AC-6.1.7: Recent activity summary shows last 3 sessions
- **Tests:**
  - `[P1] AC-6.1.7: Recent activity summary shows last 3 sessions`
  - `[P1] Recent activity displays session details correctly`
- **Validates:**
  - Recent activity section visible
  - Last 3 sessions displayed
  - Each session shows: module name, score, time ago, XP earned
  - Sessions sorted newest first
  - Empty state if no sessions

## Test Organization

### [P0] Critical Paths (6 tests)
**Must Pass Before Deploy**

1. `[P0] AC-6.1.1: Dashboard displays greeting with name and level`
   - Validates core greeting functionality
   - Tests data binding from user profile and gamificationStore

2. `[P0] AC-6.1.2: XP bar shows progress to next level`
   - Validates gamification XP display
   - Tests progress bar calculation and rendering

3. `[P0] AC-6.1.3: Current streak display visible with flame icon`
   - Validates streak tracking display
   - Tests icon rendering (emoji or SVG)

4. `[P0] AC-6.1.4: Quick stats show sessions, XP, and time trained`
   - Validates all three stat cards
   - Tests data aggregation from Dexie sessions

5. `[P0] Dashboard loads with all sections visible`
   - Validates complete dashboard layout
   - Tests all major sections render correctly

6. `[P0] Stats update after completing training session`
   - Validates reactive data updates
   - Tests useLiveQuery integration (placeholder until training modules available)

### [P1] Core Features (6 tests)
**High Priority - Core User Flows**

1. `[P1] AC-6.1.5: "Continue Training" CTA shows last or recommended module`
   - Validates smart CTA text logic
   - Tests recommendation engine integration

2. `[P1] "Continue Training" CTA navigates to training module`
   - Validates CTA click navigation
   - Tests routing to /train or /train/{moduleId}

3. `[P1] AC-6.1.7: Recent activity summary shows last 3 sessions`
   - Validates recent activity section structure
   - Tests empty state vs. populated state

4. `[P1] Recent activity displays session details correctly`
   - Validates session detail display
   - Tests score, XP, time ago formatting

5. `[P1] Dashboard shows recommended module if assessment completed`
   - Validates recommendation priority
   - Tests assessment integration

6. (Future: `[P1] Stats update after completing training session` - enhanced when training modules available)

### [P2] Secondary Features (14 tests)
**Medium Priority - UX Enhancements**

1. `[P2] AC-6.1.6: Daily challenge card displays if available`
2. `[P2] Daily challenge shows bonus XP reward`
3. `[P2] Empty state for new user with no training history`
4. `[P2] Stats cards show zero values for new user`
5. `[P2] Responsive layout: Mobile viewport stacks sections vertically`
6. `[P2] Responsive layout: Desktop viewport uses grid layout`
7. `[P2] XP bar animates smoothly when XP increases`
8. `[P2] Streak display flame icon intensity matches milestone`
9. `[P2] Navigation to dashboard from other pages`
10. `[P2] Time trained formats correctly (hours and minutes)`
11. `[P2] Clicking session in recent activity (future: session detail)`

### [P3] Edge Cases (4 tests)
**Low Priority - Error Handling**

1. `[P3] Dashboard handles missing gamification data gracefully`
2. `[P3] Dashboard handles very large numbers gracefully`
3. `[P3] Dashboard sections load incrementally (Suspense fallback)`
4. `[P3] Multiple users: dashboard shows correct user-specific data`

## Test Architecture Patterns

### Auth Helper Integration
All tests use `setupGuestUser(context)` in `beforeEach` to bypass auth middleware:

```typescript
test.beforeEach(async ({ context }) => {
  await setupGuestUser(context);
});
```

This pattern solves the auth middleware blocking issue identified in Epic 5 retrospective.

### Data-Testid Selectors
All tests use semantic data-testid attributes for stable selectors:

- `[data-testid="dashboard-greeting"]` - Greeting section
- `[data-testid="xp-bar"]` - XP progress bar
- `[data-testid="xp-progress-bar"]` - Progress bar element
- `[data-testid="streak-display"]` - Streak display component
- `[data-testid="stat-sessions-week"]` - Sessions this week card
- `[data-testid="stat-total-xp"]` - Total XP card
- `[data-testid="stat-time-trained"]` - Time trained card
- `[data-testid="continue-training-cta"]` - Continue Training CTA button
- `[data-testid="daily-challenge"]` - Daily challenge card
- `[data-testid="recent-activity"]` - Recent activity section
- `[data-testid="recent-activity-session"]` - Individual session item
- `[data-testid="recent-activity-empty"]` - Empty state message

### Responsive Layout Testing
Tests verify mobile and desktop layouts:

```typescript
// Mobile (375px)
await page.setViewportSize({ width: 375, height: 667 });
// Verify vertical stacking

// Desktop (1280px)
await page.setViewportSize({ width: 1280, height: 720 });
// Verify grid layout and horizontal alignment
```

### Reactive Data Testing
Tests verify useLiveQuery integration for live updates:

```typescript
// Initial state capture
const initialSessions = await getSessionsCount();

// Trigger data change (complete training session)

// Verify reactive update (component re-renders)
const updatedSessions = await getSessionsCount();
expect(updatedSessions).toBeGreaterThan(initialSessions);
```

## Dependencies

### External Components (Epic 7 or Placeholders)
Story 6.1 depends on these components, which may come from Epic 7:

1. **XPBar Component** (`src/components/gamification/xp-bar.tsx`)
   - Expected from Epic 7 Story 7.2
   - If not available, create minimal placeholder with shadcn Progress component

2. **StreakDisplay Component** (`src/components/gamification/streak-display.tsx`)
   - Expected from Epic 7 Story 7.7
   - If not available, create minimal placeholder with flame emoji

3. **gamificationStore** (`src/lib/stores/gamification-store.ts`)
   - Expected from Epic 7 Story 7.1 or Story 1.5
   - If not available, create minimal Zustand store with XP, level, streak fields

4. **DailyChallenge Component** (`src/components/gamification/daily-challenge.tsx`)
   - Full implementation in Epic 7 Story 7.6
   - Story 6.1 creates minimal placeholder for layout

### Existing Components (Reuse)
1. Card component (shadcn/ui) - Story 1.2 ✅
2. Progress component (shadcn/ui) - Story 1.2 ✅
3. Dexie database - Story 1.4 ✅
4. Session entity - Epic 3 ✅

## Implementation Checklist

### GREEN Phase: Make Tests Pass

**Prerequisites:**
- [ ] Verify gamificationStore exists or create placeholder
- [ ] Verify XPBar component exists or create placeholder
- [ ] Verify StreakDisplay component exists or create placeholder

**Core Implementation:**
- [ ] Create `src/lib/utils/dashboard-stats.ts` (stats aggregation)
- [ ] Create `src/app/(main)/dashboard/page.tsx` (Server Component)
- [ ] Create `src/app/(main)/dashboard/client.tsx` (Client Component with useLiveQuery)
- [ ] Create `src/components/shared/stats-card.tsx` (reusable stat card)
- [ ] Create `src/components/dashboard/recent-activity.tsx` (session list)
- [ ] Create `src/components/gamification/daily-challenge.tsx` (minimal placeholder)

**Integration:**
- [ ] Integrate gamificationStore for XP, level, streak
- [ ] Integrate Dexie queries for sessions data
- [ ] Implement useLiveQuery for reactive updates
- [ ] Add navigation handlers for CTA and session clicks

**Styling:**
- [ ] Apply responsive layout (mobile stack, desktop grid)
- [ ] Apply UX design tokens from globals.css
- [ ] Add animations for XP bar progress
- [ ] Add hover states for clickable elements

**Testing:**
- [ ] Run E2E tests: `npx playwright test tests/e2e/6-1-dashboard-layout-overview.spec.ts`
- [ ] All P0 tests must pass ✅
- [ ] All P1 tests must pass ✅
- [ ] P2/P3 tests should pass (or skip if edge cases not handled)

### REFACTOR Phase: Optimize

**Performance:**
- [ ] Add useMemo for dashboard stats calculations
- [ ] Add React.memo for StatsCard and RecentActivity
- [ ] Lazy-load DailyChallenge component
- [ ] Add Suspense boundaries for each section
- [ ] Optimize Dexie queries with indexes

**Code Quality:**
- [ ] Run TypeScript type-check: `npm run type-check` (0 errors)
- [ ] Run ESLint: `npm run lint` (0 errors)
- [ ] Run unit tests: `npm run test` (all passing)
- [ ] Production build: `npm run build` (SUCCESS)

**Documentation:**
- [ ] Update story markdown with implementation notes
- [ ] Document any deviations from plan
- [ ] Update sprint-status.yaml (status: review)

## Success Criteria

**Definition of Done:**
- ✅ All P0 tests passing (6 tests)
- ✅ All P1 tests passing (6 tests)
- ✅ P2 tests passing or documented edge cases (14 tests)
- ✅ TypeScript: 0 errors
- ✅ ESLint: 0 errors
- ✅ Production build: SUCCESS
- ✅ Responsive design: mobile and desktop
- ✅ Accessibility: WCAG AA compliance
- ✅ Offline-first: all data from Dexie

**Quality Score Target:** 95/100 (matching Story 5.7 standard)

## Next Steps

1. **Run Tests (Verify RED):** `npx playwright test tests/e2e/6-1-dashboard-layout-overview.spec.ts`
   - Expected: All tests FAILING (implementation not started)
   - This confirms tests are correctly written and story is ready for implementation

2. **Implement Dashboard (GREEN Phase):**
   - Follow implementation checklist above
   - Create files in order: stats utility → page → client → components
   - Run tests frequently to track progress

3. **Optimize (REFACTOR Phase):**
   - Once all tests passing, optimize performance
   - Add memoization, lazy loading, Suspense boundaries
   - Ensure tests remain green during refactoring

4. **Code Review:**
   - Run full test suite
   - Update story status to "review"
   - Create PR for review

## References

- **Story File:** `docs/sprint-artifacts/6-1-dashboard-layout-overview.md`
- **Tech Spec:** `docs/sprint-artifacts/tech-spec-epic-6.md` (lines 649-664)
- **Test Architecture:** `tests/README.md`
- **Epic 5 Retro:** `docs/sprint-artifacts/epic-5-retro-2026-01-10.md` (auth helper pattern)
- **Previous Story:** `docs/sprint-artifacts/5-7-assessment-history-progress.md` (query patterns)

---

**ATDD Generated by:** TEA Agent (Murat) - BMad Method Test Architect
**Date:** 2026-01-11
**Workflow:** *atdd command (AUTO-CONTINUE mode)
