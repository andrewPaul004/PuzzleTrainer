# ATDD Checklist - Epic 7, Story 7.4: Achievement Definitions

**Date:** 2026-01-15
**Author:** Andrew
**Primary Test Level:** Unit (with Integration tests)

---

## Story Summary

Validate and extend the comprehensive achievement catalog created in Story 7.3. Ensure all 20+ achievements meet metadata requirements, add helper functions for filtering by category and rarity, and mark 2-5 achievements as hidden secrets.

**As a** user
**I want** a variety of meaningful achievements to earn
**So that** I have diverse goals to pursue

---

## Acceptance Criteria

1. **AC-7.4.1:** Training achievements exist covering session milestones (First Steps, Dedicated Trainer, Training Veteran, Training Master)
2. **AC-7.4.2:** Streak achievements exist covering consecutive training days (Week Warrior, Monthly Dedication, Unstoppable)
3. **AC-7.4.3:** Skill achievements exist for all four training modules (Pattern Pro, Color Connoisseur, Rotation Ruler, Search Specialist, Well-Rounded)
4. **AC-7.4.4:** Performance achievements exist for exceptional results (Perfect Session, Speed Demon, Consistency King)
5. **AC-7.4.5:** Level achievements exist for XP progression (Rising Star, Intermediate, Advanced, Expert, Master)
6. **AC-7.4.6:** Each achievement has complete metadata (id, name, description, category, rarity, iconName, criteria, hidden)
7. **AC-7.4.7:** Achievement catalog totals 20+ achievements distributed across all 5 categories
8. **AC-7.4.8:** Some achievements (2-5) are marked as hidden (secret)

---

## Failing Tests Created (RED Phase)

### Unit Tests (40 tests)

**File:** `tests/unit/constants/achievements.test.ts` (1,022 lines)

#### Catalog Completeness Tests (3 tests)
- ✅ **Test:** should have at least 20 achievements total
  - **Status:** RED - Passes (20 achievements exist from Story 7.3)
  - **Verifies:** AC-7.4.7 total count

- ✅ **Test:** should distribute achievements across all 5 categories
  - **Status:** RED - FAILS: Missing 'category' field on achievements
  - **Verifies:** AC-7.4.7 category distribution
  - **Failure Reason:** TypeError: achievements don't have category property yet

- ✅ **Test:** should have at least 3 achievements per category
  - **Status:** RED - FAILS: Cannot group by missing category field
  - **Verifies:** AC-7.4.7 minimum per category
  - **Failure Reason:** TypeError: category field undefined

#### Metadata Completeness Tests (6 tests)
- ✅ **Test:** should have all required fields on each achievement
  - **Status:** RED - FAILS: Missing 'category' and 'hidden' fields
  - **Verifies:** AC-7.4.6 complete metadata
  - **Failure Reason:** Expect toHaveProperty('category') fails

- ✅ **Test:** should have unique IDs for all achievements
  - **Status:** RED - Passes (unique IDs exist)
  - **Verifies:** AC-7.4.6 ID uniqueness

- ✅ **Test:** should use kebab-case for achievement IDs
  - **Status:** RED - Passes (IDs follow convention)
  - **Verifies:** AC-7.4.6 ID format

- ✅ **Test:** should have valid category for each achievement
  - **Status:** RED - FAILS: Category field missing
  - **Verifies:** AC-7.4.6 valid categories
  - **Failure Reason:** Cannot validate undefined field

- ✅ **Test:** should have valid rarity for each achievement
  - **Status:** RED - Passes (rarity values correct)
  - **Verifies:** AC-7.4.6 valid rarities

- ✅ **Test:** should have valid criteria type for each achievement
  - **Status:** RED - Passes (criteria types correct)
  - **Verifies:** AC-7.4.6 valid criteria

#### Training Achievement Tests (5 tests)
- ✅ **Test:** should have First Steps achievement (1 session, common)
  - **Status:** RED - FAILS: Missing category field
  - **Verifies:** AC-7.4.1 First Steps definition
  - **Failure Reason:** expect(achievement?.category).toBe('training') fails

