# ATDD Checklist: Story 8.7 - Error Handling & Empty States

**Status**: RED Phase (Tests Written, Implementation Pending)
**Story**: docs/sprint-artifacts/8-7-error-handling-empty-states.md
**Generated**: 2026-02-20
**Test Architect**: Murat (TEA Agent)

---

## Story Summary

Implement comprehensive error handling and empty state displays across all main route segments. Users encountering errors or empty data states should see clear, actionable messages with recovery options.

**Primary Test Level**: E2E with Component and Unit/Integration support
**Test Framework**: Playwright (E2E), Vitest (Unit/Component/Integration)

---

## Acceptance Criteria Breakdown

### AC-8.7.1: error.tsx exists for all main route segments [@P0]

**Test Coverage**:
- E2E: 5 tests for error boundaries in each route segment
- Component: Error boundary component rendering tests

**Requirements**:
- `app/(main)/dashboard/error.tsx` exists and catches errors
- `app/(main)/train/error.tsx` exists and catches errors
- `app/(main)/progress/error.tsx` exists and catches errors
- `app/(main)/achievements/error.tsx` exists and catches errors
- `app/(main)/settings/error.tsx` exists and catches errors
- Each error.tsx exports error boundary component
- Error boundaries catch React errors and display recovery UI

---

### AC-8.7.2: Error messages are human-readable [@P0]

**Test Coverage**:
- E2E: 3 tests for user-friendly error messages
- Component: 4 tests for human-readable message formatting
- Unit: 6 tests for error message generation

**Requirements**:
- Error messages are user-friendly (e.g., "Something went wrong" not "TypeError: undefined")
- Technical details are hidden from users
- Technical details are logged for debugging
- Error messages are encouraging and non-patronizing per UX spec
- No "Oops!", "Whoops!", or other patronizing language

---

### AC-8.7.3: "Try again" button available [@P0]

**Test Coverage**:
- E2E: 4 tests for retry button functionality
- Component: 6 tests for retry button behavior
- Integration: 2 tests for reset flow

**Requirements**:
- "Try again" button is visible on error screens
- Clicking "Try again" calls reset() to re-render component
- Button is clearly labeled and styled with primary variant
- Keyboard accessible (Enter key works)
- Button is enabled and focusable

---

### AC-8.7.4: Empty states show friendly message with CTA [@P1]

**Test Coverage**:
- E2E: 5 tests for empty state display and CTA navigation
- Component: 23 tests for empty state component

**Requirements**:
- Empty state component with icon/illustration
- Clear title (e.g., "No sessions yet")
- Helpful description (e.g., "Start your first training session to see your progress")
- Call-to-action button (e.g., "Start Training")
- CTA button navigates to relevant page or triggers action
- Dashboard empty state when no sessions
- Progress page empty state when no data
- Achievements page empty state when no achievements

---

### AC-8.7.5: Network errors distinguished [@P1]

**Test Coverage**:
- E2E: 4 tests for network error detection
- Component: 5 tests for network-specific UI
- Unit: 12 tests for network error detection utility
- Integration: 3 tests for network error handling

**Requirements**:
- Network errors show specific message about network issues
- Message suggests checking internet connection
- Retry button is prominently displayed
- Network errors are visually distinguished (icon, color)
- Detection works for:
  - Error messages containing "network", "fetch", "offline", "connection"
  - navigator.onLine === false
  - TypeError with "fetch" in message

---

### AC-8.7.6: Errors logged for debugging [@P1]

**Test Coverage**:
- E2E: 3 tests for console logging
- Component: 3 tests for error logging integration
- Unit: 10 tests for logError utility
- Integration: 5 tests for logging with context

**Requirements**:
- Errors logged with:
  - Error message
  - Stack trace
  - Component name where error occurred
  - Timestamp
- In development: full error details in console
- In production: errors sent to Vercel Analytics (if configured)
- No sensitive information in logs (passwords, tokens, API keys)

---

## Test Files Created

### E2E Tests (24 test scenarios)

**File**: `tests/e2e/8-7-error-handling-empty-states.spec.ts`

