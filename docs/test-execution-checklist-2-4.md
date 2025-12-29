# Test Execution Checklist - Story 2.4: Password Reset Flow

**Date:** 2025-12-28
**Status:** Ready for Execution
**Total Tests:** 42+ scenarios across 4 test files
**Estimated Duration:** 5-10 minutes (all tests)

---

## Quick Start

```bash
# 1. Run unit tests (instant - 31ms)
npm run test -- tests/unit/lib/auth/reset.test.ts

# 2. Start dev server (in separate terminal)
npm run dev

# 3. Run E2E base tests (in another terminal)
npx playwright test tests/e2e/password-reset.spec.ts

# 4. Run E2E extended tests
npx playwright test tests/e2e/password-reset-extended.spec.ts

# 5. Run integration tests (if Supabase configured)
npm run test -- tests/integration/auth/password-reset.test.ts
```

---

## Pre-Flight Checklist

### Environment Setup
- [ ] Node.js 18+ installed
- [ ] `npm install` completed (dependencies installed)
- [ ] `.env.local` configured with Supabase credentials
- [ ] Port 3000 available for dev server

### Test Files Exist
- [x] `tests/unit/lib/auth/reset.test.ts` - 10 unit tests
- [x] `tests/integration/auth/password-reset.test.ts` - 15 integration tests
- [x] `tests/e2e/password-reset.spec.ts` - 10 E2E tests
- [x] `tests/e2e/password-reset-extended.spec.ts` - 20+ E2E tests

### Code Implementation Complete
- [x] `src/lib/auth/helpers.ts` - resetPassword() and updatePassword() functions
- [x] `src/app/(auth)/reset-password/page.tsx` - UI component

---

## Test Execution Phases

### Phase 1: Unit Tests (Local, Fast)

**File:** `tests/unit/lib/auth/reset.test.ts`
**Time:** ~1 minute
**Dependencies:** None (mocked)

```bash
npm run test -- tests/unit/lib/auth/reset.test.ts
```

**Expected Output:**
```
✓ tests/unit/lib/auth/reset.test.ts (10 tests)
Test Files: 1 passed (1)
Tests: 10 passed (10)
```

**Target:** All 10 tests PASS

---

### Phase 2: Dev Server (Required for E2E)

```bash
npm run dev
```

**Wait for:** Server running on http://localhost:3000

```
◠ ready - started server on 0.0.0.0:3000, url: http://localhost:3000
```

---

### Phase 3: E2E Base Tests (Critical Path)

**File:** `tests/e2e/password-reset.spec.ts`
**Time:** ~2-3 minutes
**Dependencies:** Dev server running

```bash
npx playwright test tests/e2e/password-reset.spec.ts
```

**Test Scenarios (10 total):**
1. Reset request shows confirmation message [P0]
2. Invalid email shows error [P1]
3. Complete password reset flow [P0]
4. Password mismatch shows error [P1]
5. Weak password shows error [P1]
6. Loading spinner appears [P2]
7. Navigation from login page [P2]
8. Expired token shows error [P2]
9. Password visibility toggle works [P3]
10. (+ 1 additional coverage test)

**Expected Output:**
```
Password Reset Flow @P0
  ✓ AC1, AC2: Reset request shows confirmation message
  ✓ AC1: Invalid email shows error
  ✓ AC3, AC4, AC5, AC6, AC7: Complete password reset flow
  ✓ AC4: Password mismatch shows validation error
  ✓ AC4: Weak password shows validation error
  ✓ Loading spinner appears during submission
  ✓ Navigation from login page to reset password page
  ✓ Expired token shows error with retry option
  ✓ Password visibility toggle works for both fields

Test Files: 1 passed (1)
Tests: 10 passed (10)
```

**Target:** All 10 tests PASS

---

### Phase 4: E2E Extended Tests (Comprehensive)

**File:** `tests/e2e/password-reset-extended.spec.ts`
**Time:** ~3-5 minutes
**Dependencies:** Dev server running

```bash
npx playwright test tests/e2e/password-reset-extended.spec.ts
```

**Test Suites (8 total, 20+ scenarios):**
1. Email Form Validation (4 tests)
2. Password Form Validation (5 tests)
3. Form Submission States (3 tests)
4. Mobile Responsiveness (3 tests)
5. Accessibility Compliance (4 tests)
6. Error Message Display (2 tests)
7. Page Navigation Integration (2 tests)
8. Performance & Cross-Browser (5 tests)

**Expected Output:**
```
Password Reset Flow - Extended @P1
  Email Form Validation
    ✓ should show real-time validation error for invalid email
    ✓ should clear validation error when email corrected
    ✓ should require email before submission
    ✓ should accept various valid email formats
  Password Form Validation
    ✓ should show password field as hidden input
    ✓ should toggle password visibility
    ✓ should show mismatch error for different passwords
    ✓ should validate minimum password length
    ✓ should accept valid password (8+ characters)
  ... (15 more tests)

Test Files: 1 passed (1)
Tests: 20+ passed (20+)
```

**Target:** All extended tests PASS

---

### Phase 5: Integration Tests (Optional - Requires Supabase)

**File:** `tests/integration/auth/password-reset.test.ts`
**Time:** ~2-3 minutes
**Dependencies:** Supabase credentials (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY)

```bash
npm run test -- tests/integration/auth/password-reset.test.ts
```

**Test Suites (6 total, 15 scenarios):**
1. Email Sending Integration (4 tests)
2. Password Update & Session Management (3 tests)
3. Error Handling & Edge Cases (5 tests)
4. Data Persistence & Sync (3 tests)
5. Security Validations (4 tests)
6. Redirect & Navigation (3 tests)