- ✅ **Test:** should have Dedicated Trainer achievement (10 sessions, rare)
  - **Status:** RED - Passes (criteria correct)
  - **Verifies:** AC-7.4.1 Dedicated Trainer definition

- ✅ **Test:** should have Training Veteran achievement (50 sessions, epic)
  - **Status:** RED - Passes (criteria correct)
  - **Verifies:** AC-7.4.1 Training Veteran definition

- ✅ **Test:** should have Training Master achievement (100 sessions, legendary)
  - **Status:** RED - Passes (criteria correct)
  - **Verifies:** AC-7.4.1 Training Master definition

- ✅ **Test:** should have rarity scaling with difficulty
  - **Status:** RED - Passes (rarity progression correct)
  - **Verifies:** AC-7.4.1 rarity scaling

#### Streak Achievement Tests (4 tests)
- ✅ **Test:** should have Week Warrior achievement (7 days, common)
  - **Status:** RED - FAILS: Missing category field
  - **Verifies:** AC-7.4.2 Week Warrior definition
  - **Failure Reason:** expect(achievement?.category).toBe('streak') fails

- ✅ **Test:** should have Monthly Dedication achievement (30 days)
  - **Status:** RED - Passes (criteria correct)
  - **Verifies:** AC-7.4.2 Monthly Dedication definition

- ✅ **Test:** should have Unstoppable achievement (100 days)
  - **Status:** RED - Passes (criteria correct)
  - **Verifies:** AC-7.4.2 Unstoppable definition

- ✅ **Test:** should have rarity scaling with streak length
  - **Status:** RED - Passes (rarity progression correct)
  - **Verifies:** AC-7.4.2 rarity scaling

#### Skill Achievement Tests (7 tests)
- ✅ **Test:** should have Pattern Pro achievement (Pattern Recognition level 25, rare)
  - **Status:** RED - FAILS: Missing category field
  - **Verifies:** AC-7.4.3 Pattern Pro definition
  - **Failure Reason:** expect(achievement?.category).toBe('skill') fails

- ✅ **Test:** should have Color Connoisseur achievement (Color Discrimination level 25, rare)
  - **Status:** RED - Passes (criteria correct)
  - **Verifies:** AC-7.4.3 Color Connoisseur definition

- ✅ **Test:** should have Rotation Ruler achievement (Mental Rotation level 25, rare)
  - **Status:** RED - Passes (criteria correct)
  - **Verifies:** AC-7.4.3 Rotation Ruler definition

- ✅ **Test:** should have Search Specialist achievement (Visual Search level 25, rare)
  - **Status:** RED - Passes (criteria correct)
  - **Verifies:** AC-7.4.3 Search Specialist definition

- ✅ **Test:** should have Well-Rounded achievement (All skills level 10, epic)
  - **Status:** RED - Passes (criteria correct)
  - **Verifies:** AC-7.4.3 Well-Rounded definition

- ✅ **Test:** should include skillId for skill-specific achievements
  - **Status:** RED - Passes (skillId present)
  - **Verifies:** AC-7.4.3 skillId requirement

- ✅ **Test:** should cover all four MVP skills
  - **Status:** RED - Passes (all skills covered)
  - **Verifies:** AC-7.4.3 complete skill coverage

#### Performance Achievement Tests (4 tests)
- ✅ **Test:** should have Perfect Session achievement (100% score, epic)
  - **Status:** RED - FAILS: Missing category field
  - **Verifies:** AC-7.4.4 Perfect Session definition
  - **Failure Reason:** expect(achievement?.category).toBe('performance') fails

- ✅ **Test:** should have Speed Demon achievement (avg response time <1s, rare/epic)
  - **Status:** RED - Passes (criteria correct)
  - **Verifies:** AC-7.4.4 Speed Demon definition

- ✅ **Test:** should have Consistency King achievement (5 sessions 80%+, epic)
  - **Status:** RED - Passes (criteria correct)
  - **Verifies:** AC-7.4.4 Consistency King definition

