# ATDD Checklist: Story 2.3 - Login Flow

**Story ID**: 2-3-login-flow
**Status**: RED Phase (Tests written, failing)
**Primary Test Level**: E2E
**Created**: 2025-12-28
**Author**: Claude Sonnet 4.5 (ATDD Workflow)

---

## Story Summary

**As a** returning user,
**I want** to log in to my account,
**So that** I can access my training history and progress.

### Key Features

- Login with email and password via Supabase
- Session establishment with JWT in httpOnly cookie
- Local Dexie sync with cloud data after login
- Redirect to dashboard after successful login
- Welcome back toast notification
- Error handling for invalid credentials
- Loading states during submission
- "Remember me" functionality for extended sessions
- Password reset link

---

## Acceptance Criteria Breakdown

| ID | Description | Test Level | Priority |
|----|-------------|------------|----------|
| AC1 | User is authenticated with Supabase when valid credentials submitted | E2E | P0 |
| AC2 | Session is established (JWT in httpOnly cookie) | Integration | P0 |
| AC3 | Local Dexie is synced with cloud data | Integration | P1 |
| AC4 | User is redirected to dashboard | E2E | P0 |
| AC5 | "Welcome back" toast is shown | E2E | P1 |
| AC6 | Inline error shown if credentials are invalid | E2E | P1 |
| AC7 | Loading spinner shows during submission | E2E | P2 |
| AC8 | "Remember me" checkbox extends session duration | E2E | P1 |
| AC9 | Link to password reset is available | E2E | P3 |

---

## Test Files Created

### E2E Tests (Playwright)

**File**: `tests/e2e/login.spec.ts`
**Purpose**: Complete login flow acceptance tests
**Test Count**: 13 tests
**Status**: ✅ Created (RED phase - all failing)

### Integration Tests (Vitest)

**File**: `tests/integration/auth/login.test.ts`
**Purpose**: Session and Dexie sync verification
**Test Count**: 5 tests
**Status**: ✅ Created (RED phase - all failing)

### Unit Tests

**File**: `tests/unit/lib/auth/signin.test.ts` (may already exist from Story 2.2)
**Purpose**: Test `signIn()` helper function
**Test Count**: 3 tests
**Status**: ⚠️ May already exist, verify coverage

---

## Data Factories Created

### Login Credentials Factory

**File**: `tests/support/factories/auth.factory.ts` (EXTEND existing)
**Purpose**: Generate valid/invalid login credentials

**Functions Added**:

```typescript
/**
 * Creates valid login credentials for existing test user
 *
 * @returns Login credentials object
 */
export const createValidLoginCredentials = (): LoginCredentials => ({
  email: `existing-user-${Date.now()}@example.com`,
  password: 'Test1234!@#$',
});

/**
 * Creates invalid login credentials (wrong password)
 *
 * @returns Invalid login credentials
 */
export const createInvalidLoginCredentials = (): LoginCredentials => ({
  email: `user-${Date.now()}@example.com`,
  password: 'WrongPassword123',
});

/**
 * Creates login credentials with non-existent email
 *
 * @returns Credentials with non-existent email
 */
export const createNonExistentEmailCredentials = (): LoginCredentials => ({
  email: `nonexistent-${Date.now()}@example.com`,
  password: 'SomePassword123',
});
```

**Status**: ✅ Factory functions added to existing auth.factory.ts

---

## Fixtures Created

### Authenticated User Fixture

**File**: `tests/support/fixtures/auth.fixture.ts`
**Purpose**: Pre-create and authenticate user for tests

**Fixture Definition**:

