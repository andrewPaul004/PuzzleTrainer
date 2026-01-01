# ATDD Checklist - Story 3.1: Training Module Browser

**Story ID**: 3-1-training-module-browser
**Story**: As a user, I want to browse available training modules by skill category, so that I can choose what to train.
**Primary Test Level**: E2E (Playwright)
**Status**: RED Phase - Tests failing (awaiting implementation)
**Generated**: 2025-12-31

---

## Acceptance Criteria Breakdown

### AC1: User navigates to /train and sees grid of skill cards
- **Test Coverage**: E2E test `User navigates to /train and sees grid of skill cards`
- **Validation**: Page title, grid container, skill cards visible
- **Priority**: P0

### AC2: Each card shows: skill icon, name, description, progress bar, current level
- **Test Coverage**: E2E test `Each skill card shows all required elements`
- **Validation**: All card elements present (icon, name, description, progress, level)
- **Priority**: P0

### AC3: Cards are grouped by category (Visual Processing, Spatial Reasoning, etc.)
- **Test Coverage**: E2E test `Cards are grouped by skill category`
- **Validation**: Category sections, category headers, cards within categories
- **Priority**: P0

### AC4: Available modules are clickable; locked modules show lock icon
- **Test Coverage**: E2E test `Available modules are clickable and locked modules show lock icon`
- **Validation**: Clickable links for available, lock icons for locked, opacity/styling
- **Priority**: P0

### AC5: "Recommended" badge appears on modules matching weak skills (if assessment done)
- **Test Coverage**: E2E test `Recommended badge appears on skills from assessment`
- **Validation**: Badge visibility when assessment exists with recommendations
- **Priority**: P1

### AC6: Clicking a card navigates to /train/[moduleId]
- **Test Coverage**: E2E test `Clicking available card navigates to training module`
- **Validation**: URL navigation to correct module route
- **Priority**: P0

### AC7: Layout is responsive: 1 column mobile, 2 tablet, 3-4 desktop
- **Test Coverage**: E2E tests for desktop, tablet, and mobile layouts
- **Validation**: Grid column count at different viewports
- **Priority**: P1

---

## Test Files Created

### E2E Tests
**File**: `tests/e2e/training-module-browser.spec.ts`
**Test Count**: 14 tests
**Lines**: ~400

#### Test Breakdown:
1. [P0] User navigates to /train and sees grid of skill cards
2. [P0] Each skill card shows all required elements
3. [P0] Cards are grouped by skill category
4. [P0] Available modules are clickable and locked modules show lock icon
5. [P1] Recommended badge appears on skills from assessment
6. [P0] Clicking available card navigates to training module
7. [P1] Desktop layout displays 3-4 columns
8. [P1] Tablet layout displays 2 columns
9. [P1] Mobile layout displays 1 column
10. [P1] First-time user sees default progress state
11. [P2] Guest user can access training module browser
12. [P1] All MVP modules are available and clickable
13. [P2] Non-MVP modules are locked

**Key Patterns Applied**:
- Given-When-Then structure for all tests
- data-testid selectors for stability
- Explicit viewport testing for responsive design
- No hard waits (all deterministic waits)

### Unit Tests
**File**: `tests/unit/constants/skills.test.ts`
**Test Count**: 35+ tests
**Lines**: ~450

#### Test Breakdown:
- SKILLS array validation (21 skills, required fields, unique IDs)
- MVP modules availability (4 skills marked as available)
- Non-MVP modules lock state (17 skills locked)
- Category grouping (7 categories, skill distribution)
- Helper functions (getSkillById, getSkillsByCategory, getAvailableSkills)
- SkillCategory enum validation

**Key Patterns Applied**:
- Explicit assertions in test bodies
- Given-When-Then comments
- Factory-based test data where applicable

---

## Data Factories Created

### Training Factory
**File**: `tests/support/factories/training.factory.ts`

**Exports**:
- `createSkillProgress(overrides)` - Single skill progress record
- `createAssessment(overrides)` - Assessment with recommendations
- `createSkillProgressForUser(userId, skillIds, overrides)` - Multiple progress records
- `createAssessmentWithWeakSkills(userId, weakSkillIds)` - Assessment for testing recommendations
- `createFirstTimeUserProgress(userId)` - All skills at level 1, 0 progress
- `createAdvancedUserProgress(userId, skillIds)` - Higher levels and more sessions

**Key Features**:
- Uses faker for dynamic data (UUIDs, dates, numbers)
- Supports overrides for explicit test scenarios
- Generates realistic skill progress data
- Creates assessments with recommendations for badge testing