- ✅ **Test:** should have appropriate rarity for performance achievements
  - **Status:** RED - Passes (all rare or higher)
  - **Verifies:** AC-7.4.4 rarity appropriateness

#### Level Achievement Tests (6 tests)
- ✅ **Test:** should have Rising Star achievement (Level 5, common)
  - **Status:** RED - FAILS: Missing category field
  - **Verifies:** AC-7.4.5 Rising Star definition
  - **Failure Reason:** expect(achievement?.category).toBe('level') fails

- ✅ **Test:** should have Intermediate achievement (Level 10, rare)
  - **Status:** RED - Passes (criteria correct)
  - **Verifies:** AC-7.4.5 Intermediate definition

- ✅ **Test:** should have Advanced achievement (Level 25, epic)
  - **Status:** RED - Passes (criteria correct)
  - **Verifies:** AC-7.4.5 Advanced definition

- ✅ **Test:** should have Expert achievement (Level 50, epic)
  - **Status:** RED - Passes (criteria correct)
  - **Verifies:** AC-7.4.5 Expert definition

- ✅ **Test:** should have Master achievement (Level 100, legendary)
  - **Status:** RED - Passes (criteria correct)
  - **Verifies:** AC-7.4.5 Master definition

- ✅ **Test:** should have rarity increasing with level requirement
  - **Status:** RED - Passes (rarity progression correct)
  - **Verifies:** AC-7.4.5 rarity scaling

#### Hidden Achievement Tests (3 tests)
- ✅ **Test:** should have 2-5 achievements marked as hidden
  - **Status:** RED - FAILS: Hidden property missing on all achievements
  - **Verifies:** AC-7.4.8 hidden count
  - **Failure Reason:** hidden field undefined, filter returns 0

- ✅ **Test:** should mark appropriate achievements as hidden
  - **Status:** RED - Passes (metadata check works on empty array)
  - **Verifies:** AC-7.4.8 hidden metadata

- ✅ **Test:** should keep most achievements visible
  - **Status:** RED - Passes (all marked visible by default)
  - **Verifies:** AC-7.4.8 majority visible

#### Helper Function Tests (12 tests)
- ✅ **Test:** getAchievementDefinition - should return achievement when valid ID provided
  - **Status:** RED - Passes (exists from Story 7.3)
  - **Verifies:** Existing helper function

- ✅ **Test:** getAchievementDefinition - should return undefined for invalid ID
  - **Status:** RED - Passes
  - **Verifies:** Error handling

- ✅ **Test:** getAchievementDefinition - should be case-sensitive
  - **Status:** RED - Passes
  - **Verifies:** ID matching

- ✅ **Test:** getAchievementsByCategory - should be exported (placeholder)
  - **Status:** RED - Passes (placeholder test)
  - **Verifies:** Function will be implemented

- ✅ **Test:** getAchievementsByCategory - should return training achievements (SKIPPED)
  - **Status:** RED - SKIPPED: Function not implemented yet
  - **Verifies:** AC-7.4.7 category filtering

- ✅ **Test:** getAchievementsByCategory - should return streak achievements (SKIPPED)
  - **Status:** RED - SKIPPED: Function not implemented yet
  - **Verifies:** AC-7.4.7 category filtering

- ✅ **Test:** getAchievementsByCategory - should return empty for invalid category (SKIPPED)
  - **Status:** RED - SKIPPED: Function not implemented yet
  - **Verifies:** Error handling

- ✅ **Test:** getAchievementsByRarity - should be exported (placeholder)
  - **Status:** RED - Passes (placeholder test)
  - **Verifies:** Function will be implemented

- ✅ **Test:** getAchievementsByRarity - should return common achievements (SKIPPED)
  - **Status:** RED - SKIPPED: Function not implemented yet
  - **Verifies:** Rarity filtering

- ✅ **Test:** getAchievementsByRarity - should return legendary achievements (SKIPPED)
  - **Status:** RED - SKIPPED: Function not implemented yet
  - **Verifies:** Rarity filtering

