# ATDD Checklist: Story 6.2 - Skill Progress Cards

**Story:** As a user, I want to see my progress level for each skill, so that I know where I'm strong and where I need work.

**Status:** RED PHASE COMPLETE ✓
**Date:** 2026-01-12
**Test Architect:** TEA Agent (Murat)

---

## ATDD Workflow Status

### Phase 1: RED (Write Failing Tests) ✅ COMPLETE

**Objective:** Define acceptance criteria as executable tests BEFORE implementation.

**Created Test Files:**
1. ✅ `tests/e2e/6-2-skill-progress-cards.spec.ts` - E2E acceptance tests (11 tests)
2. ✅ `tests/unit/utils/skill-progress.test.ts` - Unit tests for calculations (30+ tests)
3. ✅ `tests/component/progress/skill-progress-card.test.tsx` - Component tests (20+ tests)

**Test Execution Results:**
- **E2E Tests:** 9 FAILED, 2 PASSED (expected - features not implemented)
- **Unit Tests:** FAILED (module not found - expected)
- **Component Tests:** FAILED (component not found - expected)

**Verification:** ✅ All tests failing for expected reasons (missing implementation)

---

### Phase 2: GREEN (Implementation)

**Status:** PENDING
**Next Steps:**
1. Create `src/lib/utils/skill-progress.ts` with calculation functions
2. Create `src/lib/constants/skills.ts` with skill definitions
3. Create `src/components/progress/skill-progress-card.tsx`
4. Create `src/components/progress/skills-grid.tsx`
5. Add skills section to dashboard (`src/app/(main)/dashboard/client.tsx`)
6. Create progress page (`src/app/(main)/progress/`)
7. Run tests again - expect GREEN

---

### Phase 3: REFACTOR

**Status:** PENDING
**Objectives:**
- Optimize performance (useMemo, React.memo)
- Improve accessibility (WCAG AA compliance)
- Code review and cleanup
- Ensure all tests remain GREEN

---

## Test Coverage Summary

### E2E Tests (Playwright) - 11 Total

#### [P0] Critical (2 tests)
- ✅ AC-6.2.1: Skill cards display on dashboard with name, icon, level, progress bar
- ✅ AC-6.2.1: Skill cards display on progress page with full grid

#### [P1] High Priority (4 tests)
- ✅ AC-6.2.2: Skill card shows sessions completed and last trained date
- ✅ AC-6.2.3: Trend indicator shows improving/stable/declining
- ✅ AC-6.2.4: Skills sorted by recommended first, then recently trained
- ✅ AC-6.2.5: Untrained skill shows "Not started" state

#### [P2] Medium Priority (2 tests)
- ✅ AC-6.2.1: Skills grid responsive layout
- ✅ Skill card updates after completing session

#### [P3] Low Priority (3 tests)
- ✅ Dashboard shows skills preview (top 3-4 skills)
- ✅ Skill icon displays correctly for each skill
- ✅ Accessibility: Progress bars have aria-labels

---

### Unit Tests (Vitest) - 30+ Tests

#### calculateSkillLevel() - 6 tests
- ✅ Calculate level 7 for 10 sessions averaging 75%
- ✅ Calculate level 10 for 20 sessions averaging 50%
- ✅ Cap level at 100 maximum
- ✅ Return level 0 for no sessions
- ✅ Handle single session with low score
- ✅ Handle mixed scores correctly

#### calculateProgressToNextLevel() - 4 tests
- ✅ Return 50% progress for 750 points (level 7)
- ✅ Return 99% progress for 1099 points (level 10)
- ✅ Return 0% progress for level 100 (max level)
- ✅ Return 0% progress for exactly 1000 points (level 10)

#### calculateTrend() - 6 tests
- ✅ Return "improving" when last 5 avg > previous 5 avg by ≥5%
- ✅ Return "stable" when last 5 avg changed by <5%
- ✅ Return "declining" when last 5 avg decreased by ≥5%
- ✅ Return null for fewer than 10 sessions
- ✅ Return null for empty sessions array
- ✅ Handle exactly 10 sessions correctly

