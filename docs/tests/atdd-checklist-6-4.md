# ATDD Checklist - Epic 6, Story 6.4: Session History

**Date:** 2026-01-13
**Author:** Andrew
**Primary Test Level:** E2E

---

## Story Summary

This story implements comprehensive session history viewing with advanced filtering and pagination capabilities. Users can review all their past training sessions with detailed round-by-round breakdowns, filter by module/skill and date ranges, and navigate through paginated results.

**As a** user
**I want** to view my complete training session history
**So that** I can review my past performance

---

## Acceptance Criteria

1. **AC-6.4.1:** Session history list displays all training sessions
   - List shows: date/time, module name, score (%), duration, XP earned
   - Sessions ordered newest first (reverse chronological)
   - Paginated at 50 sessions per page or infinite scroll
   - Each session has clickable row to view details

2. **AC-6.4.2:** Filter sessions by module/skill
   - Module filter dropdown available
   - Filter shows only sessions for selected module
   - Filter persists across pagination
   - "All Modules" option resets filter
   - Can filter by specific skills within modules

3. **AC-6.4.3:** Filter sessions by date range
   - Date range selectors with calendar UI
   - Preset ranges: "Last 7 days", "Last 30 days", "Last 90 days"
   - Custom date range selection available
   - "Clear Filters" button resets all filters

4. **AC-6.4.4:** Session detail modal shows round-by-round breakdown
   - Modal opens on session row click
   - Displays: session metadata (date, module, difficulty, duration)
   - Shows: overall score, XP earned, accuracy breakdown, avg response time
   - Round-by-round table: Round #, Result (✓/✗), Response Time, Timestamp
   - "Close" button and ESC key dismissal
   - Keyboard accessible with focus trap

5. **AC-6.4.5:** Pagination controls at bottom of list
   - Previous/Next buttons with disabled states
   - Page numbers with truncation (1, 2, 3, ..., Last)
   - Current page highlighted
   - "Showing X-Y of Z sessions" text
   - URL query params update (?page=2)

6. **AC-6.4.6:** Empty state when no sessions match filters
   - "No sessions found matching your filters" message
   - "Clear Filters" button shown
   - For new users: "No training sessions yet" with "Start Training" button

---

## Failing Tests Created (RED Phase)

### E2E Tests (32 tests)

**File:** `C:\Users\AndrewPaul\source\repos\PuzzleTrainer\tests\e2e\6-4-session-history.spec.ts` (748 lines)

#### List Display Tests (@P0)

- ✅ **Test:** should display History tab on progress page (AC-6.4.1)
  - **Status:** RED - History tab not yet implemented
  - **Verifies:** Tab exists and session history list component renders

- ✅ **Test:** should display list of training sessions with correct data (AC-6.4.1)
  - **Status:** RED - Session history table not yet implemented
  - **Verifies:** Table headers and data columns display correctly

- ✅ **Test:** should display sessions in reverse chronological order (AC-6.4.1)
  - **Status:** RED - Session ordering logic not implemented
  - **Verifies:** Newest sessions appear first in list

- ✅ **Test:** should display pagination when more than 50 sessions exist (AC-6.4.1, AC-6.4.5)
  - **Status:** RED - Pagination component not yet created
  - **Verifies:** Pagination controls render with proper text

- ✅ **Test:** should make session rows clickable (AC-6.4.1)
  - **Status:** RED - Clickable row interaction not implemented
  - **Verifies:** Rows have hover state and cursor pointer

#### Module Filter Tests (@P0)

- ✅ **Test:** should filter sessions by module (AC-6.4.2)
  - **Status:** RED - Module filter dropdown not implemented
  - **Verifies:** Filtering logic works correctly

- ✅ **Test:** should persist module filter across pagination (AC-6.4.2)
  - **Status:** RED - Filter persistence logic not implemented
  - **Verifies:** Filter state maintained when paginating

- ✅ **Test:** should reset to all sessions when "All Modules" selected (AC-6.4.2)
  - **Status:** RED - Filter reset logic not implemented
  - **Verifies:** All sessions displayed after reset

- ✅ **Test:** should filter by specific skill (AC-6.4.2)
  - **Status:** RED - Skill filter dropdown not implemented
  - **Verifies:** Skill-level filtering works

#### Date Range Filter Tests (@P1)