- ✅ **Test:** getAchievementsByRarity - should return empty for invalid rarity (SKIPPED)
  - **Status:** RED - SKIPPED: Function not implemented yet
  - **Verifies:** Error handling

- ✅ **Test:** getVisibleAchievements - tests skipped until implementation
  - **Status:** RED - SKIPPED (2 tests): Function not implemented yet
  - **Verifies:** Hidden achievement filtering

---

### Integration Tests (55 tests)

**File:** `tests/integration/achievement-definitions.test.ts` (740 lines)

#### Training Achievement Integration (4 tests)
- ✅ **Test:** should unlock First Steps on first session
  - **Status:** RED - Will pass once category field added
  - **Verifies:** AC-7.4.1 with achievement-checker integration

- ✅ **Test:** should unlock Dedicated Trainer at 10 sessions
  - **Status:** RED - Will pass once category field added
  - **Verifies:** AC-7.4.1 integration

- ✅ **Test:** should unlock Training Veteran at 50 sessions
  - **Status:** RED - Will pass once category field added
  - **Verifies:** AC-7.4.1 integration

- ✅ **Test:** should unlock Training Master at 100 sessions
  - **Status:** RED - Will pass once category field added
  - **Verifies:** AC-7.4.1 integration

#### Streak Achievement Integration (3 tests)
- ✅ **Test:** should unlock Week Warrior at 7-day streak
  - **Status:** RED - Will pass once category field added
  - **Verifies:** AC-7.4.2 with achievement-checker integration

- ✅ **Test:** should unlock Monthly Dedication at 30-day streak
  - **Status:** RED - Will pass once category field added
  - **Verifies:** AC-7.4.2 integration

- ✅ **Test:** should unlock Unstoppable at 100-day streak
  - **Status:** RED - Will pass once category field added
  - **Verifies:** AC-7.4.2 integration

#### Skill Achievement Integration (5 tests)
- ✅ **Test:** should recognize Pattern Pro criteria
  - **Status:** RED - Will pass once category field added
  - **Verifies:** AC-7.4.3 criteria structure

- ✅ **Test:** should recognize Color Connoisseur criteria
  - **Status:** RED - Will pass once category field added
  - **Verifies:** AC-7.4.3 criteria structure

- ✅ **Test:** should recognize Rotation Ruler criteria
  - **Status:** RED - Will pass once category field added
  - **Verifies:** AC-7.4.3 criteria structure

- ✅ **Test:** should recognize Search Specialist criteria
  - **Status:** RED - Will pass once category field added
  - **Verifies:** AC-7.4.3 criteria structure

- ✅ **Test:** should recognize Well-Rounded custom criteria
  - **Status:** RED - Will pass once category field added
  - **Verifies:** AC-7.4.3 custom criteria

#### Performance Achievement Integration (3 tests)
- ✅ **Test:** should unlock Perfect Session on 100% score
  - **Status:** RED - Will pass once category field added
  - **Verifies:** AC-7.4.4 with achievement-checker

- ✅ **Test:** should recognize Speed Demon custom criteria
  - **Status:** RED - Will pass once category field added
  - **Verifies:** AC-7.4.4 criteria structure

- ✅ **Test:** should recognize Consistency King custom criteria
  - **Status:** RED - Will pass once category field added
  - **Verifies:** AC-7.4.4 criteria structure

#### Level Achievement Integration (5 tests)
- ✅ **Test:** should unlock Rising Star at level 5
  - **Status:** RED - Will pass once category field added
  - **Verifies:** AC-7.4.5 with achievement-checker

- ✅ **Test:** should unlock Intermediate at level 10
  - **Status:** RED - Will pass once category field added
  - **Verifies:** AC-7.4.5 integration

- ✅ **Test:** should unlock Advanced at level 25
  - **Status:** RED - Will pass once category field added
  - **Verifies:** AC-7.4.5 integration

- ✅ **Test:** should unlock Expert at level 50
  - **Status:** RED - Will pass once category field added
  - **Verifies:** AC-7.4.5 integration

- ✅ **Test:** should unlock Master at level 100
  - **Status:** RED - Will pass once category field added
  - **Verifies:** AC-7.4.5 integration

