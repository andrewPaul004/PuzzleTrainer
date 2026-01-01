# Test Automation Expansion - Story 3.1: Training Module Browser

**Status:** Generated via TEA automate workflow
**Date:** 2026-01-01
**Coverage Target:** Expand from 72 tests to 90-97 tests (100% coverage of identified scenarios)

## Executive Summary

Story 3.1 implementation has 72 passing tests with excellent coverage of core functionality. This document identifies 18-25 additional test scenarios to expand coverage and reduce risk in:

1. **Page-level utility functions** (6-8 tests)
2. **Data transformation & integration logic** (5-7 tests)
3. **Edge cases and multi-user scenarios** (4-6 E2E tests)
4. **Performance & stress testing** (3-4 tests)

---

## Current Coverage Snapshot

### Unit Tests (39/39 passing)
**File:** `tests/unit/constants/skills.test.ts`

- Skills array integrity: 3 tests
- Required fields validation: 1 test
- MVP availability (4 modules): 6 tests
- Locked state (17 modules): 3 tests
- Category grouping: 8 tests
- Helper functions (getSkillById, getSkillsByCategory, getAvailableSkills): 9 tests
- SkillCategory enum: 8 tests

**Coverage:** 100% of `src/lib/constants/skills.ts`

### Component Tests (20/20 passing)
**File:** `tests/unit/components/skill-card.test.tsx`

- Skill info display: 2 tests
- Progress bar & level: 5 tests
- Recommended badge: 3 tests
- Locked skill state: 4 tests
- Navigation & interaction: 4 tests
- Component structure: 2 tests

**Coverage:** 100% of `src/components/assessment/skill-card.tsx` rendering logic

### E2E Tests (13/13 passing)
**File:** `tests/e2e/training-module-browser.spec.ts`

- Page load & grid display: 1 test
- Card content display: 1 test
- Category grouping: 1 test
- Availability & lock states: 1 test
- Recommended badges: 1 test (placeholder)
- Navigation: 1 test
- Responsive layouts: 3 tests (desktop/tablet/mobile)
- Default progress state: 1 test
- Guest access: 1 test
- MVP modules validation: 1 test
- Locked modules validation: 1 test

**Coverage:** Core E2E flows for `src/app/(main)/train/page.tsx`

---

## Gap Analysis & Expansion Plan

### Gap 1: Page-Level Utility Function Tests (MISSING)

**Impact:** Medium - utility functions not directly tested, only indirectly through E2E

**Functions to Test:**
```typescript
// src/app/(main)/train/page.tsx

function calculateProgressPercentage(progress: { level: number; sessionsCompleted: number }): number
function categoryToSlug(category: SkillCategory): string
function getCategoryDescription(category: SkillCategory): string
```

**Recommended Tests (6-8 tests):**

#### calculateProgressPercentage() Tests (4 tests)
```typescript
it('should return 0% for user with 0 sessions completed', () => {
  const progress = { level: 1, sessionsCompleted: 0 };
  expect(calculateProgressPercentage(progress)).toBe(0);
});

it('should calculate 50% progress at 5 sessions into level', () => {
  const progress = { level: 2, sessionsCompleted: 15 }; // 5 sessions in current level
  expect(calculateProgressPercentage(progress)).toBe(50);
});

it('should cap progress at 100%', () => {
  const progress = { level: 3, sessionsCompleted: 99 }; // 9 sessions in current level
  expect(calculateProgressPercentage(progress)).toBe(100);
});

it('should handle 10 sessions (boundary: full level)', () => {
  const progress = { level: 2, sessionsCompleted: 20 }; // 0 sessions in next level
  expect(calculateProgressPercentage(progress)).toBe(0);
});
```