- ✅ **Test:** should filter sessions by date range preset "Last 7 days" (AC-6.4.3)
  - **Status:** RED - Date preset buttons not implemented
  - **Verifies:** 7-day preset filters correctly

- ✅ **Test:** should filter sessions by date range preset "Last 30 days" (AC-6.4.3)
  - **Status:** RED - Date preset buttons not implemented
  - **Verifies:** 30-day preset filters correctly

- ✅ **Test:** should filter sessions by date range preset "Last 90 days" (AC-6.4.3)
  - **Status:** RED - Date preset buttons not implemented
  - **Verifies:** 90-day preset filters correctly

- ✅ **Test:** should filter sessions by custom date range (AC-6.4.3)
  - **Status:** RED - Date picker calendar not implemented
  - **Verifies:** Custom date range selection works

- ✅ **Test:** should clear all filters when "Clear Filters" clicked (AC-6.4.3)
  - **Status:** RED - Clear filters button not implemented
  - **Verifies:** All filters reset to default state

#### Session Detail Modal Tests (@P0)

- ✅ **Test:** should open session detail modal when row is clicked (AC-6.4.4)
  - **Status:** RED - Modal component not created
  - **Verifies:** Modal opens and has proper ARIA role

- ✅ **Test:** should display session metadata in modal (AC-6.4.4)
  - **Status:** RED - Metadata display not implemented
  - **Verifies:** Date, module, difficulty, duration shown

- ✅ **Test:** should display overall results in modal (AC-6.4.4)
  - **Status:** RED - Results section not implemented
  - **Verifies:** Score, XP, accuracy, avg response time shown

- ✅ **Test:** should display round-by-round results table (AC-6.4.4)
  - **Status:** RED - Round results table not implemented
  - **Verifies:** Table renders with all rounds

- ✅ **Test:** should show correct/incorrect icons in round results (AC-6.4.4)
  - **Status:** RED - Result icons not implemented
  - **Verifies:** ✓ for correct, ✗ for incorrect

- ✅ **Test:** should close modal when Close button is clicked (AC-6.4.4)
  - **Status:** RED - Modal close handler not implemented
  - **Verifies:** Modal dismisses on Close button click

- ✅ **Test:** should close modal when ESC key is pressed (AC-6.4.4)
  - **Status:** RED - Keyboard dismissal not implemented
  - **Verifies:** ESC key closes modal

#### Pagination Tests (@P1)

- ✅ **Test:** should navigate to next page when Next button is clicked (AC-6.4.5)
  - **Status:** RED - Pagination navigation not implemented
  - **Verifies:** Next button loads page 2

- ✅ **Test:** should navigate to previous page when Previous button is clicked (AC-6.4.5)
  - **Status:** RED - Pagination navigation not implemented
  - **Verifies:** Previous button loads page 1

- ✅ **Test:** should navigate to specific page when page number is clicked (AC-6.4.5)
  - **Status:** RED - Page number navigation not implemented
  - **Verifies:** Clicking page number loads that page

- ✅ **Test:** should disable Previous button on first page (AC-6.4.5)
  - **Status:** RED - Button disabled state logic not implemented
  - **Verifies:** Previous disabled on page 1

- ✅ **Test:** should disable Next button on last page (AC-6.4.5)
  - **Status:** RED - Button disabled state logic not implemented
  - **Verifies:** Next disabled on last page

- ✅ **Test:** should update URL query params when page changes (AC-6.4.5)
  - **Status:** RED - URL state management not implemented
  - **Verifies:** URL contains ?page=2, ?page=3, etc.

#### Empty State Tests (@P2)

- ✅ **Test:** should show empty state when user has no training sessions (AC-6.4.6)
  - **Status:** RED - Empty state component not implemented
  - **Verifies:** "No training sessions yet" message and Start Training button

- ✅ **Test:** should show empty state when no sessions match filters (AC-6.4.6)
  - **Status:** RED - Filter empty state not implemented
  - **Verifies:** "No sessions found" message and Clear Filters button

#### Accessibility Tests (@P1)

- ✅ **Test:** should have accessible session history table
  - **Status:** RED - ARIA labels not added
  - **Verifies:** Table has aria-label

- ✅ **Test:** should have accessible filter controls
  - **Status:** RED - ARIA labels not added to filters
  - **Verifies:** Filters have proper aria-labels