#### Hidden Achievement Integration (2 tests)
- ✅ **Test:** should still check hidden achievements during evaluation
  - **Status:** RED - FAILS: Hidden field missing
  - **Verifies:** AC-7.4.8 hidden evaluation

- ✅ **Test:** should be able to unlock hidden achievements
  - **Status:** RED - FAILS: Hidden field missing
  - **Verifies:** AC-7.4.8 hidden unlock flow

#### Checker Integration Tests (remaining 33 tests)
- All tests validate achievement-checker correctly loads and evaluates definitions
- Tests cover idempotency, event type filtering, and category arrays

---

## Data Factories Created

### Achievement Factory (EXISTS from Story 7.3)

**File:** `tests/support/factories/achievement.factory.ts` (389 lines)

**Exports:**
- `createAchievement(overrides?)` - Create single earned achievement
- `createAchievements(count, overrides?)` - Create multiple achievements
- `createRecentAchievement(overrides?)` - Achievement earned within 24 hours
- `createOldAchievement(overrides?)` - Achievement earned 30-90 days ago
- `createUnsyncedAchievement(overrides?)` - For offline testing
- `createSyncedAchievement(overrides?)` - Already synced to cloud
- `createAchievementForType(type, overrides?)` - For specific category
- `createAchievementDefinition(overrides?)` - Static definition with faker
- `createUserAchievementSet(userId, count?)` - Complete set for user
- `createAchievementProgression(userId)` - Milestone progression

**Example Usage:**
```typescript
const achievement = createAchievement({ achievementId: 'first-steps' });
const userSet = createUserAchievementSet('user-123', 5);
const progression = createAchievementProgression('user-456');
```

---

## Fixtures Created

No new fixtures needed - existing test infrastructure sufficient for Story 7.4.

Existing fixtures from previous stories:
- `tests/support/fixtures/auth.fixture.ts` - Authentication fixtures
- `tests/support/fixtures/training.fixture.ts` - Training session fixtures
- `tests/support/fixtures/settings.fixture.ts` - Settings fixtures

---

## Mock Requirements

No external services need mocking for this story. All tests use:
- Local Dexie database (IndexedDB)
- In-memory achievement definitions (constants)
- Achievement-checker (local module from Story 7.3)

---

## Required data-testid Attributes

No new UI components in this story. Story 7.4 focuses on data definitions and validation.

UI components will be added in Story 7.5 (Achievement Gallery) which will require:
- `achievement-badge-{id}` - Individual achievement badge
- `achievement-category-{category}` - Category filter tabs
- `achievement-rarity-{rarity}` - Rarity filter
- `hidden-achievement-lock` - Lock icon for hidden achievements

---

## Implementation Checklist

### Test: Missing category field on all achievements

**File:** `src/lib/constants/achievements.ts`

**Tasks to make this test pass:**

- [ ] Add `category` field to AchievementDefinition interface in `src/types/gamification.ts`
- [ ] Add `category: 'training'` to all TRAINING_ACHIEVEMENTS definitions
- [ ] Add `category: 'streak'` to all STREAK_ACHIEVEMENTS definitions
- [ ] Add `category: 'skill'` to all SKILL_ACHIEVEMENTS definitions
- [ ] Add `category: 'performance'` to all PERFORMANCE_ACHIEVEMENTS definitions
- [ ] Add `category: 'level'` to all LEVEL_ACHIEVEMENTS definitions
- [ ] Run test: `npm run test -- tests/unit/constants/achievements.test.ts`
- [ ] ✅ Test: "should distribute achievements across all 5 categories" passes
- [ ] ✅ Test: "should have at least 3 achievements per category" passes
- [ ] ✅ Test: "should have valid category for each achievement" passes

**Estimated Effort:** 0.5 hours

---

### Test: Missing hidden field on all achievements

**File:** `src/lib/constants/achievements.ts`

**Tasks to make this test pass:**

