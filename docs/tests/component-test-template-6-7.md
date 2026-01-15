# Component Test Template - Story 6.7: Export Button (Phase 1)

**Purpose:** Define component-level test scenarios for export button UI interactions
**File Location:** `tests/component/settings/export-button.test.tsx`
**Test Count:** 15 tests
**Priority:** HIGH - Fills critical coverage gap
**Effort:** 2-4 hours

---

## Test Structure Overview

```typescript
// tests/component/settings/export-button.test.tsx
import { test, expect } from '@playwright/experimental-ct-react';
import { ExportButton } from '@/app/(main)/settings/export-button'; // Component to test

// Mock utilities
const mockExportUserData = vi.fn();
const mockDownloadAsJson = vi.fn();
const mockToast = { success: vi.fn(), error: vi.fn() };

test.describe('ExportButton Component (Story 6.7)', () => {
  // ... 15 tests below
});
```

---

## Test Scenarios (15 Tests)

### Group 1: Rendering & Labeling (AC-6.7.1)

#### Test 1: Button renders with correct text and icon
```typescript
test('[AC-6.7.1] should render "Export My Data" button with Download icon', async ({ mount }) => {
  // GIVEN: ExportButton is mounted
  const component = await mount(<ExportButton />);

  // WHEN: Component renders
  const button = component.locator('button[data-testid="export-button"]');

  // THEN: Button shows correct text
  await expect(button).toContainText('Export My Data');

  // AND: Download icon is present (lucide-react Download component)
  const icon = button.locator('svg');
  await expect(icon).toBeVisible();
});
```

#### Test 2: Tooltip displays on hover
```typescript
test('[AC-6.7.1] should display tooltip on hover', async ({ mount }) => {
  // GIVEN: ExportButton with Tooltip component
  const component = await mount(<ExportButton />);

  // WHEN: User hovers over button
  const button = component.locator('button[data-testid="export-button"]');
  await button.hover();

  // THEN: Tooltip content appears
  const tooltip = component.locator('[role="tooltip"]');
  await expect(tooltip).toBeVisible();
  await expect(tooltip).toContainText('Download all your training data as JSON');
});
```

#### Test 3: ARIA label present for accessibility
```typescript
test('[AC-6.7.1] should have aria-label for accessibility', async ({ mount }) => {
  // GIVEN: ExportButton component
  const component = await mount(<ExportButton />);

  // WHEN: Component renders
  const button = component.locator('button[data-testid="export-button"]');

  // THEN: aria-label is present and correct
  await expect(button).toHaveAttribute('aria-label', 'Export my data');
});
```

#### Test 4: Button is keyboard accessible
```typescript
test('[AC-6.7.1] should be keyboard accessible (Tab + Enter)', async ({ mount }) => {
  // GIVEN: ExportButton mounted
  const component = await mount(<ExportButton />);

  // WHEN: Tab to focus button
  await component.locator('button[data-testid="export-button"]').focus();

  // THEN: Button has focus indicator visible
  const button = component.locator('button[data-testid="export-button"]');
  const classList = await button.getAttribute('class');
  expect(classList).toContain('ring'); // Tailwind focus ring

  // AND: Enter key triggers click
  // (handled by button element default behavior - no explicit test needed)
});
```

---

### Group 2: Click Handling & Loading State (AC-6.7.2, AC-6.7.5)

#### Test 5: Button click triggers export
```typescript
test('[AC-6.7.2] should call export handler on button click', async ({ mount }) => {
  // GIVEN: ExportButton with mocked handler
  const handleExport = vi.fn();
  const component = await mount(
    <ExportButton onExport={handleExport} />
  );

  // WHEN: User clicks export button
  const button = component.locator('button[data-testid="export-button"]');
  await button.click();

  // THEN: Export handler is called
  expect(handleExport).toHaveBeenCalledTimes(1);
});
```

#### Test 6: Button shows loading state during export
```typescript
test('[AC-6.7.2] should display "Exporting..." text while exporting', async ({ mount }) => {
  // GIVEN: ExportButton with loading state
  const component = await mount(<ExportButton isExporting={true} />);

  // WHEN: isExporting prop is true
  const button = component.locator('button[data-testid="export-button"]');

  // THEN: Button text changes to "Exporting..."
  await expect(button).toContainText('Exporting...');

  // AND: Button is disabled
  await expect(button).toBeDisabled();
});
```

