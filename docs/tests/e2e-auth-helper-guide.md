# E2E Auth Helper Guide

**Epic 5 Retrospective Action Item**: Fix E2E Test Infrastructure
**Created**: 2026-01-11
**Status**: ✅ IMPLEMENTED

## Problem Statement

During Epic 5, E2E test pass rate collapsed from 69% (Story 5.1) → 0% (Story 5.6). Root cause analysis revealed:

1. **Auth Middleware Blocking**: Tests were redirected to `/login` because `src/middleware.ts` requires either:
   - Valid Supabase session cookie, OR
   - `guestUserId` cookie

2. **Navigation Not Available**: Tests navigated to `/` (landing page) which doesn't have Header/MobileNav
   - Navigation components only exist in `(main)` layout routes

## Solution: Auth Helper Pattern

Created reusable test helpers in `tests/support/helpers/auth.helper.ts` to:
- Set up guest user cookies for E2E tests
- Navigate to protected routes
- Wait for navigation components to load

## Quick Start

### Basic Usage

```typescript
import { test, expect } from '@playwright/test';
import { setupGuestAndNavigate, waitForNavigation } from '../support/helpers';

test.describe('My Test Suite', () => {
  test.beforeEach(async ({ page, context }) => {
    // Set up guest user and navigate to dashboard
    await setupGuestAndNavigate(context, page);
  });

  test('can navigate to training', async ({ page }) => {
    await waitForNavigation(page);
    await page.click('[data-testid="train-link"]');
    await expect(page).toHaveURL('/train');
  });
});
```

### Navigate to Different Route

```typescript
test.beforeEach(async ({ page, context }) => {
  // Navigate directly to /train instead of /dashboard
  await setupGuestAndNavigate(context, page, '/train');
});
```

### Manual Cookie Setup

```typescript
import { setupGuestUser } from '../support/helpers';

test('manual navigation', async ({ page, context }) => {
  const guestUserId = await setupGuestUser(context);
  await page.goto('/assessment');
  // guestUserId available if needed
});
```

## API Reference

### `setupGuestUser(context)`

Sets up a guest user cookie to bypass auth middleware.

**Parameters:**
- `context` (BrowserContext): Playwright browser context

**Returns:** Promise<string> - The guest user ID

**Example:**
```typescript
const guestId = await setupGuestUser(context);
console.log('Guest ID:', guestId); // "guest-e2e-1736592000000"
```

---

### `setupGuestAndNavigate(context, page, route?)`

Convenience function combining guest setup + navigation.

**Parameters:**
- `context` (BrowserContext): Playwright browser context
- `page` (Page): Playwright page
- `route` (string, optional): Route to navigate to (default: '/dashboard')

**Returns:** Promise<string> - The guest user ID

**Example:**
```typescript
// Navigate to dashboard (default)
await setupGuestAndNavigate(context, page);

// Navigate to specific route
await setupGuestAndNavigate(context, page, '/train');
```

---

### `waitForNavigation(page, timeout?)`

Waits for navigation links to be available (Header or MobileNav loaded).

**Parameters:**
- `page` (Page): Playwright page
- `timeout` (number, optional): Max wait time in ms (default: 10000)

**Returns:** Promise<void>

**Example:**
```typescript
await waitForNavigation(page);
await page.click('[data-testid="train-link"]');
```

**When to use:**
- After navigating to a route inside `(main)` layout
- Before clicking navigation links (`train-link`, `assessment-link`, etc.)

---

### `clearAuthCookies(context)`

Clears all auth cookies (for testing logout scenarios).

**Parameters:**
- `context` (BrowserContext): Playwright browser context

**Returns:** Promise<void>

**Example:**
```typescript
test('logout clears session', async ({ page, context }) => {
  await setupGuestAndNavigate(context, page);

  await page.click('[data-testid="logout-button"]');
  await clearAuthCookies(context);

  // Should redirect to login
  await expect(page).toHaveURL('/login');
});
```

## Protected Routes

The following routes require auth or guest cookie:
- `/dashboard`
- `/train`
- `/assessment`
- `/progress`
- `/achievements`
- `/settings`
- `/profile`

**Always use `setupGuestUser()` or `setupGuestAndNavigate()` before accessing these routes.**

## Navigation Components

Navigation is only available on routes inside the `(main)` layout:

| Route | Has Navigation? |
|-------|----------------|
| `/` (landing) | ❌ No |
| `/login` | ❌ No |
| `/signup` | ❌ No |
| `/dashboard` | ✅ Yes |
| `/train` | ✅ Yes |
| `/assessment` | ✅ Yes |
| Any `(main)` route | ✅ Yes |