**Test Breakdown**:
- AC-8.7.1: 5 tests [@P0] - Error boundaries for each route segment
- AC-8.7.2: 3 tests [@P0] - Human-readable error messages
- AC-8.7.3: 4 tests [@P0] - Try again button functionality
- AC-8.7.4: 5 tests [@P1] - Empty state display and CTAs
- AC-8.7.5: 4 tests [@P1] - Network error distinction
- AC-8.7.6: 3 tests [@P1] - Error logging verification

**Test Patterns Used**:
- Given-When-Then structure for clarity
- Explicit data-testid selectors for stability
- Browser context manipulation for offline testing
- Console logging capture for verification

---

### Component Tests (56 test scenarios)

#### ErrorBoundary Component Tests (33 tests)

**File**: `tests/component/shared/error-boundary.test.tsx`

**Test Breakdown**:
- Rendering: 5 tests - Component structure and props
- Human-Readable Messages: 4 tests - User-friendly error formatting
- Try Again Button: 6 tests - Retry functionality and accessibility
- Network Error Detection: 5 tests - Network-specific UI
- Error Logging: 3 tests - Console logging integration
- Visual Layout: 4 tests - Spacing and styling
- Accessibility: 3 tests - ARIA attributes and keyboard nav
- Edge Cases: 3 tests - Error handling edge cases

#### EmptyState Component Tests (23 tests)

**File**: `tests/component/shared/empty-state.test.tsx`

**Test Breakdown**:
- Rendering: 7 tests - Component structure, title, description, icon
- Call-to-Action Button: 8 tests - CTA with href/onClick, navigation
- Visual Layout: 7 tests - Centering, spacing, typography
- Accessibility: 4 tests - ARIA attributes, keyboard nav
- Responsive Design: 2 tests - Responsive spacing and height
- Content Variations: 3 tests - Dashboard, progress, achievements
- Edge Cases: 4 tests - Long text, minimal props

**Test Patterns Used**:
- Vitest + React Testing Library
- userEvent for realistic interactions
- Mock function spies for callbacks
- Accessibility assertions (ARIA, keyboard nav)

---

### Unit Tests (28 test scenarios)

**File**: `tests/unit/utils/error-utils.test.ts`

**Test Breakdown**:
- isNetworkError: 12 tests - Network error detection logic
- getErrorMessage: 9 tests - User-friendly message generation
- logError: 10 tests - Error logging with context
- Integration: 3 tests - Utility integration
- Edge Cases: 4 tests - Null/undefined handling

**Utilities Tested**:
- `isNetworkError(error: Error): boolean` - Detects network-related errors
- `getErrorMessage(error: Error): string` - Generates user-friendly messages
- `logError(error: Error, context?: Record<string, any>)` - Logs errors with context

---

### Integration Tests (18 test scenarios)

**File**: `tests/integration/error-handling/error-boundaries.test.ts`

**Test Breakdown**:
- Error Detection Integration: 3 tests - isNetworkError with ErrorBoundary
- Network Error Handling: 3 tests - Network-specific UI flow
- Error Logging Integration: 5 tests - Logging with component context
- Error Recovery Flow: 2 tests - Reset and retry
- Multiple Error Scenarios: 2 tests - Error sequence handling
- Error Message Consistency: 2 tests - Utilities and components align
- Edge Cases: 3 tests - Empty messages, long errors
- Context Preservation: 2 tests - Route-specific context

---

## Supporting Infrastructure

### Data Factories

**File**: `tests/support/factories/error.factory.ts` (to be created)

```typescript
/**
 * Error Test Data Factories
 * Generates consistent test errors for various scenarios
 */

export const createNetworkError = (message?: string): Error => {
  return new Error(message || 'Network request failed');
};

export const createGenericError = (message?: string): Error => {
  return new Error(message || 'Generic application error');
};

export const createFetchError = (): Error => {
  return new TypeError('Failed to fetch');
};

export const createOfflineError = (): Error => {
  return new Error('You are offline');
};

export const createTechnicalError = (): Error => {
  return new TypeError('Cannot read property "foo" of undefined');
};

export const createErrorWithoutMessage = (): Error => {
  return new Error();
};

export const createErrorWithoutStack = (): Error => {
  const error = new Error('Error without stack');
  delete (error as any).stack;
  return error;
};
```

### Test Fixtures