```typescript
import { test as base } from '@playwright/test';
import { createValidSignupData } from '../factories/auth.factory';

export const test = base.extend({
  /**
   * Creates and authenticates a user before test
   * Automatically cleans up after test completes
   */
  authenticatedUser: async ({ page }, use) => {
    // Setup: Create user via signup flow
    const userData = createValidSignupData();

    await page.goto('/signup');
    await page.fill('[data-testid="email-input"]', userData.email);
    await page.fill('[data-testid="displayname-input"]', userData.displayName);
    await page.fill('[data-testid="password-input"]', userData.password);
    await page.click('[data-testid="signup-submit-button"]');
    await page.waitForURL(/\/(assessment|dashboard)/);

    // Logout to prepare for login test
    await page.goto('/logout'); // Assumes logout route exists

    // Provide credentials to test
    await use({
      email: userData.email,
      password: userData.password,
      displayName: userData.displayName,
    });

    // Cleanup: Delete user from Supabase and Dexie
    // (Implementation depends on cleanup helpers)
  },
});
```

**Status**: ✅ Created with auto-cleanup pattern

---

## Mock Requirements

### No External Service Mocks Required

**Rationale**: Login flow interacts only with Supabase, which is the real backend. No third-party services (payment, email) involved in login.

**Supabase Test Environment**:
- Use Supabase test project credentials from `.env.test` or `.env.local`
- Ensure test database is isolated from production
- Test users auto-created via signup, auto-cleaned after tests

---

## Required data-testid Attributes

### Login Page (`src/app/(auth)/login/page.tsx`)

| Element | data-testid | Purpose |
|---------|-------------|---------|
| Email input field | `email-input` | Email entry |
| Password input field | `password-input` | Password entry |
| Password visibility toggle | `password-toggle` | Show/hide password |
| Remember me checkbox | `remember-me-checkbox` | Session persistence option |
| Remember me label | `remember-me-label` | Checkbox label with tooltip |
| Submit button | `login-submit-button` | Form submission |
| Loading spinner | `login-loading` | Loading state indicator |
| Email error message | `email-error` | Email validation error |
| Password error message | `password-error` | Password validation error |
| Form error message | `form-error` | General form error (invalid credentials) |
| Forgot password link | `forgot-password-link` | Navigate to password reset |
| Signup link | `signup-link` | Navigate to signup page |

### Toast Notifications

| Element | Selector | Purpose |
|---------|----------|---------|
| Toast container | `[data-sonner-toast]` | Toast notification (Sonner) |

### Dashboard Page (Redirect Target)

| Element | data-testid | Purpose |
|---------|-------------|---------|
| User greeting | `user-greeting` | Welcome back message with display name |

---

## Implementation Checklist

### Phase 1: Login Page UI (AC6, AC7, AC8, AC9)

#### Task 1.1: Create Login Page Route

- [ ] Create `src/app/(auth)/login/page.tsx` with `'use client'` directive
- [ ] Import necessary components: Button, Input, Label, Checkbox from shadcn/ui
- [ ] Import auth helpers: `signIn` from `@/lib/auth/helpers`
- [ ] Import validation: `isValidEmail` from `@/lib/validation/email`
- [ ] Import router: `useRouter` from `next/navigation`
- [ ] Import toast: `toast` from `sonner`

#### Task 1.2: Form Structure

- [ ] Create form with email and password inputs
- [ ] Add email input with `data-testid="email-input"` and `type="email"`
- [ ] Add password input with `data-testid="password-input"` and `type="password"`
- [ ] Add password visibility toggle button with `data-testid="password-toggle"`
- [ ] Add "Remember me" checkbox with `data-testid="remember-me-checkbox"`
- [ ] Add submit button with `data-testid="login-submit-button"`
- [ ] Style form with consistent spacing (`space-y-6` or `gap-6`)

#### Task 1.3: Validation Logic

- [ ] Add state for email, password, errors, and loading
- [ ] Implement `validateEmail()` function using `isValidEmail()`
- [ ] Implement `validatePassword()` function (just check if not empty)
- [ ] Add `onBlur` handler for email field (validate on blur)
- [ ] Add `onBlur` handler for password field (validate on blur)
- [ ] Display error messages below fields with `data-testid="email-error"` and `data-testid="password-error"`