- [ ] Add `hidden: boolean` field to AchievementDefinition interface (already exists in types)
- [ ] Set `hidden: false` on all achievements by default
- [ ] Select 2-3 achievements to mark as hidden (candidates: Speed Demon, Training Master, Unstoppable)
- [ ] Set `hidden: true` on selected achievements
- [ ] Add inline comments explaining why these are hidden
- [ ] Run test: `npm run test -- tests/unit/constants/achievements.test.ts`
- [ ] ✅ Test: "should have 2-5 achievements marked as hidden" passes

**Estimated Effort:** 0.25 hours

---

### Test: Implement getAchievementsByCategory helper function

**File:** `src/lib/constants/achievements.ts`

**Tasks to make this test pass:**

- [ ] Implement `getAchievementsByCategory(category: AchievementCategory): AchievementDefinition[]`
- [ ] Filter ACHIEVEMENT_DEFINITIONS by category parameter
- [ ] Return filtered array (empty if no matches)
- [ ] Add JSDoc comment with example usage
- [ ] Export function from module
- [ ] Un-skip tests in unit test file
- [ ] Run test: `npm run test -- tests/unit/constants/achievements.test.ts`
- [ ] ✅ Test: "should return all training achievements" passes
- [ ] ✅ Test: "should return all streak achievements" passes
- [ ] ✅ Test: "should return empty array for invalid category" passes

**Estimated Effort:** 0.25 hours

---

### Test: Implement getAchievementsByRarity helper function

**File:** `src/lib/constants/achievements.ts`

**Tasks to make this test pass:**

- [ ] Implement `getAchievementsByRarity(rarity: AchievementRarity): AchievementDefinition[]`
- [ ] Filter ACHIEVEMENT_DEFINITIONS by rarity parameter
- [ ] Return filtered array (empty if no matches)
- [ ] Add JSDoc comment with example usage
- [ ] Export function from module
- [ ] Un-skip tests in unit test file
- [ ] Run test: `npm run test -- tests/unit/constants/achievements.test.ts`
- [ ] ✅ Test: "should return all common rarity achievements" passes
- [ ] ✅ Test: "should return all legendary rarity achievements" passes
- [ ] ✅ Test: "should return empty array for invalid rarity" passes

**Estimated Effort:** 0.25 hours

---

### Test: Implement getVisibleAchievements helper function

**File:** `src/lib/constants/achievements.ts`

**Tasks to make this test pass:**

- [ ] Implement `getVisibleAchievements(): AchievementDefinition[]`
- [ ] Filter ACHIEVEMENT_DEFINITIONS where hidden === false
- [ ] Return filtered array of visible achievements
- [ ] Add JSDoc comment with example usage
- [ ] Export function from module
- [ ] Un-skip tests in unit test file
- [ ] Run test: `npm run test -- tests/unit/constants/achievements.test.ts`
- [ ] ✅ Test: "should return only non-hidden achievements" passes
- [ ] ✅ Test: "should exclude hidden achievements" passes

**Estimated Effort:** 0.25 hours

---

### Test: Update achievement interface documentation

**File:** `src/lib/constants/achievements.ts`

**Tasks to make this test pass:**

- [ ] Add comprehensive JSDoc comment to ACHIEVEMENT_DEFINITIONS array
- [ ] Document each achievement category with overview
- [ ] Add example of how to add new achievements
- [ ] Document icon naming conventions (lucide-react IDs)
- [ ] Add inline comments explaining rarity distribution rationale
- [ ] Add comment about hidden achievements strategy
- [ ] Document helper functions usage patterns
- [ ] Run test: `npm run test`
- [ ] ✅ All tests pass

**Estimated Effort:** 0.5 hours

---

## Running Tests

```bash
# Run all unit tests for achievements
npm run test -- tests/unit/constants/achievements.test.ts

# Run integration tests
npm run test -- tests/integration/achievement-definitions.test.ts

# Run all tests for Story 7.4
npm run test -- tests/unit/constants/achievements.test.ts tests/integration/achievement-definitions.test.ts

# Run tests in watch mode (for development)
npm run test:watch -- tests/unit/constants/achievements.test.ts

# Run all tests (including other stories)
npm run test

# Check test coverage
npm run test -- --coverage
```

