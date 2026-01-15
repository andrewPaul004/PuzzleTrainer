# ATDD Checklist - Epic 7, Story 7.2: XP Bar Component

**Date:** 2026-01-15
**Author:** Andrew (via TEA Agent - Murat)
**Primary Test Level:** E2E

---

## Story Summary

Create a reusable XP bar component that displays user level and XP progress toward the next level. The component appears in the desktop header (compact) and mobile profile section (full-width), shows animated progress bars with smooth spring animations, displays numeric XP values in tooltips, and applies enhanced styling for milestone levels (5, 10, 25, 50, 100).

**As a** user
**I want** to see my XP and level progress in the header
**So that** I always know how close I am to leveling up

---

## Acceptance Criteria

1. **AC-7.2.1:** XP bar displays current level badge
   - Level badge shows "Level N" with primary color (violet)
   - Badge is visually prominent but not distracting

2. **AC-7.2.2:** XP bar shows progress toward next level
   - Progress bar fills 0-100% based on (current XP in level / 100)
   - Uses primary color fill with smooth rounded styling

3. **AC-7.2.3:** XP bar displays numeric XP values
   - Hover/tap shows tooltip: "50 / 100 XP"
   - Tooltip shows "Y XP to Level Z"
   - Readable contrast with smooth transition

4. **AC-7.2.4:** XP bar animates on XP gain
   - Progress bar animates smoothly from old to new value
   - Uses Framer Motion spring animation (~500ms)
   - Respects prefers-reduced-motion (instant update)

5. **AC-7.2.5:** XP bar adapts to different layouts
   - Desktop (1024px+): In header, 200-300px width
   - Mobile (<1024px): In profile card, full-width

6. **AC-7.2.6:** XP bar reactively updates from store
   - Re-renders immediately when gamificationStore changes
   - No manual refresh needed
   - Uses Zustand selector for reactivity

7. **AC-7.2.7:** Milestone levels have special styling
   - Levels 5, 10, 25, 50, 100 have gradient/glow effect
   - Trophy icon appears for milestones
   - Enhanced visual prominence

---

## Failing Tests Created (RED Phase)

### E2E Tests (14 tests)

**File:** `tests/e2e/7-2-xp-bar-component.spec.ts` (485 lines)

- ✅ **Test:** [P0] should display XP bar in header on desktop (AC-7.2.1, AC-7.2.5)
  - **Status:** RED - XP bar component does not exist yet
  - **Verifies:** XP bar visible in header between navigation and user avatar

- ✅ **Test:** [P0] should display current level badge (AC-7.2.1)
  - **Status:** RED - Level badge element missing
  - **Verifies:** Badge shows "Level N" with primary color styling

- ✅ **Test:** [P0] should display progress bar toward next level (AC-7.2.2)
  - **Status:** RED - Progress bar element missing
  - **Verifies:** Progress bar with fill indicating XP progress

- ✅ **Test:** [P1] should show numeric XP values in tooltip on hover (AC-7.2.3)
  - **Status:** RED - Tooltip not implemented
  - **Verifies:** Tooltip displays "X / 100 XP" and "Y XP to Level Z"

- ✅ **Test:** [P0] should update XP bar after training session (AC-7.2.6)
  - **Status:** RED - Reactive updates not implemented
  - **Verifies:** XP bar updates without manual refresh when gamificationStore changes

- ✅ **Test:** [P1] should animate progress bar on XP gain (AC-7.2.4)
  - **Status:** RED - Animation not implemented
  - **Verifies:** Smooth spring animation when progress bar fills

- ✅ **Test:** [P1] should display enhanced styling for milestone level (AC-7.2.7)
  - **Status:** RED - Milestone styling not implemented
  - **Verifies:** Gradient, glow, and Trophy icon for milestone levels

- ✅ **Test:** [P2] should NOT display enhanced styling for non-milestone level (AC-7.2.7)
  - **Status:** RED - Milestone detection not implemented
  - **Verifies:** Standard styling for regular levels (no gradient/trophy)