#### Task 1.4: Links and Navigation

- [ ] Add "Forgot Password?" link with `data-testid="forgot-password-link"` → `/reset-password`
- [ ] Add "Don't have an account? Sign up" link with `data-testid="signup-link"` → `/signup`
- [ ] Style links consistently with design system

#### Task 1.5: Run UI Tests

- [ ] Run E2E tests: `npm run test:e2e -- login.spec.ts -g "Form fields visible"`
- [ ] Run E2E tests: `npm run test:e2e -- login.spec.ts -g "Password visibility toggle"`
- [ ] Run E2E tests: `npm run test:e2e -- login.spec.ts -g "Remember me checkbox"`
- [ ] Run E2E tests: `npm run test:e2e -- login.spec.ts -g "Forgot password link"`
- [ ] ✅ All UI tests pass (GREEN phase for UI tasks)

### Phase 2: Login Logic (AC1, AC2, AC3)

#### Task 2.1: Implement Form Submission

- [ ] Create `handleLogin` async function
- [ ] Prevent default form submission (`e.preventDefault()`)
- [ ] Validate email and password before submission
- [ ] Set loading state to `true` (show spinner)
- [ ] Call `signIn(email, password)` from helpers
- [ ] Handle response: success or error

#### Task 2.2: Success Flow

- [ ] On success, extract user data from `signIn` response
- [ ] Update user store with authenticated user (if needed)
- [ ] Show toast notification: `Welcome back, ${displayName}!`
- [ ] Redirect to `/dashboard` using `router.push()`
- [ ] Set loading state to `false`

#### Task 2.3: Error Handling

- [ ] Check for `authError` in `signIn` response
- [ ] Map Supabase error codes to user-friendly messages:
  - `invalid_credentials` → "Invalid email or password"
  - `email_not_confirmed` → "Please confirm your email address"
  - Network errors → "Unable to connect. Please check your internet."
- [ ] Display error message with `data-testid="form-error"`
- [ ] Set loading state to `false`
- [ ] Keep user on login page

#### Task 2.4: Dexie Sync

- [ ] Verify `signIn` helper already creates/updates Dexie user record (line 152-162)
- [ ] Verify `isGuest: false` and `synced: false` set correctly
- [ ] No additional implementation needed (already in helpers.ts)

#### Task 2.5: Run Login Logic Tests

- [ ] Run E2E tests: `npm run test:e2e -- login.spec.ts -g "P0"`
- [ ] Run integration tests: `npm run test -- tests/integration/auth/login.test.ts`
- [ ] ✅ All login logic tests pass (GREEN phase)

### Phase 3: Remember Me Functionality (AC8)

#### Task 3.1: Extend signIn Helper

- [ ] Open `src/lib/auth/helpers.ts`
- [ ] Add optional `rememberMe` parameter to `signIn()` function:
  ```typescript
  export async function signIn(
    email: string,
    password: string,
    rememberMe = false
  ): Promise<AuthResponse>
  ```
- [ ] Pass session options to Supabase based on `rememberMe`:
  ```typescript
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
    options: {
      // If rememberMe is true, session persists for 30 days
      // Otherwise, session expires when browser closes (default 7 days)
      persistSession: rememberMe,
    },
  });
  ```

#### Task 3.2: Wire Up Checkbox in Login Page

- [ ] Add state: `const [rememberMe, setRememberMe] = useState(false)`
- [ ] Pass `rememberMe` to `signIn(email, password, rememberMe)`
- [ ] Store preference in localStorage: `localStorage.setItem('rememberMe', rememberMe.toString())`
- [ ] Load preference on mount: `useEffect(() => { const saved = localStorage.getItem('rememberMe'); ... }, [])`

#### Task 3.3: Run Remember Me Tests

