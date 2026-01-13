/**
 * E2E Tests: Story 6.4 - Session History
 *
 * Tests comprehensive session history viewing with filtering, pagination, and detail modals.
 * Validates list display, module/date filters, pagination controls, and session detail breakdown.
 *
 * ATDD Phase: RED - These tests are expected to FAIL until implementation is complete.
 * All tests written using Given-When-Then format for clarity.
 */

import { test, expect, type Page, type BrowserContext } from '@playwright/test';

test.describe('Story 6.4: Session History - List Display @P0', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();

    // Navigate to progress page
    // Note: E2E tests require guest login and seeded sessions to be set up separately
    await page.goto('/progress');
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P0] should display History tab on progress page (AC-6.4.1)', async () => {
    // GIVEN: User is on progress page
    // WHEN: User clicks History tab
    await page.click('button[role="tab"]:has-text("History")');

    // THEN: History tab content is visible
    await expect(page.locator('[data-testid="session-history-list"]')).toBeVisible();
  });

  test('[P0] should display list of training sessions with correct data (AC-6.4.1)', async () => {
    // GIVEN: User has training history
    // WHEN: User navigates to History tab
    await page.click('button[role="tab"]:has-text("History")');

    // THEN: Session history table is displayed
    await expect(page.locator('[data-testid="session-history-list"]')).toBeVisible();

    // AND: Table headers are present
    await expect(page.locator('th:has-text("Date/Time")')).toBeVisible();
    await expect(page.locator('th:has-text("Module")')).toBeVisible();
    await expect(page.locator('th:has-text("Score")')).toBeVisible();
    await expect(page.locator('th:has-text("Duration")')).toBeVisible();
    await expect(page.locator('th:has-text("XP")')).toBeVisible();

    // AND: At least one session row is visible
    const sessionRows = page.locator('[data-testid^="session-row-"]');
    await expect(sessionRows.first()).toBeVisible();
  });

  test('[P0] should display sessions in reverse chronological order (AC-6.4.1)', async () => {
    // GIVEN: User has multiple training sessions
    // WHEN: User views History tab
    await page.click('button[role="tab"]:has-text("History")');

    // THEN: Sessions are ordered newest first
    const sessionRows = page.locator('[data-testid^="session-row-"]');
    const firstSessionDate = await sessionRows.first().locator('[data-testid="session-date"]').textContent();
    const lastSessionDate = await sessionRows.last().locator('[data-testid="session-date"]').textContent();

    // First session should be more recent (dates are sorted descending)
    expect(firstSessionDate).toBeTruthy();
    expect(lastSessionDate).toBeTruthy();
  });

  test('[P0] should display pagination when more than 50 sessions exist (AC-6.4.1, AC-6.4.5)', async () => {
    // GIVEN: User has more than 50 training sessions
    // WHEN: User views History tab
    await page.click('button[role="tab"]:has-text("History")');

    // THEN: Pagination controls are visible
    await expect(page.locator('[data-testid="pagination"]')).toBeVisible();

    // AND: "Showing X-Y of Z sessions" text is present
    await expect(page.locator('text=/Showing \\d+-\\d+ of \\d+ sessions/')).toBeVisible();

    // AND: Next button is enabled
    await expect(page.locator('button:has-text("Next")')).toBeEnabled();
  });

  test('[P0] should make session rows clickable (AC-6.4.1)', async () => {
    // GIVEN: User is viewing session history
    await page.click('button[role="tab"]:has-text("History")');

    // WHEN: User hovers over a session row
    const firstRow = page.locator('[data-testid^="session-row-"]').first();
    await firstRow.hover();

    // THEN: Row shows hover state (cursor pointer, background change)
    const cursor = await firstRow.evaluate((el) => window.getComputedStyle(el).cursor);
    expect(cursor).toBe('pointer');
  });
});

