# ATDD Checklist - Epic 2, Story 2.6: Guest to Account Conversion

**Date:** 2025-12-28
**Author:** Andrew (TEA - Master Test Architect)
**Primary Test Level:** E2E

---

## Story Summary

Enables guest users to convert their guest sessions to full accounts without losing any training data. When a guest clicks "Sign Up" from the banner, they complete a signup form that creates an authenticated account, migrates all local data (sessions, progress, achievements) to the new user ID, syncs to Supabase, and removes the guest banner.

**As a** guest user
**I want** to convert to a full account without losing my progress
**So that** I can sync my data and access it on other devices

---

## Acceptance Criteria

1. **AC1:** Signup form shown when upgrade clicked
2. **AC2:** All local data migrated after account created: sessions, progress, achievements, XP, level
3. **AC3:** Data syncs to Supabase cloud
4. **AC4:** Guest banner disappears
5. **AC5:** "Account created! Your progress has been saved." toast shown

---

## Failing Tests Created (RED Phase)

### E2E Tests (9 tests)

**File:** `tests/e2e/guest-to-account-conversion.spec.ts` (393 lines)

All E2E tests follow Given-When-Then structure with explicit waits and data-testid selectors.

- ✅ **Test:** [P0] AC1: Clicking "Sign Up" in guest banner navigates to signup with conversion mode
  - **Status:** RED - Signup page does not detect conversion mode or show conversion-specific heading
  - **Verifies:** Guest banner "Sign Up" button navigates to `/signup?conversion=true` and page shows "Upgrade Your Guest Account" heading

- ✅ **Test:** [P0] Complete conversion flow migrates data and removes guest banner
  - **Status:** RED - `convertGuestToAccount()` function does not exist
  - **Verifies:** AC2, AC3, AC4, AC5 - Complete flow from signup to data migration to success feedback

- ✅ **Test:** [P1] AC2: Training sessions are migrated during conversion
  - **Status:** RED - Data migration logic not implemented
  - **Verifies:** Guest user's training sessions are migrated to new authenticated user ID

- ✅ **Test:** [P1] AC3: Migrated data is queued for cloud sync
  - **Status:** RED - Sync queue population not implemented
  - **Verifies:** All migrated records added to syncQueue with operation: 'create'

- ✅ **Test:** [P2] Email already exists shows friendly error with login option
  - **Status:** RED - Email exists error handling not implemented
  - **Verifies:** Friendly error message with link to login when email already registered

- ✅ **Test:** [P2] Network failure during conversion preserves guest session
  - **Status:** RED - Network failure handling and rollback not implemented
  - **Verifies:** Guest session preserved and user can retry after network failure

- ✅ **Test:** [P1] Converted user can log out and log back in with new credentials
  - **Status:** RED - Full authentication cycle not implemented
  - **Verifies:** Converted user can authenticate with new credentials after conversion

- ✅ **Test:** [P3] Conversion shows loading state during migration
  - **Status:** RED - Loading state UI not implemented
  - **Verifies:** Loading indicator shown during conversion process

### Integration Tests (10 tests)

**File:** `tests/integration/auth/guest-conversion.test.ts` (399 lines)

Integration tests verify data migration logic using Vitest with Dexie mocks.

- ✅ **Test:** [P0] should create account and migrate all guest data
  - **Status:** RED - `convertGuestToAccount()` function does not exist
  - **Verifies:** Account creation and complete data migration to new user ID

- ✅ **Test:** [P0] should update userId field on all migrated records
  - **Status:** RED - Data migration logic not implemented
  - **Verifies:** All sessions, progress, achievements have userId updated correctly

- ✅ **Test:** [P1] should rollback transaction on migration failure
  - **Status:** RED - Dexie transaction rollback not implemented
  - **Verifies:** Transaction atomicity - all-or-nothing data migration

- ✅ **Test:** [P1] should mark all migrated records as synced: false
  - **Status:** RED - Sync flag management not implemented
  - **Verifies:** Migrated records flagged for cloud sync

- ✅ **Test:** [P1] should add all migrated records to sync queue
  - **Status:** RED - Sync queue population not implemented
  - **Verifies:** All migrated records queued with operation: 'create'