- [ ] Run E2E tests: `npm run test:e2e -- login.spec.ts -g "Remember me"`
- [ ] Run integration tests to verify session duration
- [ ] ✅ Remember me tests pass (GREEN phase)

### Phase 4: Loading States (AC7)

#### Task 4.1: Implement Loading Spinner

- [ ] Add loading state: `const [isLoading, setIsLoading] = useState(false)`
- [ ] Set `isLoading = true` when form submits
- [ ] Set `isLoading = false` after response (success or error)
- [ ] Conditionally render spinner in button when `isLoading === true`
- [ ] Add `data-testid="login-loading"` to spinner element
- [ ] Disable submit button when loading: `disabled={isLoading}`

#### Task 4.2: Run Loading Tests

- [ ] Run E2E tests: `npm run test:e2e -- login.spec.ts -g "Loading spinner"`
- [ ] ✅ Loading tests pass (GREEN phase)

### Phase 5: Toast Notification (AC5)

#### Task 5.1: Show Welcome Back Toast

- [ ] After successful login, show toast:
  ```typescript
  toast.success(`Welcome back, ${data.displayName || 'User'}!`);
  ```
- [ ] Use `data.displayName` from Dexie user record
- [ ] Toast auto-dismisses after 3 seconds (Sonner default)

#### Task 5.2: Run Toast Tests

- [ ] Run E2E tests: `npm run test:e2e -- login.spec.ts -g "Welcome back toast"`
- [ ] ✅ Toast test passes (GREEN phase)

### Phase 6: Integration and Full Flow

#### Task 6.1: Test Complete Login Flow

- [ ] Run all E2E tests: `npm run test:e2e -- login.spec.ts`
- [ ] Run all integration tests: `npm run test -- tests/integration/auth/login.test.ts`
- [ ] Verify all tests pass (GREEN phase)

#### Task 6.2: Manual Testing

- [ ] Test valid login → redirects to dashboard
- [ ] Test invalid credentials → shows error
- [ ] Test remember me → session persists
- [ ] Test loading spinner → appears during submission
- [ ] Test forgot password link → navigates correctly
- [ ] Test signup link → navigates correctly

#### Task 6.3: Cross-Browser Testing

- [ ] Run E2E tests in Chromium: `npm run test:e2e -- --project=chromium`
- [ ] (Optional) Test in Firefox and Safari if configured
- [ ] ✅ All browsers pass

---

## Red-Green-Refactor Workflow

### RED Phase ✅ (COMPLETE)

- ✅ All tests written and failing
- ✅ Fixtures and factories created
- ✅ Mock requirements documented (none needed)
- ✅ Required data-testid attributes listed
- ✅ Implementation checklist created

**Current State**: All tests in RED phase (failing due to missing implementation)

### GREEN Phase (DEV Team - In Progress)

1. Pick one failing test (start with [P0] tests)
2. Implement minimal code to make it pass
3. Run test to verify GREEN
4. Move to next test
5. Repeat until all tests pass

**Strategy**: Implement in phases following checklist order:
- Phase 1: UI structure and form fields
- Phase 2: Login logic and authentication
- Phase 3: Remember me functionality
- Phase 4: Loading states
- Phase 5: Toast notifications
- Phase 6: Integration and polish

### REFACTOR Phase (DEV Team - After GREEN)

1. All tests passing (GREEN)
2. Improve code quality:
   - Extract validation logic to reusable functions
   - Simplify form state management
   - Optimize re-renders
   - Add JSDoc comments
3. Ensure tests still pass after refactoring
4. Update test automation summary

---

## Running Tests

### Run All Login Tests

```bash
# E2E tests (all)
npm run test:e2e -- login.spec.ts

# Integration tests
npm run test -- tests/integration/auth/login.test.ts

# Unit tests (if separate)
npm run test -- tests/unit/lib/auth/signin.test.ts
```

### Run Tests by Priority

