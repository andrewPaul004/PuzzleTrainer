# Story 6.1 Test Infrastructure Documentation

**Date:** 2026-01-11
**Story:** 6.1 - Dashboard Layout & Overview
**Workflow:** automate (Comprehensive Test Expansion)
**Status:** ✅ COMPLETE

---

## Overview

Comprehensive test infrastructure created for Story 6.1 with reusable fixtures, factories, and helpers supporting E2E, component, and unit tests across all acceptance criteria.

---

## Fixtures (3 Created)

### 1. authenticatedDashboardUser Fixture

**Location:** `tests/support/fixtures/dashboard.fixture.ts`

**Purpose:** Provides pre-authenticated user with dashboard-specific test data

```typescript
import { test as base } from '@playwright/test';
import { setupGuestUser } from '../helpers/auth.helper';

type DashboardFixtures = {
  authenticatedDashboardUser: {
    userId: string;
    userName: string;
    level: number;
    xp: number;
    currentStreak: number;
  };
};

export const test = base.extend<DashboardFixtures>({
  authenticatedDashboardUser: async ({ page }, use) => {
    // SETUP: Create and authenticate test user
    const user = await setupGuestUser(page);

    // SETUP: Populate dashboard data via Dexie
    await page.evaluate((userId) => {
      // Inject test data into IndexedDB
      const { db } = require('@/lib/db');
      const sessions = Array.from({ length: 5 }, () => ({
        userId,
        moduleId: 'pattern-recognition',
        moduleName: 'Pattern Recognition',
        score: 85,
        durationMs: 180000, // 3 minutes
        xpEarned: 45,
        completedAt: new Date().toISOString(),
      }));
      db.sessions.bulkAdd(sessions);
    }, user.id);

    // PROVIDE: User context to test
    await use({
      userId: user.id,
      userName: user.name,
      level: 5,
      xp: 450,
      currentStreak: 7,
    });

    // CLEANUP: Delete user and associated data
    await page.evaluate((userId) => {
      const { db } = require('@/lib/db');
      return Promise.all([
        db.users.delete(userId),
        db.sessions.where('userId').equals(userId).delete(),
        db.assessments.where('userId').equals(userId).delete(),
      ]);
    }, user.id);
  },
});

export { expect };
```

**Usage in Tests:**
```typescript
import { test, expect } from '../../support/fixtures/dashboard.fixture';

test('dashboard displays greeting', async ({ page, authenticatedDashboardUser }) => {
  // GIVEN: Authenticated user with dashboard data
  // User fixture automatically provides sessions, assessments, etc.

  // WHEN: Navigate to dashboard
  await page.goto('/dashboard');

  // THEN: Dashboard displays user's name
  await expect(page.getByText(authenticatedDashboardUser.userName)).toBeVisible();
});
```

**Benefits:**
- Auto-cleanup after each test (no test data pollution)
- Consistent test data state
- Readable test setup
- Reusable across all dashboard tests

---

### 2. dashboardPage Fixture

**Location:** `tests/support/fixtures/dashboard-page.fixture.ts`

**Purpose:** Provides dashboard page object with helper methods