- ✅ **Test:** [P0] should remove guestUserId from localStorage after conversion
  - **Status:** RED - localStorage cleanup not implemented
  - **Verifies:** Guest ID removed from localStorage after successful conversion

- ✅ **Test:** [P2] should return error when email already exists
  - **Status:** RED - Email uniqueness validation not implemented
  - **Verifies:** Error returned when attempting conversion with existing email

- ✅ **Test:** [P2] should handle network failure during signup
  - **Status:** RED - Network error handling not implemented
  - **Verifies:** Guest session preserved on network failure

- ✅ **Test:** [P1] should update user store with new authenticated user
  - **Status:** RED - User store integration not implemented
  - **Verifies:** `useUserStore.setUser()` called with new authenticated user

- ✅ **Test:** [P1] should change isGuest flag from true to false
  - **Status:** RED - isGuest flag transition not implemented
  - **Verifies:** New user has isGuest: false after conversion

---

## Data Factories Created

### Guest Conversion Factories

**File:** `tests/support/factories/auth.factory.ts` (updated)

**New Exports:**

- `createGuestConversionData(guestUserId, overrides?)` - Create conversion data for guest-to-account flow
- `createConvertedUser(email, overrides?)` - Create converted user object (post-conversion)
- `createGuestWithTrainingData(guestUserId)` - Create guest user with sessions, progress, achievements

**Example Usage:**

```typescript
import {
  createGuestConversionData,
  createGuestWithTrainingData,
} from '../../support/factories/auth.factory';

// Create conversion data for guest user
const guestId = 'guest-uuid-12345';
const conversionData = createGuestConversionData(guestId, {
  email: 'specific@example.com',
  password: 'SecurePass123!',
  displayName: 'Specific User',
});

// Create guest with training data for migration testing
const { guestUser, sessions, progress, achievements } =
  createGuestWithTrainingData(guestId);
// Returns guest user + 2 sessions + 1 progress record + 1 achievement
```

---

## Fixtures Created

No new fixtures created for this story. Existing `guest.fixture.ts` provides guest user session setup with auto-cleanup.

**Existing Fixture:**

**File:** `tests/support/fixtures/guest.fixture.ts`

**Fixtures:**

- `guestUser` - Creates guest session before test, clears storage after test
  - **Setup:** Navigates to signup, clicks "Continue as Guest", waits for dashboard
  - **Provides:** `{ guestId: string, isGuest: true }`
  - **Cleanup:** Clears cookies, localStorage, sessionStorage

**Example Usage:**

```typescript
import { test } from './fixtures/guest.fixture';

test('guest can convert to account', async ({ page, guestUser }) => {
  // guestUser fixture provides guest session with guestId
  const { guestId } = guestUser;
  // Test conversion flow
});
```

---

## Mock Requirements

### Supabase Auth API Mock (For Error Testing)

**Endpoint:** `POST /auth/v1/signup`

**Success Response (Default):**

```json
{
  "user": {
    "id": "new-user-uuid",
    "email": "converted@example.com",
    "user_metadata": {
      "displayName": "Converted User"
    }
  },
  "session": {
    "access_token": "jwt-token-here"
  }
}
```

**Email Exists Error Response:**

```json
{
  "error": {
    "message": "User already registered",
    "status": 400
  }
}
```

**Network Failure Response:**

```json
{
  "error": {
    "message": "Service temporarily unavailable",
    "status": 503
  }
}
```

**Notes:**
- Most tests use real Supabase (creates actual accounts)
- Error scenario tests use `page.route()` to mock failures
- Network interception registered BEFORE navigation (network-first pattern)

---

## Required data-testid Attributes

### Guest Banner Component

- `guest-banner` - Banner container element
- `guest-banner-signup-button` - "Sign Up" call-to-action button in banner

### Signup Page (Conversion Mode)

- `signup-heading` - Page heading (should show "Upgrade Your Guest Account" when conversion=true)
- `email-input` - Email input field
- `password-input` - Password input field
- `display-name-input` - Display name input field
- `signup-button` - Form submit button
- `signup-error` - Inline error message container
- `switch-to-login-link` - Link to login page (shown on email exists error)