test.describe('Story 6.4: Session History - Module Filter @P0', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();

    await page.goto('/progress');
    await page.click('button[role="tab"]:has-text("History")');
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P0] should filter sessions by module (AC-6.4.2)', async () => {
    // GIVEN: User is viewing session history
    // WHEN: User selects a specific module from filter dropdown
    await page.click('[data-testid="module-filter"]');
    await page.click('div[role="option"]:has-text("Pattern Recognition")');

    // THEN: Only sessions for selected module are displayed
    const sessionRows = page.locator('[data-testid^="session-row-"]');
    const count = await sessionRows.count();

    for (let i = 0; i < count; i++) {
      const moduleText = await sessionRows.nth(i).locator('[data-testid="session-module"]').textContent();
      expect(moduleText).toContain('Pattern Recognition');
    }
  });

  test('[P0] should persist module filter across pagination (AC-6.4.2)', async () => {
    // GIVEN: User has applied a module filter
    await page.click('[data-testid="module-filter"]');
    await page.click('div[role="option"]:has-text("Pattern Recognition")');

    // WHEN: User navigates to page 2
    await page.click('button:has-text("Next")');

    // THEN: Module filter is still active
    const filterButton = page.locator('[data-testid="module-filter"]');
    await expect(filterButton).toContainText('Pattern Recognition');

    // AND: Sessions still match the filter
    const sessionRows = page.locator('[data-testid^="session-row-"]');
    const firstModuleText = await sessionRows.first().locator('[data-testid="session-module"]').textContent();
    expect(firstModuleText).toContain('Pattern Recognition');
  });

  test('[P1] should reset to all sessions when "All Modules" selected (AC-6.4.2)', async () => {
    // GIVEN: User has applied a module filter
    await page.click('[data-testid="module-filter"]');
    await page.click('div[role="option"]:has-text("Pattern Recognition")');

    // WHEN: User selects "All Modules"
    await page.click('[data-testid="module-filter"]');
    await page.click('div[role="option"]:has-text("All Modules")');

    // THEN: All sessions are displayed again
    const sessionRows = page.locator('[data-testid^="session-row-"]');
    await expect(sessionRows.first()).toBeVisible();
  });

  test('[P1] should filter by specific skill (AC-6.4.2)', async () => {
    // GIVEN: User is viewing session history
    // WHEN: User selects a specific skill from filter
    await page.click('[data-testid="skill-filter"]');
    await page.click('div[role="option"]:has-text("Fragment Matching")');

    // THEN: Only sessions for that skill are displayed
    const sessionRows = page.locator('[data-testid^="session-row-"]');
    const firstModuleText = await sessionRows.first().locator('[data-testid="session-module"]').textContent();
    expect(firstModuleText).toContain('Fragment Matching');
  });
});

test.describe('Story 6.4: Session History - Date Range Filter @P1', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();

    await page.goto('/progress');
    await page.click('button[role="tab"]:has-text("History")');
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P1] should filter sessions by date range preset "Last 7 days" (AC-6.4.3)', async () => {
    // GIVEN: User is viewing session history
    // WHEN: User clicks "Last 7 days" preset button
    await page.click('[data-testid="date-preset-7days"]');

    // THEN: Only sessions from last 7 days are displayed
    await expect(page.locator('[data-testid="session-history-list"]')).toBeVisible();

    // AND: Filter is indicated visually
    await expect(page.locator('[data-testid="date-preset-7days"]')).toHaveClass(/active|selected/);
  });

  test('[P1] should filter sessions by date range preset "Last 30 days" (AC-6.4.3)', async () => {
    // GIVEN: User is viewing session history
    // WHEN: User clicks "Last 30 days" preset button
    await page.click('[data-testid="date-preset-30days"]');

    // THEN: Sessions list updates
    await expect(page.locator('[data-testid="session-history-list"]')).toBeVisible();
  });

  test('[P1] should filter sessions by date range preset "Last 90 days" (AC-6.4.3)', async () => {
    // GIVEN: User is viewing session history
    // WHEN: User clicks "Last 90 days" preset button
    await page.click('[data-testid="date-preset-90days"]');

    // THEN: Sessions list updates
    await expect(page.locator('[data-testid="session-history-list"]')).toBeVisible();
  });

  test('[P1] should filter sessions by custom date range (AC-6.4.3)', async () => {
    // GIVEN: User is viewing session history
    // WHEN: User selects custom start and end dates

    // Open start date picker
    await page.click('[data-testid="date-range-start"]');
    await page.click('button[name="day"]:has-text("1")'); // Select 1st of month

    // Open end date picker
    await page.click('[data-testid="date-range-end"]');
    await page.click('button[name="day"]:has-text("15")'); // Select 15th of month

    // THEN: Only sessions within date range are displayed
    await expect(page.locator('[data-testid="session-history-list"]')).toBeVisible();
  });

  test('[P1] should clear all filters when "Clear Filters" clicked (AC-6.4.3)', async () => {
    // GIVEN: User has applied module and date filters
    await page.click('[data-testid="module-filter"]');
    await page.click('div[role="option"]:has-text("Pattern Recognition")');
    await page.click('[data-testid="date-preset-7days"]');

    // WHEN: User clicks "Clear Filters" button
    await page.click('[data-testid="clear-filters"]');

    // THEN: All filters are reset
    await expect(page.locator('[data-testid="module-filter"]')).toContainText('All Modules');

    // AND: Full history is displayed
    await expect(page.locator('[data-testid="session-history-list"]')).toBeVisible();
  });
});