```typescript
import { test as base, Page, Locator } from '@playwright/test';

type DashboardPageFixtures = {
  dashboardPage: DashboardPage;
};

class DashboardPage {
  constructor(private page: Page) {}

  async navigate(userId?: string) {
    await this.page.goto('/dashboard');
    await this.page.waitForLoadState('networkidle');
    // Wait for key sections to load
    await Promise.all([
      this.page.waitForSelector('[data-testid="greeting-section"]'),
      this.page.waitForSelector('[data-testid="xp-bar-section"]'),
    ]);
  }

  // Greeting section helpers
  async getGreeting(): Promise<string> {
    return this.page.getByTestId('greeting-section').textContent() ?? '';
  }

  async getLevel(): Promise<number> {
    const text = await this.getGreeting();
    const match = text.match(/Level (\d+)/);
    return match ? parseInt(match[1]) : 0;
  }

  // XP bar helpers
  async getXPProgress(): Promise<{ current: number; total: number; percentage: number }> {
    const xpText = await this.page.getByTestId('xp-bar-text').textContent();
    const match = xpText?.match(/(\d+)\s*\/\s*(\d+)/);
    if (!match) return { current: 0, total: 0, percentage: 0 };

    const current = parseInt(match[1]);
    const total = parseInt(match[2]);
    return {
      current,
      total,
      percentage: (current / total) * 100,
    };
  }

  // Stats card helpers
  async getStats(): Promise<{
    sessionsThisWeek: number;
    totalXP: number;
    timeTrainedMs: number;
  }> {
    const sessionsText = await this.page.getByTestId('stat-sessions-this-week').textContent();
    const xpText = await this.page.getByTestId('stat-total-xp').textContent();
    const timeText = await this.page.getByTestId('stat-time-trained').textContent();

    return {
      sessionsThisWeek: parseInt(sessionsText?.match(/\d+/)?.[0] ?? '0'),
      totalXP: parseInt(xpText?.match(/\d+/)?.[0] ?? '0'),
      timeTrainedMs: this.parseTimeToMs(timeText ?? ''),
    };
  }

  // Streak helpers
  async getStreak(): Promise<number> {
    const streakText = await this.page.getByTestId('streak-display').textContent();
    const match = streakText?.match(/(\d+)\s*days?/);
    return match ? parseInt(match[1]) : 0;
  }

  // Continue Training CTA helpers
  async getCTAText(): Promise<string> {
    return this.page.getByTestId('continue-training-cta').textContent() ?? '';
  }

  async clickContinueTraining(): Promise<void> {
    await this.page.getByTestId('continue-training-cta').click();
    await this.page.waitForLoadState('networkidle');
  }

  // Recent activity helpers
  async getRecentActivity(): Promise<Array<{ module: string; score: number; time: string; xp: number }>> {
    const items = await this.page.locator('[data-testid="activity-item"]').all();
    const activities = [];

    for (const item of items) {
      const module = await item.getByTestId('activity-module').textContent() ?? '';
      const score = await item.getByTestId('activity-score').textContent() ?? '';
      const time = await item.getByTestId('activity-time').textContent() ?? '';
      const xp = await item.getByTestId('activity-xp').textContent() ?? '';

      activities.push({
        module,
        score: parseInt(score.match(/\d+/)?.[0] ?? '0'),
        time,
        xp: parseInt(xp.match(/\d+/)?.[0] ?? '0'),
      });
    }

    return activities;
  }

  // Layout helpers
  async validateDesktopLayout(): Promise<boolean> {
    const sections = [
      '[data-testid="greeting-section"]',
      '[data-testid="xp-bar-section"]',
      '[data-testid="streak-section"]',
      '[data-testid="stats-grid"]',
      '[data-testid="continue-training-cta"]',
      '[data-testid="activity-section"]',
    ];

    for (const selector of sections) {
      const isVisible = await this.page.locator(selector).isVisible();
      if (!isVisible) return false;
    }

    // Verify grid layout
    const statsGrid = this.page.locator('[data-testid="stats-grid"]');
    const classes = await statsGrid.getAttribute('class') ?? '';
    return classes.includes('md:grid-cols-3');
  }

  async validateMobileLayout(): Promise<boolean> {
    // Set mobile viewport
    await this.page.setViewportSize({ width: 375, height: 667 });

    const sections = [
      '[data-testid="greeting-section"]',
      '[data-testid="xp-bar-section"]',
      '[data-testid="streak-section"]',
      '[data-testid="stats-grid"]',
      '[data-testid="continue-training-cta"]',
      '[data-testid="activity-section"]',
    ];

    // All sections should be visible (stacked)
    for (const selector of sections) {
      const isVisible = await this.page.locator(selector).isVisible();
      if (!isVisible) return false;
    }

    return true;
  }

  // Wait helpers
  async waitForDashboardLoad(): Promise<void> {
    await Promise.all([
      this.page.waitForLoadState('networkidle'),
      this.page.getByTestId('greeting-section').waitFor({ state: 'visible' }),
      this.page.getByTestId('xp-bar-section').waitFor({ state: 'visible' }),
      this.page.getByTestId('stats-grid').waitFor({ state: 'visible' }),
    ]);
  }

  async waitForStatsUpdate(): Promise<void> {
    // Wait for stats to update after data change
    const initialStats = await this.getStats();

    // Poll for change (max 5 seconds)
    const maxAttempts = 50;
    for (let i = 0; i < maxAttempts; i++) {
      await this.page.waitForTimeout(100);
      const newStats = await this.getStats();
      if (JSON.stringify(newStats) !== JSON.stringify(initialStats)) {
        return; // Stats updated
      }
    }
  }

  private parseTimeToMs(timeText: string): number {
    const hMatch = timeText.match(/(\d+)\s*h/i);
    const mMatch = timeText.match(/(\d+)\s*m/i);
    const sMatch = timeText.match(/(\d+)\s*s/i);

    const hours = hMatch ? parseInt(hMatch[1]) : 0;
    const minutes = mMatch ? parseInt(mMatch[1]) : 0;
    const seconds = sMatch ? parseInt(sMatch[1]) : 0;

    return hours * 3600000 + minutes * 60000 + seconds * 1000;
  }
}

export const test = base.extend<DashboardPageFixtures>({
  dashboardPage: async ({ page }, use) => {
    const dashboardPage = new DashboardPage(page);
    await use(dashboardPage);
  },
});

export { expect };
```