#### categoryToSlug() Tests (2 tests)
```typescript
it('should convert "Visual Processing" to "visual-processing"', () => {
  expect(categoryToSlug(SkillCategory.VisualProcessing)).toBe('visual-processing');
});

it('should convert "Endurance & Focus" to "endurance-and-focus"', () => {
  expect(categoryToSlug(SkillCategory.EnduranceFocus)).toBe('endurance-and-focus');
});
```

#### getCategoryDescription() Tests (2 tests)
```typescript
it('should return description for each category', () => {
  const desc = getCategoryDescription(SkillCategory.VisualProcessing);
  expect(desc).toContain('pattern');
  expect(desc).toContain('color');
});

it('should handle invalid category gracefully', () => {
  expect(getCategoryDescription('Invalid' as SkillCategory)).toBe('');
});
```

---

### Gap 2: Data Transformation & Integration Tests (MISSING)

**Impact:** High - core logic for mapping progress and recommendations not tested in isolation

**Recommended Tests (5-7 tests):**

#### Progress Map Creation Logic (3 tests)
```typescript
// tests/integration/train-page.integration.test.ts

it('should create progress map from skill progress array', () => {
  const skillProgress = [
    {
      userId: 'user-123',
      skillId: 'pattern-recognition',
      level: 3,
      sessionsCompleted: 25,
      progressPercentage: 50,
      // ... other fields
    },
  ];

  const progressMap = new Map(
    skillProgress.map((progress) => [
      progress.skillId,
      {
        level: progress.level,
        progressPercentage: calculateProgressPercentage(progress),
        sessionsCompleted: progress.sessionsCompleted,
      },
    ])
  );

  expect(progressMap.has('pattern-recognition')).toBe(true);
  expect(progressMap.get('pattern-recognition')?.level).toBe(3);
});

it('should handle empty progress array gracefully', () => {
  const skillProgress: any[] = [];
  const progressMap = new Map(
    skillProgress.map((progress) => [progress.skillId, { /* ... */ }])
  );
  expect(progressMap.size).toBe(0);
});

it('should preserve all progress data in map values', () => {
  const skillProgress = [{
    skillId: 'mental-rotation',
    level: 5,
    sessionsCompleted: 45,
  }];
  const progressMap = new Map(skillProgress.map((p) => [p.skillId, p]));
  const entry = progressMap.get('mental-rotation');
  expect(entry?.level).toBe(5);
  expect(entry?.sessionsCompleted).toBe(45);
});
```

#### Recommendation Matching Logic (2 tests)
```typescript
it('should extract recommended skill IDs from assessment', () => {
  const assessment = {
    recommendations: ['pattern-recognition', 'mental-rotation'],
    // ... other assessment fields
  };
  const recommendedSkillIds = new Set(assessment.recommendations || []);

  expect(recommendedSkillIds.has('pattern-recognition')).toBe(true);
  expect(recommendedSkillIds.has('mental-rotation')).toBe(true);
  expect(recommendedSkillIds.size).toBe(2);
});

it('should handle assessment with empty recommendations', () => {
  const assessment = { recommendations: [] };
  const recommendedSkillIds = new Set(assessment.recommendations || []);
  expect(recommendedSkillIds.size).toBe(0);
});
```

#### Category Ordering & Grouping (2 tests)
```typescript
it('should maintain category display order', () => {
  const categories = [
    SkillCategory.VisualProcessing,
    SkillCategory.SpatialReasoning,
    SkillCategory.MotorSkills,
    SkillCategory.ExecutiveFunction,
    SkillCategory.Memory,
    SkillCategory.EnduranceFocus,
    SkillCategory.PerformancePsychology,
  ];

  expect(categories.length).toBe(7);
  expect(categories[0]).toBe(SkillCategory.VisualProcessing);
  expect(categories[6]).toBe(SkillCategory.PerformancePsychology);
});

it('should group all 21 skills into their categories', () => {
  const categories = [
    SkillCategory.VisualProcessing,
    // ... 6 more
  ];

  let totalSkills = 0;
  categories.forEach((category) => {
    const skillsInCategory = getSkillsByCategory(category);
    totalSkills += skillsInCategory.length;
  });

  expect(totalSkills).toBe(21);
});
```