---

## Fixtures Created

### Training Fixture
**File**: `tests/support/fixtures/training.fixture.ts`

**Exports**:
- `seedSkillProgress` - Seeds skill progress via Dexie, auto-cleanup
- `seedAssessment` - Seeds assessment via Dexie, auto-cleanup
- `trainingEnvironment` - Complete setup (progress + assessment), auto-cleanup

**Key Features**:
- Auto-cleanup via fixture teardown (after `use()`)
- Browser context execution (works with IndexedDB)
- Tracks created IDs for cleanup
- Composable fixtures for complex scenarios

**Usage Example**:
```typescript
import { test, expect } from '../support/fixtures/training.fixture';

test('user sees recommended badges', async ({ page, trainingEnvironment }) => {
  // Environment auto-setup with progress and assessment
  await page.goto('/train');

  // Test logic...

  // Auto-cleanup happens automatically
});
```

---

## Required data-testid Attributes

### Training Module Browser Page (`/train`)
- `skill-cards-grid` - Main grid container for skill cards
- `category-section-[category]` - Category section container (e.g., `category-section-visual-processing`)
- `category-header` - Category name header

### SkillCard Component
- `skill-card-[skillId]` - Skill card container (e.g., `skill-card-pattern-recognition`)
- `skill-icon` - Skill icon element
- `skill-name` - Skill name text
- `skill-description` - Skill description text
- `skill-progress` - Progress bar component (should have `aria-valuenow` attribute)
- `skill-level` - Current level badge/text
- `lock-icon` - Lock icon for locked modules (only on locked cards)
- `recommended-badge` - "Recommended" badge (only when assessment recommends skill)

---

## Implementation Checklist

### Task 1: Create 21-skill model definitions
- [ ] Create `src/lib/constants/skills.ts` with complete 21-skill model
- [ ] Define SkillCategory enum (7 categories)
- [ ] Define Skill interface (id, name, description, category, iconName, isAvailable, moduleId?)
- [ ] Export SKILLS array with all 21 skills
- [ ] Mark 4 MVP modules as available: pattern-recognition, color-discrimination, mental-rotation, visual-search
- [ ] Mark 17 non-MVP modules as locked (isAvailable: false)
- [ ] Implement helper: `getSkillById(id: string): Skill | undefined`
- [ ] Implement helper: `getSkillsByCategory(category: SkillCategory): Skill[]`
- [ ] Implement helper: `getAvailableSkills(): Skill[]`
- [ ] Run unit tests: `npm run test -- skills.test.ts`
- [ ] ✅ Unit tests pass (GREEN phase)

### Task 2: Create SkillCard component
- [ ] Create `src/components/assessment/skill-card.tsx` component
- [ ] Add `'use client'` directive (uses Link, client-side navigation)
- [ ] Import shadcn/ui components: Card, Progress, Badge
- [ ] Accept props: skill, progress?, isRecommended?
- [ ] Display skill icon with `data-testid="skill-icon"`
- [ ] Display skill name with `data-testid="skill-name"`
- [ ] Display skill description with `data-testid="skill-description"`
- [ ] Display progress bar with `data-testid="skill-progress"` and `aria-valuenow`
- [ ] Display current level with `data-testid="skill-level"` (format: "Level {level}")
- [ ] Show "Recommended" badge when isRecommended is true (`data-testid="recommended-badge"`)
- [ ] Show lock icon when skill.isAvailable is false (`data-testid="lock-icon"`)
- [ ] Apply grayed-out styling for locked cards (opacity-50)
- [ ] Wrap in Next.js Link when skill.isAvailable is true
- [ ] Set Link href to `/train/${skill.moduleId}`
- [ ] Add hover state with slight elevation (hover:shadow-lg)
- [ ] Add card data-testid: `skill-card-${skill.id}`