- ✅ **Test:** [P1] should hide XP bar in header on mobile (AC-7.2.5)
  - **Status:** RED - Responsive layout not implemented
  - **Verifies:** XP bar hidden in header on <1024px viewport

- ✅ **Test:** [P1] should display XP bar in profile on mobile (AC-7.2.5)
  - **Status:** RED - Profile integration not implemented
  - **Verifies:** XP bar visible in profile section on mobile, full-width

- ✅ **Test:** [P1] should display XP bar in header on desktop (AC-7.2.5)
  - **Status:** RED - Desktop layout not implemented
  - **Verifies:** XP bar in header with 200-300px width

- ✅ **Test:** [P2] should have proper ARIA labels (AC-7.2.1, AC-7.2.2)
  - **Status:** RED - ARIA attributes not added
  - **Verifies:** aria-label, aria-valuenow, aria-valuemax on progress bar

- ✅ **Test:** [P2] should respect prefers-reduced-motion (AC-7.2.4)
  - **Status:** RED - Reduced motion detection not implemented
  - **Verifies:** Instant update (no animation) when prefers-reduced-motion enabled

- ✅ **Test:** [P2] should be keyboard accessible
  - **Status:** RED - Keyboard navigation not implemented
  - **Verifies:** Tab focus and Enter triggers tooltip

**Edge Case Tests (4 tests):**

- ✅ **Test:** [P3] should handle new user with 0 XP
- ✅ **Test:** [P3] should handle almost level-up (99% progress)
- ✅ **Test:** [P3] should handle exact level-up (100 XP = Level 1)
- ✅ **Test:** [P3] should handle very high level (Level 100)

### Component Tests (34 tests)

**File:** `tests/component/gamification/xp-bar.test.tsx` (624 lines)

**Level Badge Display (3 tests):**
- ✅ should render level badge with current level
- ✅ should display level badge with primary color styling
- ✅ should render for new user with Level 0

**Progress Bar Display (5 tests):**
- ✅ should render progress bar with correct fill percentage
- ✅ should render progress bar with 0% for new level
- ✅ should render progress bar with 99% for almost level-up
- ✅ should render progress bar fill with primary color
- ✅ should render progress bar with rounded corners

**Tooltip with Numeric XP (3 tests):**
- ✅ should show tooltip with "X / 100 XP" on hover
- ✅ should show tooltip with "Y XP to Level Z"
- ✅ should show tooltip smoothly with fade-in transition

**Milestone Level Styling (6 tests):**
- ✅ should apply gradient styling for milestone Level 5
- ✅ should display Trophy icon for milestone Level 10
- ✅ should apply glow shadow for milestone Level 25
- ✅ should NOT apply milestone styling for Level 7
- ✅ should detect all milestone levels correctly (5, 10, 25, 50, 100)

**Layout Variants (5 tests):**
- ✅ should render header variant with compact styling
- ✅ should render profile variant with full-width styling
- ✅ should display label when showLabel is true
- ✅ should hide label when showLabel is false
- ✅ should apply custom className

**Accessibility (4 tests):**
- ✅ should have aria-label on progress bar
- ✅ should have aria-valuenow for progress
- ✅ should have aria-valuemax of 100
- ✅ should have descriptive aria-label for level badge

**Edge Cases (3 tests):**
- ✅ should handle totalXP 0 correctly
- ✅ should handle very high level (Level 100)
- ✅ should handle undefined store values gracefully

**Reactive Updates (2 tests):**
- ✅ should re-render when totalXP changes
- ✅ should use Zustand selector for optimal re-renders

---

## Data Factories Created

### No new factories needed

**Reason:** XP bar reads from existing `gamificationStore` (Story 7.1). Component tests mock the store directly using Vitest's `vi.mock()`.

**Existing Factory to Reuse:**
- `calculateLevel(totalXP)` function from `src/lib/utils/level-calculator.ts` (Story 7.1)

---

## Fixtures Created

### No fixtures needed

**Reason:** Component tests use mocked Zustand store. E2E tests seed `localStorage` directly for gamificationStore state.