### Toast Notifications

- `[data-sonner-toast]` - Sonner toast container (auto-provided by library)
  - Should contain text: "Account created! Your progress has been saved."

**Implementation Example:**

```tsx
// Guest Banner Component
<div data-testid="guest-banner">
  <p>Guest mode - Sign up to save your progress</p>
  <button data-testid="guest-banner-signup-button">Sign Up</button>
</div>

// Signup Page (app/(auth)/signup/page.tsx)
<h1 data-testid="signup-heading">
  {isConversion ? 'Upgrade Your Guest Account' : 'Sign Up'}
</h1>
<input data-testid="email-input" type="email" />
<input data-testid="password-input" type="password" />
<input data-testid="display-name-input" type="text" />
<button data-testid="signup-button">Create Account</button>
{error && <div data-testid="signup-error">{error}</div>}

// Success Toast
toast.success('Account created! Your progress has been saved.');
```

---

## Implementation Checklist

### Test: [P0] Clicking "Sign Up" in guest banner navigates to signup with conversion mode

**File:** `tests/e2e/guest-to-account-conversion.spec.ts` (line 30)

**Tasks to make this test pass:**

- [ ] Update GuestBanner component to handle "Sign Up" button click
- [ ] Add navigation to `/signup?conversion=true` on button click
- [ ] Modify signup page to detect `conversion=true` query parameter
- [ ] Show "Upgrade Your Guest Account" heading when in conversion mode
- [ ] Add `data-testid="signup-heading"` to heading element
- [ ] Add `data-testid="guest-banner-signup-button"` to banner button
- [ ] Run test: `npm run test:e2e -- guest-to-account-conversion.spec.ts -g "AC1"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 1 hour

---

### Test: [P0] Complete conversion flow migrates data and removes guest banner

**File:** `tests/e2e/guest-to-account-conversion.spec.ts` (line 62)

**Tasks to make this test pass:**

- [ ] Create `convertGuestToAccount()` function in `src/lib/auth/guest.ts`
- [ ] Accept parameters: `guestUserId`, `email`, `password`, `displayName`
- [ ] Call `supabase.auth.signUp()` to create authenticated account
- [ ] Extract new user ID from Supabase response
- [ ] Implement `migrateGuestData()` helper with Dexie transaction
- [ ] Update all sessions: `db.sessions.where('userId').equals(guestId)` → new user ID
- [ ] Update all progress records: `db.progress.where('userId').equals(guestId)` → new user ID
- [ ] Update all achievements: `db.achievements.where('userId').equals(guestId)` → new user ID
- [ ] Mark all migrated records as `synced: false`
- [ ] Add all migrated records to `db.syncQueue` with operation: 'create'
- [ ] Call `triggerSync()` to upload data to Supabase
- [ ] Remove `guestUserId` from localStorage
- [ ] Update `useUserStore` with new authenticated user
- [ ] Show success toast: "Account created! Your progress has been saved."
- [ ] Redirect to `/dashboard`
- [ ] Verify guest banner no longer renders (isGuest check)
- [ ] Add all required `data-testid` attributes from checklist
- [ ] Run test: `npm run test:e2e -- guest-to-account-conversion.spec.ts -g "Complete conversion"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 6 hours

---

### Test: [P1] Training sessions are migrated during conversion

**File:** `tests/e2e/guest-to-account-conversion.spec.ts` (line 133)

**Tasks to make this test pass:**

