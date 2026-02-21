# ATDD Checklist - Story 8.6: Loading States & Skeletons

**Story:** As a user navigating through PuzzleTrainer, I want smooth loading experiences with skeleton loaders that match final content, so that the app feels fast, responsive, and professional while data loads.

**Status:** RED (Tests Written, Implementation Pending)

**Date:** 2026-02-20

**Test Architect:** Murat (TEA Agent)

---

## Acceptance Criteria Coverage Matrix

| AC ID | Acceptance Criteria | E2E Tests | Unit Tests | Integration Tests | Status |
|-------|---------------------|-----------|------------|-------------------|--------|
| AC-8.6.1 | Skeleton loaders appear matching final layout | 6 | 15 | 2 | RED |
| AC-8.6.2 | No layout shift when content loads (CLS = 0) | 4 | 0 | 1 | RED |
| AC-8.6.3 | Button loading state shows spinner | 6 | 8 | 1 | RED |
| AC-8.6.4 | loading.tsx exists for all major routes | 6 | 0 | 5 | RED |
| AC-8.6.5 | 10-second timeout fallback | 5 | 12 | 3 | RED |
| AC-8.6.6 | Optimistic updates where appropriate | 5 | 0 | 3 | RED |

**Total Tests:** 77 test scenarios

---

## Test Priority Distribution

| Priority | Count | Percentage |
|----------|-------|------------|
| P0 (Critical) | 23 | 30% |
| P1 (High) | 38 | 49% |
| P2 (Medium) | 13 | 17% |
| P3 (Low) | 3 | 4% |

---

## AC-8.6.1: Skeleton Loaders Matching Final Layout

### E2E Tests (`tests/e2e/8-6-loading-states-skeletons.spec.ts`)

| Test | Priority | Given-When-Then | Status |
|------|----------|-----------------|--------|
| Dashboard skeleton appears during page load | P0 | Given user navigates to dashboard, When page is loading, Then skeleton placeholders appear | RED |
| Training page skeleton with skill card grid | P0 | Given user navigates to train, When page is loading, Then grid of SkillCard skeletons appears | RED |
| Progress page skeleton with chart and history | P0 | Given user navigates to progress, When page is loading, Then TrendGraph and history skeletons appear | RED |
| Achievements page skeleton with badge gallery | P1 | Given user navigates to achievements, When page is loading, Then achievement badge skeletons appear | RED |
| Settings page skeleton with tabs and form | P1 | Given user navigates to settings, When page is loading, Then tabs and form skeletons appear | RED |
| Skeleton shapes match actual components | P2 | Given skeletons are displayed, When content loads, Then shapes match real content | RED |

### Unit Tests (`tests/component/shared/skeletons.test.tsx`)

| Test | Priority | Description | Status |
|------|----------|-------------|--------|
| SkillCardSkeleton renders correctly | P0 | Renders with correct dimensions | RED |
| SkillCardSkeleton has shimmer animation | P1 | Has animate-pulse class | RED |
| SkillCardSkeleton matches SkillCard layout | P1 | Structure matches real component | RED |
| SkillCardSkeleton has data-testid | P2 | Has correct test ID | RED |
| StatsCardSkeleton renders correctly | P0 | Renders with correct dimensions | RED |
| StatsCardSkeleton has shimmer animation | P1 | Has animate-pulse class | RED |
| StatsCardSkeleton matches layout | P1 | Structure matches real component | RED |
| StatsCardSkeleton accepts className | P2 | Custom class prop works | RED |
| SessionHistorySkeleton renders list | P0 | Renders list item skeletons | RED |
| SessionHistorySkeleton default count | P1 | Defaults to 5 items | RED |
| SessionHistorySkeleton matches layout | P1 | Structure matches session items | RED |
| SessionHistorySkeleton custom count | P2 | Accepts count prop | RED |
| AchievementBadgeSkeleton renders | P0 | Renders correctly | RED |
| AchievementBadgeSkeleton circular icon | P1 | Has circular icon skeleton | RED |
| XpBarSkeleton renders | P0 | Renders correctly | RED |

### Integration Tests

| Test | Priority | Description | Status |
|------|----------|-------------|--------|
| Skeleton components exported | P0 | All skeletons exported from shared module | RED |
| TrendGraphSkeleton available | P1 | Existing skeleton importable | RED |

---

## AC-8.6.2: No Layout Shift (CLS = 0)

### E2E Tests

| Test | Priority | Given-When-Then | Status |
|------|----------|-----------------|--------|
| Dashboard content loads without shift | P0 | Given skeleton displayed, When content loads, Then no layout shift | RED |
| Training page loads without shift | P0 | Given skeleton displayed, When cards load, Then grid remains stable | RED |
| Skeleton dimensions match content | P1 | Given skeleton visible, When content loads, Then dimensions match | RED |
| Progress page loads without shift | P2 | Given skeleton displayed, When chart loads, Then layout stable | RED |