### Task 3: Create Training Module Browser page
- [ ] Create `src/app/(main)/train/page.tsx`
- [ ] Add page to (main) route group (requires navigation)
- [ ] Import useUserStore to get current userId
- [ ] Import useLiveQuery from dexie-react-hooks
- [ ] Import db from '@/lib/db'
- [ ] Import SKILLS, getSkillsByCategory from skills constants
- [ ] Query skill progress: `useLiveQuery(() => db.progress.where({ userId }).toArray())`
- [ ] Query latest assessment: `useLiveQuery(() => db.assessments.where({ userId }).orderBy('completedAt').last())`
- [ ] Map progress data to skills (join by skillId)
- [ ] Extract recommendations from assessment (if exists)
- [ ] Group skills by category using SkillCategory enum
- [ ] Add page title: "Training Modules" (h1)
- [ ] Render category sections with headers (`data-testid="category-section-[category]"`)
- [ ] Render category headers (`data-testid="category-header"`)
- [ ] Render skill grid with responsive classes: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6`
- [ ] Add grid data-testid: `skill-cards-grid`
- [ ] Render SkillCard components in grid
- [ ] Pass skill, progress (mapped), and isRecommended (from assessment) props
- [ ] Handle guest users (userId or guestUserId from userStore)
- [ ] Handle empty state (first-time user with no progress)

### Task 4: Run E2E tests
- [ ] Run all E2E tests: `npm run test:e2e -- training-module-browser.spec.ts`
- [ ] Verify all tests pass (GREEN phase)
- [ ] Fix any failing tests
- [ ] Check responsive layout tests at different viewports
- [ ] Verify navigation works for available modules
- [ ] Verify lock icons appear on locked modules
- [ ] Test with both authenticated and guest users

### Task 5: Refactor (Optional)
- [ ] Extract progress calculation logic to helper function
- [ ] Optimize performance (memoization if needed)
- [ ] Ensure tests still pass after refactoring
- [ ] Code review and cleanup

---

## Mock Requirements

### IndexedDB (Dexie)
- **Database**: `db` from `@/lib/db`
- **Tables**: `progress`, `assessments`
- **Schema**:
  - `progress`: id, userId, skillId, level, xp, sessionsCompleted, lastSessionAt, createdAt, updatedAt
  - `assessments`: id, userId, completedAt, overallScore, recommendations (string[]), results, duration

### User Store (Zustand)
- **Store**: `useUserStore` from `@/lib/stores/user-store`
- **State**: `user` with `id` (authenticated) or `guestUserId` (guest)

---

## Running Tests

### Run All E2E Tests
```bash
npm run test:e2e -- training-module-browser.spec.ts
```

### Run All Unit Tests
```bash
npm run test -- skills.test.ts
```

### Run Specific Test
```bash
# E2E - specific test by name
npx playwright test --grep "User navigates to /train and sees grid of skill cards"

# Unit - specific test by name
npm run test -- skills.test.ts -t "should contain exactly 21 skills"
```

### Run Tests in Headed Mode (See Browser)
```bash
npm run test:e2e -- training-module-browser.spec.ts --headed
```

### Debug Specific Test
```bash
npx playwright test training-module-browser.spec.ts --debug -g "User navigates to /train"
```

### Run Tests by Priority
```bash
# P0 tests only (critical)
npx playwright test training-module-browser.spec.ts --grep "@P0|P0"