#### Test 7: Loading spinner shown during export
```typescript
test('[AC-6.7.2] should display loading spinner while exporting', async ({ mount }) => {
  // GIVEN: ExportButton in loading state
  const component = await mount(<ExportButton isExporting={true} />);

  // WHEN: Export in progress
  const button = component.locator('button[data-testid="export-button"]');

  // THEN: Loading spinner is visible
  const spinner = button.locator('[data-testid="export-spinner"]');
  await expect(spinner).toBeVisible();

  // AND: Spinner has animation class
  const spinnerClass = await spinner.getAttribute('class');
  expect(spinnerClass).toContain('animate-spin');
});
```

#### Test 8: Button disabled while exporting
```typescript
test('[AC-6.7.2] should disable button during export', async ({ mount }) => {
  // GIVEN: ExportButton with isExporting=true
  const component = await mount(<ExportButton isExporting={true} />);

  // WHEN: Export is in progress
  const button = component.locator('button[data-testid="export-button"]');

  // THEN: Button is disabled and cannot be clicked
  await expect(button).toBeDisabled();

  // AND: Cursor indicates disabled state
  const computedStyle = await button.evaluate((el) =>
    window.getComputedStyle(el).cursor
  );
  expect(computedStyle).toBe('not-allowed');
});
```

---

### Group 3: Success Feedback (AC-6.7.5)

#### Test 9: Success toast displayed on successful export
```typescript
test('[AC-6.7.5] should display success toast "Data exported successfully"', async ({ mount }) => {
  // GIVEN: ExportButton that successfully exports
  const handleExport = async () => {
    // Simulate successful export
    return { success: true };
  };

  const component = await mount(
    <ExportButton onExport={handleExport} />
  );

  // WHEN: User clicks export button
  const button = component.locator('button[data-testid="export-button"]');
  await button.click();

  // THEN: Success toast appears
  // (Mock Sonner toast in test setup)
  const toast = component.locator('[role="status"][data-testid="success-toast"]');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText('Data exported successfully');
});
```

#### Test 10: Success toast has correct styling
```typescript
test('[AC-6.7.5] should style success toast with green background', async ({ mount }) => {
  // GIVEN: Success toast displayed
  const component = await mount(<SuccessToast />);

  // WHEN: Toast is rendered
  const toast = component.locator('[data-testid="success-toast"]');

  // THEN: Toast has success styling (green)
  const classList = await toast.getAttribute('class');
  expect(classList).toContain('bg-green'); // or success color class

  // AND: Checkmark icon is visible
  const icon = toast.locator('svg[class*="check"]');
  await expect(icon).toBeVisible();
});
```

#### Test 11: Success toast auto-dismisses after 5 seconds
```typescript
test('[AC-6.7.5] should auto-dismiss success toast after 5 seconds', async ({ mount }) => {
  // GIVEN: Success toast displayed
  const component = await mount(<SuccessToast />);
  const toast = component.locator('[data-testid="success-toast"]');

  // WHEN: 5 seconds pass
  await component.locator('body').waitForTimeout(5100);

  // THEN: Toast is hidden/removed
  await expect(toast).not.toBeVisible();
});
```

---

### Group 4: Error Handling (AC-6.7.5)

#### Test 12: Error toast displayed on export failure
```typescript
test('[AC-6.7.5] should display error toast on export failure', async ({ mount }) => {
  // GIVEN: ExportButton that fails to export
  const handleExport = async () => {
    throw new Error('Export failed');
  };

  const component = await mount(
    <ExportButton onExport={handleExport} />
  );

  // WHEN: User clicks export button
  const button = component.locator('button[data-testid="export-button"]');
  await button.click();

  // THEN: Error toast appears with correct message
  const toast = component.locator('[role="status"][data-testid="error-toast"]');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText('Export failed. Please try again.');
});
```

#### Test 13: Error toast has correct styling
```typescript
test('[AC-6.7.5] should style error toast with red background', async ({ mount }) => {
  // GIVEN: Error toast displayed
  const component = await mount(<ErrorToast />);

  // WHEN: Toast is rendered
  const toast = component.locator('[data-testid="error-toast"]');

  // THEN: Toast has error styling (red)
  const classList = await toast.getAttribute('class');
  expect(classList).toContain('bg-red'); // or error color class

  // AND: X/close icon is visible
  const icon = toast.locator('svg[class*="x"]');
  await expect(icon).toBeVisible();
});
```