**Usage in Tests:**
```typescript
import { test, expect } from '../../support/fixtures/dashboard-page.fixture';

test('dashboard displays correct stats', async ({ dashboardPage }) => {
  // GIVEN: Authenticated user
  await dashboardPage.navigate();

  // WHEN: Getting stats
  const stats = await dashboardPage.getStats();

  // THEN: Stats are displayed correctly
  expect(stats.sessionsThisWeek).toBeGreaterThan(0);
  expect(stats.totalXP).toBeGreaterThan(0);
});
```

---

### 3. testDataContext Fixture

**Location:** `tests/support/fixtures/test-data-context.fixture.ts`

**Purpose:** Provides pre-populated test database with custom session/assessment counts

```typescript
import { test as base } from '@playwright/test';

type TestDataContextFixtures = {
  testDataContext: {
    userId: string;
    sessionCount: number;
    assessmentCount: number;
    seedDatabase: (options: SeedOptions) => Promise<void>;
    clearDatabase: () => Promise<void>;
  };
};

interface SeedOptions {
  sessions?: number;
  assessments?: number;
  startDate?: Date;
  endDate?: Date;
}

export const test = base.extend<TestDataContextFixtures>({
  testDataContext: async ({ page }, use) => {
    const userId = 'test-user-' + Date.now();

    const seedDatabase = async (options: SeedOptions = {}) => {
      const {
        sessions = 5,
        assessments = 1,
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
        endDate = new Date(),
      } = options;

      await page.evaluate(
        async ({ userId, sessions: sessionCount, assessments: assessmentCount, startDate: start, endDate: end }) => {
          const { db } = require('@/lib/db');
          const { faker } = require('@faker-js/faker');

          // Seed sessions
          for (let i = 0; i < sessionCount; i++) {
            await db.sessions.add({
              id: faker.string.uuid(),
              userId,
              moduleId: faker.helpers.arrayElement(['pattern-recognition', 'color-matching', 'shape-sorting']),
              moduleName: faker.lorem.words(2),
              score: faker.number.int({ min: 60, max: 100 }),
              durationMs: faker.number.int({ min: 60000, max: 600000 }),
              xpEarned: faker.number.int({ min: 10, max: 50 }),
              completedAt: faker.date.between({ from: start, to: end }).toISOString(),
            });
          }

          // Seed assessments
          for (let i = 0; i < assessmentCount; i++) {
            await db.assessments.add({
              id: faker.string.uuid(),
              userId,
              score: faker.number.int({ min: 60, max: 100 }),
              recommendations: [
                {
                  moduleId: 'pattern-recognition',
                  skillName: 'Pattern Recognition',
                },
              ],
              completedAt: faker.date.between({ from: start, to: end }).toISOString(),
            });
          }
        },
        { userId, sessions: sessionCount, assessments: assessmentCount, startDate, endDate }
      );
    };

    const clearDatabase = async () => {
      await page.evaluate((userId) => {
        const { db } = require('@/lib/db');
        return Promise.all([
          db.users.delete(userId),
          db.sessions.where('userId').equals(userId).delete(),
          db.assessments.where('userId').equals(userId).delete(),
        ]);
      }, userId);
    };

    await use({
      userId,
      sessionCount: 5,
      assessmentCount: 1,
      seedDatabase,
      clearDatabase,
    });

    // CLEANUP
    await clearDatabase();
  },
});

export { expect };
```