# P0 and P1 tests (critical + high)
npx playwright test training-module-browser.spec.ts --grep "@P0|P0|@P1|P1"
```

---

## Red-Green-Refactor Workflow

### ✅ RED Phase (Complete - Current State)
- All tests written and failing
- Fixtures and factories created
- Mock requirements documented
- data-testid attributes specified

**Current Test Status**: All tests FAIL with expected errors:
- Cannot find module `@/lib/constants/skills` (not yet created)
- Cannot find route `/train` (page not yet created)
- Cannot find component `SkillCard` (not yet created)

### 🟢 GREEN Phase (DEV Team)
1. Pick one failing test (start with Task 1: skills constants)
2. Implement minimal code to make it pass
3. Run test to verify green: `npm run test -- skills.test.ts`
4. Move to next test
5. Repeat for all tests in implementation checklist

**Test Execution Order**:
1. Unit tests first (skills constants) - fast feedback
2. Component tests (SkillCard) - isolated component
3. E2E tests (page integration) - full user journey

### 🔄 REFACTOR Phase (DEV Team)
1. All tests passing (green)
2. Improve code quality (extract helpers, optimize)
3. Ensure tests still pass after each refactor
4. No new functionality - only cleanup and optimization

---

## Test Coverage Summary

### E2E Test Coverage
- **Total Tests**: 14
- **P0 Tests**: 6 (critical user journeys)
- **P1 Tests**: 6 (high priority features)
- **P2 Tests**: 2 (secondary features)

**Coverage by Acceptance Criteria**:
- AC1: ✅ 1 test (page navigation and grid display)
- AC2: ✅ 1 test (card content validation)
- AC3: ✅ 1 test (category grouping)
- AC4: ✅ 1 test (available vs locked modules)
- AC5: ✅ 1 test (recommended badge)
- AC6: ✅ 1 test (navigation on click)
- AC7: ✅ 3 tests (responsive layout)

**Additional Coverage**:
- Empty state (first-time user)
- Guest user access
- MVP module availability
- Non-MVP module lock state

### Unit Test Coverage
- **Total Tests**: 35+
- **Coverage**:
  - SKILLS array validation
  - MVP/non-MVP availability
  - Category distribution
  - Helper functions
  - Enum validation

---

## Known Limitations & Future Enhancements

### Current Scope (MVP)
- Basic skill card layout
- Simple category grouping
- Static 21-skill model
- Offline-first (Dexie only)

### Future Enhancements (Not in this story)
- Skill icon customization (react-icons mapping)
- Advanced filtering (by category, availability, level)
- Search functionality
- Skill card animations (hover, transitions)
- Progress visualization (charts, graphs)
- Recommendation algorithm (from assessment scoring)

### Test Gaps (To be filled in future stories)
- Component tests for SkillCard in isolation (Vitest + React Testing Library)
- API tests for progress/assessment data sync (when Supabase sync implemented)
- Visual regression tests for card layout (Percy/Chromatic)
- Accessibility tests (keyboard navigation, screen readers)
- Performance tests (rendering 21+ cards)

---

## Notes for DEV Team

### Test-First Development
- All tests are written and FAILING (RED phase)
- Implement code to make tests pass (GREEN phase)
- Run tests frequently to get fast feedback
- One test at a time - don't implement everything at once

### data-testid Conventions
- Use kebab-case for test IDs
- Include entity ID in test IDs where applicable (e.g., `skill-card-pattern-recognition`)
- Consistent naming across components

### Offline-First Architecture
- All data from Dexie (IndexedDB) - no network calls
- Target <100ms load time from cache
- useLiveQuery provides reactive updates
- Works for both authenticated and guest users

### Guest User Support
- No authentication required to browse training modules
- Guest users access training without creating account
- Data stored in Dexie with guestUserId
- Same UX for authenticated and guest users

### Responsive Design Breakpoints
- Mobile: <768px (1 column)
- Tablet: 768-1023px (2 columns)
- Desktop: 1024-1279px (3 columns)
- Large: ≥1280px (4 columns)
- Use Tailwind responsive classes: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`

### Icon System
- Use lucide-react for icons (lock icon, skill icons)
- Lock icon: `<LockIcon />` from lucide-react
- Skill icons: Map iconName to icon component
- Placeholder icons acceptable for MVP

---

## Knowledge Base References Applied

### Test Patterns Used
- **Network-First**: Not applicable (offline-first, no network)
- **Fixture Architecture**: Training fixture with auto-cleanup
- **Data Factories**: Training factory with faker for dynamic data
- **Test Quality**: Deterministic tests, no hard waits, explicit assertions

### Best Practices Followed
- ✅ Given-When-Then structure for all tests
- ✅ data-testid selectors (not CSS/text selectors)
- ✅ Explicit assertions in test bodies (not hidden in helpers)
- ✅ Auto-cleanup via fixtures
- ✅ Factory functions with overrides
- ✅ Unique test data (faker-generated UUIDs)
- ✅ No hard waits (waitForTimeout)
- ✅ Responsive testing with explicit viewports

---

## Output Files

### Test Files
- ✅ `tests/e2e/training-module-browser.spec.ts` (14 E2E tests)
- ✅ `tests/unit/constants/skills.test.ts` (35+ unit tests)

### Supporting Infrastructure
- ✅ `tests/support/factories/training.factory.ts` (6 factory functions)
- ✅ `tests/support/fixtures/training.fixture.ts` (3 fixtures with auto-cleanup)

### Documentation
- ✅ `docs/tests/atdd-checklist-3-1-training-module-browser.md` (this file)

---

## Next Steps for DEV Team

1. **Read this ATDD checklist** - Understand test requirements
2. **Run failing tests** - See what's expected: `npm run test:e2e -- training-module-browser.spec.ts`
3. **Start with Task 1** - Create skills constants (fastest feedback)
4. **Follow implementation checklist** - Complete tasks in order
5. **Run tests frequently** - Verify GREEN as you go
6. **Refactor when green** - Improve code quality with test safety net
7. **Update test automation summary** - Document coverage when complete

**Questions?** Review story file: `docs/sprint-artifacts/3-1-training-module-browser.md`

---

**ATDD Workflow Complete**: Tests are in RED phase, ready for implementation! 🔴 → 🟢