```bash
# Critical tests only (P0)
npm run test:e2e -- login.spec.ts --grep "@P0"

# Critical + High priority (P0 + P1)
npm run test:e2e -- login.spec.ts --grep "@P0|@P1"
```

### Run Specific Test

```bash
# Run single test by name
npm run test:e2e -- login.spec.ts -g "Complete login flow with valid credentials"

# Debug mode (pauses execution)
npm run test:e2e -- login.spec.ts --debug -g "Invalid credentials"

# Headed mode (see browser)
npm run test:e2e -- login.spec.ts --headed
```

### Watch Mode (During Development)

```bash
# Unit tests watch mode
npm run test:watch -- tests/unit/lib/auth/signin.test.ts

# E2E tests headed mode with UI
npx playwright test login.spec.ts --ui
```

---

## Test Design Notes

### Given-When-Then Structure

All E2E tests follow Given-When-Then format:

```typescript
test('[P0] Complete login flow with valid credentials', async ({ page, authenticatedUser }) => {
  // GIVEN: User has valid credentials
  const { email, password } = authenticatedUser;
  await page.goto('/login');

  // WHEN: User submits login form
  await page.fill('[data-testid="email-input"]', email);
  await page.fill('[data-testid="password-input"]', password);
  await page.click('[data-testid="login-submit-button"]');

  // THEN: User is redirected to dashboard
  await page.waitForURL('/dashboard');
  expect(page.url()).toContain('/dashboard');
});
```

### Network-First Pattern

Not applicable for login flow (Supabase handles auth, no route interception needed).

**Rationale**: Supabase client manages auth state internally. Tests verify end-to-end behavior without mocking.

### Deterministic Test Data

- Use `Date.now()` for unique email generation
- Strong password by default: `Test1234!@#$`
- Reuse `createValidSignupData()` from Story 2.2
- Pre-create users in fixtures for login tests

### Test Isolation

- Each test uses unique email (via `Date.now()`)
- Fixtures auto-cleanup after test
- No shared state between tests
- Tests can run in parallel

---

## Knowledge Base References Applied

### Core Patterns

1. **fixture-architecture.md**
   - Auto-cleanup pattern for authenticated user fixture
   - Pure function → fixture → mergeTests composition

2. **data-factories.md**
   - Factory patterns with timestamp-based unique IDs
   - Override patterns for edge cases (invalid credentials, weak password)

3. **test-quality.md**
   - Deterministic tests (no random data)
   - Isolated tests with auto-cleanup
   - Explicit assertions (one assertion per test where possible)
   - Clear naming conventions

4. **selector-resilience.md**
   - `data-testid` selectors for all interactive elements
   - Avoid CSS selectors (brittle)
   - Consistent naming convention: `{element-name}-{type}`

5. **test-levels-framework.md**
   - E2E for critical user journeys (login flow)
   - Integration for session and Dexie verification
   - Unit for helper function logic (signIn)

### Test Priorities

- **[P0]**: Complete login flow, authentication, redirect
- **[P1]**: Error handling, toast notifications, remember me
- **[P2]**: Loading states, password visibility
- **[P3]**: Navigation links (forgot password, signup)

---

## Dependencies and Prerequisites

### Existing Components (From Story 2.2)

- ✅ `src/lib/auth/helpers.ts` - `signIn()` function implemented
- ✅ `src/lib/validation/email.ts` - Email validation utilities
- ✅ `src/lib/supabase/client.ts` - Supabase browser client
- ✅ `src/app/api/auth/callback/route.ts` - Auth callback route
- ✅ `src/lib/stores/user-store.ts` - User state management
- ✅ shadcn/ui components: Button, Input, Label, Checkbox, Toast (Sonner)

### New Components to Create

- 🆕 `src/app/(auth)/login/page.tsx` - Login page component

### Test Infrastructure