#### getSkillProgressWithTrend() - 2 tests
- ✅ Return complete skill progress data for a skill
- ✅ Return level 0 data for untrained skill

#### getAllSkillProgress() - 2 tests
- ✅ Return progress for all skills (trained + untrained)
- ✅ Handle user with no training history

---

### Component Tests (Vitest) - 20+ Tests

#### Core Rendering - 5 tests
- ✅ Render skill name and icon
- ✅ Display level badge with correct level
- ✅ Display progress bar with correct percentage
- ✅ Display sessions completed count
- ✅ Display last trained date with relative time

#### Trend Indicators - 4 tests
- ✅ Display "↑ Improving" trend in green
- ✅ Display "→ Stable" trend in neutral color
- ✅ Display "↓ Declining" trend in amber/warning color
- ✅ Not display trend indicator when trend is null

#### Recommended Badge - 2 tests
- ✅ Display "Recommended" badge when isRecommended is true
- ✅ Not display "Recommended" badge when isRecommended is false

#### Not Started State - 3 tests
- ✅ Display "Not started" text when level is 0
- ✅ Display "Start Training" button for untrained skill
- ✅ Not display sessions or last trained for level 0

#### Interactions - 3 tests
- ✅ Call onClick handler when card is clicked
- ✅ Have hover state when onClick is provided
- ✅ Not have hover state when onClick is not provided

#### Accessibility - 3 tests
- ✅ Have aria-label on progress bar
- ✅ Have aria-label on skill icon
- ✅ Have aria-label on trend indicator

---

## Acceptance Criteria Mapping

### AC-6.2.1: Skill cards display name, icon, current level, and progress bar

**E2E Tests:**
- [P0] Skill cards display on dashboard with name, icon, level, progress bar
- [P0] Skill cards display on progress page with full grid
- [P2] Skills grid responsive layout

**Component Tests:**
- Render skill name and icon
- Display level badge with correct level
- Display progress bar with correct percentage

**Unit Tests:**
- calculateSkillLevel() - all 6 tests
- calculateProgressToNextLevel() - all 4 tests

**Status:** ✅ COVERED (13+ tests)

---

### AC-6.2.2: Skill cards show sessions completed and last trained date

**E2E Tests:**
- [P1] Skill card shows sessions completed and last trained date

**Component Tests:**
- Display sessions completed count
- Display last trained date with relative time

**Unit Tests:**
- getSkillProgressWithTrend() - returns sessionsCompleted and lastTrainedAt

**Status:** ✅ COVERED (4+ tests)

---

### AC-6.2.3: Trend indicator shows improving/stable/declining

**E2E Tests:**
- [P1] Trend indicator shows improving/stable/declining

**Component Tests:**
- Display "↑ Improving" trend in green
- Display "→ Stable" trend in neutral color
- Display "↓ Declining" trend in amber/warning color
- Not display trend indicator when trend is null

**Unit Tests:**
- calculateTrend() - all 6 tests

**Status:** ✅ COVERED (11+ tests)

---

### AC-6.2.4: Skills sorted by recommended first, then recently trained

**E2E Tests:**
- [P1] Skills sorted by recommended first, then recently trained

**Component Tests:**
- Display "Recommended" badge when isRecommended is true
- Not display "Recommended" badge when isRecommended is false

**Unit Tests:**
- getAllSkillProgress() - returns sorted skills

**Status:** ✅ COVERED (4+ tests)

---

### AC-6.2.5: Untrained skills show "Not started" state

**E2E Tests:**
- [P1] Untrained skill shows "Not started" state

**Component Tests:**
- Display "Not started" text when level is 0
- Display "Start Training" button for untrained skill
- Not display sessions or last trained for level 0

**Unit Tests:**
- getSkillProgressWithTrend() - returns level 0 data for untrained skill
- getAllSkillProgress() - handles user with no training history

**Status:** ✅ COVERED (7+ tests)

---

## Test Quality Metrics

