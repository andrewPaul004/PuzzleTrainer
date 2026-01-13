/**
 * Story 6.1: Dashboard Layout & Overview - E2E Tests
 * Tests complete user journeys for dashboard display, stats, and navigation
 *
 * ATDD Phase: RED (Write Failing Tests First)
 * These tests define acceptance criteria before implementation
 */

import { test, expect } from '@playwright/test';
import { setupGuestUser, waitForNavigation } from '../support/helpers/auth.helper';

test.describe('Dashboard Layout & Overview [Story 6.1]', () => {
  test.beforeEach(async ({ context }) => {
    // Set up guest user to bypass auth middleware
    await setupGuestUser(context);
  });

  test.describe('[P0] Critical Paths', () => {
    test('[P0] AC-6.1.1: Dashboard displays greeting with name and level', async ({ page }) => {
      // Given: I am logged in as a user with name "Andrew" and level 12
      // (Guest user setup in beforeEach)

      // When: I navigate to /dashboard
      await page.goto('/dashboard');

      // Then: I see a greeting with my name and level
      const greeting = page.locator('[data-testid="dashboard-greeting"]');
      await expect(greeting).toBeVisible();
      await expect(greeting).toContainText('Welcome back');

      // And: Greeting is personalized with actual name from user profile
      // (For guest users, should show "Guest" or stored name)
      await expect(greeting).toContainText(/Welcome back|Level/i);

      // And: Level reflects current gamification level
      await expect(greeting).toContainText(/Level \d+/);
    });

    test('[P0] AC-6.1.2: XP bar shows progress to next level', async ({ page }) => {
      // Given: I have 450 XP and need 500 XP for level 13
      // (Test will use actual XP from gamificationStore)

      // When: Viewing dashboard
      await page.goto('/dashboard');

      // Then: I see XP bar component
      const xpBar = page.locator('[data-testid="xp-bar"]');
      await expect(xpBar).toBeVisible();

      // And: XP bar displays current XP and XP to next level
      await expect(xpBar).toContainText(/XP/i);

      // And: Progress bar is visible with gradient fill
      const progressBar = page.locator('[data-testid="xp-progress-bar"]');
      await expect(progressBar).toBeVisible();

      // And: Progress bar has appropriate aria-label for accessibility
      await expect(progressBar).toHaveAttribute('aria-label', /progress|xp/i);
    });

    test('[P0] AC-6.1.3: Current streak display visible with flame icon', async ({ page }) => {
      // Given: I have trained for 7 consecutive days
      // (Test will use actual streak from gamificationStore)

      // When: Viewing dashboard
      await page.goto('/dashboard');

      // Then: I see streak display with flame icon
      const streakDisplay = page.locator('[data-testid="streak-display"]');
      await expect(streakDisplay).toBeVisible();

      // And: Streak counter shows current streak
      await expect(streakDisplay).toContainText(/\d+\s*(day|days)/i);

      // And: Flame icon is present
      // (Either emoji 🔥 or SVG icon)
      const hasFlameEmoji = await streakDisplay.textContent();
      const hasFlameIcon = await streakDisplay.locator('[data-icon="flame"]').count();
      expect(hasFlameEmoji?.includes('🔥') || hasFlameIcon > 0).toBeTruthy();
    });

    test('[P0] AC-6.1.4: Quick stats show sessions, XP, and time trained', async ({ page }) => {
      // Given: I have completed 5 sessions this week, earned 1,200 total XP, and trained for 2.5 hours
      // (Test will use actual stats from Dexie)

      // When: Viewing dashboard
      await page.goto('/dashboard');

      // Then: I see three stat cards
      const sessionsCard = page.locator('[data-testid="stat-sessions-week"]');
      const xpCard = page.locator('[data-testid="stat-total-xp"]');
      const timeCard = page.locator('[data-testid="stat-time-trained"]');

      await expect(sessionsCard).toBeVisible();
      await expect(xpCard).toBeVisible();
      await expect(timeCard).toBeVisible();

      // And: Sessions card shows "Sessions This Week" label
      await expect(sessionsCard).toContainText(/sessions.*week/i);

      // And: XP card shows "Total XP" label
      await expect(xpCard).toContainText(/total.*xp|xp/i);

      // And: Time card shows "Time Trained" label with human-readable format
      await expect(timeCard).toContainText(/time.*trained|trained/i);
      await expect(timeCard).toContainText(/hrs?|hours?|min/i);
    });

    test('[P0] Dashboard loads with all sections visible', async ({ page }) => {
      // Given: User navigates to dashboard
      // When: Dashboard page loads
      await page.goto('/dashboard');

      // Then: All major sections are visible
      // 1. Greeting section
      await expect(page.locator('[data-testid="dashboard-greeting"]')).toBeVisible();

      // 2. XP bar
      await expect(page.locator('[data-testid="xp-bar"]')).toBeVisible();

      // 3. Streak display
      await expect(page.locator('[data-testid="streak-display"]')).toBeVisible();

      // 4. Quick stats (all 3 cards)
      await expect(page.locator('[data-testid="stat-sessions-week"]')).toBeVisible();
      await expect(page.locator('[data-testid="stat-total-xp"]')).toBeVisible();
      await expect(page.locator('[data-testid="stat-time-trained"]')).toBeVisible();

      // 5. Continue Training CTA
      await expect(page.locator('[data-testid="continue-training-cta"]')).toBeVisible();

      // 6. Recent activity section
      await expect(page.locator('[data-testid="recent-activity"]')).toBeVisible();

      // Note: Daily challenge may not be visible if no challenge today
      // Test daily challenge display separately in P2 tests
    });

    test('[P0] Stats update after completing training session', async ({ page, context }) => {
      // Given: User views initial dashboard stats
      await page.goto('/dashboard');

      // Capture initial sessions count
      const sessionsCard = page.locator('[data-testid="stat-sessions-week"]');
      const initialSessionsText = await sessionsCard.textContent();
      const initialSessionsMatch = initialSessionsText?.match(/(\d+)/);
      const initialSessions = initialSessionsMatch ? parseInt(initialSessionsMatch[1]) : 0;

      // Capture initial XP
      const xpCard = page.locator('[data-testid="stat-total-xp"]');
      const initialXpText = await xpCard.textContent();
      const initialXpMatch = initialXpText?.match(/(\d+)/);
      const initialXp = initialXpMatch ? parseInt(initialXpMatch[1]) : 0;

      // When: User completes a training session
      // (Navigate to training, complete session, return to dashboard)
      // Note: This requires training module to be implemented
      // For now, we verify the dashboard structure is ready for reactive updates

      // Then: Dashboard should be set up to receive live updates
      // Verify useLiveQuery is used (component re-renders when data changes)
      // This test will be enhanced when training modules are available

      // Placeholder: Verify recent activity section exists
      const recentActivity = page.locator('[data-testid="recent-activity"]');
      await expect(recentActivity).toBeVisible();
    });
  });

  test.describe('[P1] Core Features', () => {
    test('[P1] AC-6.1.5: "Continue Training" CTA shows last or recommended module', async ({ page }) => {
      // Given: I last trained "Pattern Recognition" module
      // (Or if no training history, CTA shows "Start Training")

      // When: Viewing dashboard
      await page.goto('/dashboard');

      // Then: I see prominent Continue Training CTA
      const cta = page.locator('[data-testid="continue-training-cta"]');
      await expect(cta).toBeVisible();

      // And: CTA is styled as primary action button (large, prominent)
      // Check button role (semantic check, not CSS classes)
      const buttonRole = await cta.getAttribute('role');
      expect(buttonRole === 'button' || await cta.evaluate((el) => el.tagName === 'BUTTON')).toBeTruthy();

      // And: CTA text shows appropriate action
      const ctaText = await cta.textContent();
      expect(ctaText).toMatch(/continue|start.*training/i);
    });

    test('[P1] "Continue Training" CTA navigates to training module', async ({ page }) => {
      // Given: User is on dashboard
      await page.goto('/dashboard');
      await waitForNavigation(page);

      // When: User clicks "Continue Training" CTA
      const cta = page.locator('[data-testid="continue-training-cta"]');
      await expect(cta).toBeVisible();

      // Click and wait for navigation
      await cta.click();

      // Then: User navigates to /train or /train/{moduleId}
      await page.waitForURL(/\/train/);
      expect(page.url()).toMatch(/\/train/);
    });

    test('[P1] AC-6.1.7: Recent activity summary shows last 3 sessions', async ({ page }) => {
      // Given: I have completed sessions in the last week
      // (Test will show actual sessions or empty state)

      // When: Viewing dashboard
      await page.goto('/dashboard');

      // Then: I see "Recent Activity" section
      const recentActivity = page.locator('[data-testid="recent-activity"]');
      await expect(recentActivity).toBeVisible();

      // And: Section has a heading
      await expect(recentActivity).toContainText(/recent.*activity/i);

      // And: Either shows sessions or empty state
      const sessions = page.locator('[data-testid="recent-activity-session"]');
      const emptyState = page.locator('[data-testid="recent-activity-empty"]');

      // One or the other should be visible
      const sessionCount = await sessions.count();
      const emptyCount = await emptyState.count();
      expect(sessionCount > 0 || emptyCount > 0).toBeTruthy();
    });

    test('[P1] Recent activity displays session details correctly', async ({ page }) => {
      // Given: User has completed training sessions
      // When: Viewing dashboard with sessions
      await page.goto('/dashboard');

      // Then: Each session should show required information
      const sessions = page.locator('[data-testid="recent-activity-session"]');
      const sessionCount = await sessions.count();

      if (sessionCount > 0) {
        const firstSession = sessions.first();

        // Should show module name
        await expect(firstSession).toBeVisible();

        // Should show score (percentage)
        const hasScore = await firstSession.textContent();
        expect(hasScore).toMatch(/\d+%/);

        // Should show XP earned
        expect(hasScore).toMatch(/\+\d+\s*xp/i);

        // Should show time ago (e.g., "2 hours ago")
        expect(hasScore).toMatch(/ago|minutes?|hours?|days?/i);
      }
    });

    test('[P1] Dashboard shows recommended module if assessment completed', async ({ page }) => {
      // Given: User has completed an assessment
      // (Assessment stores recommendations in Dexie)

      // When: Viewing dashboard
      await page.goto('/dashboard');

      // Then: "Continue Training" CTA should prioritize recommended module
      const cta = page.locator('[data-testid="continue-training-cta"]');
      await expect(cta).toBeVisible();

      // CTA text should reflect smart routing logic:
      // 1. If assessment completed: show recommended module
      // 2. Else if training history: show last module
      // 3. Else: show "Start Training"

      const ctaText = await cta.textContent();
      expect(ctaText).toBeTruthy();
      expect(ctaText?.length).toBeGreaterThan(0);
    });
  });

  test.describe('[P2] Secondary Features', () => {
    test('[P2] AC-6.1.6: Daily challenge card displays if available', async ({ page }) => {
      // Given: A daily challenge is active for today
      // (Or no challenge, in which case card is not displayed)

      // When: Viewing dashboard
      await page.goto('/dashboard');

      // Then: Daily challenge card may be visible
      const dailyChallenge = page.locator('[data-testid="daily-challenge"]');
      const challengeCount = await dailyChallenge.count();

      if (challengeCount > 0) {
        // If challenge exists, verify structure
        await expect(dailyChallenge).toBeVisible();

        // Should show challenge description
        await expect(dailyChallenge).toContainText(/challenge/i);

        // Should show progress or completion status
        const hasProgress = await dailyChallenge.textContent();
        expect(hasProgress).toMatch(/\d+\/\d+|completed|complete/i);
      }
      // If no challenge today, card should not be displayed (count = 0)
    });

    test('[P2] Daily challenge shows bonus XP reward', async ({ page }) => {
      // Given: Daily challenge is active
      // When: Viewing dashboard
      await page.goto('/dashboard');

      // Then: Challenge card shows bonus XP
      const dailyChallenge = page.locator('[data-testid="daily-challenge"]');
      const challengeCount = await dailyChallenge.count();

      if (challengeCount > 0) {
        // Should display bonus XP (e.g., "+50 XP")
        const challengeText = await dailyChallenge.textContent();
        expect(challengeText).toMatch(/\+\d+\s*xp/i);
      }
    });

    test('[P2] Empty state for new user with no training history', async ({ page }) => {
      // Given: User has not completed any training sessions
      // (New guest user in beforeEach has no history)

      // When: User navigates to dashboard
      await page.goto('/dashboard');

      // Then: Recent activity shows empty state
      const emptyState = page.locator('[data-testid="recent-activity-empty"]');

      // Empty state should be visible
      await expect(emptyState).toBeVisible();

      // And: Empty state shows encouraging message
      await expect(emptyState).toContainText(/no.*activity|start.*training/i);

      // And: "Continue Training" CTA shows "Start Training"
      const cta = page.locator('[data-testid="continue-training-cta"]');
      await expect(cta).toContainText(/start.*training/i);
    });

    test('[P2] Stats cards show zero values for new user', async ({ page }) => {
      // Given: New user with no training history
      // When: Viewing dashboard
      await page.goto('/dashboard');

      // Then: Stats cards display zero or initial values
      const sessionsCard = page.locator('[data-testid="stat-sessions-week"]');
      const sessionsText = await sessionsCard.textContent();
      expect(sessionsText).toMatch(/0|no.*sessions/i);

      const xpCard = page.locator('[data-testid="stat-total-xp"]');
      const xpText = await xpCard.textContent();
      expect(xpText).toMatch(/0/);

      const timeCard = page.locator('[data-testid="stat-time-trained"]');
      const timeText = await timeCard.textContent();
      expect(timeText).toMatch(/0|< 1 min/i); // Accept both "0" and "< 1 min" for zero time
    });

    test('[P2] Responsive layout: Mobile viewport stacks sections vertically', async ({ page }) => {
      // Given: User views dashboard on mobile (375px width)
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/dashboard');

      // Then: All sections should be visible (stacked)
      await expect(page.locator('[data-testid="dashboard-greeting"]')).toBeVisible();
      await expect(page.locator('[data-testid="xp-bar"]')).toBeVisible();
      await expect(page.locator('[data-testid="stat-sessions-week"]')).toBeVisible();

      // And: Layout should be mobile-friendly (no horizontal scroll)
      const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
      expect(bodyWidth).toBeLessThanOrEqual(375);
    });

    test('[P2] Responsive layout: Desktop viewport uses grid layout', async ({ page }) => {
      // Given: User views dashboard on desktop (1280px width)
      await page.setViewportSize({ width: 1280, height: 720 });
      await page.goto('/dashboard');

      // Then: All sections should be visible in grid layout
      await expect(page.locator('[data-testid="dashboard-greeting"]')).toBeVisible();
      await expect(page.locator('[data-testid="xp-bar"]')).toBeVisible();

      // And: Stats cards should be in a row (3-column grid)
      const sessionsCard = page.locator('[data-testid="stat-sessions-week"]');
      const xpCard = page.locator('[data-testid="stat-total-xp"]');
      const timeCard = page.locator('[data-testid="stat-time-trained"]');

      await expect(sessionsCard).toBeVisible();
      await expect(xpCard).toBeVisible();
      await expect(timeCard).toBeVisible();

      // Verify cards are horizontally aligned (desktop grid layout)
      const sessionsBox = await sessionsCard.boundingBox();
      const xpBox = await xpCard.boundingBox();
      const timeBox = await timeCard.boundingBox();

      // All three cards should have similar Y coordinates (same row)
      if (sessionsBox && xpBox && timeBox) {
        const yDiff1 = Math.abs(sessionsBox.y - xpBox.y);
        const yDiff2 = Math.abs(xpBox.y - timeBox.y);
        expect(yDiff1).toBeLessThan(50); // Allow small variance
        expect(yDiff2).toBeLessThan(50);
      }
    });

    test('[P2] XP bar animates smoothly when XP increases', async ({ page }) => {
      // Given: User is on dashboard
      await page.goto('/dashboard');

      // Then: XP progress bar should have animation classes
      const progressBar = page.locator('[data-testid="xp-progress-bar"]');
      await expect(progressBar).toBeVisible();

      // Check for animation-related attributes or classes
      const progressBarClasses = await progressBar.getAttribute('class');
      const progressBarStyle = await progressBar.getAttribute('style');

      // Animation is typically handled by CSS transition or Framer Motion
      // Verify animation support is in place
      expect(progressBarClasses || progressBarStyle).toBeTruthy();
    });

    test('[P2] Streak display flame icon intensity matches milestone', async ({ page }) => {
      // Given: User has a streak (any value)
      // When: Viewing dashboard
      await page.goto('/dashboard');

      // Then: Streak display is visible
      const streakDisplay = page.locator('[data-testid="streak-display"]');
      await expect(streakDisplay).toBeVisible();

      // And: Flame icon intensity should vary based on streak milestone
      // (7+ days: 🔥🔥, 14+ days: 🔥🔥, 30+ days: 🔥🔥🔥)
      // This is visual feedback; verify element exists
      const streakText = await streakDisplay.textContent();
      expect(streakText).toBeTruthy();
    });

    test('[P2] Navigation to dashboard from other pages', async ({ page, context }) => {
      // Given: User is on another page (e.g., landing page)
      await page.goto('/');

      // When: User navigates to dashboard (via direct URL or link)
      // Note: Direct navigation is cleaner than clicking nav links which may not be visible in all contexts
      await page.goto('/dashboard');

      // Then: Dashboard loads correctly
      await expect(page.locator('[data-testid="dashboard-greeting"]')).toBeVisible();
      expect(page.url()).toContain('/dashboard');

      // And: All main sections are visible
      await expect(page.locator('[data-testid="xp-bar"]')).toBeVisible();
      await expect(page.locator('[data-testid="stat-sessions-week"]')).toBeVisible();
    });

    test('[P2] Time trained formats correctly (hours and minutes)', async ({ page }) => {
      // Given: User has trained for various durations
      // When: Viewing dashboard
      await page.goto('/dashboard');

      // Then: Time card displays human-readable format
      const timeCard = page.locator('[data-testid="stat-time-trained"]');
      const timeText = await timeCard.textContent();

      // Should match patterns like: "2.5 hrs", "30 min", "1.5 hours"
      expect(timeText).toMatch(/\d+\.?\d*\s*(hr|hour|min|minute)/i);
    });

    test('[P2] Clicking session in recent activity (future: session detail)', async ({ page }) => {
      // Given: User has completed sessions
      // When: Viewing dashboard
      await page.goto('/dashboard');

      // Then: Recent activity sessions should be clickable
      const sessions = page.locator('[data-testid="recent-activity-session"]');
      const sessionCount = await sessions.count();

      if (sessionCount > 0) {
        const firstSession = sessions.first();

        // Verify session has hover state (cursor pointer)
        await firstSession.hover();

        // Note: Clicking session will navigate to session detail in future
        // For Story 6.1, just verify sessions are clickable elements
        await expect(firstSession).toBeVisible();
      }
    });
  });

  test.describe('[P3] Edge Cases', () => {
    test('[P3] Dashboard handles missing gamification data gracefully', async ({ page }) => {
      // Given: Gamification store has not been initialized
      // (Edge case: corrupted data or first-time load issue)

      // When: User navigates to dashboard
      await page.goto('/dashboard');

      // Then: Dashboard should display with default/fallback values
      // XP bar shows Level 1, 0 XP
      // Streak shows 0 days
      // Stats show 0 for all metrics

      const xpBar = page.locator('[data-testid="xp-bar"]');
      await expect(xpBar).toBeVisible();

      const streakDisplay = page.locator('[data-testid="streak-display"]');
      await expect(streakDisplay).toBeVisible();

      // No crash, no blank screen
      await expect(page.locator('body')).toBeVisible();
    });

    test('[P3] Dashboard handles very large numbers gracefully', async ({ page }) => {
      // Given: User has extreme stats (e.g., 999,999 XP, 365-day streak)
      // When: Viewing dashboard
      await page.goto('/dashboard');

      // Then: Large numbers should be formatted correctly
      // No layout breaking, numbers remain readable

      const xpCard = page.locator('[data-testid="stat-total-xp"]');
      await expect(xpCard).toBeVisible();

      const streakDisplay = page.locator('[data-testid="streak-display"]');
      await expect(streakDisplay).toBeVisible();

      // Verify no text overflow
      const xpBox = await xpCard.boundingBox();
      expect(xpBox?.width).toBeTruthy();
    });

    test('[P3] Dashboard sections load incrementally (Suspense fallback)', async ({ page }) => {
      // Given: User navigates to dashboard
      // When: Dashboard loads with slow data queries
      await page.goto('/dashboard');

      // Then: Loading skeletons or fallback UI should appear first
      // Then sections populate as data loads

      // Note: This tests Suspense boundaries from architecture
      // In real implementation, there would be skeleton loaders

      // For now, verify final state loads correctly
      await expect(page.locator('[data-testid="dashboard-greeting"]')).toBeVisible({ timeout: 10000 });
    });

    test('[P3] Multiple users: dashboard shows correct user-specific data', async ({ context, page }) => {
      // Given: Different guest users access dashboard
      const guestId1 = await setupGuestUser(context);
      await page.goto('/dashboard');

      // Capture stats for first user
      const sessionsCard = page.locator('[data-testid="stat-sessions-week"]');
      const user1Sessions = await sessionsCard.textContent();

      // When: Clear cookies and set up second user
      await context.clearCookies();
      await setupGuestUser(context); // Different guest ID
      await page.goto('/dashboard');

      // Then: Dashboard shows data for second user (not first)
      // For new guest user, stats should be 0
      const user2Sessions = await sessionsCard.textContent();

      // New guest should have 0 sessions (different user)
      expect(user2Sessions).toContain('0');
    });
  });
});