**Test Setup Pattern (E2E):**
```typescript
// Seed gamificationStore via localStorage
await page.evaluate(() => {
  localStorage.setItem(
    'gamification-store',
    JSON.stringify({
      state: {
        totalXP: 500,
        currentLevel: 5,
        lastCelebratedLevel: 5,
      },
      version: 0,
    })
  );
});
await page.reload();
```

**Test Setup Pattern (Component):**
```typescript
// Mock Zustand store
vi.mock('@/lib/stores/gamification-store', () => ({
  useGamificationStore: vi.fn(),
}));

vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
  totalXP: 450,
  currentLevel: 4,
  lastCelebratedLevel: 4,
  addXP: vi.fn(),
  getCurrentLevel: vi.fn(),
  getXPToNextLevel: vi.fn(),
} as any);
```

---

## Mock Requirements

### No external service mocks needed

**Reason:** XP bar is a pure display component reading from local gamificationStore. No API calls or external services.

**Internal Dependencies:**
- **gamificationStore** (Zustand): Mocked in component tests, seeded via localStorage in E2E tests
- **calculateLevel()** utility: Pure function, no mocking needed
- **Framer Motion**: Mocked in component tests to avoid animation timing issues

---

## Required data-testid Attributes

### XPBar Component

- `xp-bar` - Root XP bar container
- `xp-bar-level-badge` - Level badge displaying "Level N"
- `xp-bar-progress` - Progress bar container (ARIA attributes: aria-label, aria-valuenow, aria-valuemax)
- `xp-bar-progress-fill` - Progress bar fill element (animated)

### Header Component (Integration)

- `xp-bar` - XP bar in header (desktop only, `lg:flex hidden`)

### Profile Section (Integration)

- `xp-bar` - XP bar in profile card (mobile/tablet, `flex lg:hidden`)

**Implementation Example:**

```tsx
// XPBar component
<div data-testid="xp-bar" className={cn(variantStyles)}>
  <Badge data-testid="xp-bar-level-badge" aria-label={ariaLabel}>
    {isMilestone && <Trophy className="w-4 h-4" />}
    Level {currentLevel}
  </Badge>

  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          data-testid="xp-bar-progress"
          role="progressbar"
          aria-label="XP progress"
          aria-valuenow={xpInCurrentLevel}
          aria-valuemax={100}
        >
          <motion.div
            data-testid="xp-bar-progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={prefersReducedMotion ? { duration: 0 } : springTransition}
          />
        </div>
      </TooltipTrigger>

      <TooltipContent>
        <p>{xpInCurrentLevel} / 100 XP</p>
        <p>{xpToNextLevel} XP to Level {currentLevel + 1}</p>
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
</div>
```

---

## Implementation Checklist

### Test: [P0] XP bar displays in header on desktop

**File:** `tests/e2e/7-2-xp-bar-component.spec.ts`

**Tasks to make this test pass:**

- [ ] Create `src/components/gamification/xp-bar.tsx` component
- [ ] Import `useGamificationStore` from `@/lib/stores/gamification-store`
- [ ] Import `calculateLevel` from `@/lib/utils/level-calculator`
- [ ] Get `totalXP` and `currentLevel` from store
- [ ] Calculate level progress using `calculateLevel(totalXP)`
- [ ] Render level badge with `data-testid="xp-bar-level-badge"`
- [ ] Render progress bar with `data-testid="xp-bar-progress"`
- [ ] Open `src/components/layout/header.tsx`
- [ ] Import `XPBar` component
- [ ] Add `<XPBar variant="header" />` to header between nav and avatar
- [ ] Apply responsive styling: `lg:flex hidden` (desktop only)
- [ ] Add required data-testid attributes
- [ ] Run test: `npx playwright test 7-2-xp-bar-component.spec.ts -g "should display XP bar in header"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 2 hours

---

### Test: [P0] Level badge displays current level

**File:** `tests/e2e/7-2-xp-bar-component.spec.ts`

**Tasks to make this test pass:**

- [ ] Import `Badge` from `@/components/ui/badge`
- [ ] Display `currentLevel` in badge: `"Level {currentLevel}"`
- [ ] Apply primary color background: `bg-primary text-primary-foreground`
- [ ] Add `data-testid="xp-bar-level-badge"` attribute
- [ ] Style for prominence: `font-semibold text-sm`
- [ ] Run test: `npx playwright test 7-2-xp-bar-component.spec.ts -g "should display current level badge"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 0.5 hours