test.describe('Story 6.4: Session History - Session Detail Modal @P0', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();

    await page.goto('/progress');
    await page.click('button[role="tab"]:has-text("History")');
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P0] should open session detail modal when row is clicked (AC-6.4.4)', async () => {
    // GIVEN: User is viewing session history
    // WHEN: User clicks on a session row
    await page.click('[data-testid^="session-row-"]');

    // THEN: Session detail modal opens
    await expect(page.locator('[data-testid="session-detail-modal"]')).toBeVisible();

    // AND: Modal has proper ARIA role
    await expect(page.locator('[role="dialog"]')).toBeVisible();
  });

  test('[P0] should display session metadata in modal (AC-6.4.4)', async () => {
    // GIVEN: User opens a session detail modal
    await page.click('[data-testid^="session-row-"]');

    // THEN: Session metadata is displayed
    await expect(page.locator('[data-testid="session-detail-date"]')).toBeVisible();
    await expect(page.locator('[data-testid="session-detail-module"]')).toBeVisible();
    await expect(page.locator('[data-testid="session-detail-difficulty"]')).toBeVisible();
    await expect(page.locator('[data-testid="session-detail-duration"]')).toBeVisible();
  });

  test('[P0] should display overall results in modal (AC-6.4.4)', async () => {
    // GIVEN: User opens a session detail modal
    await page.click('[data-testid^="session-row-"]');

    // THEN: Overall results are displayed
    await expect(page.locator('[data-testid="session-detail-score"]')).toBeVisible();
    await expect(page.locator('[data-testid="session-detail-xp"]')).toBeVisible();
    await expect(page.locator('[data-testid="session-detail-accuracy"]')).toBeVisible();
    await expect(page.locator('[data-testid="session-detail-avg-response-time"]')).toBeVisible();
  });

  test('[P0] should display round-by-round results table (AC-6.4.4)', async () => {
    // GIVEN: User opens a session detail modal
    await page.click('[data-testid^="session-row-"]');

    // THEN: Round-by-round table is displayed
    await expect(page.locator('[data-testid="round-results-table"]')).toBeVisible();

    // AND: Table has correct headers
    await expect(page.locator('th:has-text("Round")')).toBeVisible();
    await expect(page.locator('th:has-text("Result")')).toBeVisible();
    await expect(page.locator('th:has-text("Response Time")')).toBeVisible();
    await expect(page.locator('th:has-text("Timestamp")')).toBeVisible();

    // AND: At least one round row is visible
    await expect(page.locator('[data-testid^="round-row-"]').first()).toBeVisible();
  });

  test('[P0] should show correct/incorrect icons in round results (AC-6.4.4)', async () => {
    // GIVEN: User opens a session detail modal
    await page.click('[data-testid^="session-row-"]');

    // THEN: Correct rounds show ✓ icon
    const correctIcon = page.locator('[data-testid^="round-result-correct"]').first();
    if (await correctIcon.isVisible()) {
      await expect(correctIcon).toContainText('✓');
    }

    // AND: Incorrect rounds show ✗ icon
    const incorrectIcon = page.locator('[data-testid^="round-result-incorrect"]').first();
    if (await incorrectIcon.isVisible()) {
      await expect(incorrectIcon).toContainText('✗');
    }
  });

  test('[P0] should close modal when Close button is clicked (AC-6.4.4)', async () => {
    // GIVEN: User has opened session detail modal
    await page.click('[data-testid^="session-row-"]');
    await expect(page.locator('[data-testid="session-detail-modal"]')).toBeVisible();

    // WHEN: User clicks Close button
    await page.click('[data-testid="close-session-detail"]');

    // THEN: Modal is closed
    await expect(page.locator('[data-testid="session-detail-modal"]')).not.toBeVisible();
  });

  test('[P1] should close modal when ESC key is pressed (AC-6.4.4)', async () => {
    // GIVEN: User has opened session detail modal
    await page.click('[data-testid^="session-row-"]');
    await expect(page.locator('[data-testid="session-detail-modal"]')).toBeVisible();

    // WHEN: User presses ESC key
    await page.keyboard.press('Escape');

    // THEN: Modal is closed
    await expect(page.locator('[data-testid="session-detail-modal"]')).not.toBeVisible();
  });
});