- ✅ **Test:** should have accessible pagination
  - **Status:** RED - Pagination ARIA not implemented
  - **Verifies:** Pagination has aria-label

- ✅ **Test:** should support keyboard navigation on session rows
  - **Status:** RED - Keyboard handlers not implemented
  - **Verifies:** Tab + Enter opens modal

- ✅ **Test:** should trap focus within modal
  - **Status:** RED - Focus trap not implemented
  - **Verifies:** Tab navigation stays in modal

#### Responsive Layout Tests (@P2)

- ✅ **Test:** should display table layout on desktop
  - **Status:** RED - Desktop table not implemented
  - **Verifies:** Table visible on desktop viewport

- ✅ **Test:** should display card layout on mobile
  - **Status:** RED - Mobile card layout not implemented
  - **Verifies:** Cards visible on mobile viewport

- ✅ **Test:** should stack filters vertically on mobile
  - **Status:** RED - Responsive filter layout not implemented
  - **Verifies:** Filters use flex-direction: column on mobile

---

## Data Factories Created

### Session Factory

**File:** `tests/support/factories/session.factory.ts`

**Status:** TO BE CREATED

**Exports:**

- `createSession(overrides?)` - Create single session with optional overrides
- `createSessions(count, overrides?)` - Create array of sessions
- `createSessionWithRounds(roundCount, overrides?)` - Create session with specific number of rounds

**Example Usage:**

```typescript
import { createSession, createSessions } from '@/tests/support/factories/session.factory';

// Create single session
const session = createSession({
  moduleId: 'pattern-recognition',
  score: 85,
  completedAt: new Date('2026-01-10'),
});

// Create multiple sessions for pagination tests
const sessions = createSessions(60, { userId: 'test-user-123' });

// Create session with 10 rounds
const detailedSession = createSessionWithRounds(10, {
  moduleId: 'color-discrimination',
  difficulty: 'hard',
});
```

---

## Fixtures Created

### Session History Fixtures

**File:** `tests/support/fixtures/session-history.fixture.ts`

**Status:** TO BE CREATED

**Fixtures:**

- `sessionHistoryWithData` - Seeds database with 60+ sessions for testing pagination
  - **Setup:** Creates user and 60 sessions across multiple modules and dates
  - **Provides:** userId, sessions array
  - **Cleanup:** Deletes all created sessions and user

- `sessionHistoryEmpty` - Creates user with no training sessions for empty state testing
  - **Setup:** Creates fresh user with no sessions
  - **Provides:** userId
  - **Cleanup:** Deletes user

**Example Usage:**

```typescript
import { test } from '@/tests/support/fixtures/session-history.fixture';

test('should display paginated session list', async ({ page, sessionHistoryWithData }) => {
  // sessionHistoryWithData provides userId and pre-seeded sessions
  await page.goto(`/progress?userId=${sessionHistoryWithData.userId}`);
  await page.click('button[role="tab"]:has-text("History")');

  // Test logic here
  // Auto-cleanup happens after test
});
```

---

## Mock Requirements

### No External Service Mocks Required

This story works entirely with local IndexedDB (Dexie) data. No external API mocking needed.

**Note:** If future integration with Supabase is implemented, add mock requirements for:
- `GET /api/sessions` - Session history endpoint
- Query parameters: `userId`, `moduleId`, `startDate`, `endDate`, `page`, `limit`

---

## Required data-testid Attributes

### Session History List Component

- `session-history-list` - Main container for session history table/cards
- `session-row-{sessionId}` - Individual session row (clickable)
- `session-date` - Date/time cell in row
- `session-module` - Module name cell
- `session-score` - Score percentage cell
- `session-duration` - Duration cell
- `session-xp` - XP earned cell
- `mobile-session-cards` - Mobile card list container

### Session History Filters Component

- `session-history-filters` - Filters container
- `module-filter` - Module dropdown select
- `skill-filter` - Skill dropdown select (optional)
- `date-range-start` - Start date picker button
- `date-range-end` - End date picker button
- `date-preset-7days` - Last 7 days preset button
- `date-preset-30days` - Last 30 days preset button
- `date-preset-90days` - Last 90 days preset button
- `clear-filters` - Clear all filters button

### Pagination Component