No Playwright fixtures needed - error boundaries are tested via component tests and E2E integration.

---

## Mock Requirements for DEV Team

### Error Simulation for Testing

During implementation, add error trigger mechanism for E2E tests:

```typescript
// In page components (for testing only)
if (typeof window !== 'undefined' && (window as any).__TRIGGER_ERROR__) {
  throw new Error('Test error');
}
```

This allows E2E tests to trigger errors on demand for error boundary testing.

**Remove before production deployment** or gate behind `process.env.NODE_ENV === 'test'`.

---

## Required data-testid Attributes

### ErrorBoundary Component

```tsx
// src/components/shared/error-boundary.tsx
<div data-testid="error-boundary">
  <h2 data-testid="error-title">{title}</h2>
  <p data-testid="error-message">{message}</p>
  <button data-testid="retry-button" onClick={reset}>
    Try again
  </button>
</div>
```

### EmptyState Component

```tsx
// src/components/shared/empty-state.tsx
<div data-testid="empty-state">
  <h2 data-testid="empty-state-title">{title}</h2>
  {description && (
    <p data-testid="empty-state-description">{description}</p>
  )}
  {action && (
    <button data-testid="empty-state-cta">
      {action.label}
    </button>
  )}
</div>
```

---

## Implementation Checklist

### Task 1: Create Shared Error Boundary Component (AC: #1, #2, #3)

- [ ] Create `src/components/shared/error-boundary.tsx`
- [ ] Add props: error (Error object), reset (function), title (string), message (string)
- [ ] Render user-friendly error UI:
  - [ ] Error icon (AlertTriangle from lucide-react)
  - [ ] Title (default: "Something went wrong")
  - [ ] Message (default: "We encountered an unexpected error")
  - [ ] "Try again" button (calls reset prop)
- [ ] Style with Card component, centered layout, max-width constraint
- [ ] Add logging to console (dev) with full error details
- [ ] Extract human-readable message from error object
- [ ] Run component tests: `npm run test -- error-boundary.test.tsx`
- [ ] ✅ **Target: 33 tests passing**

---

### Task 2: Create Network Error Detection Utility (AC: #5)

- [ ] Create `src/lib/utils/error-utils.ts`
- [ ] Implement `isNetworkError(error: Error): boolean`
  - [ ] Check for "network", "fetch", "offline", "connection" in error.message
  - [ ] Check `navigator.onLine === false`
  - [ ] Case-insensitive matching
- [ ] Implement `getErrorMessage(error: Error): string`
  - [ ] Return network-specific message for network errors
  - [ ] Return generic message for other errors
  - [ ] Hide technical jargon (TypeError, ReferenceError, etc.)
  - [ ] Avoid patronizing language (no "Oops!", "Whoops!")
- [ ] Run unit tests: `npm run test -- error-utils.test.ts`
- [ ] ✅ **Target: 28 tests passing**

---

### Task 3: Create Error Logging Utility (AC: #6)

- [ ] Create `src/lib/utils/logger.ts` (or add to error-utils.ts)
- [ ] Implement `logError(error: Error, context?: Record<string, any>)`
  - [ ] Log to console.error in development
  - [ ] Include error message, stack trace, context
  - [ ] Add timestamp
  - [ ] Filter sensitive fields (password, token, apiKey)
  - [ ] In production: log to Vercel Analytics (if available)
- [ ] Integrate logger into ErrorBoundary component
- [ ] Run unit tests: `npm run test -- error-utils.test.ts`
- [ ] ✅ **Tests already included in error-utils.test.ts**

---

### Task 4: Create Shared Empty State Component (AC: #4)

- [ ] Create `src/components/shared/empty-state.tsx`
- [ ] Define EmptyStateProps interface:
  - [ ] icon?: React.ReactNode
  - [ ] title: string
  - [ ] description?: string
  - [ ] action?: { label: string; href?: string; onClick?: () => void }
- [ ] Render centered layout with Card component
- [ ] Display icon (default: Box icon from lucide-react)
- [ ] Display title (text-xl font-semibold)
- [ ] Display description (text-muted-foreground)
- [ ] Render CTA button if action provided (Link or Button with onClick)
- [ ] Style with max-width, padding, responsive spacing
- [ ] Run component tests: `npm run test -- empty-state.test.tsx`
- [ ] ✅ **Target: 23 tests passing**