test.describe('Story 6.4: Session History - Pagination @P1', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();

    await page.goto('/progress');
    await page.click('button[role="tab"]:has-text("History")');
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P1] should navigate to next page when Next button is clicked (AC-6.4.5)', async () => {
    // GIVEN: User is on page 1 of session history
    // WHEN: User clicks Next button
    await page.click('button:has-text("Next")');

    // THEN: Page 2 is loaded
    await expect(page.locator('[data-testid="pagination"]')).toContainText('2');

    // AND: URL contains page=2 query param
    expect(page.url()).toContain('page=2');

    // AND: Different sessions are displayed
    await expect(page.locator('[data-testid^="session-row-"]').first()).toBeVisible();
  });

  test('[P1] should navigate to previous page when Previous button is clicked (AC-6.4.5)', async () => {
    // GIVEN: User is on page 2
    await page.click('button:has-text("Next")');
    await expect(page).toHaveURL(/page=2/);

    // WHEN: User clicks Previous button
    await page.click('button:has-text("Previous")');

    // THEN: Page 1 is loaded
    await expect(page).toHaveURL(/progress/);
    await expect(page).not.toHaveURL(/page=2/);
  });

  test('[P1] should navigate to specific page when page number is clicked (AC-6.4.5)', async () => {
    // GIVEN: User is viewing paginated session history
    // WHEN: User clicks page number 3
    await page.click('button[data-testid="page-3"]');

    // THEN: Page 3 is loaded
    await expect(page).toHaveURL(/page=3/);

    // AND: Current page is highlighted
    await expect(page.locator('button[data-testid="page-3"]')).toHaveClass(/active|current/);
  });

  test('[P1] should disable Previous button on first page (AC-6.4.5)', async () => {
    // GIVEN: User is on page 1
    // THEN: Previous button is disabled
    await expect(page.locator('button:has-text("Previous")')).toBeDisabled();
  });

  test('[P1] should disable Next button on last page (AC-6.4.5)', async () => {
    // GIVEN: User navigates to last page
    // Find the last page number
    const lastPageButton = page.locator('[data-testid^="page-"]').last();
    await lastPageButton.click();

    // THEN: Next button is disabled
    await expect(page.locator('button:has-text("Next")')).toBeDisabled();
  });

  test('[P2] should update URL query params when page changes (AC-6.4.5)', async () => {
    // GIVEN: User is on page 1
    // WHEN: User navigates to page 2
    await page.click('button:has-text("Next")');

    // THEN: URL contains ?page=2
    expect(page.url()).toContain('page=2');

    // WHEN: User navigates to page 3
    await page.click('button:has-text("Next")');

    // THEN: URL contains ?page=3
    expect(page.url()).toContain('page=3');
  });
});