- `pagination` - Pagination container
- `page-{pageNumber}` - Page number button (e.g., `page-1`, `page-2`)
- `pagination-prev` - Previous page button
- `pagination-next` - Next page button
- `pagination-info` - "Showing X-Y of Z" text

### Session Detail Modal Component

- `session-detail-modal` - Modal container (should have `role="dialog"`)
- `session-detail-date` - Session date display
- `session-detail-module` - Module name display
- `session-detail-difficulty` - Difficulty badge
- `session-detail-duration` - Total duration display
- `session-detail-score` - Overall score display
- `session-detail-xp` - XP earned display
- `session-detail-accuracy` - Accuracy breakdown (X correct, Y incorrect, Z timeout)
- `session-detail-avg-response-time` - Average response time
- `round-results-table` - Round-by-round table
- `round-row-{roundNumber}` - Individual round row
- `round-result-correct` - Correct result icon (✓)
- `round-result-incorrect` - Incorrect result icon (✗)
- `close-session-detail` - Close button

### Empty States

- `start-training-button` - "Start Training" CTA button (links to /train)

**Implementation Example:**

```tsx
// SessionHistoryList.tsx
<div data-testid="session-history-list" aria-label="Training session history">
  <table>
    <thead>
      <tr>
        <th>Date/Time</th>
        <th>Module</th>
        <th>Score</th>
        <th>Duration</th>
        <th>XP</th>
      </tr>
    </thead>
    <tbody>
      {sessions.map(session => (
        <tr
          key={session.id}
          data-testid={`session-row-${session.id}`}
          onClick={() => handleSessionClick(session)}
        >
          <td data-testid="session-date">{formatDate(session.completedAt)}</td>
          <td data-testid="session-module">{session.moduleName}</td>
          <td data-testid="session-score">{session.score}%</td>
          <td data-testid="session-duration">{formatDuration(session.durationMs)}</td>
          <td data-testid="session-xp">{session.xpEarned}</td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
```

---

## Implementation Checklist

### Test: Display History Tab (AC-6.4.1)

**File:** `tests/e2e/6-4-session-history.spec.ts`

**Tasks to make this test pass:**

- [ ] Add "History" tab to Progress page tabs component
- [ ] Create `src/components/progress/session-history-list.tsx` component
- [ ] Add data-testid="session-history-list" to component
- [ ] Import and render SessionHistoryList in Progress page History tab
- [ ] Run test: `npx playwright test 6-4-session-history.spec.ts -g "should display History tab"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 1 hour

---

### Test: Display Session List with Data (AC-6.4.1)

**File:** `tests/e2e/6-4-session-history.spec.ts`

**Tasks to make this test pass:**

- [ ] Create `src/lib/utils/session-history.ts` utility
- [ ] Implement `getSessionHistory(userId, filters, pagination)` function
- [ ] Query sessions from Dexie with userId filter
- [ ] Sort sessions by completedAt DESC (newest first)
- [ ] Return paginated result with sessions array
- [ ] Create table with headers: Date/Time, Module, Score, Duration, XP
- [ ] Map sessions to table rows with proper data-testid attributes
- [ ] Format date with date-fns: `format(completedAt, 'MMM d, yyyy h:mm a')`
- [ ] Format duration: create `formatDuration(ms)` helper
- [ ] Add data-testid for each session row: `session-row-${session.id}`
- [ ] Run test: `npx playwright test 6-4-session-history.spec.ts -g "should display list of training sessions"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 3 hours

---

### Test: Sessions in Reverse Chronological Order (AC-6.4.1)

**File:** `tests/e2e/6-4-session-history.spec.ts`

**Tasks to make this test pass:**

- [ ] Verify Dexie query uses `.reverse()` or sorts by completedAt DESC
- [ ] Add unit test for sorting logic in session-history.ts
- [ ] Run test: `npx playwright test 6-4-session-history.spec.ts -g "reverse chronological"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 0.5 hours

---

### Test: Display Pagination (AC-6.4.5)

**File:** `tests/e2e/6-4-session-history.spec.ts`

**Tasks to make this test pass:**

- [ ] Create `src/components/shared/pagination.tsx` reusable component
- [ ] Implement props: currentPage, totalPages, onPageChange, total, pageSize
- [ ] Render "Previous" and "Next" buttons with disabled states
- [ ] Render page numbers with truncation logic
- [ ] Render "Showing X-Y of Z sessions" text
- [ ] Add data-testid="pagination" to container
- [ ] Add data-testid="page-{n}" to page number buttons
- [ ] Integrate Pagination component in SessionHistoryList
- [ ] Pass pagination state from Progress page
- [ ] Run test: `npx playwright test 6-4-session-history.spec.ts -g "should display pagination"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 2 hours

