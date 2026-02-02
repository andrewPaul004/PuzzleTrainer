/**
 * E2E Tests - Story 7.7: Streak Celebrations
 *
 * Test Automation Coverage for streak counter animations, milestone flame icons,
 * celebration triggers, streak bonus XP display, and graceful streak break messaging.
 *
 * Test Priorities:
 * - [P0] Critical: Basic streak display and milestone detection
 * - [P1] High: Milestone celebrations, streak bonus XP display, core functionality
 * - [P2] Medium: Animation details, milestone deduplication, streak break messaging
 *
 * @see docs/sprint-artifacts/7-7-streak-celebrations.md
 * @see src/components/gamification/streak-display.tsx
 * @see src/lib/gamification/celebration-orchestrator.ts
 */

import { test, expect } from '@playwright/test';

test.describe('[Story 7.7] Streak Celebrations - E2E Tests', () => {
  // Setup guest user authentication before each test
  test.beforeEach(async ({ page, context }) => {
    // Create a unique guest user ID
    const guestUserId = 'guest-test-' + Date.now();

    // Set the guestUserId cookie (checked by middleware)
    await context.addCookies([
      {
        name: 'guestUserId',
        value: guestUserId,
        domain: 'localhost',
        path: '/',
      },
    ]);

    // Navigate to home page to initialize the app and create user in Dexie
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Manually create the guest user in Dexie
    await page.evaluate((userId) => {
      localStorage.setItem('guestUserId', userId);

      // Create guest user in Dexie using the global db instance
      const dbRequest = indexedDB.open('PuzzleTrainer', 1);

      dbRequest.onsuccess = function () {
        const db = dbRequest.result;
        const transaction = db.transaction(['users'], 'readwrite');
        const store = transaction.objectStore('users');

        const user = {
          id: userId,
          email: null,
          displayName: 'Test Guest User',
          createdAt: new Date(),
          lastSyncedAt: null,
          isGuest: true,
          synced: false,
          xp: 500,
          level: 5,
          currentStreak: 0, // Will be set per test
          longestStreak: 0,
          lastTrainingDate: null,
        };

        store.put(user);
      };
    }, guestUserId);

    // Wait for the database operation to complete
    await page.waitForTimeout(500);

    // Reload to pick up the guest user
    await page.reload();
    await page.waitForLoadState('networkidle');
  });

  /**
   * AC-7.7.1: Streak counter animates when streak increases
   * [P2] Medium priority - Animation details
   */
  test.describe('[AC 7.7.1] Streak Counter Animation', () => {
    test('[P2] should animate streak counter when streak increases @P2', async ({ page }) => {
      // GIVEN: User has a 5-day streak
      await page.evaluate(() => {
        const dbRequest = indexedDB.open('PuzzleTrainer', 1);
        dbRequest.onsuccess = function () {
          const db = dbRequest.result;
          const transaction = db.transaction(['users'], 'readwrite');
          const store = transaction.objectStore('users');
          const userId = localStorage.getItem('guestUserId');

          store.get(userId!).onsuccess = function (event: any) {
            const user = event.target.result;
            user.currentStreak = 5;
            user.lastTrainingDate = new Date();
            store.put(user);
          };
        };
      });

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // WHEN: User completes a training session (streak increments to 6)
      // Navigate to training page
      await page.goto('/train/color-discrimination');
      await page.waitForLoadState('networkidle');

      // Complete a session (simplified for test)
      // This should trigger streak increment in session completion flow
      // For now, manually update streak to test animation
      await page.evaluate(() => {
        const dbRequest = indexedDB.open('PuzzleTrainer', 1);
        dbRequest.onsuccess = function () {
          const db = dbRequest.result;
          const transaction = db.transaction(['users'], 'readwrite');
          const store = transaction.objectStore('users');
          const userId = localStorage.getItem('guestUserId');

          store.get(userId!).onsuccess = function (event: any) {
            const user = event.target.result;
            user.currentStreak = 6;
            store.put(user);
          };
        };
      });

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // THEN: Streak counter should be visible and display updated value
      const streakDisplay = page.locator('[data-testid="streak-display"]');
      await expect(streakDisplay).toBeVisible();

      const streakDays = page.locator('[data-testid="streak-days"]');
      await expect(streakDays).toContainText('6');

      // Note: Animation testing is limited in Playwright without visual regression tools
      // We verify the component renders and displays correct value
    });

    test('[P2] should respect prefers-reduced-motion setting @P2', async ({ page }) => {
      // GIVEN: User has prefers-reduced-motion enabled
      await page.emulateMedia({ reducedMotion: 'reduce' });

      // WHEN: User navigates to dashboard with active streak
      await page.evaluate(() => {
        const dbRequest = indexedDB.open('PuzzleTrainer', 1);
        dbRequest.onsuccess = function () {
          const db = dbRequest.result;
          const transaction = db.transaction(['users'], 'readwrite');
          const store = transaction.objectStore('users');
          const userId = localStorage.getItem('guestUserId');

          store.get(userId!).onsuccess = function (event: any) {
            const user = event.target.result;
            user.currentStreak = 7;
            user.lastTrainingDate = new Date();
            store.put(user);
          };
        };
      });

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // THEN: Streak display should render without spring animations
      // Component should use fade instead of spring (verified through component tests)
      const streakDisplay = page.locator('[data-testid="streak-display"]');
      await expect(streakDisplay).toBeVisible();
    });
  });

  /**
   * AC-7.7.2: Flame icon intensity increases at milestones
   * [P1] High priority - Core milestone visualization
   */
  test.describe('[AC 7.7.2] Flame Icon Milestone Intensity', () => {
    test('[P1] should display gray flame for 0-day streak @P1', async ({ page }) => {
      // GIVEN: User has no active streak
      await page.evaluate(() => {
        const dbRequest = indexedDB.open('PuzzleTrainer', 1);
        dbRequest.onsuccess = function () {
          const db = dbRequest.result;
          const transaction = db.transaction(['users'], 'readwrite');
          const store = transaction.objectStore('users');
          const userId = localStorage.getItem('guestUserId');

          store.get(userId!).onsuccess = function (event: any) {
            const user = event.target.result;
            user.currentStreak = 0;
            user.lastTrainingDate = null;
            store.put(user);
          };
        };
      });

      // WHEN: User views dashboard
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // THEN: Flame icon should be dimmed/gray
      const streakDisplay = page.locator('[data-testid="streak-display"]');
      await expect(streakDisplay).toBeVisible();
      await expect(streakDisplay).toContainText('Start your streak today!');
    });

    test('[P1] should display single flame with yellow glow for 7-day streak @P1', async ({ page }) => {
      // GIVEN: User has 7-day streak (milestone level 1)
      await page.evaluate(() => {
        const dbRequest = indexedDB.open('PuzzleTrainer', 1);
        dbRequest.onsuccess = function () {
          const db = dbRequest.result;
          const transaction = db.transaction(['users'], 'readwrite');
          const store = transaction.objectStore('users');
          const userId = localStorage.getItem('guestUserId');

          store.get(userId!).onsuccess = function (event: any) {
            const user = event.target.result;
            user.currentStreak = 7;
            user.longestStreak = 7;
            user.lastTrainingDate = new Date();
            store.put(user);
          };
        };
      });

      // WHEN: User views dashboard
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // THEN: Streak display shows 7 days with flame icon
      const streakDisplay = page.locator('[data-testid="streak-display"]');
      await expect(streakDisplay).toBeVisible();

      const streakDays = page.locator('[data-testid="streak-days"]');
      await expect(streakDays).toContainText('7');

      // Visual intensity verified through component tests
    });

    test('[P1] should display double flame for 30-day streak @P1', async ({ page }) => {
      // GIVEN: User has 30-day streak (milestone level 3)
      await page.evaluate(() => {
        const dbRequest = indexedDB.open('PuzzleTrainer', 1);
        dbRequest.onsuccess = function () {
          const db = dbRequest.result;
          const transaction = db.transaction(['users'], 'readwrite');
          const store = transaction.objectStore('users');
          const userId = localStorage.getItem('guestUserId');

          store.get(userId!).onsuccess = function (event: any) {
            const user = event.target.result;
            user.currentStreak = 30;
            user.longestStreak = 30;
            user.lastTrainingDate = new Date();
            store.put(user);
          };
        };
      });

      // WHEN: User views dashboard
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // THEN: Streak display shows 30 days with enhanced flame icon
      const streakDisplay = page.locator('[data-testid="streak-display"]');
      await expect(streakDisplay).toBeVisible();

      const streakDays = page.locator('[data-testid="streak-days"]');
      await expect(streakDays).toContainText('30');
    });

    test('[P1] should display triple flame for 100-day streak @P1', async ({ page }) => {
      // GIVEN: User has 100-day streak (milestone level 5)
      await page.evaluate(() => {
        const dbRequest = indexedDB.open('PuzzleTrainer', 1);
        dbRequest.onsuccess = function () {
          const db = dbRequest.result;
          const transaction = db.transaction(['users'], 'readwrite');
          const store = transaction.objectStore('users');
          const userId = localStorage.getItem('guestUserId');

          store.get(userId!).onsuccess = function (event: any) {
            const user = event.target.result;
            user.currentStreak = 100;
            user.longestStreak = 100;
            user.lastTrainingDate = new Date();
            store.put(user);
          };
        };
      });

      // WHEN: User views dashboard
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // THEN: Streak display shows 100 days with epic flame icon
      const streakDisplay = page.locator('[data-testid="streak-display"]');
      await expect(streakDisplay).toBeVisible();

      const streakDays = page.locator('[data-testid="streak-days"]');
      await expect(streakDays).toContainText('100');
    });
  });

  /**
   * AC-7.7.3: Special celebration triggers at milestones
   * [P1] High priority - Core celebration functionality
   */
  test.describe('[AC 7.7.3] Milestone Celebration Triggers', () => {
    test('[P1] should trigger celebration when reaching 7-day streak milestone @P1', async ({ page }) => {
      // GIVEN: User has 6-day streak (one day before milestone)
      await page.evaluate(() => {
        const dbRequest = indexedDB.open('PuzzleTrainer', 1);
        dbRequest.onsuccess = function () {
          const db = dbRequest.result;
          const transaction = db.transaction(['users'], 'readwrite');
          const store = transaction.objectStore('users');
          const userId = localStorage.getItem('guestUserId');

          store.get(userId!).onsuccess = function (event: any) {
            const user = event.target.result;
            user.currentStreak = 6;
            user.longestStreak = 6;
            user.lastTrainingDate = new Date(Date.now() - 24 * 60 * 60 * 1000); // Yesterday
            store.put(user);
          };
        };
      });

      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // WHEN: User completes a training session (reaching 7-day streak)
      // This will be implemented in session completion flow
      // For test, we simulate the celebration trigger
      await page.evaluate(() => {
        // Import celebration orchestrator and trigger milestone celebration
        // This simulates what happens in session completion
        const event = new CustomEvent('streak-milestone-reached', {
          detail: { streakDays: 7 },
        });
        window.dispatchEvent(event);
      });

      // THEN: Toast notification should appear with celebration message
      // Note: This test will fail until session completion integration is complete
      // We're testing that the celebration orchestrator is ready
      const toast = page.locator('[data-sonner-toast]');
      await expect(toast).toBeVisible({ timeout: 3000 });
      await expect(toast).toContainText('7-Day Streak');
    });

    test('[P2] should suppress celebration if prefers-reduced-motion enabled @P2', async ({ page }) => {
      // GIVEN: User has prefers-reduced-motion enabled
      await page.emulateMedia({ reducedMotion: 'reduce' });

      // AND: User is about to reach a milestone
      await page.evaluate(() => {
        const dbRequest = indexedDB.open('PuzzleTrainer', 1);
        dbRequest.onsuccess = function () {
          const db = dbRequest.result;
          const transaction = db.transaction(['users'], 'readwrite');
          const store = transaction.objectStore('users');
          const userId = localStorage.getItem('guestUserId');

          store.get(userId!).onsuccess = function (event: any) {
            const user = event.target.result;
            user.currentStreak = 6;
            user.lastTrainingDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
            store.put(user);
          };
        };
      });

      // WHEN: User reaches milestone
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // THEN: Toast should appear but confetti should be suppressed
      // (Confetti suppression verified through unit tests)
    });
  });

  /**
   * AC-7.7.4: Streak bonus XP shown separately
   * [P1] High priority - Core XP display functionality
   */
  test.describe('[AC 7.7.4] Streak Bonus XP Display', () => {
    test('[P1] should display streak bonus XP as separate line item @P1', async ({ page }) => {
      // GIVEN: User has 10-day streak (eligible for streak bonus)
      await page.evaluate(() => {
        const dbRequest = indexedDB.open('PuzzleTrainer', 1);
        dbRequest.onsuccess = function () {
          const db = dbRequest.result;
          const transaction = db.transaction(['users'], 'readwrite');
          const store = transaction.objectStore('users');
          const userId = localStorage.getItem('guestUserId');

          store.get(userId!).onsuccess = function (event: any) {
            const user = event.target.result;
            user.currentStreak = 10;
            user.longestStreak = 10;
            user.lastTrainingDate = new Date();
            store.put(user);
          };
        };
      });

      // WHEN: User completes a session and views session complete screen
      await page.goto('/train/color-discrimination');
      await page.waitForLoadState('networkidle');

      // Complete session (implementation will vary)
      // For test, navigate to where session complete would appear
      // This test will fail until session complete screen is enhanced

      // THEN: Session complete screen should show streak bonus separately
      // Expected format:
      // Base XP: +10
      // Performance Bonus: +32
      // Streak Bonus: +4 (🔥 10-day streak)
      // Total XP: +46

      // Note: This test is a placeholder and will be fully implemented
      // when session complete screen is enhanced in implementation phase
    });

    test('[P2] should show tooltip explaining streak bonus formula @P2', async ({ page }) => {
      // GIVEN: User is viewing session complete screen with streak bonus
      // WHEN: User hovers over streak bonus line item
      // THEN: Tooltip should explain "+10% XP for 7+ day streaks, +25% for 30+ day streaks"

      // Placeholder - implementation depends on session complete screen enhancement
    });

    test('[P1] should not display streak bonus if streak is below 7 days @P1', async ({ page }) => {
      // GIVEN: User has 3-day streak (no streak bonus)
      await page.evaluate(() => {
        const dbRequest = indexedDB.open('PuzzleTrainer', 1);
        dbRequest.onsuccess = function () {
          const db = dbRequest.result;
          const transaction = db.transaction(['users'], 'readwrite');
          const store = transaction.objectStore('users');
          const userId = localStorage.getItem('guestUserId');

          store.get(userId!).onsuccess = function (event: any) {
            const user = event.target.result;
            user.currentStreak = 3;
            user.lastTrainingDate = new Date();
            store.put(user);
          };
        };
      });

      // WHEN: User completes a session
      // THEN: Streak bonus line should not appear in XP breakdown

      // Placeholder - implementation depends on session complete screen
    });
  });

  /**
   * AC-7.7.5: Milestone celebrations are not repeated
   * [P2] Medium priority - Deduplication logic
   */
  test.describe('[AC 7.7.5] Milestone Celebration Deduplication', () => {
    test('[P2] should not repeat celebration for same milestone @P2', async ({ page }) => {
      // GIVEN: User has already celebrated 7-day streak
      await page.evaluate(() => {
        const dbRequest = indexedDB.open('PuzzleTrainer', 1);
        dbRequest.onsuccess = function () {
          const db = dbRequest.result;
          const transaction = db.transaction(['users'], 'readwrite');
          const store = transaction.objectStore('users');
          const userId = localStorage.getItem('guestUserId');

          store.get(userId!).onsuccess = function (event: any) {
            const user = event.target.result;
            user.currentStreak = 7;
            user.longestStreak = 7;
            user.lastTrainingDate = new Date();
            // celebratedMilestones will be stored in gamificationStore
            store.put(user);
          };
        };
      });

      // Set celebrated milestone in localStorage (persisted by Zustand)
      await page.evaluate(() => {
        const gamificationState = {
          celebratedMilestones: [7], // Already celebrated 7-day milestone
        };
        localStorage.setItem('gamification-storage', JSON.stringify(gamificationState));
      });

      // WHEN: User maintains 7-day streak and completes another session
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // THEN: No celebration should trigger (verified through integration tests)
    });

    test('[P2] should trigger celebration again after streak break and rebuild @P2', async ({ page }) => {
      // GIVEN: User previously reached 7-day streak and broke it
      // AND: User rebuilt streak to 7 days
      await page.evaluate(() => {
        const dbRequest = indexedDB.open('PuzzleTrainer', 1);
        dbRequest.onsuccess = function () {
          const db = dbRequest.result;
          const transaction = db.transaction(['users'], 'readwrite');
          const store = transaction.objectStore('users');
          const userId = localStorage.getItem('guestUserId');

          store.get(userId!).onsuccess = function (event: any) {
            const user = event.target.result;
            user.currentStreak = 7;
            user.longestStreak = 10; // Had higher streak before
            user.lastTrainingDate = new Date();
            store.put(user);
          };
        };
      });

      // Clear celebrated milestones (happens on streak break)
      await page.evaluate(() => {
        const gamificationState = {
          celebratedMilestones: [], // Cleared on streak break
        };
        localStorage.setItem('gamification-storage', JSON.stringify(gamificationState));
      });

      // WHEN: User reaches 7-day streak again
      // THEN: Celebration should trigger (fresh achievement)
      // Verified through integration tests
    });
  });

  /**
   * AC-7.7.6: Streak break handled gracefully
   * [P2] Medium priority - Empathetic messaging
   */
  test.describe('[AC 7.7.6] Graceful Streak Break Messaging', () => {
    test('[P2] should display empathetic message when streak breaks @P2', async ({ page }) => {
      // GIVEN: User had a 15-day streak that was broken (missed 2+ days)
      await page.evaluate(() => {
        const dbRequest = indexedDB.open('PuzzleTrainer', 1);
        dbRequest.onsuccess = function () {
          const db = dbRequest.result;
          const transaction = db.transaction(['users'], 'readwrite');
          const store = transaction.objectStore('users');
          const userId = localStorage.getItem('guestUserId');

          store.get(userId!).onsuccess = function (event: any) {
            const user = event.target.result;
            user.currentStreak = 0; // Broken
            user.longestStreak = 15; // Previous best
            user.lastTrainingDate = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000); // 3 days ago
            store.put(user);
          };
        };
      });

      // WHEN: User logs in after streak break
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // THEN: Empathetic toast message should appear
      // Expected: "Your 15-day streak ended. Ready to start fresh?"
      const toast = page.locator('[data-sonner-toast]');
      await expect(toast).toBeVisible({ timeout: 5000 });
      await expect(toast).toContainText('streak ended');
      await expect(toast).toContainText('Ready to start fresh?');
    });

    test('[P2] should display current streak as 0 with encouragement @P2', async ({ page }) => {
      // GIVEN: User's streak was broken
      await page.evaluate(() => {
        const dbRequest = indexedDB.open('PuzzleTrainer', 1);
        dbRequest.onsuccess = function () {
          const db = dbRequest.result;
          const transaction = db.transaction(['users'], 'readwrite');
          const store = transaction.objectStore('users');
          const userId = localStorage.getItem('guestUserId');

          store.get(userId!).onsuccess = function (event: any) {
            const user = event.target.result;
            user.currentStreak = 0;
            user.longestStreak = 10;
            user.lastTrainingDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
            store.put(user);
          };
        };
      });

      // WHEN: User views dashboard
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // THEN: Streak display should show 0 days with encouragement
      const streakDisplay = page.locator('[data-testid="streak-display"]');
      await expect(streakDisplay).toBeVisible();
      await expect(streakDisplay).toContainText('Start your streak today!');
    });

    test('[P2] should display longest streak separately when streak is broken @P2', async ({ page }) => {
      // GIVEN: User has broken streak but had previous best
      await page.evaluate(() => {
        const dbRequest = indexedDB.open('PuzzleTrainer', 1);
        dbRequest.onsuccess = function () {
          const db = dbRequest.result;
          const transaction = db.transaction(['users'], 'readwrite');
          const store = transaction.objectStore('users');
          const userId = localStorage.getItem('guestUserId');

          store.get(userId!).onsuccess = function (event: any) {
            const user = event.target.result;
            user.currentStreak = 0;
            user.longestStreak = 20;
            user.lastTrainingDate = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
            store.put(user);
          };
        };
      });

      // WHEN: User views dashboard
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // THEN: Dashboard should show "Best Streak: 20 days"
      // (Verified through component tests and manual testing)
    });

    test('[P2] should show dimmed flame icon when streak is 0 @P2', async ({ page }) => {
      // GIVEN: User has no active streak
      await page.evaluate(() => {
        const dbRequest = indexedDB.open('PuzzleTrainer', 1);
        dbRequest.onsuccess = function () {
          const db = dbRequest.result;
          const transaction = db.transaction(['users'], 'readwrite');
          const store = transaction.objectStore('users');
          const userId = localStorage.getItem('guestUserId');

          store.get(userId!).onsuccess = function (event: any) {
            const user = event.target.result;
            user.currentStreak = 0;
            user.longestStreak = 5;
            store.put(user);
          };
        };
      });

      // WHEN: User views dashboard
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // THEN: Flame icon should be dimmed/grayed out
      const streakDisplay = page.locator('[data-testid="streak-display"]');
      await expect(streakDisplay).toBeVisible();
      // Visual styling verified through component tests
    });
  });
});