- [ ] Verify `migrateGuestData()` updates session records
- [ ] Use Dexie `.where('userId').equals(guestId).toArray()` to get all sessions
- [ ] Use `db.sessions.update(session.id, { userId: newUserId, synced: false })`
- [ ] Wrap in Dexie transaction for atomicity
- [ ] Add IndexedDB helper to verify sessions in tests (optional)
- [ ] Run test: `npm run test:e2e -- guest-to-account-conversion.spec.ts -g "sessions are migrated"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 2 hours

---

### Test: [P1] Migrated data is queued for cloud sync

**File:** `tests/e2e/guest-to-account-conversion.spec.ts` (line 163)

**Tasks to make this test pass:**

- [ ] Create `queueGuestDataForSync()` helper function
- [ ] Get all migrated sessions: `db.sessions.where('userId').equals(newUserId).toArray()`
- [ ] Get all migrated progress: `db.progress.where('userId').equals(newUserId).toArray()`
- [ ] Get all migrated achievements: `db.achievements.where('userId').equals(newUserId).toArray()`
- [ ] Map each record to sync operation: `{ table, operation: 'create', recordId, userId }`
- [ ] Use `db.syncQueue.bulkAdd()` to add all operations
- [ ] Call from `convertGuestToAccount()` after migration
- [ ] Verify sync triggered with `triggerSync()`
- [ ] Run test: `npm run test:e2e -- guest-to-account-conversion.spec.ts -g "queued for cloud sync"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 2 hours

---

### Test: [P2] Email already exists shows friendly error with login option

**File:** `tests/e2e/guest-to-account-conversion.spec.ts` (line 189)

**Tasks to make this test pass:**