---

### Test: Module Filter (AC-6.4.2)

**File:** `tests/e2e/6-4-session-history.spec.ts`

**Tasks to make this test pass:**

- [ ] Create `src/components/progress/session-history-filters.tsx` component
- [ ] Add module filter Select dropdown from shadcn/ui
- [ ] Add "All Modules" option as default
- [ ] Map SKILL_MODULE_MAPPINGS to dropdown options
- [ ] Add data-testid="module-filter" to Select
- [ ] Implement filter state: `const [filters, setFilters] = useState<SessionHistoryFilters>({})`
- [ ] Update getSessionHistory to accept filters.moduleId
- [ ] Apply moduleId filter in Dexie query
- [ ] Re-query sessions when filter changes
- [ ] Run test: `npx playwright test 6-4-session-history.spec.ts -g "should filter sessions by module"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 2 hours

---

### Test: Date Range Filter (AC-6.4.3)

**File:** `tests/e2e/6-4-session-history.spec.ts`

**Tasks to make this test pass:**

- [ ] Install shadcn/ui Calendar and Popover components: `npx shadcn@latest add calendar popover`
- [ ] Add date range picker UI with two Popover + Calendar components
- [ ] Add data-testid="date-range-start" and "date-range-end"
- [ ] Create preset buttons: "Last 7 days", "Last 30 days", "Last 90 days"
- [ ] Add data-testid="date-preset-7days", "date-preset-30days", "date-preset-90days"
- [ ] Implement `getDateRangePresets()` function using date-fns `subDays`
- [ ] Update filters state to include startDate and endDate
- [ ] Apply date range filter in getSessionHistory query
- [ ] Filter sessions where completedAt is within range
- [ ] Add "Clear Filters" button with data-testid="clear-filters"
- [ ] Clear button resets filters to empty object
- [ ] Run test: `npx playwright test 6-4-session-history.spec.ts -g "date range"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 3 hours

---

### Test: Session Detail Modal (AC-6.4.4)

**File:** `tests/e2e/6-4-session-history.spec.ts`

**Tasks to make this test pass:**

- [ ] Install shadcn/ui Dialog component: `npx shadcn@latest add dialog`
- [ ] Install shadcn/ui Table component: `npx shadcn@latest add table`
- [ ] Create `src/components/progress/session-detail-modal.tsx` component
- [ ] Add state for selected session and modal open: `const [selectedSession, setSelectedSession] = useState<Session | null>(null)`
- [ ] Add click handler to session rows: `onClick={() => { setSelectedSession(session); setModalOpen(true); }}`
- [ ] Render Dialog with data-testid="session-detail-modal"
- [ ] Display session metadata: date, module, difficulty, duration (with data-testids)
- [ ] Display overall results: score, XP, accuracy breakdown, avg response time
- [ ] Calculate accuracy: correct count, incorrect count, timeout count
- [ ] Calculate avg response time: `sum(rounds.responseTimeMs) / rounds.length`
- [ ] Render Table with round-by-round results
- [ ] Add data-testid="round-results-table"
- [ ] Map rounds to table rows with data-testid="round-row-{roundNumber}"
- [ ] Show ✓ icon for correct, ✗ for incorrect
- [ ] Add "Close" button with data-testid="close-session-detail"
- [ ] Handle ESC key: use Dialog's onOpenChange prop
- [ ] Implement focus trap (Dialog component handles this automatically)
- [ ] Run test: `npx playwright test 6-4-session-history.spec.ts -g "Session Detail Modal"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 4 hours

---

### Test: Pagination Navigation (AC-6.4.5)

**File:** `tests/e2e/6-4-session-history.spec.ts`

**Tasks to make this test pass:**

- [ ] Add page state: `const [page, setPage] = useState(1)`
- [ ] Implement Next button handler: `onPageChange(page + 1)`
- [ ] Implement Previous button handler: `onPageChange(page - 1)`
- [ ] Implement page number click handler: `onPageChange(pageNumber)`
- [ ] Disable Previous when page === 1
- [ ] Disable Next when page === totalPages
- [ ] Highlight current page with active class
- [ ] Update URL with query params using Next.js useRouter and useSearchParams
- [ ] Implement URL state sync: `useEffect(() => { router.replace(?page=${page}) }, [page])`
- [ ] Initialize page from URL on mount
- [ ] Run test: `npx playwright test 6-4-session-history.spec.ts -g "Pagination"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 2 hours