**Expected Output:**
```
Password Reset Flow - Integration Tests
  Email Sending Integration
    ✓ should send password reset email via Supabase
    ✓ should return error for invalid email format
    ✓ should not reveal if email exists (security)
    ✓ should handle rate limiting gracefully
  ... (11 more tests)

Test Files: 1 passed (1)
Tests: 15 passed (15)
```

**Target:** All 15 tests PASS

---

## Full Test Run Command

Execute all tests in sequence:

```bash
# Terminal 1: Start dev server
npm run dev

# Terminal 2: Run all tests in order
echo "Phase 1: Unit Tests"
npm run test -- tests/unit/lib/auth/reset.test.ts

echo "Phase 2: E2E Base"
npx playwright test tests/e2e/password-reset.spec.ts

echo "Phase 3: E2E Extended"
npx playwright test tests/e2e/password-reset-extended.spec.ts

echo "Phase 4: Integration (optional)"
npm run test -- tests/integration/auth/password-reset.test.ts
```

---

## Priority-Based Execution

### Essential Tests (P0 + P1 only)
```bash
# Unit tests
npm run test -- tests/unit/lib/auth/reset.test.ts

# E2E critical path
npx playwright test --grep "@P0|@P1"
```

**Time:** ~3 minutes
**Tests:** 20+ critical scenarios

### Full Comprehensive (All Priorities)
```bash
npm run test -- tests/unit/lib/auth/reset.test.ts
npx playwright test tests/e2e/password-reset.spec.ts
npx playwright test tests/e2e/password-reset-extended.spec.ts
npm run test -- tests/integration/auth/password-reset.test.ts
```

**Time:** ~8-10 minutes
**Tests:** 42+ comprehensive scenarios

---

## Debugging & Troubleshooting

### Unit Tests Failing?
```bash
# Run with verbose output
npm run test -- tests/unit/lib/auth/reset.test.ts --reporter=verbose

# Run specific test
npm run test -- tests/unit/lib/auth/reset.test.ts -t "resetPassword helper"
```

### E2E Tests Failing?
```bash
# Debug mode (opens browser, pauses at first test)
npx playwright test tests/e2e/password-reset.spec.ts --debug

# Debug specific test
npx playwright test tests/e2e/password-reset.spec.ts --debug -g "Password mismatch"

# Run with UI mode
npx playwright test tests/e2e/password-reset.spec.ts --ui

# View report
npx playwright show-report
```

### Timeout Issues?
```bash
# Increase timeout for slow systems
npx playwright test tests/e2e/password-reset.spec.ts --timeout=30000
```

### Server Connection Issues?
```bash
# Verify dev server is running
curl http://localhost:3000

# Check port availability
netstat -ano | findstr :3000

# Kill process using port
taskkill /PID <PID> /F
```

---

## Success Criteria

### Unit Tests
- [ ] 10/10 tests passing
- [ ] No console errors
- [ ] Execution time < 2 seconds

### E2E Base Tests
- [ ] 10/10 tests passing
- [ ] No timeout errors
- [ ] All acceptance criteria verified

### E2E Extended Tests
- [ ] 20+ tests passing
- [ ] All mobile viewports working (375, 768, 1280)
- [ ] All accessibility checks passing
- [ ] Performance metrics recorded

### Integration Tests
- [ ] 15/15 tests passing (if run)
- [ ] Supabase connectivity verified
- [ ] Database cleanup confirmed

---

## Post-Execution Actions

### If All Tests Pass ✅
1. Review test report: `npx playwright show-report`
2. Commit test files to git
3. Update story status to "Ready for Code Review"
4. Proceed to code review phase

### If Tests Fail ❌
1. Identify failing test: Check error message
2. Debug issue: Use `--debug` flag for E2E, verbose for unit tests
3. Fix implementation or test
4. Rerun test to confirm fix
5. Record learning in story notes

### Code Quality Checks
```bash
# Type checking
npm run type-check

# Linting
npm run lint

# All checks
npm run test && npm run type-check && npm run lint
```

---

## Test Report Analysis

### Unit Test Report
- Coverage of helper functions
- Error handling paths
- Mock verification

### E2E Test Report
- Screenshots on failure
- Video recording (optional)
- Network requests logged
- Browser console captured

### Generate Report
```bash
npx playwright show-report
```

---

## Estimated Timeline

| Phase | Time | Tests | Status |
|-------|------|-------|--------|
| Unit Tests | 1 min | 10 | ✅ Fast |
| Dev Server | 5-10 sec | - | ⏱️ Setup |
| E2E Base | 2-3 min | 10 | ✅ Medium |
| E2E Extended | 3-5 min | 20+ | ✅ Medium |
| Integration | 2-3 min | 15 | ✅ Medium |
| **TOTAL** | **8-12 min** | **42+** | **✅ Ready** |

---

## Quick Reference

```bash
# All tests at once
npm run test && npx playwright test

# Unit only (fastest)
npm run test -- tests/unit/lib/auth/reset.test.ts

# E2E only (needs dev server)
npx playwright test tests/e2e/password-reset*.spec.ts

# Watch mode for development
npm run test:watch -- tests/unit/lib/auth/reset.test.ts

# E2E with debug UI
npx playwright test --ui

# Specific scenario
npx playwright test -g "Password mismatch"
```

---

## Notes

- Tests are isolated and can run in any order
- E2E tests require dev server (`npm run dev`)
- Integration tests require Supabase credentials
- All tests clean up after themselves
- Videos/screenshots saved on failure
- Test data is generated per test (no conflicts)

**Status:** ✅ All tests created and ready for execution
**Next Step:** Execute checklist phases in order