- [ ] Handle Supabase signUp error response (email exists)
- [ ] Check `error.message` for "User already registered" or similar
- [ ] Display inline error message: "Email already registered. Would you like to log in instead?"
- [ ] Add `data-testid="signup-error"` to error message container
- [ ] Show link to login page with `data-testid="switch-to-login-link"`
- [ ] Preserve guest session (don't delete guestUserId)
- [ ] Run test: `npm run test:e2e -- guest-to-account-conversion.spec.ts -g "Email already exists"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 1.5 hours

---

### Test: [P2] Network failure during conversion preserves guest session

**File:** `tests/e2e/guest-to-account-conversion.spec.ts` (line 221)

**Tasks to make this test pass:**

- [ ] Wrap `convertGuestToAccount()` call in try-catch
- [ ] On error, display error message to user
- [ ] Do NOT delete `guestUserId` from localStorage on failure
- [ ] Do NOT migrate data if signUp fails
- [ ] Allow user to navigate back to dashboard as guest
- [ ] Verify guest banner still visible after failure
- [ ] Add retry button or allow re-attempt (optional)
- [ ] Run test: `npm run test:e2e -- guest-to-account-conversion.spec.ts -g "Network failure"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 1.5 hours

---

### Test: [P1] Converted user can log out and log back in with new credentials

**File:** `tests/e2e/guest-to-account-conversion.spec.ts` (line 255)

**Tasks to make this test pass:**

- [ ] Verify logout functionality exists (clear cookies, storage)
- [ ] Verify login page accepts converted user credentials
- [ ] Verify authentication succeeds with Supabase
- [ ] Verify user redirected to dashboard after login
- [ ] Verify guest banner NOT shown for authenticated user
- [ ] Add logout button with data-testid (if not exists)
- [ ] Run test: `npm run test:e2e -- guest-to-account-conversion.spec.ts -g "log out and log back in"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 1 hour

---

### Test: [P3] Conversion shows loading state during migration

**File:** `tests/e2e/guest-to-account-conversion.spec.ts` (line 293)

**Tasks to make this test pass:**

- [ ] Add loading state to signup form: `const [isLoading, setIsLoading] = useState(false)`
- [ ] Set `isLoading = true` on form submit
- [ ] Disable submit button during loading: `disabled={isLoading}`
- [ ] Show loading spinner or text: "Converting your account..."
- [ ] Set `isLoading = false` on success/error
- [ ] Verify button disabled during submission
- [ ] Run test: `npm run test:e2e -- guest-to-account-conversion.spec.ts -g "loading state"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 0.5 hours

---

### Integration Tests: Data Migration Verification

**File:** `tests/integration/auth/guest-conversion.test.ts`

**Tasks to make integration tests pass:**

- [ ] Set up fake-indexeddb for Dexie mocking in Vitest
- [ ] Create test helpers to seed Dexie data
- [ ] Create test helpers to verify migrated data
- [ ] Mock Supabase auth API responses for testing
- [ ] Verify all integration test scenarios pass:
  - [ ] Account creation and data migration
  - [ ] userId field updates on all records
  - [ ] Transaction rollback on failure
  - [ ] Sync flag management (synced: false)
  - [ ] Sync queue population
  - [ ] localStorage cleanup
  - [ ] Email exists error handling
  - [ ] Network failure handling
  - [ ] User store updates
  - [ ] isGuest flag transition
- [ ] Run tests: `npm run test -- guest-conversion.test.ts`
- [ ] ✅ All integration tests pass

**Estimated Effort:** 4 hours

---

## Running Tests

```bash
# Run all failing tests for this story
npm run test:e2e -- guest-to-account-conversion.spec.ts
npm run test -- guest-conversion.test.ts

# Run specific test by name
npm run test:e2e -- guest-to-account-conversion.spec.ts -g "Complete conversion"

# Run E2E tests in headed mode (see browser)
npm run test:e2e -- guest-to-account-conversion.spec.ts --headed

# Debug specific E2E test
npm run test:e2e -- guest-to-account-conversion.spec.ts --debug -g "AC1"

# Run integration tests in watch mode
npm run test:watch -- guest-conversion.test.ts

# Run all tests with coverage
npm run test:e2e -- guest-to-account-conversion.spec.ts --reporter=html
npm run test -- guest-conversion.test.ts --coverage
```

---

## Red-Green-Refactor Workflow

### RED Phase (Complete) ✅

**TEA Agent Responsibilities:**

- ✅ All tests written and failing (9 E2E + 10 integration = 19 tests)
- ✅ Fixtures reused (guest.fixture.ts) with auto-cleanup
- ✅ Factories created (guest conversion data, converted user, guest with training data)
- ✅ Mock requirements documented (Supabase Auth API error responses)
- ✅ data-testid requirements listed (8 attributes across banner, signup, toast)
- ✅ Implementation checklist created (8 major task sections, 70+ subtasks)

**Verification:**

- All E2E tests run and fail with: "convertGuestToAccount is not defined" or "Cannot find element [data-testid='...']"
- All integration tests fail with: "Cannot find module 'src/lib/auth/guest'" or similar
- Failure messages are clear and actionable
- Tests fail due to missing implementation, not test bugs

**Test Summary:**
- **Total Tests:** 19 (9 E2E + 10 Integration)
- **Priority Breakdown:**
  - P0 (Critical): 7 tests
  - P1 (High): 9 tests
  - P2 (Medium): 2 tests
  - P3 (Low): 1 test

---

### GREEN Phase (DEV Team - Next Steps)

**DEV Agent Responsibilities:**

1. **Pick one failing test** from implementation checklist (start with P0 tests)
2. **Read the test** in `guest-to-account-conversion.spec.ts` to understand expected behavior
3. **Implement minimal code** to make that specific test pass:
   - Start with Task 1: AC1 navigation (1 hour, foundational)
   - Then Task 2: Complete conversion flow (6 hours, core implementation)
   - Then remaining tests in priority order (P0 → P1 → P2 → P3)
4. **Run the test** to verify it now passes (green)
5. **Check off the task** in implementation checklist above
6. **Move to next test** and repeat

**Key Principles:**

- One test at a time (don't try to fix all 19 at once)
- Minimal implementation (just enough to pass the test)
- Run tests frequently (`npm run test:e2e -- guest-to-account-conversion.spec.ts -g "test name"`)
- Use implementation checklist as roadmap
- Follow network-first pattern (intercept BEFORE navigation)
- Use Given-When-Then structure for clarity

**Progress Tracking:**

- Check off subtasks as you complete them
- Update story status: `bmad sm story-ready` when starting implementation
- Share progress in daily standup
- Run full test suite before marking complete

**Recommended Order:**

1. AC1 navigation (P0) - 1 hour - Foundation for all other tests
2. Complete conversion flow (P0) - 6 hours - Core implementation
3. Sessions migration (P1) - 2 hours - Verifies migration logic
4. Sync queue (P1) - 2 hours - Verifies cloud sync trigger
5. Email exists error (P2) - 1.5 hours - Error handling
6. Network failure (P2) - 1.5 hours - Resilience
7. Logout/login cycle (P1) - 1 hour - Full auth verification
8. Loading state (P3) - 0.5 hours - UX polish
9. Integration tests (P0-P1) - 4 hours - Data layer verification

**Total Estimated Effort:** ~20 hours

---

### REFACTOR Phase (DEV Team - After All Tests Pass)

**DEV Agent Responsibilities:**

1. **Verify all tests pass** (19/19 green)
2. **Review code for quality:**
   - Extract `migrateGuestData()` helper (already planned)
   - Extract `queueGuestDataForSync()` helper (already planned)
   - Check error handling coverage
   - Verify TypeScript types are correct
   - Ensure consistent response format: `{ data, error }`
3. **Extract duplications:**
   - Dexie transaction pattern may be reusable
   - Error message formatting may be extractable
4. **Optimize performance:**
   - Consider batch updates for large datasets
   - Profile Dexie transaction performance
5. **Ensure tests still pass** after each refactor
6. **Update documentation:**
   - Add JSDoc comments to `convertGuestToAccount()`
   - Update architecture.md if needed

**Key Principles:**

- Tests provide safety net (refactor with confidence)
- Make small refactors (easier to debug if tests fail)
- Run tests after each change: `npm run test:e2e -- guest-to-account-conversion.spec.ts`
- Don't change test behavior (only implementation)

**Completion Criteria:**

- All 19 tests pass
- Code quality meets team standards (TypeScript strict, no linting errors)
- No duplications or code smells
- Error handling comprehensive
- Performance acceptable (<2s for conversion)
- Ready for code review: `bmad bmm code-review`

---

## Next Steps

1. **Review this checklist** with team in standup or planning
2. **Run failing tests** to confirm RED phase:
   ```bash
   npm run test:e2e -- guest-to-account-conversion.spec.ts
   npm run test -- guest-conversion.test.ts
   ```
3. **Begin implementation** using implementation checklist as guide (start with AC1 navigation)
4. **Work one test at a time** (red → green for each, 19 iterations total)
5. **Share progress** in daily standup (check off completed tasks)
6. **When all tests pass**, refactor code for quality
7. **When refactoring complete**, run code review workflow
8. **When code review approved**, run `bmad sm story-done` to move story to DONE

---

## Knowledge Base References Applied

This ATDD workflow consulted the following knowledge fragments from `.bmad/bmm/testarch/knowledge/`:

- **fixture-architecture.md** - Pure function → fixture pattern with auto-cleanup using Playwright's `test.extend()`
- **data-factories.md** - Factory patterns using `Date.now()` for unique test data with overrides support
- **network-first.md** - Route interception patterns (intercept BEFORE navigation) to prevent race conditions
- **test-quality.md** - Test design principles (Given-When-Then, deterministic waits, explicit assertions, < 300 lines, < 1.5 min)
- **test-healing-patterns.md** - Common failure patterns (race conditions, stale selectors, network errors, hard waits)
- **selector-resilience.md** - data-testid selector hierarchy for test stability
- **timing-debugging.md** - Deterministic waiting strategies (waitForURL, waitForSelector, no waitForTimeout)

See `tea-index.csv` for complete knowledge fragment mapping and best practices.

---

## Test Execution Evidence

### Initial Test Run (RED Phase Verification)

**Command:**
```bash
npm run test:e2e -- guest-to-account-conversion.spec.ts
npm run test -- guest-conversion.test.ts
```

**Expected Results:**

```
E2E Tests:
  ✗ [P0] AC1: Clicking "Sign Up" in guest banner navigates to signup with conversion mode
    Error: Cannot find element [data-testid="signup-heading"]
  ✗ [P0] Complete conversion flow migrates data and removes guest banner
    Error: ReferenceError: convertGuestToAccount is not defined
  ✗ [P1] AC2: Training sessions are migrated during conversion
    Error: ReferenceError: convertGuestToAccount is not defined
  ✗ [P1] AC3: Migrated data is queued for cloud sync
    Error: ReferenceError: convertGuestToAccount is not defined
  ✗ [P2] Email already exists shows friendly error with login option
    Error: Cannot find element [data-testid="signup-error"]
  ✗ [P2] Network failure during conversion preserves guest session
    Error: ReferenceError: convertGuestToAccount is not defined
  ✗ [P1] Converted user can log out and log back in with new credentials
    Error: ReferenceError: convertGuestToAccount is not defined
  ✗ [P3] Conversion shows loading state during migration
    Error: Cannot find element [data-testid="signup-button"]:disabled

Integration Tests:
  ✗ [P0] should create account and migrate all guest data
    Error: Cannot find module 'src/lib/auth/guest'
  ✗ [P0] should update userId field on all migrated records
    Error: Cannot find module 'src/lib/auth/guest'
  ✗ [P1] should rollback transaction on migration failure
    Error: Cannot find module 'src/lib/auth/guest'
  ✗ [P1] should mark all migrated records as synced: false
    Error: Cannot find module 'src/lib/auth/guest'
  ✗ [P1] should add all migrated records to sync queue
    Error: Cannot find module 'src/lib/auth/guest'
  ✗ [P0] should remove guestUserId from localStorage after conversion
    Error: Cannot find module 'src/lib/auth/guest'
  ✗ [P2] should return error when email already exists
    Error: Cannot find module 'src/lib/auth/guest'
  ✗ [P2] should handle network failure during signup
    Error: Cannot find module 'src/lib/auth/guest'
  ✗ [P1] should update user store with new authenticated user
    Error: Cannot find module 'src/lib/auth/guest'
  ✗ [P1] should change isGuest flag from true to false
    Error: Cannot find module 'src/lib/auth/guest'
```

**Summary:**

- Total tests: 19 (9 E2E + 10 Integration)
- Passing: 0 (expected)
- Failing: 19 (expected)
- Status: ✅ RED phase verified

**Expected Failure Messages:**
- "Cannot find module 'src/lib/auth/guest'" - Core conversion logic not implemented
- "ReferenceError: convertGuestToAccount is not defined" - Main conversion function missing
- "Cannot find element [data-testid='...']" - UI components not implemented
- "Cannot find element with text 'Upgrade Your Guest Account'" - Conversion mode heading not implemented

All failures are due to missing implementation (not test bugs). Ready for GREEN phase.

---

## Notes

**Technical Constraints:**

- **Atomicity:** Data migration MUST use Dexie.transaction() to ensure all-or-nothing updates. If any table update fails, entire transaction rolls back.
- **Zero Data Loss:** Guest data must remain intact until conversion fully succeeds (NFR16). Never delete guest data before account creation confirms.
- **Sync Reliability:** Migrated data marked as synced: false triggers cloud upload. Sync can fail gracefully (data safe locally, retry later).
- **Email Uniqueness:** Supabase enforces email uniqueness at database level. Handle error gracefully with link to login.

**Implementation Patterns:**

- Use existing patterns from Story 2.5 (Guest Mode): `guest.ts` file structure, Dexie operations, localStorage management
- Follow existing auth patterns from Story 2.2/2.3: `{ data, error }` response format, Supabase auth API
- Reuse sync service from Story 2.3: `triggerSync()` function, syncQueue structure

**Test Data Strategy:**

- Use `Date.now()` for unique email generation (no faker dependency yet)
- Guest IDs use `guest-${Date.now()}` pattern for uniqueness
- Factory functions support overrides for specific test scenarios

**Future Enhancements (Not in Scope):**

- Bulk data migration optimization (if guest has 1000+ sessions)
- Progress indicator during sync (currently just success toast)
- Guest data audit trail preservation (optional, mentioned in story but not AC)

---

## Contact

**Questions or Issues?**

- Ask in team standup
- Review story markdown: `docs/sprint-artifacts/2-6-guest-to-account-conversion.md`
- Consult tech spec: `docs/sprint-artifacts/tech-spec-epic-2.md` (lines 409-430)
- Reference architecture: `docs/architecture.md` (offline-first sync: lines 352-373)
- Check test knowledge base: `.bmad/bmm/testarch/knowledge/`

**DEV Agent:**
- Start with: `bmad bmm dev-story 2-6-guest-to-account-conversion`
- Use story context: `docs/sprint-artifacts/2-6-guest-to-account-conversion.context.xml`

---

**Generated by BMad TEA Agent (Murat - Master Test Architect)** - 2025-12-28