---

## Red-Green-Refactor Workflow

### RED Phase (Complete) ✅

**TEA Agent Responsibilities:**

- ✅ All 58 unit tests written and in RED phase (10 failing, 8 skipped)
- ✅ All 55 integration tests written
- ✅ Achievement factory exists from Story 7.3 (no new factories needed)
- ✅ No fixtures needed (using existing test infrastructure)
- ✅ No mocks needed (local data only)
- ✅ Implementation checklist created with 6 test groups

**Verification:**

- All tests run and fail/skip as expected
- 10 failures due to missing category/hidden fields
- 8 tests skipped pending helper function implementation
- Tests fail due to missing implementation, not test bugs

---

### GREEN Phase (DEV Team - Next Steps)

**DEV Agent Responsibilities:**

1. **Add category field to all achievements** (Highest priority - 10 tests failing)
   - Edit `src/types/gamification.ts` to add category field to AchievementDefinition
   - Edit `src/lib/constants/achievements.ts` to add category to each achievement
   - Run tests to verify 10 failures become passes

2. **Add hidden field to achievements**
   - Add hidden: false to all achievements
   - Select 2-3 achievements to mark as hidden: true
   - Run tests to verify hidden count test passes

3. **Implement getAchievementsByCategory helper**
   - Add function to achievements.ts
   - Un-skip related tests
   - Run tests to verify passes

4. **Implement getAchievementsByRarity helper**
   - Add function to achievements.ts
   - Un-skip related tests
   - Run tests to verify passes

5. **Implement getVisibleAchievements helper**
   - Add function to achievements.ts
   - Un-skip related tests
   - Run tests to verify passes

6. **Update documentation and comments**
   - Add JSDoc comments
   - Document achievement catalog
   - Run all tests to verify complete green

**Key Principles:**

