# ATDD Checklist - Epic 1, Story 3: Core Layout Components

**Date:** 2025-12-23
**Author:** Claude Code
**Primary Test Level:** E2E + Component

---

## Story Summary

This story creates the core navigation and layout components for the application, implementing responsive desktop header and mobile bottom navigation patterns. The layout adapts between breakpoints and includes smooth page transitions.

**As a** user
**I want** consistent navigation and layout across the app
**So that** I always know where I am and can easily navigate

---

## Acceptance Criteria

1. **AC1:** Desktop (1024px+) displays top header with logo, navigation links, XP bar placeholder, and user avatar placeholder

2. **AC2:** Mobile (<1024px) displays bottom tab navigation with 4 items (Home, Train, Progress, Profile)

3. **AC3:** Smooth transitions between pages using Framer Motion

4. **AC4:** Active navigation state clearly indicated with primary color highlight (#8b5cf6)

5. **AC5:** Layout adapts responsively between breakpoints:
   - Mobile: 0px
   - Tablet: 768px
   - Desktop: 1024px
   - Large: 1280px

6. **AC6:** Content area has max-width container (1200px) centered on large screens

7. **AC7:** Touch targets minimum 44x44px on mobile for accessibility

8. **AC8:** Navigation items match specification: Dashboard, Train, Progress, Profile

---

## Failing Tests Created (RED Phase)

### E2E Tests - Desktop Header (8 tests)

**File:** `tests/e2e/05-layout-desktop-header.spec.ts`

- ✅ **Test:** [P1] AC1: Desktop header renders at viewport width ≥1024px
  - **Status:** RED - Header component not yet created
  - **Verifies:** Header visible at 1024px and 1280px, hidden at 768px and 640px

- ✅ **Test:** [P1] AC1: Header contains logo with correct branding
  - **Status:** RED - Logo element not yet implemented
  - **Verifies:** Logo element exists with correct text/image and data-testid

- ✅ **Test:** [P1] AC8: Header displays all navigation links (Dashboard, Train, Progress, Profile)
  - **Status:** RED - Navigation links not yet implemented
  - **Verifies:** All 4 navigation links present with correct text

- ✅ **Test:** [P1] AC1: Header contains XP bar placeholder
  - **Status:** RED - XP bar placeholder not yet implemented
  - **Verifies:** XP placeholder element exists with data-testid

- ✅ **Test:** [P1] AC1: Header contains user avatar placeholder
  - **Status:** RED - Avatar placeholder not yet implemented
  - **Verifies:** Avatar placeholder element exists with data-testid

- ✅ **Test:** [P1] AC4: Active navigation state uses primary color (#8b5cf6)
  - **Status:** RED - Active state logic not yet implemented
  - **Verifies:** Active nav link has primary color (rgb(139, 92, 246))

- ✅ **Test:** [P2] AC4: Active navigation state updates on route change
  - **Status:** RED - Route-based active state not yet implemented
  - **Verifies:** Active indicator moves when navigating between routes

- ✅ **Test:** [P2] AC3: Header uses design tokens for spacing
  - **Status:** RED - Design token usage not yet implemented
  - **Verifies:** Header uses CSS variables for spacing (--space-md, --space-lg)

### E2E Tests - Mobile Navigation (8 tests)

**File:** `tests/e2e/06-layout-mobile-nav.spec.ts`

- ✅ **Test:** [P1] AC2: Mobile nav renders at viewport width <1024px
  - **Status:** RED - Mobile nav component not yet created
  - **Verifies:** Mobile nav visible at 640px and 768px, hidden at 1024px and 1280px

- ✅ **Test:** [P1] AC2: Mobile nav positioned fixed at bottom
  - **Status:** RED - Fixed positioning not yet implemented
  - **Verifies:** Mobile nav has position:fixed and bottom:0

- ✅ **Test:** [P1] AC8: Mobile nav displays all 4 tab items
  - **Status:** RED - Tab items not yet implemented
  - **Verifies:** All 4 tabs present (Dashboard, Train, Progress, Profile)

- ✅ **Test:** [P1] AC7: Touch targets are minimum 44x44px
  - **Status:** RED - Touch target sizing not yet implemented
  - **Verifies:** Each tab has min height and width of 44px

- ✅ **Test:** [P1] AC4: Active tab uses primary color indicator
  - **Status:** RED - Active tab styling not yet implemented
  - **Verifies:** Active tab has primary color (rgb(139, 92, 246))

- ✅ **Test:** [P2] AC4: Active tab indicator updates on route change
  - **Status:** RED - Route-based active state not yet implemented
  - **Verifies:** Active indicator moves when navigating via tabs

- ✅ **Test:** [P2] AC2: Mobile nav includes icons for each tab
  - **Status:** RED - Icons not yet implemented
  - **Verifies:** Each tab has icon element (SVG or icon component)

- ✅ **Test:** [P3] AC2: Mobile nav respects safe area insets on iOS
  - **Status:** RED - Safe area handling not yet implemented
  - **Verifies:** Mobile nav uses padding-bottom for safe area

### E2E Tests - Layout & Responsive Behavior (7 tests)

**File:** `tests/e2e/07-layout-responsive.spec.ts`

- ✅ **Test:** [P1] AC5: Layout adapts at mobile breakpoint (0-767px)
  - **Status:** RED - Responsive layout not yet implemented
  - **Verifies:** Mobile nav shown, header hidden at 320px, 640px, 767px

- ✅ **Test:** [P1] AC5: Layout adapts at tablet breakpoint (768-1023px)
  - **Status:** RED - Responsive layout not yet implemented
  - **Verifies:** Mobile nav shown, header hidden at 768px, 900px

- ✅ **Test:** [P1] AC5: Layout adapts at desktop breakpoint (1024px+)
  - **Status:** RED - Responsive layout not yet implemented
  - **Verifies:** Header shown, mobile nav hidden at 1024px, 1200px

- ✅ **Test:** [P1] AC5: Layout adapts at large breakpoint (1280px+)
  - **Status:** RED - Responsive layout not yet implemented
  - **Verifies:** Header shown, mobile nav hidden, max-width applied at 1280px, 1440px

- ✅ **Test:** [P1] AC6: Content container has max-width of 1200px on large screens
  - **Status:** RED - Max-width container not yet implemented
  - **Verifies:** Content area has max-width: 1200px at ≥1280px viewport

- ✅ **Test:** [P2] AC6: Content container is centered with auto margins
  - **Status:** RED - Container centering not yet implemented
  - **Verifies:** Container has margin-left:auto and margin-right:auto

- ✅ **Test:** [P2] AC5: Layout uses design token breakpoints
  - **Status:** RED - Breakpoint token usage not yet verified
  - **Verifies:** Responsive behavior matches Tailwind breakpoints (md:768, lg:1024, xl:1280)

### E2E Tests - Page Transitions (5 tests)

**File:** `tests/e2e/08-layout-transitions.spec.ts`

- ✅ **Test:** [P1] AC3: Framer Motion installed and configured
  - **Status:** RED - Framer Motion not yet integrated
  - **Verifies:** framer-motion package present in package.json

- ✅ **Test:** [P1] AC3: Page transitions are smooth when navigating
  - **Status:** RED - AnimatePresence not yet implemented
  - **Verifies:** Opacity/transform animation visible during navigation

- ✅ **Test:** [P2] AC3: Transitions use design token timing (200ms)
  - **Status:** RED - Transition timing not yet configured
  - **Verifies:** Animation duration matches --transition-normal (200ms)

- ✅ **Test:** [P2] AC3: Transitions respect prefers-reduced-motion
  - **Status:** RED - Reduced motion support not yet implemented
  - **Verifies:** No animations when prefers-reduced-motion:reduce is set

- ✅ **Test:** [P3] AC3: Transitions have ease-in-out timing function
  - **Status:** RED - Easing function not yet configured
  - **Verifies:** Animation uses ease or ease-in-out timing function

### E2E Tests - Auth Layout (3 tests)

**File:** `tests/e2e/09-layout-auth.spec.ts`

- ✅ **Test:** [P2] AC8: Auth layout exists and renders without navigation
  - **Status:** RED - Auth layout not yet created
  - **Verifies:** /login route (placeholder) renders without header or mobile nav

- ✅ **Test:** [P2] AC8: Auth layout uses centered content layout
  - **Status:** RED - Centered layout not yet implemented
  - **Verifies:** Auth content is centered horizontally and vertically

- ✅ **Test:** [P3] AC8: Auth layout maintains dark mode theme
  - **Status:** RED - Theme inheritance not yet verified
  - **Verifies:** Auth pages inherit dark mode from root layout

### Component Tests - Header Component (6 tests)

**File:** `tests/component/layout/header.test.tsx`

- ✅ **Test:** [P1] Header component renders with all required elements
  - **Status:** RED - Header component not yet created
  - **Verifies:** Logo, nav links, XP placeholder, avatar placeholder all present

- ✅ **Test:** [P1] Header navigation links are clickable and accessible
  - **Status:** RED - Link elements not yet implemented
  - **Verifies:** All nav links have href, aria-label, keyboard accessible

- ✅ **Test:** [P2] Header applies active state based on currentPath prop
  - **Status:** RED - Active state logic not yet implemented
  - **Verifies:** Link with matching path has active styling

- ✅ **Test:** [P2] Header logo is a link to home/dashboard
  - **Status:** RED - Logo link not yet implemented
  - **Verifies:** Logo has href="/" or href="/dashboard"

- ✅ **Test:** [P3] Header uses semantic HTML (nav, ul, li)
  - **Status:** RED - Semantic structure not yet verified
  - **Verifies:** Header uses <nav>, <ul>, <li> elements for navigation

- ✅ **Test:** [P3] Header placeholder elements have appropriate aria-labels
  - **Status:** RED - ARIA labels not yet added
  - **Verifies:** XP bar and avatar placeholders have descriptive aria-labels

### Component Tests - Mobile Nav Component (6 tests)

**File:** `tests/component/layout/mobile-nav.test.tsx`

- ✅ **Test:** [P1] Mobile nav component renders with 4 tab items
  - **Status:** RED - Mobile nav component not yet created
  - **Verifies:** All 4 tabs render with correct labels

- ✅ **Test:** [P1] Mobile nav tabs are keyboard accessible
  - **Status:** RED - Keyboard navigation not yet implemented
  - **Verifies:** Tabs can be focused and activated with Enter/Space

- ✅ **Test:** [P2] Mobile nav applies active state based on currentPath prop
  - **Status:** RED - Active state logic not yet implemented
  - **Verifies:** Tab with matching path has active styling

- ✅ **Test:** [P2] Mobile nav touch targets meet 44x44px minimum
  - **Status:** RED - Touch target sizing not yet verified in component test
  - **Verifies:** Computed style shows min-height ≥44px and min-width ≥44px

- ✅ **Test:** [P3] Mobile nav uses semantic HTML (nav, role="tablist")
  - **Status:** RED - Semantic structure not yet verified
  - **Verifies:** Nav uses proper ARIA roles for tab navigation

- ✅ **Test:** [P3] Mobile nav icons render correctly for each tab
  - **Status:** RED - Icons not yet implemented
  - **Verifies:** Each tab contains icon element or component

### Unit Tests - Layout Utilities (4 tests)

**File:** `tests/unit/layout/responsive-utils.test.ts`

- ✅ **Test:** [P2] getActiveNavItem returns correct item based on pathname
  - **Status:** RED - Utility function not yet created
  - **Verifies:** Function matches pathname to nav item correctly

- ✅ **Test:** [P2] isDesktopBreakpoint returns true for width ≥1024
  - **Status:** RED - Breakpoint helper not yet created
  - **Verifies:** Function correctly identifies desktop breakpoint

- ✅ **Test:** [P3] Navigation items array contains all 4 required items
  - **Status:** RED - Navigation constants not yet defined
  - **Verifies:** NAV_ITEMS constant has Dashboard, Train, Progress, Profile

- ✅ **Test:** [P3] Navigation items have required properties (label, href, icon)
  - **Status:** RED - Navigation item shape not yet defined
  - **Verifies:** Each nav item has label, href, and icon (or iconName) property

---

## Test Implementation Plan

### Phase 1: E2E Test Setup (RED Phase)
1. Create test files in `tests/e2e/` directory
2. Write failing E2E tests for desktop header (05-layout-desktop-header.spec.ts)
3. Write failing E2E tests for mobile navigation (06-layout-mobile-nav.spec.ts)
4. Write failing E2E tests for responsive behavior (07-layout-responsive.spec.ts)
5. Write failing E2E tests for page transitions (08-layout-transitions.spec.ts)
6. Write failing E2E tests for auth layout (09-layout-auth.spec.ts)

### Phase 2: Component Test Setup (RED Phase)
1. Create test files in `tests/component/layout/` directory
2. Write failing component tests for Header (header.test.tsx)
3. Write failing component tests for MobileNav (mobile-nav.test.tsx)

### Phase 3: Unit Test Setup (RED Phase)
1. Create test files in `tests/unit/layout/` directory
2. Write failing unit tests for layout utilities (responsive-utils.test.ts)

### Phase 4: Verification (RED Phase Complete)
1. Run all tests to confirm RED state
2. Document initial test counts and status
3. Commit test files before implementation begins

---

## Test Coverage Summary

| Test Type | File | Test Count | Priority Breakdown |
|-----------|------|------------|-------------------|
| E2E - Desktop Header | 05-layout-desktop-header.spec.ts | 8 | P1: 6, P2: 2 |
| E2E - Mobile Nav | 06-layout-mobile-nav.spec.ts | 8 | P1: 5, P2: 2, P3: 1 |
| E2E - Responsive | 07-layout-responsive.spec.ts | 7 | P1: 5, P2: 2 |
| E2E - Transitions | 08-layout-transitions.spec.ts | 5 | P1: 2, P2: 2, P3: 1 |
| E2E - Auth Layout | 09-layout-auth.spec.ts | 3 | P2: 2, P3: 1 |
| Component - Header | header.test.tsx | 6 | P1: 2, P2: 2, P3: 2 |
| Component - Mobile Nav | mobile-nav.test.tsx | 6 | P1: 2, P2: 2, P3: 2 |
| Unit - Layout Utils | responsive-utils.test.ts | 4 | P2: 2, P3: 2 |
| **TOTAL** | **8 files** | **47 tests** | **P1: 22, P2: 16, P3: 9** |

---

## Acceptance Test Checklist

After GREEN phase implementation, verify:

- [ ] All 47 tests passing
- [ ] Desktop header renders correctly at ≥1024px with all elements
- [ ] Mobile nav renders correctly at <1024px with 44x44px touch targets
- [ ] Layout adapts responsively at all breakpoints (320px, 768px, 1024px, 1280px)
- [ ] Active navigation state updates correctly on route changes
- [ ] Page transitions are smooth using Framer Motion (200ms timing)
- [ ] Content max-width container (1200px) centered on large screens
- [ ] Auth layout renders without navigation
- [ ] All navigation items present: Dashboard, Train, Progress, Profile
- [ ] Keyboard navigation works for all interactive elements
- [ ] ARIA labels present for accessibility
- [ ] No console errors or warnings
- [ ] Tests run without flakiness (5 consecutive passes)

---

## References

- **Story:** docs/sprint-artifacts/1-3-core-layout-components.md
- **Architecture:** docs/architecture.md (Component Structure, Naming Conventions)
- **UX Spec:** docs/ux-design-specification.md (Section 4.1, 8.1, 8.2)
- **Tech Spec:** docs/sprint-artifacts/tech-spec-epic-1.md (AC8-9)
- **Test Standards:** tests/README.md (ATDD Workflow, Test Quality Standards)
- **Previous ATDD:** docs/tests/atdd-checklist-1-2.md (Pattern reference)

---

**Status:** RED phase ready - All test files to be created
**Next Step:** Create failing test files following this checklist