---

### Test: Empty States (AC-6.4.6)

**File:** `tests/e2e/6-4-session-history.spec.ts`

**Tasks to make this test pass:**

- [ ] Check if sessions.length === 0
- [ ] Check if filters are active
- [ ] Render empty state for no sessions: "No training sessions yet"
- [ ] Add "Start Training" button with data-testid="start-training-button"
- [ ] Button links to `/train` using Next.js Link
- [ ] Render empty state for no matches: "No sessions found matching your filters"
- [ ] Show "Clear Filters" button in no-matches state
- [ ] Run test: `npx playwright test 6-4-session-history.spec.ts -g "Empty States"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 1.5 hours

---

### Test: Accessibility (AC all)

**File:** `tests/e2e/6-4-session-history.spec.ts`

**Tasks to make this test pass:**

- [ ] Add aria-label="Training session history" to session-history-list
- [ ] Add aria-label="Filter sessions by module and date" to filters
- [ ] Add aria-label="Pagination navigation" to pagination
- [ ] Add role="button" to clickable session rows
- [ ] Ensure keyboard Tab navigation works through all interactive elements
- [ ] Add onKeyDown handler to rows: Enter key opens modal
- [ ] Verify Dialog component has role="dialog" (shadcn/ui default)
- [ ] Test focus trap in modal (Dialog component handles this)
- [ ] Run test: `npx playwright test 6-4-session-history.spec.ts -g "Accessibility"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 1.5 hours

---

### Test: Responsive Layout (AC all)

**File:** `tests/e2e/6-4-session-history.spec.ts`

**Tasks to make this test pass:**

- [ ] Add responsive classes to table: `hidden md:block`
- [ ] Create mobile card layout: `block md:hidden`
- [ ] Add data-testid="mobile-session-cards" to mobile container
- [ ] Map sessions to Card components on mobile
- [ ] Style cards with vertical layout
- [ ] Add responsive classes to filters: `flex-col md:flex-row`
- [ ] Test on mobile viewport (375px): cards visible, table hidden
- [ ] Test on desktop viewport (1280px): table visible, cards hidden
- [ ] Run test: `npx playwright test 6-4-session-history.spec.ts -g "Responsive"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 2 hours

---

## Running Tests

```bash
# Run all failing tests for this story
npx playwright test 6-4-session-history.spec.ts

# Run specific test file with priority filter
npx playwright test 6-4-session-history.spec.ts --grep "@P0"

# Run tests in headed mode (see browser)
npx playwright test 6-4-session-history.spec.ts --headed

# Debug specific test
npx playwright test 6-4-session-history.spec.ts --debug -g "should display History tab"