### Test Distribution
- **E2E Tests:** 11 tests (comprehensive user journeys)
- **Unit Tests:** 30+ tests (pure function logic)
- **Component Tests:** 20+ tests (UI rendering and interactions)
- **Total:** 61+ test scenarios

### Priority Distribution
- **[P0] Critical:** 2 tests (must pass for production)
- **[P1] High:** 4 tests (core functionality)
- **[P2] Medium:** 2 tests (secondary features)
- **[P3] Low:** 3 tests (edge cases, accessibility)

### Coverage by Test Level
- **Unit Tests:** Business logic, calculations (30+ tests)
- **Component Tests:** UI rendering, interactions, accessibility (20+ tests)
- **E2E Tests:** User journeys, acceptance criteria (11 tests)

---

## Implementation Checklist

### Files to CREATE:

#### Utilities
- [ ] `src/lib/utils/skill-progress.ts`
  - [ ] calculateSkillLevel()
  - [ ] calculateProgressToNextLevel()
  - [ ] calculateTrend()
  - [ ] getSkillProgressWithTrend()
  - [ ] getAllSkillProgress()

#### Constants
- [ ] `src/lib/constants/skills.ts`
  - [ ] Skill interface
  - [ ] SkillCategory enum
  - [ ] SKILLS array (4 MVP skills)
  - [ ] getSkillById()
  - [ ] getSkillsByCategory()

#### Components
- [ ] `src/components/progress/skill-progress-card.tsx`
  - [ ] SkillProgressCard component
  - [ ] SkillProgressWithTrend interface
  - [ ] Trend indicators (↑ ↓ →)
  - [ ] Recommended badge
  - [ ] Not started state
  - [ ] Accessibility (aria-labels)

- [ ] `src/components/progress/skills-grid.tsx`
  - [ ] SkillsGrid component
  - [ ] Skill sorting logic
  - [ ] Responsive grid layout

#### Pages
- [ ] `src/app/(main)/progress/page.tsx` (if not exists)
  - [ ] Server Component
  - [ ] Metadata

- [ ] `src/app/(main)/progress/client.tsx` (if not exists)
  - [ ] Client Component
  - [ ] Tabs (Overview | Skills | History)
  - [ ] useLiveQuery for reactive updates

### Files to MODIFY:

- [ ] `src/app/(main)/dashboard/client.tsx`
  - [ ] Add "Your Skills" section
  - [ ] Import getAllSkillProgress()
  - [ ] Import SkillsGrid component
  - [ ] Show top 3-4 skills (preview mode)
  - [ ] "View All Skills" link → /progress

---

## Known Dependencies

### Prerequisites (Must Exist):
- ✅ Dexie database schema (`src/lib/db/schema.ts`) - Story 1.4
- ✅ Session entity with skillId field - Epic 3
- ✅ Dashboard page (`src/app/(main)/dashboard/`) - Story 6.1
- ✅ shadcn/ui components (Card, Progress, Badge) - Story 1.2
- ✅ date-fns (formatDistanceToNow) - Story 1.1

### Optional Dependencies:
- ⏳ Training modules with skillId mapping - Epic 3-4
- ⏳ Assessment recommendations - Epic 5
- ⏳ Progress page tabs (may be Story 6.3)

---

## Success Criteria

### RED Phase ✅ COMPLETE
- [x] All E2E tests written and failing appropriately
- [x] All unit tests written and failing appropriately
- [x] All component tests written and failing appropriately
- [x] Tests cover all 5 acceptance criteria
- [x] Test priorities assigned ([P0], [P1], [P2], [P3])

### GREEN Phase (Pending)
- [ ] All [P0] tests passing (2 critical tests)
- [ ] All [P1] tests passing (4 high-priority tests)
- [ ] All [P2] tests passing (2 medium-priority tests)
- [ ] All [P3] tests passing (3 low-priority tests)
- [ ] TypeScript strict mode: 0 errors
- [ ] Production build: SUCCESS

### REFACTOR Phase (Pending)
- [ ] Code review completed
- [ ] Performance optimized (useMemo, React.memo)
- [ ] Accessibility verified (WCAG AA)
- [ ] All tests still GREEN after refactoring