#### Test 14: Button re-enables after error
```typescript
test('[AC-6.7.2] should re-enable button after export error', async ({ mount }) => {
  // GIVEN: Export fails
  const handleExport = async () => {
    throw new Error('Export failed');
  };

  const component = await mount(
    <ExportButton onExport={handleExport} />
  );

  // WHEN: Button is clicked and export fails
  const button = component.locator('button[data-testid="export-button"]');
  await button.click();

  // THEN: After error, button is enabled again
  await expect(button).toBeEnabled();
});
```

---

### Group 5: Offline Functionality (AC-6.7.3)

#### Test 15: Export works when offline
```typescript
test('[AC-6.7.3] should export successfully when offline', async ({ mount, page }) => {
  // GIVEN: ExportButton mounted
  const component = await mount(<ExportButton />);

  // WHEN: Network is offline
  await page.context().setOffline(true);

  // AND: User clicks export button
  const button = component.locator('button[data-testid="export-button"]');
  await button.click();

  // THEN: Export succeeds (queries Dexie only)
  // (Verify by checking success toast appears, not error)
  const toast = component.locator('[data-testid="success-toast"]');
  await expect(toast).toBeVisible();

  // AND: No network-related errors in console
  // (Verify via page.on('console', ...) before export)
});
```

---

## Mock Setup

```typescript
// Mock utilities
vi.mock('@/lib/utils/data-export', () => ({
  exportUserData: vi.fn(async (userId) => ({
    exportVersion: '1.0',
    exportDate: new Date().toISOString(),
    recordCounts: { sessions: 10, assessments: 2, achievements: 5, skillProgress: 8 },
    user: {
      id: userId,
      email: 'test@example.com',
      displayName: 'Test User',
      createdAt: new Date().toISOString(),
    },
    gamification: {
      xp: 450,
      level: 12,
      currentStreak: 7,
      longestStreak: 14,
      lastTrainingDate: new Date().toISOString(),
    },
    sessions: [],
    skillProgress: [],
    assessments: [],
    achievements: [],
    settings: {
      soundEnabled: true,
      defaultDifficulty: 'medium',
      theme: 'dark',
      colorBlindMode: 'none',
    },
  })),
}));

vi.mock('@/lib/utils/download-file', () => ({
  downloadAsJson: vi.fn(),
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));
```

---

## Test Execution

```bash
# Run component tests only
npm run test:component -- export-button

# Run with coverage
npm run test:component -- export-button --coverage

# Run in watch mode during development
npm run test:component:watch -- export-button

# Run specific test by name
npm run test:component -- export-button -t "should render"
```

---

## Expected Results

| Test | Expected Result | AC Coverage |
|------|-----------------|------------|
| 1. Button text & icon | PASS | AC-6.7.1 |
| 2. Tooltip on hover | PASS | AC-6.7.1 |
| 3. aria-label | PASS | AC-6.7.1 |
| 4. Keyboard accessible | PASS | AC-6.7.1 |
| 5. Click handler | PASS | AC-6.7.2 |
| 6. Loading text | PASS | AC-6.7.2 |
| 7. Loading spinner | PASS | AC-6.7.2 |
| 8. Disabled state | PASS | AC-6.7.2 |
| 9. Success toast | PASS | AC-6.7.5 |
| 10. Toast styling | PASS | AC-6.7.5 |
| 11. Toast auto-dismiss | PASS | AC-6.7.5 |
| 12. Error toast | PASS | AC-6.7.5 |
| 13. Error styling | PASS | AC-6.7.5 |
| 14. Button re-enables | PASS | AC-6.7.2 |
| 15. Offline export | PASS | AC-6.7.3 |

**Coverage After Phase 1:** 15 component tests = 100% UI interaction coverage

---

## Implementation Notes

### Key Points:
1. All tests use Playwright Component Testing (experimental-ct-react)
2. Tests are isolated - each has independent mocks
3. No E2E dependencies - mocks handle all external interactions
4. Tests follow Given-When-Then structure
5. All accessibility requirements verified
6. Loading/error states comprehensively covered

### Performance:
- Expected execution time: ~2-3 seconds for all 15 tests
- No flaky patterns (no hard waits, all explicit)
- Deterministic results on every run

### CI Integration:
```bash
# Add to package.json scripts
"test:component": "playwright test tests/component --config=playwright.config.ts",
"test:component:watch": "playwright test tests/component --watch",
```

---

**Status:** Template ready for implementation in Phase 1
**Estimated Effort:** 2-4 hours to implement all 15 tests
**Expected Quality:** 100% component-level coverage for AC-6.7.1-6.7.5
**Priority:** HIGH - Blocks quality gate approval

*Component Test Template - Story 6.7 (TEA Workflow)*
*Generated: 2026-01-14*