---

### Task 5: Implement error.tsx for Each Route Segment (AC: #1, #2, #3)

#### Dashboard Error Boundary

- [ ] Create `src/app/(main)/dashboard/error.tsx`
- [ ] Mark as 'use client'
- [ ] Accept error and reset props from Next.js
- [ ] Use shared ErrorBoundary component
- [ ] Pass title: "Unable to load dashboard"

#### Training Page Error Boundary

- [ ] Create `src/app/(main)/train/error.tsx`
- [ ] Mark as 'use client'
- [ ] Use shared ErrorBoundary component
- [ ] Pass title: "Unable to load training modules"

#### Progress Page Error Boundary

- [ ] Create `src/app/(main)/progress/error.tsx`
- [ ] Mark as 'use client'
- [ ] Use shared ErrorBoundary component
- [ ] Pass title: "Unable to load progress data"

#### Achievements Page Error Boundary

- [ ] Create `src/app/(main)/achievements/error.tsx`
- [ ] Mark as 'use client'
- [ ] Use shared ErrorBoundary component
- [ ] Pass title: "Unable to load achievements"

#### Settings Page Error Boundary

- [ ] Create `src/app/(main)/settings/error.tsx`
- [ ] Mark as 'use client'
- [ ] Use shared ErrorBoundary component
- [ ] Pass title: "Unable to load settings"

**Run Tests**: `npm run test:e2e -- 8-7-error-handling-empty-states.spec.ts`
**✅ Target: 5 tests passing for AC-8.7.1**

---

### Task 6: Implement Empty States (AC: #4)

#### Dashboard Empty State

- [ ] Modify `src/app/(main)/dashboard/page.tsx`
- [ ] Add conditional rendering for empty sessions
- [ ] Use EmptyState component:
  - [ ] Title: "No training sessions yet"
  - [ ] Description: "Start your first training session to see your progress here"
  - [ ] Action: { label: "Start Training", href: "/train" }

#### Progress Page Empty State

- [ ] Modify `src/app/(main)/progress/page.tsx`
- [ ] Add conditional rendering for no progress data
- [ ] Use EmptyState component:
  - [ ] Title: "No progress data yet"
  - [ ] Description: "Complete training sessions to track your improvement over time"
  - [ ] Action: { label: "Start Training", href: "/train" }

#### Achievements Page Empty State

- [ ] Modify `src/app/(main)/achievements/page.tsx`
- [ ] Add conditional rendering for no achievements
- [ ] Use EmptyState component:
  - [ ] Title: "No achievements yet"
  - [ ] Description: "Keep training to unlock achievements and show off your skills"
  - [ ] Action: { label: "View All Achievements", onClick: showAllAchievements }

**Run Tests**: `npm run test:e2e -- 8-7-error-handling-empty-states.spec.ts`
**✅ Target: 5 tests passing for AC-8.7.4**

---

### Task 7: Integration Testing (AC: all)

- [ ] Run integration tests: `npm run test -- error-boundaries.test.ts`
- [ ] ✅ **Target: 18 tests passing**
- [ ] Verify error detection, logging, and recovery flow
- [ ] Test network error handling end-to-end
- [ ] Validate error message consistency

---

### Task 8: E2E Testing (AC: all)

- [ ] Run full E2E suite: `npx playwright test 8-7-error-handling-empty-states.spec.ts`
- [ ] ✅ **Target: 24 tests passing**
- [ ] Test error boundaries in each route segment
- [ ] Test empty states with CTA navigation
- [ ] Test error recovery flow
- [ ] Test network error detection
- [ ] Test console logging (in headed mode for verification)

---

### Task 9: Production Build Validation

- [ ] Run production build: `npm run build`
- [ ] Verify no TypeScript errors
- [ ] Verify no build warnings
- [ ] Test error boundaries in production mode
- [ ] Verify Vercel Analytics integration (if configured)

---

## Red-Green-Refactor Workflow

### RED Phase (Complete ✅)

- ✅ All tests written and failing
- ✅ Component tests: 56 tests
- ✅ Unit tests: 28 tests
- ✅ Integration tests: 18 tests
- ✅ E2E tests: 24 tests
- ✅ **Total: 126 test scenarios**