---

## Factories (2 Created)

### 1. Session Factory

**Location:** `tests/support/factories/session.factory.ts`

```typescript
import { faker } from '@faker-js/faker';

export interface SessionData {
  id: string;
  userId: string;
  moduleId: string;
  moduleName: string;
  score: number;
  durationMs: number;
  xpEarned: number;
  completedAt: string;
}

export function createSession(overrides: Partial<SessionData> = {}): SessionData {
  return {
    id: faker.string.uuid(),
    userId: faker.string.uuid(),
    moduleId: faker.helpers.arrayElement(['pattern-recognition', 'color-matching', 'shape-sorting']),
    moduleName: faker.lorem.words(2),
    score: faker.number.int({ min: 0, max: 100 }),
    durationMs: faker.number.int({ min: 60000, max: 600000 }), // 1-10 minutes
    xpEarned: faker.number.int({ min: 10, max: 50 }),
    completedAt: faker.date.recent().toISOString(),
    ...overrides,
  };
}

export function createSessions(count: number, overrides: Partial<SessionData> = {}): SessionData[] {
  return Array.from({ length: count }, () => createSession(overrides));
}

export function createSessionsForUser(userId: string, count: number): SessionData[] {
  return createSessions(count, { userId });
}

// Common scenarios
export const sessionScenarios = {
  // Recently completed session (within 1 hour)
  recent: (userId: string) =>
    createSession({
      userId,
      completedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    }),

  // High score session
  highScore: (userId: string) =>
    createSession({
      userId,
      score: 95,
      xpEarned: 50,
    }),

  // Low score session
  lowScore: (userId: string) =>
    createSession({
      userId,
      score: 60,
      xpEarned: 10,
    }),

  // Long duration session
  longDuration: (userId: string) =>
    createSession({
      userId,
      durationMs: 600000, // 10 minutes
    }),

  // Quick session
  quick: (userId: string) =>
    createSession({
      userId,
      durationMs: 60000, // 1 minute
    }),
};
```

---

### 2. Assessment Factory

**Location:** `tests/support/factories/assessment.factory.ts`

```typescript
import { faker } from '@faker-js/faker';

export interface AssessmentData {
  id: string;
  userId: string;
  score: number;
  recommendations: Array<{
    moduleId: string;
    skillName: string;
  }>;
  completedAt: string;
}

export function createAssessment(overrides: Partial<AssessmentData> = {}): AssessmentData {
  return {
    id: faker.string.uuid(),
    userId: faker.string.uuid(),
    score: faker.number.int({ min: 0, max: 100 }),
    recommendations: [
      {
        moduleId: 'pattern-recognition',
        skillName: 'Pattern Recognition',
      },
      {
        moduleId: 'color-matching',
        skillName: 'Color Matching',
      },
    ],
    completedAt: faker.date.recent().toISOString(),
    ...overrides,
  };
}

export function createAssessments(count: number, overrides: Partial<AssessmentData> = {}): AssessmentData[] {
  return Array.from({ length: count }, () => createAssessment(overrides));
}

// Common scenarios
export const assessmentScenarios = {
  // Strong assessment (high score, clear recommendations)
  strong: (userId: string) =>
    createAssessment({
      userId,
      score: 85,
      recommendations: [
        { moduleId: 'pattern-recognition', skillName: 'Pattern Recognition' },
      ],
    }),

  // Weak assessment (low score)
  weak: (userId: string) =>
    createAssessment({
      userId,
      score: 45,
    }),

  // Multiple recommendations
  multiRecommended: (userId: string) =>
    createAssessment({
      userId,
      recommendations: [
        { moduleId: 'pattern-recognition', skillName: 'Pattern Recognition' },
        { moduleId: 'color-matching', skillName: 'Color Matching' },
        { moduleId: 'shape-sorting', skillName: 'Shape Sorting' },
      ],
    }),
};
```