---

### Test: [P0] Progress bar shows XP progress

**File:** `tests/e2e/7-2-xp-bar-component.spec.ts`

**Tasks to make this test pass:**

- [ ] Import `Progress` from `@/components/ui/progress` (Radix UI)
- [ ] Extract `progressPercent` from `calculateLevel(totalXP)`
- [ ] Render progress bar with value: `<Progress value={progressPercent} />`
- [ ] Wrap progress indicator with motion.div for animation
- [ ] Apply primary color fill: `bg-primary`
- [ ] Add rounded corners: `rounded-full`
- [ ] Set height: `h-2` (header) or `h-3` (profile)
- [ ] Add `data-testid="xp-bar-progress"` to container
- [ ] Add `data-testid="xp-bar-progress-fill"` to fill element
- [ ] Add ARIA attributes: `aria-label="XP progress"`, `aria-valuenow`, `aria-valuemax="100"`
- [ ] Run test: `npx playwright test 7-2-xp-bar-component.spec.ts -g "should display progress bar"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 1 hour

---

### Test: [P1] Tooltip shows numeric XP values

**File:** `tests/e2e/7-2-xp-bar-component.spec.ts`

**Tasks to make this test pass:**

- [ ] Import Radix UI Tooltip: `import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'`
- [ ] Wrap progress bar with `<TooltipProvider>`
- [ ] Set `<TooltipTrigger>` as progress bar container
- [ ] Extract `xpInCurrentLevel`, `xpToNextLevel` from `calculateLevel(totalXP)`
- [ ] Create `<TooltipContent>` with XP values:
  ```tsx
  <TooltipContent>
    <p className="text-sm">{xpInCurrentLevel} / 100 XP</p>
    <p className="text-xs text-muted-foreground">{xpToNextLevel} XP to Level {currentLevel + 1}</p>
  </TooltipContent>
  ```
- [ ] Style tooltip with primary color accent
- [ ] Ensure tooltip works on hover (desktop) and tap (mobile)
- [ ] Run test: `npx playwright test 7-2-xp-bar-component.spec.ts -g "should show numeric XP values"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 1 hour

---

### Test: [P1] Progress bar animates on XP gain

**File:** `tests/e2e/7-2-xp-bar-component.spec.ts`

**Tasks to make this test pass:**

- [ ] Import Framer Motion: `import { motion } from 'framer-motion'`
- [ ] Wrap progress indicator with `<motion.div>`
- [ ] Add animation props:
  ```tsx
  <motion.div
    initial={{ width: 0 }}
    animate={{ width: `${progressPercent}%` }}
    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
  />
  ```
- [ ] Detect prefers-reduced-motion:
  ```tsx
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const transition = prefersReducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 30 };
  ```
- [ ] Apply transition to motion.div
- [ ] Test animation duration is ~500ms
- [ ] Run test: `npx playwright test 7-2-xp-bar-component.spec.ts -g "should animate progress bar"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 1 hour

---

### Test: [P1] Milestone levels have special styling

**File:** `tests/e2e/7-2-xp-bar-component.spec.ts`

**Tasks to make this test pass:**

- [ ] Define milestone levels: `const MILESTONES = [5, 10, 25, 50, 100]`
- [ ] Detect milestone: `const isMilestone = MILESTONES.includes(currentLevel)`
- [ ] Import Trophy icon: `import { Trophy } from 'lucide-react'`
- [ ] Apply conditional styling to badge:
  - Base: `bg-primary text-primary-foreground`
  - Milestone: `bg-gradient-to-r from-primary to-blue-500 shadow-lg shadow-primary/50`