## Common Patterns

### Pattern 1: Navigate to Training Module

```typescript
test('complete training session', async ({ page, context }) => {
  await setupGuestAndNavigate(context, page);
  await waitForNavigation(page);

  await page.click('[data-testid="train-link"]');
  await page.click('[data-testid="skill-card-pattern-recognition"]');
  await page.click('[data-testid="start-training-button"]');

  // Training session now active...
});
```

### Pattern 2: Test Assessment Flow

```typescript
test('take assessment', async ({ page, context }) => {
  // Navigate directly to assessment page
  await setupGuestAndNavigate(context, page, '/assessment');

  await page.click('[data-testid="start-assessment-button"]');
  // Assessment now active...
});
```

### Pattern 3: Test Navigation Between Pages

```typescript
test('navigate between pages', async ({ page, context }) => {
  await setupGuestAndNavigate(context, page);
  await waitForNavigation(page);

  // Go to train
  await page.click('[data-testid="train-link"]');
  await expect(page).toHaveURL('/train');

  // Go to assessment
  await page.click('[data-testid="assessment-link"]');
  await expect(page).toHaveURL('/assessment');

  // Go back to dashboard
  await page.click('[data-testid="dashboard-link"]');
  await expect(page).toHaveURL('/dashboard');
});
```

### Pattern 4: Guest User with Data

```typescript
import { setupGuestUser } from '../support/helpers';
import { db } from '@/lib/db';

test('guest has training history', async ({ page, context }) => {
  const guestId = await setupGuestUser(context);

  // Seed training data for guest
  await page.evaluate(async (userId) => {
    const { db } = await import('@/lib/db');
    await db.sessions.add({
      id: 'session-1',
      userId: userId,
      moduleId: 'pattern-recognition',
      score: 85,
      completedAt: new Date(),
    });
  }, guestId);

  await page.goto('/dashboard');
  // Dashboard now shows training history...
});
```

## Migration Guide

### Before (Broken)

```typescript
test.beforeEach(async ({ page }) => {
  await page.goto('/'); // ❌ No navigation here
});

test('navigate to train', async ({ page }) => {
  await page.click('[data-testid="train-link"]'); // ❌ Timeout: element not found
});
```

### After (Fixed)

```typescript
import { setupGuestAndNavigate, waitForNavigation } from '../support/helpers';

test.beforeEach(async ({ page, context }) => {
  await setupGuestAndNavigate(context, page); // ✅ Guest cookie + dashboard route
});

test('navigate to train', async ({ page }) => {
  await waitForNavigation(page); // ✅ Wait for nav to load
  await page.click('[data-testid="train-link"]'); // ✅ Works!
});
```

## Troubleshooting

### Test redirects to /login

**Symptom:** Test navigates to `/dashboard` but gets redirected to `/login`

**Cause:** No guest cookie set

**Fix:**
```typescript
// Add this to beforeEach
await setupGuestUser(context);
```

### train-link not found

**Symptom:** `TimeoutError: locator('[data-testid="train-link"]') not found`

**Cause 1:** Navigated to route without navigation (like `/`)
**Fix:** Navigate to a `(main)` route like `/dashboard`

**Cause 2:** Navigation not loaded yet
**Fix:** Add `await waitForNavigation(page);` before clicking

### Navigation loads slowly

**Symptom:** `waitForNavigation()` times out

**Cause:** Client Component hydration takes time

**Fix:** Increase timeout
```typescript
await waitForNavigation(page, 20000); // 20 seconds
```

## Test Examples

See these test files for complete examples:
- `tests/e2e/3-4-session-completion-scoring.spec.ts`
- `tests/e2e/3-5-pattern-recognition-fragment-matching.spec.ts`
- `tests/e2e/3-6-pattern-recognition-find-the-piece.spec.ts`
- `tests/e2e/3-7-difficulty-edge-cases.spec.ts`

## Next Steps

To fully recover E2E test infrastructure:

1. **Apply pattern to remaining ~50 test files**
   - Find files: `grep -r "goto('/')" tests/e2e/*.spec.ts`
   - Update each with `setupGuestAndNavigate()`

2. **Create global test fixture (optional)**
   - Define in `playwright.config.ts`
   - Auto-apply to all tests

3. **Monitor E2E pass rate**
   - Target: 90%+ pass rate
   - Track in Epic 6 retrospective

## Related Documentation

- Epic 5 Retro: `docs/sprint-artifacts/epic-5-retro-2026-01-10.md`
- Auth Middleware: `src/middleware.ts`
- Test Helpers: `tests/support/helpers/`
- Playwright Config: `playwright.config.ts`