### Integration Tests

| Test | Priority | Description | Status |
|------|----------|-------------|--------|
| Skeleton dimensions match components | P1 | Dimension verification | RED |

---

## AC-8.6.3: Button Loading State with Spinner

### E2E Tests

| Test | Priority | Given-When-Then | Status |
|------|----------|-----------------|--------|
| Button shows spinner during async | P0 | Given user clicks async button, When processing, Then spinner shows | RED |
| Button disabled during loading | P0 | Given button loading, When user attempts click, Then disabled | RED |
| Button text changes during loading | P1 | Given button triggers action, When processing, Then text changes | RED |
| Spinner matches button size | P1 | Given button has loading, When displayed, Then spinner size matches | RED |
| Button returns to normal after load | P2 | Given button was loading, When action completes, Then normal state | RED |

### Unit Tests

| Test | Priority | Description | Status |
|------|----------|-------------|--------|
| Button shows spinner when loading=true | P0 | Spinner visible when loading | RED |
| Button disabled when loading=true | P0 | Button disabled when loading | RED |
| Button shows text alongside spinner | P1 | Text visible with spinner | RED |
| Button normal without loading prop | P1 | Normal behavior without prop | RED |
| Spinner size matches button size | P1 | Size variants work correctly | RED |
| Spinner has spin animation | P2 | Has animate-spin class | RED |
| Loading prevents onClick | P2 | Click handler not called | RED |

### Integration Tests

| Test | Priority | Description | Status |
|------|----------|-------------|--------|
| Button accepts loading prop | P0 | Type check for loading prop | RED |

---

## AC-8.6.4: loading.tsx for Route Segments

### E2E Tests

| Test | Priority | Given-When-Then | Status |
|------|----------|-----------------|--------|
| Dashboard has loading.tsx | P0 | Given app accessed, When dashboard loads, Then loading.tsx renders | RED |
| Training has loading.tsx | P0 | Given app accessed, When train loads, Then loading.tsx renders | RED |
| Progress has loading.tsx | P1 | Given app accessed, When progress loads, Then loading.tsx renders | RED |
| Achievements has loading.tsx | P1 | Given app accessed, When achievements loads, Then loading.tsx renders | RED |
| Settings has loading.tsx | P1 | Given app accessed, When settings loads, Then loading.tsx renders | RED |
| All loading states render without errors | P2 | Given all pages, When accessed, Then no console errors | RED |

### Integration Tests

| Test | Priority | Description | Status |
|------|----------|-------------|--------|
| Dashboard loading.tsx exists | P0 | File exists and imports | RED |
| Training loading.tsx exists | P0 | File exists and imports | RED |
| Progress loading.tsx exists | P1 | File exists and imports | RED |
| Achievements loading.tsx exists | P1 | File exists and imports | RED |
| Settings loading.tsx exists | P1 | File exists and imports | RED |

---

## AC-8.6.5: 10-Second Timeout Fallback

### E2E Tests

| Test | Priority | Given-When-Then | Status |
|------|----------|-----------------|--------|
| Error message after 10s timeout | P0 | Given page loading, When fetch > 10s, Then error shows | RED |
| Retry button appears on timeout | P0 | Given timeout occurred, When error shows, Then retry visible | RED |
| Skeleton replaced with error UI | P1 | Given timeout, When error shows, Then skeleton hidden | RED |
| Retry triggers data reload | P1 | Given error shown, When retry clicked, Then loading restarts | RED |
| Timeout consistent across pages | P2 | Given any page, When timeout occurs, Then same fallback | RED |

### Unit Tests (`tests/unit/hooks/use-loading-timeout.test.ts`)

| Test | Priority | Description | Status |
|------|----------|-------------|--------|
| Returns isTimeout = false initially | P0 | Initial state correct | RED |
| Returns isTimeout = true after 10s | P0 | Timeout triggers correctly | RED |
| Does not timeout before 10s | P0 | Timing accurate | RED |
| Accepts custom timeout duration | P1 | Custom duration works | RED |
| Provides reset function | P1 | Reset function exists | RED |
| Restart timeout on reset | P1 | Reset restarts timer | RED |
| Clears timeout on unmount | P0 | Cleanup on unmount | RED |
| Clears previous timeout on reset | P1 | No stale timers | RED |
| Handles 0 timeout | P2 | Immediate timeout | RED |
| Handles negative timeout | P2 | Defaults to 10s | RED |
| Handles large timeout | P2 | Large values work | RED |
| Multiple rapid resets work | P3 | No race conditions | RED |