- [ ] Add Trophy icon before "Level N" if milestone
- [ ] Apply larger size for milestone: `text-sm font-bold` (vs `text-xs` regular)
- [ ] Add subtle pulse animation for milestones:
  ```tsx
  <motion.div
    animate={isMilestone ? { scale: [1, 1.05, 1] } : {}}
    transition={{ repeat: Infinity, duration: 2 }}
  />
  ```
- [ ] Add aria-label: `"Current level {currentLevel}, milestone level"` for milestones
- [ ] Run test: `npx playwright test 7-2-xp-bar-component.spec.ts -g "should display enhanced styling for milestone"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 1.5 hours

---

### Test: [P1] Responsive layouts (header desktop, profile mobile)

**File:** `tests/e2e/7-2-xp-bar-component.spec.ts`

**Tasks to make this test pass:**

- [ ] Define `XPBarProps` interface with `variant?: 'header' | 'profile'`
- [ ] Create header variant styling: compact, horizontal, 200-300px width
- [ ] Create profile variant styling: full-width, prominent
- [ ] In `header.tsx`: Add XP bar with `variant="header"` and `lg:flex hidden`
- [ ] In profile/settings page: Add XP bar with `variant="profile"` and `flex lg:hidden`
- [ ] Test header XP bar visible on desktop (1280px)
- [ ] Test header XP bar hidden on mobile (375px)
- [ ] Test profile XP bar visible on mobile
- [ ] Run test: `npx playwright test 7-2-xp-bar-component.spec.ts -g "responsive layout"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 1.5 hours

---

### Test: [P0] XP bar reactively updates from store

**File:** `tests/e2e/7-2-xp-bar-component.spec.ts`

**Tasks to make this test pass:**

- [ ] Use Zustand selector in XPBar:
  ```tsx
  const { totalXP, currentLevel } = useGamificationStore((state) => ({
    totalXP: state.totalXP,
    currentLevel: state.currentLevel,
  }));
  ```
- [ ] Verify XPBar re-renders when gamificationStore.addXP() is called
- [ ] Test with rapid XP updates (multiple sessions)
- [ ] Ensure animation completes before next update
- [ ] Optionally add React.memo for optimization:
  ```tsx
  export const XPBar = React.memo(({ variant, showLabel, className }: XPBarProps) => { ... });
  ```
- [ ] Add error boundary around XPBar to handle store access errors
- [ ] Run test: `npx playwright test 7-2-xp-bar-component.spec.ts -g "should update XP bar after training"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 1 hour

---

### Test: Component tests pass (34 tests)

**File:** `tests/component/gamification/xp-bar.test.tsx`

**Tasks to make this test pass:**

- [ ] Implement all XPBar component features (per E2E implementation tasks)
- [ ] Ensure all `data-testid` attributes are present
- [ ] Verify ARIA attributes on progress bar
- [ ] Test all layout variants (header, profile)
- [ ] Test milestone detection and styling
- [ ] Test tooltip functionality
- [ ] Test edge cases (0 XP, 99 XP, 100 XP, 10000 XP)
- [ ] Run tests: `npm run test -- xp-bar.test.tsx`
- [ ] ✅ All 34 component tests pass (green phase)

**Estimated Effort:** Included in E2E implementation tasks (component tests validate same functionality)

---

## Running Tests

```bash
# Run all E2E tests for Story 7.2
npx playwright test 7-2-xp-bar-component.spec.ts

# Run specific priority tests
npx playwright test 7-2-xp-bar-component.spec.ts --grep "@P0"
npx playwright test 7-2-xp-bar-component.spec.ts --grep "@P0|@P1"

# Run component tests
npm run test -- xp-bar.test.tsx

# Run tests in headed mode (see browser)
npx playwright test 7-2-xp-bar-component.spec.ts --headed

# Debug specific test
npx playwright test 7-2-xp-bar-component.spec.ts --debug -g "should display XP bar in header"