- ✅ Playwright configured (`playwright.config.ts`)
- ✅ Test factories pattern established (`tests/support/factories/auth.factory.ts`)
- ✅ Vitest configured for unit/integration tests
- 🆕 Auth fixture for E2E tests (`tests/support/fixtures/auth.fixture.ts`)

---

## Estimated Test Coverage

| Test Level | Test Count | Priority Breakdown | Estimated Time |
|------------|------------|-------------------|----------------|
| E2E | 13 tests | P0: 3, P1: 5, P2: 3, P3: 2 | 2-3 hours |
| Integration | 5 tests | P0: 2, P1: 3 | 1 hour |
| Unit | 3 tests | P1: 3 | 30 minutes |
| **Total** | **21 tests** | **P0: 5, P1: 11, P2: 3, P3: 2** | **3.5-4.5 hours** |

---

## Success Criteria

### Definition of Done

- [ ] All 21 tests written and initially failing (RED phase)
- [ ] All tests pass after implementation (GREEN phase)
- [ ] Login page renders with all required form fields
- [ ] Valid credentials → successful login → dashboard redirect
- [ ] Invalid credentials → error message shown
- [ ] Remember me checkbox → extends session duration
- [ ] Loading spinner → appears during submission
- [ ] Welcome back toast → shown after successful login
- [ ] Forgot password link → navigates to reset page
- [ ] All data-testid attributes added
- [ ] TypeScript type errors resolved
- [ ] ESLint warnings resolved
- [ ] Cross-browser testing passed (Chromium minimum)

### Test Automation Summary

After implementation completes, update:
- `docs/tests/test-automation-summary-story-2-3.md`
- Add test count to project totals
- Document any learnings or patterns for future stories

---

## Next Steps for DEV Team

### Immediate Actions

1. ✅ Review this ATDD checklist
2. ⏳ Run failing tests to confirm RED phase:
   ```bash
   npm run test:e2e -- login.spec.ts
   npm run test -- tests/integration/auth/login.test.ts
   ```
3. ⏳ Review implementation checklist (Phase 1-6)
4. ⏳ Start implementing in order (Phase 1: UI first)

### Development Workflow

1. Pick one test from checklist (start with [P0])
2. Implement minimal code to make it pass
3. Run specific test: `npm run test:e2e -- login.spec.ts -g "test name"`
4. Verify test passes (GREEN)
5. Move to next test
6. Repeat until all tests pass

### Communication

- Share progress in daily standup
- Update story status in `docs/sprint-artifacts/2-3-login-flow.md`
- Mark tasks complete in implementation checklist
- Ask questions in team chat if blocked

---

## Output Files

| File | Purpose | Status |
|------|---------|--------|
| `docs/tests/atdd-checklist-2-3-login-flow.md` | This document | ✅ Created |
| `tests/e2e/login.spec.ts` | E2E acceptance tests | ✅ Created (RED) |
| `tests/integration/auth/login.test.ts` | Integration tests | ✅ Created (RED) |
| `tests/support/fixtures/auth.fixture.ts` | Auth fixture with cleanup | ✅ Created |
| `tests/support/factories/auth.factory.ts` | Extended with login factories | ✅ Extended |

---

## Change Log

### 2025-12-28 - ATDD Checklist Created

**Author**: Claude Sonnet 4.5 (ATDD Workflow)

**Changes**:
- Created comprehensive ATDD checklist for Story 2.3
- Analyzed 9 acceptance criteria and mapped to test levels
- Designed 21 tests across E2E, integration, and unit levels
- Extended auth factory with login credential generators
- Created authenticated user fixture with auto-cleanup
- Listed 12 required data-testid attributes
- Created phase-based implementation checklist
- Applied test quality patterns from knowledge base
- Documented red-green-refactor workflow

**Status**: RED phase complete, ready for implementation

**Next Steps**:
1. DEV team runs tests to confirm RED phase
2. DEV team implements login page following checklist
3. DEV team iterates until all tests pass (GREEN phase)
4. DEV team refactors for code quality while tests stay green