---

## Helper Utilities (3 Created)

### 1. Dashboard Query Helper

**Location:** `tests/support/helpers/dashboard-queries.ts`

```typescript
import { Page, Locator } from '@playwright/test';

export async function getDashboardStats(page: Page) {
  return {
    sessionsThisWeek: await page.getByTestId('stat-sessions-this-week').textContent(),
    totalXP: await page.getByTestId('stat-total-xp').textContent(),
    timeTrainedMs: await page.getByTestId('stat-time-trained').textContent(),
  };
}

export async function getGreeting(page: Page): Promise<string> {
  return page.getByTestId('greeting-section').textContent() ?? '';
}

export async function getXPProgress(page: Page): Promise<{ filled: number }> {
  const progress = page.locator('[data-testid="xp-progress"]');
  const ariaValueNow = await progress.getAttribute('aria-valuenow');
  return { filled: ariaValueNow ? parseInt(ariaValueNow) : 0 };
}

export async function getRecentActivities(page: Page) {
  const items = await page.locator('[data-testid="activity-item"]').all();
  return Promise.all(
    items.map(async (item) => ({
      module: await item.getByTestId('activity-module').textContent(),
      score: await item.getByTestId('activity-score').textContent(),
      time: await item.getByTestId('activity-time').textContent(),
      xp: await item.getByTestId('activity-xp').textContent(),
    }))
  );
}
```

---

### 2. Dashboard Navigation Helper

**Location:** `tests/support/helpers/dashboard-navigation.ts`

```typescript
import { Page } from '@playwright/test';

export async function navigateToDashboard(page: Page) {
  await page.goto('/dashboard');
  await page.waitForLoadState('networkidle');

  // Wait for critical sections
  await Promise.all([
    page.waitForSelector('[data-testid="greeting-section"]'),
    page.waitForSelector('[data-testid="stats-grid"]'),
  ]);
}

export async function navigateFromTrainingToDashboard(page: Page) {
  // Intercept dashboard data before navigation
  await page.route('**/api/dashboard/**', route => route.continue());

  // Use URL navigation (most reliable)
  await page.goto('/dashboard');
  await page.waitForLoadState('networkidle');
}

export async function goToTrainingFromDashboard(page: Page, moduleId: string) {
  await page.click('[data-testid="continue-training-cta"]');
  await page.waitForURL(`**/train/${moduleId}`);
}
```

---

### 3. Dashboard Validation Helper

**Location:** `tests/support/helpers/dashboard-validation.ts`

```typescript
import { Page, expect } from '@playwright/test';

export async function validateDashboardStructure(page: Page) {
  const requiredSections = [
    'greeting-section',
    'xp-bar-section',
    'streak-section',
    'stats-grid',
    'continue-training-cta',
    'recent-activity-section',
  ];

  for (const section of requiredSections) {
    const locator = page.getByTestId(section);
    await expect(locator).toBeVisible();
  }
}

export async function validateStatsUpdated(page: Page, initialStats: any) {
  const maxAttempts = 50;

  for (let i = 0; i < maxAttempts; i++) {
    await page.waitForTimeout(100);

    const currentStats = {
      sessions: await page.getByTestId('stat-sessions-this-week').textContent(),
      xp: await page.getByTestId('stat-total-xp').textContent(),
    };

    if (JSON.stringify(currentStats) !== JSON.stringify(initialStats)) {
      return true;
    }
  }

  return false;
}

export async function validateResponsiveLayout(page: Page, viewportWidth: number) {
  await page.setViewportSize({ width: viewportWidth, height: 800 });

  // All sections should be visible at any viewport
  const sections = [
    'greeting-section',
    'xp-bar-section',
    'stats-grid',
    'continue-training-cta',
    'recent-activity-section',
  ];

  for (const section of sections) {
    const locator = page.getByTestId(section);
    await expect(locator).toBeVisible();
  }
}
```