### Integration Tests

| Test | Priority | Description | Status |
|------|----------|-------------|--------|
| useLoadingTimeout exported | P0 | Hook importable | RED |
| Timeout hook integrated | P1 | Used in loading states | RED |
| Error UI on timeout | P1 | Error boundary shows | RED |

---

## AC-8.6.6: Optimistic Updates

### E2E Tests

| Test | Priority | Given-When-Then | Status |
|------|----------|-----------------|--------|
| Settings update immediately | P0 | Given user changes setting, When processing, Then UI updates | RED |
| No UI change after successful save | P0 | Given optimistic update, When save succeeds, Then no change | RED |
| Revert on save failure | P1 | Given setting changed, When save fails, Then reverts | RED |
| Error message on failed update | P1 | Given optimistic applied, When fails, Then error shows | RED |
| Multiple rapid changes handled | P2 | Given rapid changes, When processed, Then final state correct | RED |

### Integration Tests

| Test | Priority | Description | Status |
|------|----------|-------------|--------|
| Settings store supports optimistic | P1 | Store pattern verified | RED |
| Failed save triggers revert | P1 | Revert mechanism works | RED |
| Error toast on failure | P2 | Toast integration verified | RED |

---

## Files to Create

### Source Files

| File Path | Purpose | AC Coverage |
|-----------|---------|-------------|
| `src/components/shared/skeletons.tsx` | Composite skeleton components | AC-8.6.1 |
| `src/app/(main)/dashboard/loading.tsx` | Dashboard loading state | AC-8.6.1, AC-8.6.4 |
| `src/app/(main)/train/loading.tsx` | Training loading state | AC-8.6.1, AC-8.6.4 |
| `src/app/(main)/progress/loading.tsx` | Progress loading state | AC-8.6.1, AC-8.6.4 |
| `src/app/(main)/achievements/loading.tsx` | Achievements loading state | AC-8.6.1, AC-8.6.4 |
| `src/app/(main)/settings/loading.tsx` | Settings loading state | AC-8.6.1, AC-8.6.4 |
| `src/hooks/use-loading-timeout.ts` | Timeout fallback hook | AC-8.6.5 |

### Files to Modify

| File Path | Changes | AC Coverage |
|-----------|---------|-------------|
| `src/components/ui/button.tsx` | Add loading prop | AC-8.6.3 |

---

## Test Commands

```bash
# Run all Story 8.6 E2E tests
npx playwright test tests/e2e/8-6-loading-states-skeletons.spec.ts

# Run P0 + P1 tests only (critical path - 61 tests)
npx playwright test 8-6-loading-states-skeletons.spec.ts --grep "@P0|@P1"

# Run specific acceptance criterion
npx playwright test 8-6-loading-states-skeletons.spec.ts -g "AC-8.6.1"

# Run unit tests for skeleton components
npm run test -- skeletons.test.tsx

# Run unit tests for loading timeout hook
npm run test -- use-loading-timeout.test.ts

# Run integration tests
npm run test -- loading-states.test.ts

# Run all Story 8.6 tests
npm run test -- --grep "8.6|skeleton|loading"

# Run in headed mode (see browser)
npx playwright test 8-6-loading-states-skeletons.spec.ts --headed

# Debug specific test
npx playwright test 8-6-loading-states-skeletons.spec.ts --debug -g "dashboard skeleton"
```

---

## Definition of Done

- [ ] All 77 tests pass (currently RED - 0 passing)
- [ ] TypeScript strict mode: zero errors
- [ ] Production build succeeds
- [ ] CLS < 0.1 on all pages (Lighthouse audit)
- [ ] All loading.tsx files created
- [ ] Button loading prop implemented
- [ ] useLoadingTimeout hook implemented
- [ ] Composite skeleton components created
- [ ] 10-second timeout fallback working
- [ ] Optimistic updates working in Settings

---

## Notes

### Implementation Order (Recommended)

1. Create composite skeleton components (`skeletons.tsx`)
2. Create loading.tsx files for all routes
3. Extend Button with loading prop
4. Create useLoadingTimeout hook
5. Integrate timeout with loading states
6. Verify CLS < 0.1 (Lighthouse)
7. Implement optimistic updates in Settings

### Dependencies

- shadcn/ui Skeleton component (already exists)
- Loader2 icon from lucide-react (already installed)
- TrendGraphSkeleton (already exists)

### Known Considerations

- Canvas-based exercises may not work well with jsdom unit tests
- E2E tests may be flaky with timing-based skeleton visibility
- CLS measurement requires real browser environment

---

**Generated by TEA Agent (Murat)** - Following ATDD-workflow and test-quality best practices