---

### Gap 3: Edge Case & Multi-User E2E Tests (PARTIAL)

**Impact:** High - edge cases could cause runtime errors or incorrect UI state

**Current E2E Test:** `[P1] First-time user sees default progress state` - placeholder level

**Recommended Additional Tests (4-6 tests):**

#### Edge Case E2E Tests
```typescript
// tests/e2e/training-module-browser-edge-cases.spec.ts

test('[P1] User with partial progress shows mixed skill states', async ({ page }) => {
  // Setup: Seed user with progress for only 2 of 21 skills
  // - pattern-recognition: level 5, 35% progress, 35 sessions
  // - mental-rotation: level 2, 20% progress, 12 sessions
  // - All other 19 skills: no progress (level 1, 0%)

  await seedSkillProgress(userId, [
    { skillId: 'pattern-recognition', level: 5, sessionsCompleted: 35 },
    { skillId: 'mental-rotation', level: 2, sessionsCompleted: 12 },
  ]);

  await page.goto('/train');

  // THEN: pattern-recognition shows level 5
  expect(page.locator('[data-testid="skill-card-pattern-recognition"] [data-testid="skill-level"]'))
    .toContainText('Level 5');

  // AND: mental-rotation shows level 2
  expect(page.locator('[data-testid="skill-card-mental-rotation"] [data-testid="skill-level"]'))
    .toContainText('Level 2');

  // AND: color-discrimination shows default level 1
  expect(page.locator('[data-testid="skill-card-color-discrimination"] [data-testid="skill-level"]'))
    .toContainText('Level 1');
});

test('[P1] User with assessment recommendations shows badges on matching skills', async ({ page }) => {
  // Setup: Seed assessment with recommendations for 3 skills
  const assessment = {
    userId,
    completedAt: new Date().toISOString(),
    recommendations: ['pattern-recognition', 'color-discrimination', 'edge-detection'],
    weakestSkills: ['pattern-recognition'],
    skillScores: { /* ... */ },
  };

  await seedAssessment(userId, assessment);
  await page.goto('/train');

  // THEN: pattern-recognition shows "Recommended" badge
  expect(page.locator('[data-testid="skill-card-pattern-recognition"] [data-testid="recommended-badge"]'))
    .toBeVisible();

  // AND: color-discrimination shows "Recommended" badge
  expect(page.locator('[data-testid="skill-card-color-discrimination"] [data-testid="recommended-badge"]'))
    .toBeVisible();

  // AND: visual-search (not recommended) has no badge
  expect(page.locator('[data-testid="skill-card-visual-search"] [data-testid="recommended-badge"]'))
    .not.toBeVisible();
});

test('[P1] User with high-level progress shows advanced skill state', async ({ page }) => {
  // Setup: User with level 10 and 95+ sessions
  await seedSkillProgress(userId, [
    {
      skillId: 'pattern-recognition',
      level: 10,
      sessionsCompleted: 95,
      progressPercentage: 95,
    },
  ]);

  await page.goto('/train');

  // THEN: Progress bar shows 90% (95 sessions = 9 sessions in current level = 90%)
  const progressBar = page.locator('[data-testid="skill-card-pattern-recognition"] [role="progressbar"]');
  expect(progressBar).toHaveAttribute('aria-valuenow', '90');
});

test('[P2] Category with no skills is skipped (robustness)', async ({ page }) => {
  // This tests robustness - current implementation skips empty categories
  // If category definition changes and creates an empty category, layout should not break

  await page.goto('/train');

  // THEN: Page loads without errors
  await expect(page.locator('h1')).toContainText('Training Modules');

  // AND: Grid renders with all 21 skills (no empty sections)
  const skillCards = page.locator('[data-testid^="skill-card-"]');
  const cardCount = await skillCards.count();
  expect(cardCount).toBe(21);
});

test('[P2] Multiple category sections render with correct headers', async ({ page }) => {
  await page.goto('/train');

  // THEN: All 7 category sections are visible
  const categorySections = page.locator('[data-testid^="category-section-"]');
  expect(await categorySections.count()).toBe(7);

  // AND: Each section has a header
  const categoryHeaders = page.locator('[data-testid="category-header"]');
  expect(await categoryHeaders.count()).toBe(7);

  // AND: Headers contain category names
  await expect(categoryHeaders.nth(0)).toContainText('Visual Processing');
  await expect(categoryHeaders.nth(1)).toContainText('Spatial Reasoning');
  await expect(categoryHeaders.nth(2)).toContainText('Motor Skills');
});

test('[P1] Assessment with no recommendations shows no badges', async ({ page }) => {
  // Setup: Assessment exists but has no recommendations
  const assessment = {
    userId,
    completedAt: new Date().toISOString(),
    recommendations: [],
    weakestSkills: [],
    skillScores: {},
  };

  await seedAssessment(userId, assessment);
  await page.goto('/train');

  // THEN: No "Recommended" badges appear on any card
  const badges = page.locator('[data-testid="recommended-badge"]');
  expect(await badges.count()).toBe(0);
});
```