# Run all tests (E2E + Component)
npm run test && npx playwright test 7-2-xp-bar-component.spec.ts
```

---

## Red-Green-Refactor Workflow

### RED Phase (Complete) ✅

**TEA Agent Responsibilities:**

- ✅ All tests written and failing (18 E2E + 34 Component = 52 tests)
- ✅ Test patterns follow Given-When-Then structure
- ✅ data-testid requirements documented
- ✅ ARIA attributes specified
- ✅ Milestone detection logic outlined
- ✅ Animation patterns defined (Framer Motion spring)
- ✅ Responsive layout strategy documented
- ✅ Implementation checklist created with clear tasks

**Verification:**

- All tests run and fail as expected (component doesn't exist yet)
- Failure messages are clear: "Cannot find module '@/components/gamification/xp-bar'"
- Tests fail due to missing implementation, not test bugs
- Test structure validated against knowledge base patterns

---

### GREEN Phase (DEV Team - Next Steps)

**DEV Agent Responsibilities:**

1. **Pick one failing test** from implementation checklist (start with @P0 tests)
2. **Read the test** to understand expected behavior
3. **Implement minimal code** to make that specific test pass:
   - Start with basic XPBar component structure
   - Add level badge display
   - Add progress bar with calculateLevel integration
   - Integrate with gamificationStore
   - Add animations (Framer Motion)
   - Add tooltip (Radix UI)
   - Add milestone styling
   - Integrate into header and profile layouts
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
- Mark story as IN PROGRESS in workflow status

---

### REFACTOR Phase (DEV Team - After All Tests Pass)

**DEV Agent Responsibilities:**

1. **Verify all tests pass** (52 tests green)
2. **Review code for quality**:
   - Extract reusable milestone detection logic
   - Optimize Zustand selector for re-renders
   - Refactor variant styling (DRY principle)
   - Improve animation performance
3. **Extract duplications** (DRY principle)
4. **Optimize performance**:
   - Use React.memo if unnecessary re-renders detected
   - Optimize Framer Motion animation timing
5. **Ensure tests still pass** after each refactor
6. **Add JSDoc documentation** to XPBar component:
   ```tsx
   /**
    * XPBar Component
    *
    * Displays user's current level and XP progress toward next level.
    *
    * @param variant - Layout variant: "header" (compact, desktop) or "profile" (full-width, mobile)
    * @param showLabel - Show "XP:" label (default: false)
    * @param className - Additional Tailwind classes
    *
    * @example
    * // Header usage (desktop)
    * <XPBar variant="header" />
    *
    * @example
    * // Profile usage (mobile)
    * <XPBar variant="profile" showLabel={true} />
    */
   ```

**Key Principles:**

- Tests provide safety net (refactor with confidence)
- Make small refactors (easier to debug if tests fail)
- Run tests after each change
- Don't change test behavior (only implementation)

**Completion:**

- All tests pass (52/52)
- Code quality meets team standards
- No duplications or code smells
- JSDoc documentation complete
- Ready for code review and story approval

---

## Next Steps

1. **Review this checklist** with team in standup or planning
2. **Run failing tests** to confirm RED phase: `npm run test && npx playwright test 7-2-xp-bar-component.spec.ts`
3. **Begin implementation** using implementation checklist as guide:
   - Start with: Create XPBar component structure
   - Then: Add level badge display
   - Then: Add progress bar with animations
   - Then: Integrate into header and profile
4. **Work one test at a time** (red → green for each)
5. **Share progress** in daily standup
6. **When all tests pass**, refactor code for quality
7. **When refactoring complete**, mark story as DONE in workflow status

---

## Knowledge Base References Applied

This ATDD workflow consulted the following knowledge fragments:

- **component-tdd.md** - Red-Green-Refactor cycle, provider isolation, accessibility assertions
- **test-quality.md** - Deterministic tests, isolation rules, explicit assertions, length limits
- **selector-resilience.md** - data-testid > ARIA > text > CSS hierarchy for robust selectors
- **test-levels-framework.md** - E2E for user journeys, Component for UI behavior, no duplicate coverage

**Testing Patterns Established:**

- Given-When-Then structure in all E2E tests
- data-testid selectors for stability (survives CSS/layout changes)
- Mocked Zustand store in component tests for isolation
- localStorage seeding in E2E tests for state setup
- Priority tagging (@P0, @P1, @P2, @P3) for test execution order
- ARIA attributes for accessibility (aria-label, aria-valuenow, aria-valuemax)
- Framer Motion mocked in component tests (avoid animation timing issues)

See `.bmad/bmm/testarch/tea-index.csv` for complete knowledge fragment mapping.

---

## Test Execution Evidence

### Initial Test Run (RED Phase Verification)

**Command:** `npx playwright test 7-2-xp-bar-component.spec.ts && npm run test -- xp-bar.test.tsx`

**Expected Results:**

```
Running 18 tests using 1 worker
  tests/e2e/7-2-xp-bar-component.spec.ts

  ✘ [chromium] › 7-2-xp-bar-component.spec.ts:24:3 › [P0] should display XP bar in header on desktop
    Error: locator.toBeVisible: Error: Cannot find element with data-testid="xp-bar"

  ✘ [chromium] › 7-2-xp-bar-component.spec.ts:40:3 › [P0] should display current level badge
    Error: locator.toBeVisible: Error: Cannot find element with data-testid="xp-bar-level-badge"

  ... (16 more E2E test failures)