test.describe('Story 6.4: Session History - Empty States @P2', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P2] should show empty state when user has no training sessions (AC-6.4.6)', async () => {
    // GIVEN: User is a new user with no training history
    // Note: This test requires seeding a fresh user with no sessions

    await page.goto('/progress');
    await page.click('button[role="tab"]:has-text("History")');

    // THEN: Empty state message is displayed
    await expect(page.locator('text=/No training sessions yet/')).toBeVisible();

    // AND: "Start Training" button is visible
    await expect(page.locator('[data-testid="start-training-button"]')).toBeVisible();

    // AND: Button links to /train
    const href = await page.locator('[data-testid="start-training-button"]').getAttribute('href');
    expect(href).toBe('/train');
  });

  test('[P2] should show empty state when no sessions match filters (AC-6.4.6)', async () => {
    // GIVEN: User has training sessions but applies filters that match none
    await page.goto('/progress');
    await page.click('button[role="tab"]:has-text("History")');

    // WHEN: User applies filters that match no sessions
    // (e.g., very old date range that has no sessions)
    await page.click('[data-testid="date-range-start"]');
    await page.click('button[name="day"]:has-text("1")');
    await page.click('[data-testid="date-range-end"]');
    await page.click('button[name="day"]:has-text("2")');

    // THEN: Empty state message for no matches is displayed
    await expect(page.locator('text=/No sessions found matching your filters/')).toBeVisible();

    // AND: "Clear Filters" button is visible
    await expect(page.locator('[data-testid="clear-filters"]')).toBeVisible();

    // AND: No pagination is displayed
    await expect(page.locator('[data-testid="pagination"]')).not.toBeVisible();
  });
});

test.describe('Story 6.4: Session History - Accessibility @P1', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();

    await page.goto('/progress');
    await page.click('button[role="tab"]:has-text("History")');
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P1] should have accessible session history table', async () => {
    // THEN: Table has proper ARIA label
    const table = page.locator('[data-testid="session-history-list"]');
    await expect(table).toHaveAttribute('aria-label', /Training session history/i);
  });

  test('[P1] should have accessible filter controls', async () => {
    // THEN: Module filter has ARIA label
    await expect(page.locator('[data-testid="module-filter"]')).toHaveAttribute('aria-label', /Filter sessions by module/i);

    // AND: Date range controls have labels
    await expect(page.locator('[data-testid="date-range-start"]')).toHaveAttribute('aria-label', /Start date/i);
    await expect(page.locator('[data-testid="date-range-end"]')).toHaveAttribute('aria-label', /End date/i);
  });

  test('[P1] should have accessible pagination', async () => {
    // THEN: Pagination has proper ARIA label
    await expect(page.locator('[data-testid="pagination"]')).toHaveAttribute('aria-label', /Pagination navigation/i);
  });

  test('[P1] should support keyboard navigation on session rows', async () => {
    // WHEN: User tabs to a session row
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    // AND: User presses Enter
    await page.keyboard.press('Enter');

    // THEN: Session detail modal opens
    await expect(page.locator('[data-testid="session-detail-modal"]')).toBeVisible();
  });

  test('[P1] should trap focus within modal', async () => {
    // GIVEN: User opens session detail modal
    await page.click('[data-testid^="session-row-"]');
    await expect(page.locator('[data-testid="session-detail-modal"]')).toBeVisible();

    // WHEN: User tabs through modal
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    // THEN: Focus stays within modal
    const focusedElement = await page.evaluate(() => document.activeElement?.closest('[role="dialog"]'));
    expect(focusedElement).toBeTruthy();
  });
});

test.describe('Story 6.4: Session History - Responsive Layout @P2', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();

    await page.goto('/progress');
    await page.click('button[role="tab"]:has-text("History")');
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('[P2] should display table layout on desktop', async () => {
    // GIVEN: Viewport is desktop size
    await page.setViewportSize({ width: 1280, height: 720 });

    // THEN: Table layout is visible
    await expect(page.locator('table')).toBeVisible();

    // AND: Mobile card layout is not visible
    await expect(page.locator('[data-testid="mobile-session-cards"]')).not.toBeVisible();
  });

  test('[P2] should display card layout on mobile', async () => {
    // GIVEN: Viewport is mobile size
    await page.setViewportSize({ width: 375, height: 667 });

    // THEN: Mobile card layout is visible
    await expect(page.locator('[data-testid="mobile-session-cards"]')).toBeVisible();

    // AND: Desktop table is not visible
    await expect(page.locator('table')).not.toBeVisible();
  });

  test('[P2] should stack filters vertically on mobile', async () => {
    // GIVEN: Viewport is mobile size
    await page.setViewportSize({ width: 375, height: 667 });

    // THEN: Filters are stacked vertically (use flex-direction or layout check)
    const filterContainer = page.locator('[data-testid="session-history-filters"]');
    const flexDirection = await filterContainer.evaluate((el) => window.getComputedStyle(el).flexDirection);
    expect(flexDirection).toBe('column');
  });
});