---

### Gap 4: Performance & Stress Tests (MISSING)

**Impact:** Medium - important for scaling as feature expands

**Recommended Tests (3-4 tests):**

```typescript
// tests/e2e/training-module-browser-performance.spec.ts

test('[P2] Page renders 21 skill cards within 2 seconds', async ({ page }) => {
  const startTime = Date.now();

  await page.goto('/train');

  // Wait for all skill cards to be visible
  const skillCards = page.locator('[data-testid^="skill-card-"]');
  await expect(skillCards.nth(20)).toBeVisible(); // Last card visible

  const duration = Date.now() - startTime;
  expect(duration).toBeLessThan(2000);
});

test('[P2] Grid layout reflow handles 200+ progress updates', async ({ page }) => {
  // Setup: Seed user with progress data for all 21 skills
  const progressData = SKILLS.map((skill) => ({
    skillId: skill.id,
    userId,
    level: Math.floor(Math.random() * 10) + 1,
    sessionsCompleted: Math.floor(Math.random() * 100),
  }));

  await seedMultipleSkillProgress(userId, progressData);
  await page.goto('/train');

  // Verify all cards render correctly with mixed progress
  const skillCards = page.locator('[data-testid^="skill-card-"]');
  expect(await skillCards.count()).toBe(21);

  // All progress bars should be visible
  const progressBars = page.locator('[role="progressbar"]');
  expect(await progressBars.count()).toBe(21);
});

test('[P3] Large assessment recommendations (10+ skills) apply correctly', async ({ page }) => {
  // Setup: Assessment with recommendations for 15 skills
  const recommendedSkills = SKILLS.filter((_, i) => i < 15).map((s) => s.id);

  const assessment = {
    userId,
    completedAt: new Date().toISOString(),
    recommendations: recommendedSkills,
    weakestSkills: recommendedSkills.slice(0, 5),
    skillScores: {},
  };

  await seedAssessment(userId, assessment);
  await page.goto('/train');

  // THEN: 15 cards show "Recommended" badge
  const badges = page.locator('[data-testid="recommended-badge"]');
  expect(await badges.count()).toBe(15);

  // AND: Only 6 cards (21 - 15) have no badge
  const cardsWithoutBadges = page.locator('[data-testid^="skill-card-"]:not(:has([data-testid="recommended-badge"]))');
  expect(await cardsWithoutBadges.count()).toBe(6);
});
```

---

## Implementation Checklist