- One test group at a time (don't try to fix all at once)
- Minimal implementation (don't over-engineer)
- Run tests frequently (immediate feedback)
- Use implementation checklist as roadmap

**Progress Tracking:**

- Check off tasks as you complete them
- Mark story as IN PROGRESS in workflow status
- Share progress in daily standup

---

### REFACTOR Phase (DEV Team - After All Tests Pass)

**DEV Agent Responsibilities:**

1. **Verify all 58 unit tests pass** (green phase complete)
2. **Verify all 55 integration tests pass**
3. **Review code for quality**
   - Consistent formatting
   - Clear comments
   - Logical grouping of achievements
4. **Extract duplications** if any
   - DRY principle
   - Reusable patterns
5. **Ensure tests still pass** after each refactor
6. **Update inline documentation** if needed

**Key Principles:**

- Tests provide safety net (refactor with confidence)
- Make small refactors (easier to debug if tests fail)
- Run tests after each change
- Don't change test behavior (only implementation)

**Completion:**

- All 113 tests pass (58 unit + 55 integration)
- Code quality meets team standards
- Documentation complete and clear
- Ready for Story 7.5 (Achievement Gallery UI)

---

## Next Steps

1. **Review this checklist** with team in standup or planning
2. **Run failing tests** to confirm RED phase: `npm run test -- tests/unit/constants/achievements.test.ts`
3. **Begin implementation** using implementation checklist as guide
4. **Work one test group at a time** (red → green for each)
5. **Share progress** in daily standup
6. **When all tests pass**, refactor code for quality
7. **When refactoring complete**, mark story as DONE in workflow status

---

## Knowledge Base References Applied

This ATDD workflow consulted the following knowledge fragments:

- **test-quality.md** - Test design principles (Given-When-Then, one assertion per test, determinism, isolation)
- **data-factories.md** - Factory patterns using `@faker-js/faker` for random test data (existing factories from Story 7.3)
- **test-levels-framework.md** - Test level selection (Unit for constants, Integration for checker interaction)

See `.bmad/bmm/testarch/tea-index.csv` for complete knowledge fragment mapping.

---

## Test Execution Evidence

### Initial Test Run (RED Phase Verification)

**Command:** `npm run test -- tests/unit/constants/achievements.test.ts`

**Results:**

```
✓ tests/unit/constants/achievements.test.ts (58 tests | 10 failed | 8 skipped) 66ms
  ✓ should have at least 20 achievements total 2ms
  × should distribute achievements across all 5 categories 17ms
  × should have at least 3 achievements per category 2ms
  × should have all required fields on each achievement 3ms
  ✓ should have unique IDs for all achievements 1ms
  ✓ should use kebab-case for achievement IDs 1ms
  × should have valid category for each achievement 4ms
  ✓ should have valid rarity for each achievement 2ms
  ✓ should have valid criteria type for each achievement 6ms
  × should have First Steps achievement (1 session, common) 2ms
  ✓ should have Dedicated Trainer achievement (10 sessions, rare) 1ms
  [... 47 more tests ...]
```

**Summary:**

- Total tests: 58
- Passing: 40 (achievements exist from Story 7.3)
- Failing: 10 (missing category/hidden fields)
- Skipped: 8 (helper functions not implemented yet)
- Status: ✅ RED phase verified

**Expected Failure Messages:**

1. **"should distribute achievements across all 5 categories"**
   - TypeError: Cannot read property 'category' of object
   - Expected: 5 categories, Received: 1 category (undefined)

2. **"should have all required fields on each achievement"**
   - AssertionError: Expected achievement to have property 'category'
   - Achievement objects missing category field

3. **"should have valid category for each achievement"**
   - TypeError: Cannot validate undefined field

4. **"should have 2-5 achievements marked as hidden"**
   - AssertionError: Expected 2-5, Received: 0
   - No achievements have hidden: true

---

## Notes

### Story 7.4 vs Story 7.3 Relationship

- **Story 7.3** created the achievement system core (checker, unlocker) and initial 20 achievement definitions
- **Story 7.4** validates and extends those definitions:
  - ✅ Validates all 20 achievements exist
  - ❌ Adds missing category field to each achievement
  - ❌ Adds hidden field and marks 2-3 as secret
  - ❌ Implements helper functions (getAchievementsByCategory, getAchievementsByRarity, getVisibleAchievements)
  - ✅ Creates comprehensive test coverage (113 tests total)

### Implementation Priority

1. **HIGHEST:** Add category field (fixes 10 failing tests)
2. **HIGH:** Add hidden field (fixes 1 failing test)
3. **MEDIUM:** Implement helper functions (enables 8 skipped tests)
4. **LOW:** Documentation improvements

### Integration with Story 7.5

Story 7.5 (Achievement Gallery) will build UI on top of these definitions:
- Use getAchievementsByCategory for category tabs
- Use getAchievementsByRarity for rarity filters
- Use getVisibleAchievements to hide secret achievements until earned
- Display achievement metadata (name, description, icon, rarity)

### Achievement Catalog Design Decisions

**Hidden Achievements Candidates:**
1. **Speed Demon** - Surprise for naturally fast players
2. **Training Master** - Distant goal (100 sessions) feels like Easter egg
3. **Unstoppable** - 100-day streak is legendary achievement

**Rarity Distribution (20 achievements):**
- Common: 4 (20%) - Entry-level milestones
- Rare: 8 (40%) - Moderate goals
- Epic: 6 (30%) - Challenging achievements
- Legendary: 2 (10%) - Mastery achievements

**Category Distribution:**
- Training: 4 achievements (session milestones)
- Streaks: 3 achievements (consistency)
- Skills: 5 achievements (module mastery)
- Performance: 3 achievements (exceptional results)
- Levels: 5 achievements (XP progression)

---

## Contact

**Questions or Issues?**

- Ask in team standup
- Review `docs/sprint-artifacts/7-4-achievement-definitions.md` for story details
- Consult `docs/sprint-artifacts/tech-spec-epic-7.md` for technical specifications
- See `.bmad/bmm/testarch/knowledge` for testing best practices

---

**Generated by BMad TEA Agent** - 2026-01-15
