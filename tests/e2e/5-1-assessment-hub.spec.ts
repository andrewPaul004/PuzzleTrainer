/**
 * E2E Tests - Story 5.1: Assessment Hub & Introduction
 *
 * Tests the assessment hub page including:
 * - Introduction page content and structure
 * - Conditional UI based on assessment status (none, completed, incomplete)
 * - Navigation actions (start, retake, continue, skip)
 * - Assessment progress indicators for incomplete assessments
 * - Responsive layout across viewports
 * - Integration with main app layout and navigation
 *
 * @see docs/sprint-artifacts/5-1-assessment-hub-introduction.md
 * @see docs/tests/atdd-checklist-5-1.md
 */

import { test, expect } from '@playwright/test';

test.describe('Story 5.1: Assessment Hub & Introduction', () => {
  test.beforeEach(async ({ page, context }) => {
    // Setup: Create guest user to bypass auth
    const guestId = `guest-test-${Date.now()}`;

    await context.addCookies([
      {
        name: 'guestUserId',
        value: guestId,
        domain: 'localhost',
        path: '/',
      },
    ]);

    await page.goto('/');
    await page.evaluate((id) => {
      localStorage.setItem('guestUserId', id);
    }, guestId);
  });

  /**
   * [P0] AC-5.1.1: Navigate to /assessment and see introduction
   *
   * Given: User navigates to /assessment
   * When: Page loads
   * Then: Introduction content, skill categories, time estimate, and action buttons are displayed
   */
  test('[P0] AC-5.1.1: Assessment intro page displays with all content', async ({ page }) => {
    // GIVEN: User navigates to /assessment
    await page.goto('/assessment');

    // WHEN: Page loads

    // THEN: Introduction heading is visible
    const heading = page.locator('h1');
    await expect(heading).toBeVisible();
    await expect(heading).toContainText('Skill Assessment');

    // THEN: Introduction content section exists
    const introSection = page.locator('[data-testid="assessment-intro"]');
    await expect(introSection).toBeVisible();

    // THEN: Purpose explanation is present
    await expect(introSection).toContainText('cognitive strengths');

    // THEN: Time estimate is displayed
    await expect(page.getByText(/5-10 minutes/i)).toBeVisible();

    // THEN: "Start Assessment" button is visible for first-time users
    const startButton = page.locator('[data-testid="start-assessment-button"]');
    await expect(startButton).toBeVisible();
    await expect(startButton).toHaveText('Start Assessment');

    // THEN: "Skip for Now" button is visible
    const skipButton = page.locator('[data-testid="skip-assessment-button"]');
    await expect(skipButton).toBeVisible();
    await expect(skipButton).toHaveText('Skip for Now');
  });

  /**
   * [P0] AC-5.1.1: All 4 skill categories are displayed
   *
   * Given: User is on /assessment page
   * When: Page loads
   * Then: All 4 MVP skill categories are listed with brief descriptions
   */
  test('[P0] AC-5.1.1: All 4 skill categories are displayed', async ({ page }) => {
    // GIVEN: User navigates to /assessment
    await page.goto('/assessment');

    // WHEN: Looking for skill categories

    // THEN: All 4 MVP skills are mentioned
    const skills = [
      'Pattern Recognition',
      'Color Discrimination',
      'Mental Rotation',
      'Visual Search',
    ];

    for (const skill of skills) {
      await expect(page.getByText(skill, { exact: false })).toBeVisible();
    }
  });

  /**
   * [P0] AC-5.1.1: Click "Start Assessment" navigates to first skill
   *
   * Given: User is on /assessment page (first-time user)
   * When: User clicks "Start Assessment" button
   * Then: Browser navigates to /assessment/pattern-recognition (first skill)
   */
  test('[P0] AC-5.1.1: Start Assessment button navigates to first skill', async ({ page }) => {
    // GIVEN: User is on /assessment
    await page.goto('/assessment');

    // WHEN: User clicks "Start Assessment"
    const startButton = page.locator('[data-testid="start-assessment-button"]');
    await expect(startButton).toBeVisible();

    await Promise.all([
      page.waitForURL(/\/assessment\/pattern-recognition/, { timeout: 10000 }),
      startButton.click(),
    ]);

    // THEN: Browser navigates to first skill assessment
    await expect(page).toHaveURL(/\/assessment\/pattern-recognition/);
  });

  /**
   * [P1] AC-5.1.1: Skip for Now button navigates to /train
   *
   * Given: User is on /assessment page
   * When: User clicks "Skip for Now" button
   * Then: Browser navigates to /train (training module browser)
   */
  test('[P1] AC-5.1.1: Skip for Now button navigates to training modules', async ({ page }) => {
    // GIVEN: User is on /assessment
    await page.goto('/assessment');

    // WHEN: User clicks "Skip for Now"
    const skipButton = page.locator('[data-testid="skip-assessment-button"]');
    await expect(skipButton).toBeVisible();

    await Promise.all([
      page.waitForURL(/\/train/, { timeout: 10000 }),
      skipButton.click(),
    ]);

    // THEN: Browser navigates to training module browser
    await expect(page).toHaveURL(/\/train/);
  });

  /**
   * [P1] AC-5.1.1: Skip button shows explanatory note
   *
   * Given: User is on /assessment page
   * When: Page loads
   * Then: Explanatory text about generic recommendations is visible near Skip button
   */
  test('[P1] AC-5.1.1: Skip button has explanatory note about generic recommendations', async ({ page }) => {
    // GIVEN: User is on /assessment
    await page.goto('/assessment');

    // WHEN: Page loads

    // THEN: Explanatory note about generic recommendations is visible
    await expect(page.getByText(/generic.*recommendations/i)).toBeVisible();
  });

  /**
   * [P1] AC-5.1.2: Retake Assessment button shown for returning users
   *
   * Given: User has completed an assessment previously
   * When: User navigates to /assessment
   * Then: "Retake Assessment" button is shown instead of "Start Assessment"
   * And: Last assessment date is displayed
   */
  test('[P1] AC-5.1.2: Retake Assessment button shown with last assessment date', async ({ page }) => {
    // GIVEN: User has completed an assessment (seed data in IndexedDB)
    await page.goto('/assessment');

    // Seed a completed assessment
    await page.evaluate(() => {
      const dbRequest = indexedDB.open('PuzzleTrainer', 1);
      return new Promise((resolve) => {
        dbRequest.onsuccess = () => {
          const db = dbRequest.result;
          const tx = db.transaction('assessments', 'readwrite');
          const store = tx.objectStore('assessments');

          const assessment = {
            userId: localStorage.getItem('guestUserId'),
            completedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days ago
            results: {
              'pattern-recognition': { score: 85, level: 2 },
              'color-discrimination': { score: 72, level: 1 },
              'mental-rotation': { score: 90, level: 3 },
              'visual-search': { score: 78, level: 2 },
            },
          };

          store.add(assessment);
          tx.oncomplete = () => resolve(true);
        };
      });
    });

    // WHEN: User reloads the page to trigger status check
    await page.reload();

    // THEN: "Retake Assessment" button is displayed
    const retakeButton = page.locator('[data-testid="retake-assessment-button"]');
    await expect(retakeButton).toBeVisible({ timeout: 5000 });
    await expect(retakeButton).toHaveText('Retake Assessment');

    // THEN: Last assessment date is displayed
    await expect(page.getByText(/Last taken:/i)).toBeVisible();
  });

  /**
   * [P1] AC-5.1.3: Continue Assessment button shown for incomplete assessments
   *
   * Given: User has started but not completed an assessment
   * When: User navigates to /assessment
   * Then: "Continue Assessment" button is shown
   * And: Progress indicator shows which skills remain
   */
  test('[P1] AC-5.1.3: Continue Assessment button shown with progress indicator', async ({ page }) => {
    // GIVEN: User has incomplete assessment (seed data)
    await page.goto('/assessment');

    // Seed an incomplete assessment
    await page.evaluate(() => {
      const dbRequest = indexedDB.open('PuzzleTrainer', 1);
      return new Promise((resolve) => {
        dbRequest.onsuccess = () => {
          const db = dbRequest.result;
          const tx = db.transaction('assessments', 'readwrite');
          const store = tx.objectStore('assessments');

          const assessment = {
            userId: localStorage.getItem('guestUserId'),
            completedAt: null, // Incomplete
            results: {
              'pattern-recognition': { score: 85, level: 2 },
              'color-discrimination': { score: 72, level: 1 },
              // Missing mental-rotation and visual-search
            },
          };

          store.add(assessment);
          tx.oncomplete = () => resolve(true);
        };
      });
    });

    // WHEN: User reloads the page
    await page.reload();

    // THEN: "Continue Assessment" button is displayed
    const continueButton = page.locator('[data-testid="continue-assessment-button"]');
    await expect(continueButton).toBeVisible({ timeout: 5000 });
    await expect(continueButton).toHaveText('Continue Assessment');

    // THEN: Progress indicator is visible
    const progressIndicator = page.locator('[data-testid="assessment-progress"]');
    await expect(progressIndicator).toBeVisible();

    // THEN: Progress shows 2 of 4 skills completed
    await expect(page.getByText(/2.*of.*4/i)).toBeVisible();
  });

  /**
   * [P1] AC-5.1.3: Continue button navigates to next incomplete skill
   *
   * Given: User has incomplete assessment
   * When: User clicks "Continue Assessment"
   * Then: Browser navigates to next incomplete skill assessment
   */
  test('[P1] AC-5.1.3: Continue button navigates to next incomplete skill', async ({ page }) => {
    // GIVEN: User has incomplete assessment (pattern-recognition done, others pending)
    await page.goto('/assessment');

    await page.evaluate(() => {
      const dbRequest = indexedDB.open('PuzzleTrainer', 1);
      return new Promise((resolve) => {
        dbRequest.onsuccess = () => {
          const db = dbRequest.result;
          const tx = db.transaction('assessments', 'readwrite');
          const store = tx.objectStore('assessments');

          const assessment = {
            userId: localStorage.getItem('guestUserId'),
            completedAt: null,
            results: {
              'pattern-recognition': { score: 85, level: 2 },
              // Next should be color-discrimination
            },
          };

          store.add(assessment);
          tx.oncomplete = () => resolve(true);
        };
      });
    });

    await page.reload();

    // WHEN: User clicks "Continue Assessment"
    const continueButton = page.locator('[data-testid="continue-assessment-button"]');
    await expect(continueButton).toBeVisible({ timeout: 5000 });

    await Promise.all([
      page.waitForURL(/\/assessment\/color-discrimination/, { timeout: 10000 }),
      continueButton.click(),
    ]);

    // THEN: Browser navigates to next skill (color-discrimination)
    await expect(page).toHaveURL(/\/assessment\/color-discrimination/);
  });

  /**
   * [P2] AC-5.1.4: Assessment hub uses main app layout
   *
   * Given: User is on /assessment page
   * When: Page renders
   * Then: Page uses main app layout with navigation
   */
  test('[P2] AC-5.1.4: Assessment hub integrates with main app layout', async ({ page }) => {
    // GIVEN: User navigates to /assessment
    await page.goto('/assessment');

    // WHEN: Page loads

    // THEN: Main navigation is present (desktop header or mobile nav)
    const desktopHeader = page.locator('[data-testid="desktop-header"]');
    const mobileNav = page.locator('[data-testid="mobile-nav"]');

    const hasNavigation = await desktopHeader.isVisible().catch(() => false) ||
                          await mobileNav.isVisible().catch(() => false);

    expect(hasNavigation).toBe(true);
  });

  /**
   * [P2] AC-5.1.4: Assessment link accessible from main navigation
   *
   * Given: User is on any page with main navigation
   * When: Navigation menu is displayed
   * Then: Assessment link is present in navigation
   */
  test('[P2] AC-5.1.4: Assessment link present in main navigation', async ({ page }) => {
    // GIVEN: User is on home page
    await page.goto('/');

    // WHEN: Looking for assessment link in navigation
    const assessmentLink = page.locator('a[href="/assessment"]');

    // THEN: Assessment link exists in navigation
    await expect(assessmentLink.first()).toBeVisible({ timeout: 5000 });
  });

  /**
   * [P2] AC-5.1.4: Mobile responsive layout (375px)
   *
   * Given: User views /assessment on mobile viewport (375px)
   * When: Page renders
   * Then: Content is readable and buttons are full-width
   */
  test('[P2] AC-5.1.4: Mobile layout is responsive (375px)', async ({ page }) => {
    // GIVEN: Mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // WHEN: User navigates to /assessment
    await page.goto('/assessment');

    // THEN: Page content is visible and readable
    const heading = page.locator('h1');
    await expect(heading).toBeVisible();

    // THEN: Action buttons are visible
    const startButton = page.locator('[data-testid="start-assessment-button"]');
    await expect(startButton).toBeVisible();

    // THEN: Buttons are stacked vertically (full-width on mobile)
    const buttonBox = await startButton.boundingBox();
    expect(buttonBox).toBeTruthy();

    // Button should take significant width on mobile
    if (buttonBox) {
      expect(buttonBox.width).toBeGreaterThan(300); // Nearly full-width on 375px
    }
  });

  /**
   * [P2] AC-5.1.4: Tablet responsive layout (768px)
   *
   * Given: User views /assessment on tablet viewport (768px)
   * When: Page renders
   * Then: Content uses available width appropriately
   */
  test('[P2] AC-5.1.4: Tablet layout is responsive (768px)', async ({ page }) => {
    // GIVEN: Tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });

    // WHEN: User navigates to /assessment
    await page.goto('/assessment');

    // THEN: Page renders without horizontal scroll
    const heading = page.locator('h1');
    await expect(heading).toBeVisible();

    // THEN: Content is centered with appropriate max-width
    const introSection = page.locator('[data-testid="assessment-intro"]');
    await expect(introSection).toBeVisible();

    // Check no horizontal overflow
    const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    expect(bodyWidth).toBeLessThanOrEqual(768);
  });

  /**
   * [P2] AC-5.1.4: Desktop responsive layout (1200px)
   *
   * Given: User views /assessment on desktop viewport (1200px+)
   * When: Page renders
   * Then: Content is centered with optimal line length
   */
  test('[P2] AC-5.1.4: Desktop layout is responsive (1200px)', async ({ page }) => {
    // GIVEN: Desktop viewport
    await page.setViewportSize({ width: 1280, height: 720 });

    // WHEN: User navigates to /assessment
    await page.goto('/assessment');

    // THEN: Content is visible and centered
    const heading = page.locator('h1');
    await expect(heading).toBeVisible();

    // THEN: Page has appropriate max-width container
    const introSection = page.locator('[data-testid="assessment-intro"]');
    await expect(introSection).toBeVisible();

    // Check content doesn't span full viewport width (should be constrained)
    const introBox = await introSection.boundingBox();
    expect(introBox).toBeTruthy();

    if (introBox) {
      expect(introBox.width).toBeLessThan(1200); // Should have max-width constraint
    }
  });

  /**
   * [P2] AC-5.1.5: Content is informative and user-friendly
   *
   * Given: First-time user on /assessment page
   * When: User reads the introduction
   * Then: Purpose, skill categories, time commitment, and next steps are clear
   */
  test('[P2] AC-5.1.5: Content clearly explains assessment purpose and process', async ({ page }) => {
    // GIVEN: User navigates to /assessment
    await page.goto('/assessment');

    // WHEN: Reading the introduction

    // THEN: Purpose is explained (personalized training)
    await expect(page.getByText(/personalized.*training/i)).toBeVisible();

    // THEN: Skill categories are described
    const skills = ['Pattern Recognition', 'Color Discrimination', 'Mental Rotation', 'Visual Search'];
    for (const skill of skills) {
      await expect(page.getByText(skill)).toBeVisible();
    }

    // THEN: Time commitment is clear
    await expect(page.getByText(/5-10 minutes/i)).toBeVisible();

    // THEN: Next steps are clear (training recommendations)
    await expect(page.getByText(/recommendations/i)).toBeVisible();
  });

  /**
   * [P2] AC-5.1.5: Skill categories have brief descriptions
   *
   * Given: User is on /assessment page
   * When: Viewing skill category list
   * Then: Each skill has a brief description (1-2 sentences)
   */
  test('[P2] AC-5.1.5: Skill categories include brief descriptions', async ({ page }) => {
    // GIVEN: User navigates to /assessment
    await page.goto('/assessment');

    // WHEN: Looking at skill categories

    // THEN: At least one skill has descriptive text beyond just the name
    // Check for pattern recognition description
    const patternRecognitionSection = page.locator('text=Pattern Recognition').locator('..');
    await expect(patternRecognitionSection).toBeVisible();

    // Should have some description text in the same card/section
    const hasDescription = await patternRecognitionSection.evaluate((el) => {
      return el.textContent && el.textContent.length > 'Pattern Recognition'.length + 10;
    });

    expect(hasDescription).toBe(true);
  });

  /**
   * [P1] Guest user can access assessment hub
   *
   * Given: User is in guest mode (not authenticated)
   * When: User navigates to /assessment
   * Then: Assessment hub is accessible without authentication
   */
  test('[P1] Guest user can access assessment hub', async ({ page }) => {
    // GIVEN: User is not authenticated (guest mode from beforeEach)

    // WHEN: User navigates to /assessment
    await page.goto('/assessment');

    // THEN: Page loads successfully (not redirected to login)
    await expect(page).toHaveURL(/\/assessment/);

    // THEN: Content is visible
    const heading = page.locator('h1');
    await expect(heading).toBeVisible();
    await expect(heading).toContainText('Skill Assessment');

    // THEN: Start button is accessible
    const startButton = page.locator('[data-testid="start-assessment-button"]');
    await expect(startButton).toBeVisible();
  });
});