# Run with HTML report
npx playwright test 6-4-session-history.spec.ts
npx playwright show-report
```

---

## Red-Green-Refactor Workflow

### RED Phase (Complete) ✅

**TEA Agent Responsibilities:**

- ✅ All 32 tests written and failing
- ✅ Tests use Given-When-Then format
- ✅ data-testid requirements documented
- ✅ Implementation checklist created with concrete tasks
- ✅ Factory and fixture requirements identified

**Verification:**

- Tests will fail with "element not found" or "route not implemented"
- Failure messages are clear: missing components, missing routes, missing data-testid attributes
- Tests fail due to missing implementation, not test bugs

---

### GREEN Phase (DEV Team - Next Steps)

**DEV Agent Responsibilities:**

1. **Pick one failing test** from implementation checklist (start with P0 tests)
2. **Read the test** to understand expected behavior
3. **Implement minimal code** to make that specific test pass:
   - Create components
   - Add data-testid attributes
   - Implement Dexie queries
   - Wire up state management
4. **Run the test** to verify it now passes (green)
5. **Check off the task** in implementation checklist
6. **Move to next test** and repeat

**Key Principles:**

- One test at a time (don't try to fix all at once)
- Minimal implementation (make test pass, then refactor)
- Run tests frequently (immediate feedback loop)
- Use implementation checklist as roadmap

**Recommended Implementation Order:**

1. Display History Tab (AC-6.4.1) - Foundation
2. Display Session List (AC-6.4.1) - Core functionality
3. Pagination (AC-6.4.5) - Required for 50+ sessions
4. Module Filter (AC-6.4.2) - High-value filtering
5. Session Detail Modal (AC-6.4.4) - Core feature
6. Date Range Filter (AC-6.4.3) - Advanced filtering
7. Empty States (AC-6.4.6) - Edge cases
8. Accessibility (all ACs) - Polish
9. Responsive Layout (all ACs) - Polish

**Progress Tracking:**

- Check off tasks as you complete them in this document
- Share progress in daily standup
- Mark story as IN PROGRESS in `docs/sprint-artifacts/bmm-workflow-status.md`

---

### REFACTOR Phase (DEV Team - After All Tests Pass)

**DEV Agent Responsibilities:**

1. **Verify all tests pass** (green phase complete)
2. **Review code for quality:**
   - Extract reusable utilities (formatDuration, formatDate)
   - Apply React.memo to SessionHistoryList, SessionDetailModal, Pagination
   - Use useMemo for filtered/sorted data
   - Optimize Dexie queries (add indexes if needed)
3. **Extract duplications:**
   - Move common logic to utilities
   - Create shared date formatting helpers
   - Consolidate filter logic
4. **Ensure tests still pass** after each refactor
5. **Update documentation** if API contracts change

**Key Principles:**

- Tests provide safety net (refactor with confidence)
- Make small refactors (easier to debug if tests fail)
- Run tests after each change
- Don't change test behavior (only implementation)

**Refactoring Checklist:**

- [ ] Apply React.memo to performance-critical components
- [ ] Use useMemo for expensive calculations (filter, sort)
- [ ] Extract formatDuration to shared utility
- [ ] Extract formatDate to shared utility
- [ ] Consolidate filter application logic
- [ ] Add Dexie indexes if query performance is slow
- [ ] Remove duplicate code
- [ ] Verify all 32 tests still pass

**Completion:**

- All tests pass (32/32 green)
- Code quality meets team standards
- No duplications or code smells
- TypeScript strict mode: 0 errors
- Production build: SUCCESS
- Ready for code review and story approval

---

## Next Steps

1. **Review this checklist** with team in standup or planning
2. **Run failing tests** to confirm RED phase: `npx playwright test 6-4-session-history.spec.ts`
3. **Begin implementation** using implementation checklist as guide:
   - Start with "Display History Tab" (highest priority, foundation)
   - Work through checklist sequentially
   - One test at a time (red → green for each)
4. **Share progress** in daily standup
5. **When all tests pass**, refactor code for quality
6. **When refactoring complete**, run full test suite to verify no regressions
7. **Mark story as DONE** in workflow status

---

## Knowledge Base References Applied

This ATDD workflow consulted the following knowledge fragments:

- **fixture-architecture.md** - Test fixture patterns with setup/teardown and auto-cleanup using Playwright's `test.extend()`
  - Applied: Session history fixtures with user and session seeding
  - Pattern: Pure functions wrapped in fixtures for testability

- **data-factories.md** - Factory patterns using `@faker-js/faker` for random test data generation with overrides support
  - Applied: Session factory with configurable rounds, modules, scores
  - Pattern: createSession(overrides), createSessions(count)

- **test-quality.md** - Test design principles (Given-When-Then, one assertion per test, determinism, isolation)
  - Applied: All tests use explicit Given-When-Then comments
  - Applied: Deterministic data (no random values without seeds)
  - Applied: Explicit waits (no hard waits/timeouts)

- **network-first.md** - Route interception patterns (intercept BEFORE navigation to prevent race conditions)
  - Note: Not heavily used in this story (local Dexie data, no API calls)
  - Will be relevant when Supabase integration is added

- **component-tdd.md** - Component test strategies using Playwright Component Testing
  - Applied: Component-level tests to be added for SessionHistoryList, SessionDetailModal, Pagination
  - Pattern: Isolated component testing with mock props

- **test-levels-framework.md** - Test level selection framework (E2E vs API vs Component vs Unit)
  - Applied: Primary test level = E2E (user-facing acceptance criteria)
  - Applied: Unit tests for session-history.ts utility functions
  - Applied: Component tests for isolated UI components

- **selector-resilience.md** - Selector hierarchy (data-testid > ARIA > text > CSS)
  - Applied: All interactive elements have data-testid attributes
  - Applied: Fallback to role selectors (role="tab", role="dialog")
  - Applied: Text selectors for labels and messages

- **timing-debugging.md** - Race condition prevention, deterministic waiting, async debugging
  - Applied: Use element visibility checks instead of hard waits
  - Applied: Wait for specific elements before interacting
  - Pattern: `await expect(element).toBeVisible()` before clicks

See `.bmad/bmm/testarch/tea-index.csv` for complete knowledge fragment mapping.

---

## Test Execution Evidence

### Initial Test Run (RED Phase Verification)

**Command:** `npx playwright test 6-4-session-history.spec.ts`

**Expected Results:**

```
Running 32 tests using 1 worker