---

## Test Execution Commands

### Run All Tests for Story 6.2
```bash
# E2E tests
npx playwright test tests/e2e/6-2-skill-progress-cards.spec.ts

# Unit tests
npm run test -- skill-progress.test.ts

# Component tests
npm run test -- skill-progress-card.test.tsx

# Run all tests
npm run test && npx playwright test tests/e2e/6-2-skill-progress-cards.spec.ts
```

### Run by Priority
```bash
# Critical tests only (P0)
npx playwright test tests/e2e/6-2-skill-progress-cards.spec.ts --grep "@P0"

# High priority (P0 + P1)
npx playwright test tests/e2e/6-2-skill-progress-cards.spec.ts --grep "@P0|@P1"
```

### Debug Specific Test
```bash
# Debug E2E test
npx playwright test --debug -g "Skill cards display on dashboard"

# Watch mode for unit tests
npm run test:watch -- skill-progress.test.ts
```

---

## Notes for Implementation

### Key Algorithms

**Skill Level Calculation:**
```typescript
// Formula: Sum of all session scores / 100 = level (rounded down, cap at 100)
// Example: 15 sessions @ 75% = 1125 points / 100 = Level 11
const totalPoints = sessions.reduce((sum, s) => sum + s.score, 0);
const level = Math.min(Math.floor(totalPoints / 100), 100);
```

**Progress to Next Level:**
```typescript
// Formula: (totalPoints % 100) = points toward next level
// Example: 1150 points → 50 points toward next level → 50%
const progressPoints = totalPoints % 100;
```

**Trend Calculation:**
```typescript
// Compare last 5 sessions to previous 5 sessions
// Threshold: ≥5% change = improving/declining, <5% = stable
const last5Avg = last5Sessions.reduce((sum, s) => sum + s.score, 0) / 5;
const prev5Avg = prev5Sessions.reduce((sum, s) => sum + s.score, 0) / 5;
const percentChange = ((last5Avg - prev5Avg) / prev5Avg) * 100;

if (percentChange >= 5) return 'improving';
if (percentChange <= -5) return 'declining';
return 'stable';
```

### Skill Icons (Lucide React)
- Pattern Recognition: `Puzzle`
- Color Discrimination: `Palette`
- Mental Rotation: `RotateCw`
- Visual Search: `Search`

### Responsive Grid
- Mobile (<768px): 1 column
- Tablet (768-1023px): 2 columns
- Desktop (1024-1279px): 3 columns
- Large (1280px+): 4 columns

---

## Quality Standards

### Code Quality
- TypeScript strict mode: 0 errors
- ESLint: 0 warnings
- Production build: SUCCESS

### Test Quality
- Deterministic (no flaky tests)
- Isolated (no shared state)
- Explicit (clear Given-When-Then)
- Fast execution (<2 min for all tests)

### Accessibility (WCAG AA)
- Progress bars: aria-label with percentage
- Icons: aria-label with skill name
- Trend indicators: aria-label with trend state
- Keyboard navigation: Tab, Enter support
- Color contrast: 4.5:1 minimum

### Performance
- useLiveQuery for reactive updates
- useMemo for skill sorting
- React.memo for SkillProgressCard (if many cards)
- Dexie indexes: (userId, skillId, completedAt)

---

## References

- **Story File:** `docs/sprint-artifacts/6-2-skill-progress-cards.md`
- **Tech Spec:** `docs/sprint-artifacts/tech-spec-epic-6.md` (lines 665-679)
- **Epics:** `docs/epics.md` (lines 1475-1504)
- **Architecture:** `docs/architecture.md` (Skill progress patterns)
- **UX Design:** `docs/ux-design-specification.md` (SkillCard component)
- **Test README:** `tests/README.md` (Test levels and priorities)

---

**ATDD RED Phase Status:** ✅ COMPLETE

**Next Step:** Proceed to GREEN phase (implementation) to make all tests pass.

**Test Architect:** TEA Agent (Murat)
**Date:** 2026-01-12