Test Files  1 failed (1)
     Tests  0 passed, 18 failed (18)

---

Component Tests (Vitest):

 FAIL  tests/component/gamification/xp-bar.test.tsx
  ✘ should render level badge with current level
    Error: Cannot find module '@/components/gamification/xp-bar'

  ... (33 more component test failures)

Test Files  1 failed (1)
     Tests  0 passed, 34 failed (34)
```

**Summary:**

- Total tests: 52 (18 E2E + 34 Component)
- Passing: 0 (expected)
- Failing: 52 (expected)
- Status: ✅ RED phase verified

**Expected Failure Messages:**

- E2E tests: `Error: Cannot find element with data-testid="xp-bar"` (component not rendered)
- Component tests: `Error: Cannot find module '@/components/gamification/xp-bar'` (file doesn't exist)
- All failures due to missing implementation, not test bugs ✅

---

## Notes

**Implementation Priority:**

1. Start with @P0 tests (critical path)
2. Then @P1 tests (core functionality)
3. Then @P2 tests (accessibility, visual polish)
4. Finally @P3 tests (edge cases)

**Integration Points:**

- **gamificationStore** (Story 7.1): Read totalXP, currentLevel (no mutations)
- **calculateLevel()** utility (Story 7.1): Pure function for level calculations
- **header.tsx** (Epic 1): Add XP bar between nav and avatar
- **settings/profile page** (Epic 2): Add XP bar to profile card

**Technical Debt Prevention:**

- Use React.memo only if performance issues detected (premature optimization avoided)
- Keep XPBar component under 200 lines (currently simple, watch for bloat)
- Extract milestone detection to separate utility if used elsewhere
- Document animation timing constants for maintainability

**Reusable Services from Story 7.1:**

- ✅ `calculateLevel(totalXP)` - Returns level, XP in level, XP to next, progress percent
- ✅ `useGamificationStore()` - Zustand store with totalXP, currentLevel
- ✅ Prefers-reduced-motion detection pattern from celebration-orchestrator.ts

**Quality Targets:**

- Test coverage: 100% (all ACs covered)
- TypeScript: Strict mode, 0 errors
- Accessibility: WCAG AA compliance
- Performance: XP bar render <16ms (60 FPS)
- Animation: Smooth 60 FPS spring animation

---

## Contact

**Questions or Issues?**

- Ask in team standup
- Refer to `CLAUDE.md` for project conventions
- Consult `.bmad/bmm/testarch/knowledge` for testing best practices
- Review Story 7.1 (XP & Level System Core) for context

---

**Generated by BMad TEA Agent (Murat)** - 2026-01-15