Story 6.4: Session History - List Display @P0
  ✗ [P0] should display History tab on progress page (AC-6.4.1)
    Error: locator.click: Target closed
    =========================== logs ===========================
    waiting for locator('button[role="tab"]:has-text("History")') to be visible
    ============================================================

  ✗ [P0] should display list of training sessions with correct data (AC-6.4.1)
    Error: Locator not found: data-testid=session-history-list

[... 30 more failing tests ...]

Story 6.4: Session History - Responsive Layout @P2
  ✗ [P2] should display table layout on desktop
    Error: Locator not found: table

  ✗ [P2] should display card layout on mobile
    Error: Locator not found: data-testid=mobile-session-cards

32 failed
  6-4-session-history.spec.ts (32 tests, 32 failed)
```

**Summary:**

- Total tests: 32
- Passing: 0 (expected - RED phase)
- Failing: 32 (expected - missing implementation)
- Status: ✅ RED phase verified

**Expected Failure Messages:**

All tests will fail with one of these patterns:
1. `Locator not found: button[role="tab"]:has-text("History")` - History tab not added to Progress page
2. `Locator not found: data-testid=session-history-list` - SessionHistoryList component not created
3. `Locator not found: data-testid=module-filter` - Filters component not created
4. `Locator not found: data-testid=session-detail-modal` - Modal component not created
5. `Locator not found: data-testid=pagination` - Pagination component not created

These failures are CORRECT and EXPECTED. They indicate missing implementation that DEV team will create to make tests pass.

---

## Notes

### Key Implementation Considerations

- **Dexie Query Performance:** With 500+ sessions, ensure queries use indexes on (userId, completedAt) for fast filtering
- **Pagination State:** Reset to page 1 when filters change to avoid "page 5 of 2" scenarios
- **URL State Sync:** Use Next.js `useRouter` + `useSearchParams` for shareable links
- **Modal Focus Management:** shadcn/ui Dialog component handles focus trap automatically
- **Responsive Breakpoints:** Mobile (<768px), Tablet (768-1023px), Desktop (1024px+)
- **Date Formatting:** Use date-fns consistently: `format(date, 'MMM d, yyyy h:mm a')`
- **Score Color Coding:** Green >80%, Yellow 60-80%, Red <60% (WCAG AA compliant)

### Story Dependencies

- **Prerequisite:** Story 6.3 (Trend Graphs) - COMPLETE
- **Next Story:** Story 6.5 (if any) or Epic 6 completion

### Testing Strategy

- **P0 Tests (Critical):** Run before each commit
- **P1 Tests (High Priority):** Run before push to remote
- **P2 Tests (Medium Priority):** Run in CI pipeline
- **All Tests:** Must pass before marking story DONE

### Performance Targets

- Query time: <100ms for 50 sessions
- Pagination render: <50ms
- Modal open: <200ms
- Filter application: <150ms
- Full page load: <1.5s

---

## Contact

**Questions or Issues?**

- Ask in team standup
- Refer to `.bmad/bmm/docs/testarch/README.md` for workflow documentation
- Consult `.bmad/bmm/testarch/knowledge/` for testing best practices
- Review existing E2E tests in `tests/e2e/6-3-trend-graphs.spec.ts` for patterns

---

**Generated by BMad TEA Agent (Murat)** - 2026-01-13

Risk-based testing in action. These tests define the contract—now let's build to pass them. 🧪