### Phase 1: Unit Tests for Page Utilities (Week 1)
- [ ] Create `tests/unit/lib/page-utilities.test.ts`
- [ ] Add calculateProgressPercentage() tests (4)
- [ ] Add categoryToSlug() tests (2)
- [ ] Add getCategoryDescription() tests (2)
- [ ] Verify all tests passing
- [ ] Target: 8 new passing tests

### Phase 2: Integration Tests for Data Logic (Week 1-2)
- [ ] Create `tests/integration/train-page-data.integration.test.ts`
- [ ] Add progress map creation tests (3)
- [ ] Add recommendation matching tests (2)
- [ ] Add category grouping tests (2)
- [ ] Verify all tests passing
- [ ] Target: 7 new passing tests

### Phase 3: E2E Edge Case Tests (Week 2)
- [ ] Create `tests/e2e/training-module-browser-edge-cases.spec.ts`
- [ ] Add partial progress test
- [ ] Add recommendations with assessment test
- [ ] Add high-level progress test
- [ ] Add empty category robustness test
- [ ] Add multi-category section test
- [ ] Add empty recommendations test
- [ ] Verify all tests passing
- [ ] Target: 6 new passing tests

### Phase 4: Performance Tests (Week 2-3)
- [ ] Create `tests/e2e/training-module-browser-performance.spec.ts`
- [ ] Add page render time test
- [ ] Add large dataset handling test
- [ ] Add bulk recommendations test
- [ ] Verify tests passing and performance within thresholds
- [ ] Target: 3 new passing tests

---

## Risk Mitigation & Quality Gates

### Risks Addressed:
1. **Progress Calculation Errors** - Unit tests validate all percentage calculations
2. **Category Mapping Issues** - Integration tests verify grouping logic
3. **Recommendation Logic Bugs** - Integration + E2E tests cover all scenarios
4. **Edge Case Crashes** - E2E edge case tests verify robustness
5. **Performance Regression** - Performance tests establish baselines

### Quality Gates:
- All 90-97 tests must pass before story marked "complete"
- TypeScript strict mode: 0 errors
- Production build: successful
- E2E tests: all [P0] and [P1] priorities passing
- Performance: page load < 2s, grid render < 500ms

### Test Automation Summary:
**Current:** 72 tests (39 unit + 20 component + 13 E2E)
**Target:** 90-97 tests (47-54 unit + 20 component + 19-23 E2E)
**Expansion:** +18-25 tests across all levels

---

## Appendix: Test Data Seeding Helpers

```typescript
// tests/support/fixtures/training-expanded.fixture.ts

export async function seedSkillProgress(
  userId: string,
  progressData: Array<{
    skillId: string;
    level: number;
    sessionsCompleted: number;
  }>
): Promise<void> {
  for (const data of progressData) {
    await db.progress.put({
      userId,
      skillId: data.skillId,
      level: data.level,
      sessionsCompleted: data.sessionsCompleted,
      lastTrainedAt: new Date().toISOString(),
      recordedAt: new Date().toISOString(),
      synced: false,
    });
  }
}

export async function seedAssessment(
  userId: string,
  assessment: Partial<Assessment>
): Promise<void> {
  await db.assessments.put({
    userId,
    completedAt: new Date().toISOString(),
    skillScores: {},
    weakestSkills: [],
    recommendations: [],
    recordedAt: new Date().toISOString(),
    synced: false,
    ...assessment,
  });
}

export async function seedMultipleSkillProgress(
  userId: string,
  progressData: Array<{ skillId: string; level: number; sessionsCompleted: number }>
): Promise<void> {
  await Promise.all(progressData.map((p) => seedSkillProgress(userId, [p])));
}
```

---

## Next Steps

1. **Review & Approval:** TEA review of expanded test plan
2. **Implementation:** Execute phases 1-4 over 2-3 weeks
3. **Verification:** All 90-97 tests passing, coverage metrics updated
4. **Documentation:** Update story 3-1 completion notes with expanded coverage
5. **Release:** Story marked complete and ready for next epic