### GREEN Phase (DEV Team)

1. Pick one failing test
2. Implement minimal code to make it pass
3. Run test to verify green
4. Move to next test
5. Repeat until all tests pass

**Recommended Order**:
1. Error utilities (isNetworkError, getErrorMessage, logError)
2. ErrorBoundary component
3. EmptyState component
4. error.tsx files for each route
5. Empty state integration in pages
6. E2E verification

### REFACTOR Phase (DEV Team)

1. All tests passing (green)
2. Improve code quality
3. Extract duplications
4. Optimize performance
5. Ensure tests still pass

---

## Running Tests

### Run All Tests

```bash
# All unit/component/integration tests
npm run test

# All E2E tests
npm run test:e2e
```

### Run Specific Test Files

```bash
# Component tests
npm run test -- error-boundary.test.tsx
npm run test -- empty-state.test.tsx

# Unit tests
npm run test -- error-utils.test.ts

# Integration tests
npm run test -- error-boundaries.test.ts

# E2E tests
npx playwright test 8-7-error-handling-empty-states.spec.ts
```

### Run Tests by Priority

```bash
# P0 tests only
npx playwright test --grep "@P0" 8-7-error-handling-empty-states.spec.ts

# P0 and P1 tests
npx playwright test --grep "@P0|@P1" 8-7-error-handling-empty-states.spec.ts
```

### Debug Specific Test

```bash
# Component test debug
npm run test -- error-boundary.test.tsx --reporter=verbose

# E2E test debug
npx playwright test 8-7-error-handling-empty-states.spec.ts --debug -g "error boundary catches and displays error"
```

---

## Test Execution Summary

**Test Count by Level**:
- E2E: 24 scenarios
- Component: 56 scenarios
- Unit: 28 scenarios
- Integration: 18 scenarios
- **Total: 126 test scenarios**

**Test Count by Priority**:
- P0: 17 tests (error boundaries, human-readable messages, retry buttons)
- P1: 12 tests (empty states, network errors, logging)
- P2: 9 tests (edge cases, error recovery)

**Estimated Execution Time**:
- Unit/Component/Integration: ~30-45 seconds
- E2E: ~2-3 minutes
- **Total: ~3-4 minutes**

---

## Knowledge Base References Applied

This ATDD workflow applied the following TEA knowledge base patterns:

1. **fixture-architecture.md** - Not needed (no fixture setup required)
2. **data-factories.md** - Error factory pattern for test data generation
3. **test-quality.md** - Atomic tests, explicit assertions, deterministic tests
4. **selector-resilience.md** - data-testid selectors for stability
5. **test-levels-framework.md** - E2E for user journeys, Component for UI, Unit for utilities

---

## Next Steps for DEV Team

1. **Run failing tests** to understand requirements:
   ```bash
   npm run test -- error-boundary.test.tsx
   npm run test -- empty-state.test.tsx
   npm run test -- error-utils.test.ts
   ```

2. **Review implementation checklist** above

3. **Implement one task at a time** (RED → GREEN):
   - Start with error utilities (pure functions, easiest)
   - Then ErrorBoundary component
   - Then EmptyState component
   - Then error.tsx files
   - Finally empty state integration

4. **Run tests frequently** to verify progress:
   ```bash
   npm run test:watch
   ```

5. **REFACTOR** with confidence once all tests pass

6. **Share progress** in daily standup

---

## Success Criteria

Story 8.7 is complete when:

- ✅ All 126 tests passing (unit + component + integration + E2E)
- ✅ Production build succeeds with zero errors
- ✅ Error boundaries exist for all 5 route segments
- ✅ Human-readable error messages throughout
- ✅ Network errors distinguished from other errors
- ✅ Empty states with CTAs on dashboard, progress, achievements pages
- ✅ Error logging working in dev and production
- ✅ Manual testing complete (see story Task 18)

---

**Generated by**: TEA Agent (Murat - Master Test Architect)
**Workflow**: `.bmad/bmm/workflows/testarch/atdd/workflow.yaml`
**Date**: 2026-02-20
**User**: Andrew
**Mode**: #yolo (auto-continue)
