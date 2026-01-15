/**
 * E2E Tests for Story 6.7: Data Export
 * ATDD RED Phase - All tests written to FAIL until implementation
 *
 * Tests comprehensive data export functionality including:
 * - Export button visibility and accessibility
 * - JSON file download with correct naming
 * - Complete data structure validation
 * - Offline functionality
 * - Human-readable formatting
 * - Success notifications
 */

import { test, expect, type Page } from '@playwright/test';
import path from 'path';
import fs from 'fs';

// Priority tags for test execution
// @P0 = Critical (must pass before deploy)
// @P1 = High (core functionality)
// @P2 = Medium (important but not blocking)

test.describe('Story 6.7: Data Export', () => {
  let downloadPath: string;

  test.beforeEach(async ({ page }) => {
    // Setup: Navigate to settings page
    // TODO: Add authentication fixture when auth is implemented
    await page.goto('/settings');

    // Setup download directory for verification
    downloadPath = path.join(__dirname, '..', '..', 'test-results', 'downloads');
    if (!fs.existsSync(downloadPath)) {
      fs.mkdirSync(downloadPath, { recursive: true });
    }
  });

  test.afterEach(async () => {
    // Cleanup: Remove downloaded files
    if (fs.existsSync(downloadPath)) {
      const files = fs.readdirSync(downloadPath);
      files.forEach(file => {
        fs.unlinkSync(path.join(downloadPath, file));
      });
    }
  });

  /**
   * AC-6.7.1: Export button accessible in settings
   * Priority: P0 (Critical) - Must be visible for user to export data
   */
  test('[P0] should display Export My Data button in settings page', async ({ page }) => {
    // GIVEN: User is on settings page
    // (Already navigated in beforeEach)

    // WHEN: User views the settings page
    // (Page loaded)

    // THEN: Export button should be visible
    const exportButton = page.getByTestId('export-data-button');
    await expect(exportButton).toBeVisible();

    // AND: Button should have Download icon
    await expect(exportButton.locator('svg')).toBeVisible();

    // AND: Button should have descriptive label
    await expect(exportButton).toHaveText(/Export My Data/i);
  });

  /**
   * AC-6.7.1: Export button tooltip
   * Priority: P1 (High) - Helps users understand export functionality
   */
  test('[P1] should show tooltip on Export button hover', async ({ page }) => {
    // GIVEN: User is on settings page
    const exportButton = page.getByTestId('export-data-button');

    // WHEN: User hovers over Export button
    await exportButton.hover();

    // THEN: Tooltip should appear with description
    const tooltip = page.getByText(/Download all your training data as JSON/i);
    await expect(tooltip).toBeVisible();
  });

  /**
   * AC-6.7.1: Keyboard accessibility
   * Priority: P2 (Medium) - Accessibility compliance
   */
  test('[P2] should be keyboard accessible', async ({ page }) => {
    // GIVEN: User is on settings page

    // WHEN: User tabs to Export button
    await page.keyboard.press('Tab');
    // Navigate through settings controls until reaching export button
    // This assumes export button is in tab order

    // THEN: Export button should receive focus
    const exportButton = page.getByTestId('export-data-button');
    await expect(exportButton).toBeFocused();

    // AND: Focus indicator should be visible (WCAG 2px ring)
    await expect(exportButton).toHaveCSS('outline-width', '2px');

    // WHEN: User presses Enter
    // THEN: Export should trigger (verified by download event)
    const downloadPromise = page.waitForEvent('download');
    await page.keyboard.press('Enter');

    const download = await downloadPromise;
    expect(download).toBeDefined();
  });

  /**
   * AC-6.7.2: JSON file downloads with correct naming
   * Priority: P1 (High) - Core export functionality
   */
  test('[P1] should download JSON file with correct filename pattern', async ({ page }) => {
    // GIVEN: User is on settings page with export button visible
    const exportButton = page.getByTestId('export-data-button');

    // WHEN: User clicks Export My Data button
    const downloadPromise = page.waitForEvent('download');
    await exportButton.click();

    // THEN: File should download
    const download = await downloadPromise;
    expect(download).toBeDefined();

    // AND: Filename should match pattern: puzzletrainer-export-YYYY-MM-DD.json
    const filename = download.suggestedFilename();
    const filenamePattern = /^puzzletrainer-export-\d{4}-\d{2}-\d{2}\.json$/;
    expect(filename).toMatch(filenamePattern);

    // AND: Filename should contain today's date
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    expect(filename).toContain(today);
  });

  /**
   * AC-6.7.2: JSON file contains complete data structure
   * Priority: P1 (High) - Data integrity critical
   */
  test('[P1] should download JSON file with complete data structure', async ({ page }) => {
    // GIVEN: User has training data (sessions, assessments, achievements)
    // TODO: Seed test data via Dexie when data layer is implemented

    // WHEN: User exports data
    const downloadPromise = page.waitForEvent('download');
    const exportButton = page.getByTestId('export-data-button');
    await exportButton.click();

    const download = await downloadPromise;
    const downloadPath = await download.path();

    // THEN: JSON file should be parseable
    const fileContent = fs.readFileSync(downloadPath!, 'utf-8');
    let exportData: any;
    expect(() => {
      exportData = JSON.parse(fileContent);
    }).not.toThrow();

    // AND: Should have top-level structure
    expect(exportData).toHaveProperty('exportVersion');
    expect(exportData).toHaveProperty('exportDate');
    expect(exportData).toHaveProperty('recordCounts');
    expect(exportData).toHaveProperty('user');
    expect(exportData).toHaveProperty('gamification');
    expect(exportData).toHaveProperty('sessions');
    expect(exportData).toHaveProperty('skillProgress');
    expect(exportData).toHaveProperty('assessments');
    expect(exportData).toHaveProperty('achievements');
    expect(exportData).toHaveProperty('settings');

    // AND: exportVersion should be "1.0"
    expect(exportData.exportVersion).toBe('1.0');

    // AND: exportDate should be valid ISO 8601
    expect(exportData.exportDate).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);

    // AND: recordCounts should have expected fields
    expect(exportData.recordCounts).toHaveProperty('sessions');
    expect(exportData.recordCounts).toHaveProperty('assessments');
    expect(exportData.recordCounts).toHaveProperty('skillProgress');
    expect(exportData.recordCounts).toHaveProperty('achievements');
  });

  /**
   * AC-6.7.2: JSON file contains all user data
   * Priority: P1 (High) - Data completeness critical
   */
  test('[P1] should include all user data in export', async ({ page }) => {
    // GIVEN: User with comprehensive training history
    // TODO: Seed rich test data:
    // - 10+ sessions
    // - 2+ assessments
    // - 5+ achievements
    // - Gamification data (XP, level, streak)
    // - Settings preferences

    // WHEN: User exports data
    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId('export-data-button').click();

    const download = await downloadPromise;
    const downloadPath = await download.path();
    const fileContent = fs.readFileSync(downloadPath!, 'utf-8');
    const exportData = JSON.parse(fileContent);

    // THEN: User data should be present
    expect(exportData.user).toBeDefined();
    expect(exportData.user.id).toBeDefined();
    expect(exportData.user.email).toBeDefined();
    expect(exportData.user.displayName).toBeDefined();
    expect(exportData.user.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);

    // AND: Gamification data should be present
    expect(exportData.gamification).toBeDefined();
    expect(exportData.gamification.xp).toBeGreaterThanOrEqual(0);
    expect(exportData.gamification.level).toBeGreaterThanOrEqual(1);
    expect(exportData.gamification.currentStreak).toBeGreaterThanOrEqual(0);
    expect(exportData.gamification.longestStreak).toBeGreaterThanOrEqual(0);

    // AND: Sessions should be an array
    expect(Array.isArray(exportData.sessions)).toBe(true);

    // AND: Settings should be present
    expect(exportData.settings).toBeDefined();
    expect(exportData.settings).toHaveProperty('soundEnabled');
    expect(exportData.settings).toHaveProperty('defaultDifficulty');
    expect(exportData.settings).toHaveProperty('theme');
    expect(exportData.settings).toHaveProperty('colorBlindMode');
  });

  /**
   * AC-6.7.3: Export works offline
   * Priority: P2 (Medium) - Offline-first architecture validation
   */
  test('[P2] should export data successfully while offline', async ({ page, context }) => {
    // GIVEN: User has cached training data

    // WHEN: User goes offline
    await context.setOffline(true);

    // AND: User clicks Export button
    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId('export-data-button').click();

    // THEN: Export should complete successfully
    const download = await downloadPromise;
    expect(download).toBeDefined();

    // AND: No network error should appear
    const errorToast = page.getByText(/network/i);
    await expect(errorToast).not.toBeVisible();

    // AND: Downloaded file should contain data
    const downloadPath = await download.path();
    const fileContent = fs.readFileSync(downloadPath!, 'utf-8');
    const exportData = JSON.parse(fileContent);
    expect(exportData.exportVersion).toBe('1.0');
  });

  /**
   * AC-6.7.4: Format is human-readable
   * Priority: P2 (Medium) - User experience for data analysis
   */
  test('[P2] should export as human-readable pretty-printed JSON', async ({ page }) => {
    // GIVEN: User is on settings page

    // WHEN: User exports data
    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId('export-data-button').click();

    const download = await downloadPromise;
    const downloadPath = await download.path();

    // THEN: JSON should be pretty-printed with 2-space indentation
    const fileContent = fs.readFileSync(downloadPath!, 'utf-8');

    // Check for newlines and indentation (pretty-printed)
    expect(fileContent).toContain('\n');
    expect(fileContent).toMatch(/  "[a-z]/); // 2-space indentation

    // AND: Should be parseable JSON
    let exportData: any;
    expect(() => {
      exportData = JSON.parse(fileContent);
    }).not.toThrow();

    // AND: Dates should be ISO 8601 format
    expect(exportData.exportDate).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);

    // AND: Field names should be descriptive (no abbreviations)
    expect(exportData).not.toHaveProperty('usr_id');
    expect(exportData).not.toHaveProperty('exp_ver');
    expect(exportData).toHaveProperty('exportVersion');
    expect(exportData).toHaveProperty('exportDate');
  });

  /**
   * AC-6.7.5: Confirmation message shown
   * Priority: P1 (High) - User feedback critical
   */
  test('[P1] should show success toast after export completes', async ({ page }) => {
    // GIVEN: User is on settings page

    // WHEN: User clicks Export button
    const exportButton = page.getByTestId('export-data-button');
    await exportButton.click();

    // Wait for download to start
    await page.waitForEvent('download');

    // THEN: Success toast should appear
    const successToast = page.getByText(/Data exported successfully/i);
    await expect(successToast).toBeVisible();

    // AND: Toast should have success styling (green with checkmark)
    // Note: This assumes sonner toast library with success variant
    const toastContainer = page.locator('[data-sonner-toast][data-type="success"]');
    await expect(toastContainer).toBeVisible();

    // AND: Toast should auto-dismiss after 5 seconds
    await expect(successToast).not.toBeVisible({ timeout: 6000 });
  });

  /**
   * AC-6.7.5: Error toast shown on export failure
   * Priority: P1 (High) - Error handling critical
   */
  test('[P1] should show error toast if export fails', async ({ page }) => {
    // GIVEN: User is on settings page
    // AND: Export operation will fail (mock failure scenario)
    // TODO: Inject export failure via network interception or mock when implemented

    // WHEN: User clicks Export button
    await page.getByTestId('export-data-button').click();

    // THEN: Error toast should appear
    const errorToast = page.getByText(/Export failed. Please try again./i);
    await expect(errorToast).toBeVisible();

    // AND: Toast should have error styling (red)
    const toastContainer = page.locator('[data-sonner-toast][data-type="error"]');
    await expect(toastContainer).toBeVisible();
  });

  /**
   * AC-6.7.6: Export includes metadata for debugging
   * Priority: P2 (Medium) - Developer/support utility
   */
  test('[P2] should include metadata fields in export', async ({ page }) => {
    // GIVEN: User is on settings page

    // WHEN: User exports data
    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId('export-data-button').click();

    const download = await downloadPromise;
    const downloadPath = await download.path();
    const fileContent = fs.readFileSync(downloadPath!, 'utf-8');
    const exportData = JSON.parse(fileContent);

    // THEN: Metadata fields should be present
    expect(exportData.exportVersion).toBe('1.0');

    // AND: exportDate should be recent (within last minute)
    const exportDate = new Date(exportData.exportDate);
    const now = new Date();
    const timeDiff = now.getTime() - exportDate.getTime();
    expect(timeDiff).toBeLessThan(60000); // Less than 1 minute

    // AND: recordCounts should contain counts per data type
    expect(exportData.recordCounts).toBeDefined();
    expect(typeof exportData.recordCounts.sessions).toBe('number');
    expect(typeof exportData.recordCounts.assessments).toBe('number');
    expect(typeof exportData.recordCounts.skillProgress).toBe('number');
    expect(typeof exportData.recordCounts.achievements).toBe('number');

    // AND: Counts should match array lengths
    expect(exportData.recordCounts.sessions).toBe(exportData.sessions.length);
    expect(exportData.recordCounts.assessments).toBe(exportData.assessments.length);
    expect(exportData.recordCounts.skillProgress).toBe(exportData.skillProgress.length);
    expect(exportData.recordCounts.achievements).toBe(exportData.achievements.length);
  });

  /**
   * Loading state during export
   * Priority: P2 (Medium) - UX improvement
   */
  test('[P2] should show loading state on button during export', async ({ page }) => {
    // GIVEN: User is on settings page
    const exportButton = page.getByTestId('export-data-button');

    // WHEN: User clicks Export button
    const exportClick = exportButton.click();

    // THEN: Button should show loading state immediately
    await expect(exportButton).toBeDisabled();

    // AND: Loading spinner should be visible
    const spinner = exportButton.locator('svg.animate-spin');
    await expect(spinner).toBeVisible();

    // Wait for export to complete
    await page.waitForEvent('download');

    // AND: Button should return to normal state
    await expect(exportButton).toBeEnabled();
    await expect(spinner).not.toBeVisible();
  });

  /**
   * Export with empty data (new user)
   * Priority: P2 (Medium) - Edge case validation
   */
  test('[P2] should handle export with no training data', async ({ page }) => {
    // GIVEN: New user with no sessions, assessments, or achievements
    // TODO: Seed empty user data

    // WHEN: User exports data
    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId('export-data-button').click();

    const download = await downloadPromise;
    const downloadPath = await download.path();
    const fileContent = fs.readFileSync(downloadPath!, 'utf-8');
    const exportData = JSON.parse(fileContent);

    // THEN: Export should succeed
    expect(exportData.exportVersion).toBe('1.0');

    // AND: Arrays should be empty
    expect(exportData.sessions).toEqual([]);
    expect(exportData.assessments).toEqual([]);
    expect(exportData.achievements).toEqual([]);

    // AND: recordCounts should be 0
    expect(exportData.recordCounts.sessions).toBe(0);
    expect(exportData.recordCounts.assessments).toBe(0);
    expect(exportData.recordCounts.achievements).toBe(0);

    // AND: Success toast should still appear
    const successToast = page.getByText(/Data exported successfully/i);
    await expect(successToast).toBeVisible();
  });

  /**
   * ARIA label for accessibility
   * Priority: P2 (Medium) - Accessibility compliance
   */
  test('[P2] should have proper ARIA label on export button', async ({ page }) => {
    // GIVEN: User is on settings page

    // THEN: Export button should have descriptive aria-label
    const exportButton = page.getByTestId('export-data-button');
    await expect(exportButton).toHaveAttribute('aria-label', /Export my data/i);
  });
});