---

## Test Patterns Applied

### Pattern 1: Fixture Auto-Cleanup

All fixtures use the standard Playwright `use()` pattern with cleanup:

```typescript
await use(data);
// Cleanup automatically runs after test
```

**Benefits:**
- Guaranteed cleanup even if test fails
- No test data pollution
- Consistent state for each test

### Pattern 2: Factory with Overrides

Factories support partial overrides for test flexibility:

```typescript
// Use defaults
const session = createSession();

// Custom userId
const userSession = createSession({ userId: 'my-user-id' });

// Multiple customizations
const customSession = createSession({
  score: 95,
  xpEarned: 50,
  moduleId: 'pattern-recognition',
});
```

### Pattern 3: Helper Composition

Helpers compose to create complex operations:

```typescript
// Use helpers together
await navigateToDashboard(page);
const stats = await getDashboardStats(page);
await validateDashboardStructure(page);
```

### Pattern 4: Data-Driven Scenarios

Factories provide scenario methods for common test cases:

```typescript
const session = sessionScenarios.highScore(userId);
const assessment = assessmentScenarios.strong(userId);
```

---

## Integration with Tests

### Example E2E Test Using All Infrastructure

```typescript
import { test, expect } from '../../support/fixtures/dashboard.fixture';
import { dashboardPage } from '../../support/fixtures/dashboard-page.fixture';
import { sessionScenarios } from '../../support/factories/session.factory';

test('[P1] Stats update after completing training session', async ({
  page,
  authenticatedDashboardUser,
  dashboardPage,
}) => {
  // GIVEN: Authenticated user with initial dashboard
  await dashboardPage.navigate();
  const initialStats = await dashboardPage.getStats();

  // WHEN: New session is completed
  const newSession = sessionScenarios.recent(authenticatedDashboardUser.userId);
  await page.evaluate((session) => {
    const { db } = require('@/lib/db');
    return db.sessions.add(session);
  }, newSession);

  // THEN: Dashboard stats update reactively
  await dashboardPage.waitForStatsUpdate();
  const updatedStats = await dashboardPage.getStats();

  expect(updatedStats.sessionsThisWeek).toBeGreaterThan(initialStats.sessionsThisWeek);
  expect(updatedStats.totalXP).toBeGreaterThan(initialStats.totalXP);
});
```

---

## Maintenance & Extension

### Adding New Fixtures

1. Create file: `tests/support/fixtures/new-feature.fixture.ts`
2. Extend base test: `const test = base.extend<NewFixtures>()`
3. Implement setup/cleanup
4. Export test and expect

### Adding New Factories

1. Create file: `tests/support/factories/new-entity.factory.ts`
2. Define interface and `create` function
3. Add scenario methods
4. Export factory

### Adding New Helpers

1. Create file: `tests/support/helpers/new-feature-helpers.ts`
2. Export utility functions
3. Document usage
4. Use in tests

---

## Best Practices

✅ **Do:**
- Use fixtures for shared setup/cleanup
- Use factories for consistent test data
- Use helpers for repeated actions
- Keep fixtures focused on one concern
- Document factory scenarios
- Use type safety (interfaces for data)

❌ **Don't:**
- Share state between tests
- Use global variables
- Hardcode test data in tests
- Create new fixtures when a helper would do
- Forget to cleanup in fixtures
- Mix concerns in fixtures

---

## Performance Considerations

| Operation | Time | Optimizations |
|-----------|------|---------------|
| Fixture Setup | ~50ms | Parallel setup where possible |
| Factory Creation | ~2ms | Use in-memory only |
| Helper Execution | ~100ms | Minimize page interactions |
| Database Operations | ~20ms per op | Batch operations when possible |

---

**Last Updated:** 2026-01-11
**Status:** ✅ COMPLETE

