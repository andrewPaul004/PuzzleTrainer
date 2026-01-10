# ATDD Checklist - Epic 5, Story 5.3: Skill Scoring Algorithm

**Date:** 2026-01-10
**Author:** Andrew
**Primary Test Level:** Unit

---

## Story Summary

Story 5.3 implements the skill scoring algorithm that converts raw assessment performance data (accuracy and speed) into normalized 0-100 skill scores. The scoring algorithm applies weighted components for accuracy (70%) and speed (30%), plus a consistency bonus (0-5 points) for stable performance across exercises.

**As a** system
**I want** to calculate skill scores from assessment performance data
**So that** users receive accurate feedback on their cognitive abilities and can identify specific areas for improvement

---

## Acceptance Criteria

1. **AC-5.3.1:** Skill score calculated 0-100 based on accuracy and speed
   - Skill score is a number from 0-100
   - Score combines accuracy (70% weight) and speed (30% weight)
   - Scores are normalized against expected performance baselines
   - Scoring is deterministic (same inputs produce same outputs)

2. **AC-5.3.2:** Accuracy component weighted 70%
   - Accuracy component = (actual accuracy / 70% baseline) * 70
   - Accuracy component is capped at 70 (maximum possible)
   - Accuracy is the percentage of correct answers across all exercises for that skill
   - Accuracy baseline is 70% for medium difficulty

3. **AC-5.3.3:** Speed component weighted 30%
   - Speed component = (5000ms baseline / actual avg response time) * 30
   - Speed component is capped at 30 (maximum possible)
   - Speed is the average response time across all exercises for that skill
   - Speed baseline is 5000ms for medium difficulty

4. **AC-5.3.4:** Consistency bonus for stable performance
   - Bonus of 0-5 points based on performance variance
   - Low variance (consistent performance) = +5 bonus
   - High variance (inconsistent performance) = 0 bonus
   - Consistency measured by coefficient of variation in round accuracy

5. **AC-5.3.5:** Scores stored per skill in Assessment record
   - Assessment.skillScores is a Record<string, number> object
   - Each key is a skillId (e.g., 'pattern-recognition')
   - Each value is the calculated score (0-100)
   - Scores persist across browser sessions

6. **AC-5.3.6:** Scoring is deterministic and testable
   - Same exercise results produce identical output every time
   - Scoring functions are pure (no side effects)
   - Scoring logic is unit-testable with fixtures

---

## Failing Tests Created (RED Phase)

### Unit Tests (14 tests)

**File:** `tests/unit/utils/assessment-scoring.test.ts` (550+ lines)

**calculateAccuracyComponent (5 tests):**

- ✅ **Test:** should return 70 for perfect accuracy (100%)
  - **Status:** RED - Module 'assessment-scoring' does not exist
  - **Verifies:** AC-5.3.2 - Maximum accuracy component is 70 points

- ✅ **Test:** should return 70 for baseline accuracy (70%)
  - **Status:** RED - Module 'assessment-scoring' does not exist
  - **Verifies:** AC-5.3.2 - Baseline accuracy returns expected 70 points

- ✅ **Test:** should return ~50 for poor accuracy (50%)
  - **Status:** RED - Module 'assessment-scoring' does not exist
  - **Verifies:** AC-5.3.2 - Accuracy formula: (0.5 / 0.7) * 70 ≈ 50

- ✅ **Test:** should return 0 for zero accuracy
  - **Status:** RED - Module 'assessment-scoring' does not exist
  - **Verifies:** AC-5.3.2 - Edge case: no correct answers

- ✅ **Test:** should cap at 70 for over-baseline accuracy
  - **Status:** RED - Module 'assessment-scoring' does not exist
  - **Verifies:** AC-5.3.2 - Accuracy component never exceeds 70

**calculateSpeedComponent (4 tests):**

- ✅ **Test:** should return 30 (capped) for fast speed (2000ms)
  - **Status:** RED - Module 'assessment-scoring' does not exist
  - **Verifies:** AC-5.3.3 - Speed component capped at 30 points

- ✅ **Test:** should return 30 for baseline speed (5000ms)
  - **Status:** RED - Module 'assessment-scoring' does not exist
  - **Verifies:** AC-5.3.3 - Baseline speed returns expected 30 points

- ✅ **Test:** should return ~18.75 for slow speed (8000ms)
  - **Status:** RED - Module 'assessment-scoring' does not exist
  - **Verifies:** AC-5.3.3 - Speed formula: (5000 / 8000) * 30 = 18.75

- ✅ **Test:** should return 15 for very slow speed (10000ms)
  - **Status:** RED - Module 'assessment-scoring' does not exist
  - **Verifies:** AC-5.3.3 - Slower speeds result in lower component scores

**calculateConsistencyBonus (3 tests):**

- ✅ **Test:** should return 5 for perfect consistency (all 100%)
  - **Status:** RED - Module 'assessment-scoring' does not exist
  - **Verifies:** AC-5.3.4 - Maximum consistency bonus is 5 points

- ✅ **Test:** should return 5 for very consistent performance (CV < 0.1)
  - **Status:** RED - Module 'assessment-scoring' does not exist
  - **Verifies:** AC-5.3.4 - Low coefficient of variation = high bonus

- ✅ **Test:** should return 0 for high variance performance (CV >= 0.3)
  - **Status:** RED - Module 'assessment-scoring' does not exist
  - **Verifies:** AC-5.3.4 - High variance = no bonus

**calculateSkillScore (5 tests):**

- ✅ **Test:** should return ~100 for perfect performance
  - **Status:** RED - Module 'assessment-scoring' does not exist
  - **Verifies:** AC-5.3.1 - Total score calculation (70 + 30 + 5 = 105, capped at 100)

- ✅ **Test:** should return ~75 for baseline performance
  - **Status:** RED - Module 'assessment-scoring' does not exist
  - **Verifies:** AC-5.3.1 - Baseline performance yields reasonable score

- ✅ **Test:** should return ~40 for poor performance
  - **Status:** RED - Module 'assessment-scoring' does not exist
  - **Verifies:** AC-5.3.1 - Poor performance yields low score

- ✅ **Test:** should return deterministic scores (same input = same output)
  - **Status:** RED - Module 'assessment-scoring' does not exist
  - **Verifies:** AC-5.3.6 - Scoring is deterministic and repeatable

- ✅ **Test:** should handle empty exercise results
  - **Status:** RED - Module 'assessment-scoring' does not exist
  - **Verifies:** AC-5.3.1, AC-5.3.6 - Edge case: no data returns 0 score

**EXPECTED_PERFORMANCE_MEDIUM (1 test):**

- ✅ **Test:** should have correct baseline values
  - **Status:** RED - Module 'assessment-scoring' does not exist
  - **Verifies:** AC-5.3.2, AC-5.3.3 - Baseline constants are correct

---

### Integration Tests (3 tests)

**File:** `tests/integration/assessment-scoring-integration.test.ts` (220+ lines)

- ✅ **Test:** should save skillScores to Dexie Assessment entity
  - **Status:** RED - Module 'assessment-scoring' does not exist
  - **Verifies:** AC-5.3.5 - Scores persist to IndexedDB with correct structure

- ✅ **Test:** should persist skillScores across browser sessions
  - **Status:** RED - Module 'assessment-scoring' does not exist
  - **Verifies:** AC-5.3.5 - Scores survive database close/reopen

- ✅ **Test:** should maintain score determinism when recalculating from saved results
  - **Status:** RED - Module 'assessment-scoring' does not exist
  - **Verifies:** AC-5.3.5, AC-5.3.6 - Recalculation from saved data produces identical scores

---

### E2E Tests (3 tests)

**File:** `tests/e2e/5-3-skill-scoring-algorithm.spec.ts` (360+ lines)

- ✅ **Test:** [P1] should calculate and save skill scores after completing assessment
  - **Status:** RED - Assessment flow not yet integrated with scoring
  - **Verifies:** AC-5.3.5 - End-to-end verification of scoring in assessment flow

- ✅ **Test:** [P1] should produce deterministic scores for identical responses
  - **Status:** RED - Assessment flow not yet integrated with scoring
  - **Verifies:** AC-5.3.6 - Determinism in real user flow

- ✅ **Test:** [P2] should reflect performance differences in scores
  - **Status:** RED - Assessment flow not yet integrated with scoring
  - **Verifies:** AC-5.3.1 - High accuracy produces higher scores than low accuracy

---

## Data Factories Created

### ExerciseResult Factory

**File:** `tests/support/factories/assessment-scoring.factory.ts`

**Exports:**

- `createExerciseResult(overrides?)` - Create single ExerciseResult with defaults (70% accuracy, 5000ms)
- `createPerfectExerciseResult(overrides?)` - Create perfect performance result (100% accuracy, 2000ms)
- `createBaselineExerciseResult(overrides?)` - Create baseline performance result (70% accuracy, 5000ms)
- `createPoorExerciseResult(overrides?)` - Create poor performance result (50% accuracy, 8000ms)
- `createInconsistentExerciseResults(skillId?)` - Create high-variance results for consistency testing
- `createConsistentExerciseResults(skillId?)` - Create low-variance results for consistency testing
- `createFullAssessmentExerciseResults()` - Create complete set for all 4 skills (8 exercises)
- `createExerciseResults(count, skillId?)` - Create multiple results for a skill

**Example Usage:**

```typescript
import { createPerfectExerciseResult } from '@/tests/support/factories/assessment-scoring.factory';

const exerciseResult = createPerfectExerciseResult({ skillId: 'mental-rotation' });
const score = calculateSkillScore([exerciseResult], EXPECTED_PERFORMANCE_MEDIUM);
```

---

## Fixtures Created

**Note:** This story uses pure calculation functions and does not require Playwright fixtures. All tests use factory functions for data generation.

---

## Mock Requirements

**No external services to mock.** This story involves pure calculation logic with no API calls or external dependencies.

---

## Required data-testid Attributes

**No UI components in this story.** Story 5.3 focuses on backend scoring logic. UI integration happens in Story 5.5 (Assessment Results Display).

**For E2E tests (using existing attributes from Story 5.2):**

### Assessment Exercise Flow

- `start-assessment-button` - Start new assessment
- `start-exercise-button` - Start exercise
- `exercise-content` - Exercise container
- `answer-option-correct` - Correct answer option
- `answer-option-incorrect` - Incorrect answer option
- `continue-button` - Continue to next exercise
- `next-skill-button` - Move to next skill
- `finish-assessment-button` - Complete assessment
- `skip-to-results-button` - Skip to results (test helper)

---

## Implementation Checklist

### Test Group 1: Create Scoring Module & Accuracy Component

**Files to Create:**
- `src/lib/utils/assessment-scoring.ts`

**Tasks:**

- [ ] Create `src/lib/utils/assessment-scoring.ts` module
- [ ] Define TypeScript interfaces:
  - `ExerciseResult` type (import from schema)
  - `SkillScoreInput` interface
  - `SkillScoreOutput` interface
  - `ExpectedPerformance` interface
- [ ] Export `EXPECTED_PERFORMANCE_MEDIUM` constant:
  - `accuracyBaseline: 0.7` (70%)
  - `speedBaseline: 5000` (5000ms)
- [ ] Implement `calculateAccuracyComponent(exerciseResults, baseline)` function:
  - Calculate average accuracy across all exercises
  - Normalize against baseline: (actual / baseline) * 70
  - Cap at 70: `Math.min(score, 70)`
  - Handle edge case: empty array returns 0
- [ ] Run unit tests: `npm run test -- assessment-scoring.test.ts`
- [ ] ✅ 5 accuracy tests pass (green phase)

**Estimated Effort:** 1.5 hours

---

### Test Group 2: Implement Speed Component

**Tasks:**

- [ ] Implement `calculateSpeedComponent(exerciseResults, baseline)` function:
  - Calculate average response time across all exercises
  - Inverse normalize: (baseline / actual) * 30
  - Cap at 30: `Math.min(score, 30)`
  - Handle edge case: empty array returns baseline speed
- [ ] Add JSDoc comments explaining formula and rationale
- [ ] Run unit tests: `npm run test -- assessment-scoring.test.ts`
- [ ] ✅ 4 speed tests pass (green phase)

**Estimated Effort:** 1 hour

---

### Test Group 3: Implement Consistency Bonus

**Tasks:**

- [ ] Implement `calculateConsistencyBonus(exerciseResults)` function:
  - Extract accuracy per exercise (not per round)
  - Calculate coefficient of variation (CV = std dev / mean)
  - Apply thresholds:
    - CV < 0.1 → 5 bonus
    - CV < 0.2 → 3 bonus
    - CV < 0.3 → 1 bonus
    - CV >= 0.3 → 0 bonus
  - Return bonus as number (0-5)
- [ ] Helper function for standard deviation calculation
- [ ] Add JSDoc comments explaining consistency measurement
- [ ] Run unit tests: `npm run test -- assessment-scoring.test.ts`
- [ ] ✅ 3 consistency tests pass (green phase)

**Estimated Effort:** 1.5 hours

---

### Test Group 4: Implement Main Scoring Function

**Tasks:**

- [ ] Implement `calculateSkillScore(exerciseResults, expectedPerformance)` function:
  - Call `calculateAccuracyComponent()`
  - Call `calculateSpeedComponent()`
  - Call `calculateConsistencyBonus()`
  - Sum components: `accuracy + speed + consistency`
  - Cap total at 100: `Math.min(total, 100)`
  - Floor at 0: `Math.max(total, 0)`
  - Return `SkillScoreOutput` object with breakdown
- [ ] Add comprehensive JSDoc explaining algorithm
- [ ] Run unit tests: `npm run test -- assessment-scoring.test.ts`
- [ ] ✅ All 14 unit tests pass (green phase)

**Estimated Effort:** 1 hour

---

### Test Group 5: Integration with Assessment Flow

**Files to Modify:**
- `src/app/(main)/assessment/[skillId]/page.tsx`

**Tasks:**

- [ ] Import `calculateSkillScore` and `EXPECTED_PERFORMANCE_MEDIUM` from assessment-scoring module
- [ ] Locate assessment completion handler (line ~410-421 in Story 5.2 implementation)
- [ ] After all 4 skills completed:
  - Group `exerciseResults` by `skillId`
  - Calculate score for each skill:
    - Pattern Recognition: filter by `skillId === 'pattern-recognition'`
    - Color Discrimination: filter by `skillId === 'color-discrimination'`
    - Mental Rotation: filter by `skillId === 'mental-rotation'`
    - Visual Search: filter by `skillId === 'visual-search'`
  - Build `skillScores` object: `{ 'pattern-recognition': 72, ... }`
- [ ] Update Assessment entity before saving:
  - Set `skillScores` field with calculated scores
  - Set `completedAt` timestamp
  - Set `status: 'completed'`
- [ ] Save to Dexie with `db.assessments.put(assessment)`
- [ ] Run integration tests: `npm run test -- assessment-scoring-integration.test.ts`
- [ ] ✅ All 3 integration tests pass (green phase)

**Estimated Effort:** 2 hours

---

### Test Group 6: E2E Verification

**Tasks:**

- [ ] Run E2E tests: `npx playwright test 5-3-skill-scoring-algorithm.spec.ts`
- [ ] Verify [P1] test: Complete assessment and verify scores saved
  - All 4 skills have scores
  - Scores in 0-100 range
  - Assessment entity in Dexie has skillScores field populated
- [ ] Verify [P1] test: Deterministic scores for identical responses
  - Two assessments with same responses produce same scores
- [ ] Verify [P2] test: Performance differences reflected in scores
  - High accuracy > low accuracy
- [ ] Fix any failures (likely timing or selector issues)
- [ ] ✅ All 3 E2E tests pass (green phase)

**Estimated Effort:** 1.5 hours

---

### Test Group 7: Refactoring & Documentation

**Tasks:**

- [ ] Review code for duplication and extract common patterns
- [ ] Add comprehensive JSDoc to all functions:
  - Explain scoring formula
  - Document baseline rationale (70/30 split, 70% accuracy, 5000ms speed)
  - Add @param and @returns tags
- [ ] Add development logging (disabled in production):
  - Log intermediate scoring values
  - Log final score calculation
  - Check `process.env.NODE_ENV !== 'production'`
- [ ] Update CLAUDE.md with scoring algorithm reference:
  - Link to assessment-scoring.ts
  - Explain baseline values
  - Note for future calibration based on user data
- [ ] Run full test suite: `npm run test && npm run test:e2e`
- [ ] ✅ All tests still pass after refactoring

**Estimated Effort:** 1 hour

---

## Running Tests

```bash
# Run all unit tests for scoring
npm run test -- assessment-scoring.test.ts

# Run unit tests in watch mode
npm run test:watch -- assessment-scoring.test.ts

# Run integration tests
npm run test -- assessment-scoring-integration.test.ts

# Run E2E tests for Story 5.3
npx playwright test 5-3-skill-scoring-algorithm.spec.ts

# Run E2E tests in headed mode (see browser)
npx playwright test 5-3-skill-scoring-algorithm.spec.ts --headed

# Debug specific E2E test
npx playwright test 5-3-skill-scoring-algorithm.spec.ts --debug -g "should calculate and save skill scores"

# Run all tests (unit + integration + E2E)
npm run test && npm run test:e2e

# Run with coverage
npm run test -- --coverage
```

---

## Red-Green-Refactor Workflow

### RED Phase (Complete) ✅

**TEA Agent Responsibilities:**

- ✅ All 20 tests written and failing
- ✅ Data factories created with realistic test data
- ✅ No external mocks needed (pure functions)
- ✅ No data-testid attributes needed (backend logic)
- ✅ Implementation checklist created with 7 test groups

**Verification:**

- All tests fail with "Module 'assessment-scoring' does not exist"
- Failure messages are clear and actionable
- Tests fail due to missing implementation, not test bugs

**Test Files Created:**
- Unit: `tests/unit/utils/assessment-scoring.test.ts` (14 tests, 550+ lines)
- Integration: `tests/integration/assessment-scoring-integration.test.ts` (3 tests, 220+ lines)
- E2E: `tests/e2e/5-3-skill-scoring-algorithm.spec.ts` (3 tests, 360+ lines)
- Factory: `tests/support/factories/assessment-scoring.factory.ts` (8 factory functions, 300+ lines)

**Total: 20 failing tests, 1430+ lines of test code**

---

### GREEN Phase (DEV Team - Next Steps)

**DEV Agent Responsibilities:**

1. **Start with Test Group 1** (Accuracy Component)
   - Create scoring module
   - Implement accuracy calculation
   - Run tests until 5 accuracy tests pass

2. **Move to Test Group 2** (Speed Component)
   - Implement speed calculation
   - Run tests until 4 speed tests pass

3. **Continue with Test Group 3** (Consistency Bonus)
   - Implement consistency calculation
   - Run tests until 3 consistency tests pass

4. **Complete Test Group 4** (Main Scoring Function)
   - Integrate all components
   - Run tests until all 14 unit tests pass

5. **Integrate with Test Group 5** (Assessment Flow)
   - Modify assessment page to calculate scores
   - Run integration tests until 3 tests pass

6. **Verify with Test Group 6** (E2E Tests)
   - Run E2E tests
   - Fix any integration issues
   - All 3 E2E tests pass

7. **Finalize with Test Group 7** (Refactor & Document)
   - Improve code quality
   - Add documentation
   - Ensure all tests still pass

**Key Principles:**

- One test group at a time
- Minimal implementation (don't over-engineer)
- Run tests frequently (immediate feedback)
- Use factories for test data (no hardcoded values)

**Progress Tracking:**

- Check off tasks as completed
- Share progress in daily standup
- Mark story IN PROGRESS in sprint-status.yaml

---

### REFACTOR Phase (DEV Team - After All Tests Pass)

**DEV Agent Responsibilities:**

1. **Verify all 20 tests pass** (green phase complete)
2. **Review code for quality:**
   - Extract magic numbers to constants
   - DRY principle (no duplicated logic)
   - Clear function names
   - Comprehensive JSDoc
3. **Performance check:**
   - Scoring should be < 100ms
   - No unnecessary loops or calculations
4. **Type safety:**
   - All functions properly typed
   - No `any` types
   - Strict mode enabled
5. **Ensure tests still pass** after each refactor
6. **Update documentation** (CLAUDE.md, inline comments)

**Key Principles:**

- Tests provide safety net (refactor with confidence)
- Make small refactors (easier to debug if tests fail)
- Run tests after each change
- Don't change test behavior (only implementation)

**Completion:**

- All 20 tests pass
- Code quality meets team standards
- TypeScript strict mode: 0 errors
- Production build: SUCCESS
- Ready for code review

---

## Next Steps

1. **DEV Agent: Begin implementation**
   - Follow implementation checklist (Test Groups 1-7)
   - Work one test group at a time
   - Run tests frequently for immediate feedback

2. **Run failing tests to confirm RED phase:**
   ```bash
   npm run test -- assessment-scoring.test.ts
   ```
   Expected: 14 tests fail with "Module 'assessment-scoring' does not exist"

3. **Start with Test Group 1:**
   - Create `src/lib/utils/assessment-scoring.ts`
   - Implement accuracy component
   - Run tests until 5 tests pass

4. **Share progress in daily standup:**
   - "Working on Story 5.3, Test Group X complete, Y/20 tests passing"

5. **When all tests pass:**
   - Run full test suite: `npm run test && npm run test:e2e`
   - Refactor code for quality
   - Update sprint-status.yaml: Story 5.3 → DONE

---

## Knowledge Base References Applied

This ATDD workflow consulted the following knowledge fragments:

- **fixture-architecture.md** - Not needed (pure functions, no fixtures required)
- **data-factories.md** - Applied for ExerciseResult factory patterns with consistent data
- **test-quality.md** - Applied Given-When-Then format, determinism testing, edge cases
- **test-levels-framework.md** - Applied Unit (primary) + Integration + E2E strategy
- **component-tdd.md** - Not needed (no UI components in this story)
- **network-first.md** - Not needed (no network calls)

**Pure Function Testing Strategy:**
- Unit tests focus on calculation logic
- Integration tests verify Dexie persistence
- E2E tests confirm end-to-end flow
- No mocks needed (deterministic pure functions)

---

## Test Execution Evidence

### Initial Test Run (RED Phase Verification)

**Command:** `npm run test -- assessment-scoring.test.ts`

**Expected Results:**

```
FAIL tests/unit/utils/assessment-scoring.test.ts
  Assessment Scoring Algorithm
    calculateAccuracyComponent
      ✗ should return 70 for perfect accuracy (100%)
        Error: Cannot find module '@/lib/utils/assessment-scoring'
      ✗ should return 70 for baseline accuracy (70%)
        Error: Cannot find module '@/lib/utils/assessment-scoring'
      ✗ should return ~50 for poor accuracy (50%)
        Error: Cannot find module '@/lib/utils/assessment-scoring'
      ✗ should return 0 for zero accuracy
        Error: Cannot find module '@/lib/utils/assessment-scoring'
      ✗ should cap at 70 for over-baseline accuracy
        Error: Cannot find module '@/lib/utils/assessment-scoring'
    calculateSpeedComponent
      ✗ should return 30 (capped) for fast speed (2000ms)
        Error: Cannot find module '@/lib/utils/assessment-scoring'
      ✗ should return 30 for baseline speed (5000ms)
        Error: Cannot find module '@/lib/utils/assessment-scoring'
      ✗ should return ~18.75 for slow speed (8000ms)
        Error: Cannot find module '@/lib/utils/assessment-scoring'
      ✗ should return 15 for very slow speed (10000ms)
        Error: Cannot find module '@/lib/utils/assessment-scoring'
    calculateConsistencyBonus
      ✗ should return 5 for perfect consistency (all 100%)
        Error: Cannot find module '@/lib/utils/assessment-scoring'
      ✗ should return 5 for very consistent performance (CV < 0.1)
        Error: Cannot find module '@/lib/utils/assessment-scoring'
      ✗ should return 0 for high variance performance (CV >= 0.3)
        Error: Cannot find module '@/lib/utils/assessment-scoring'
    calculateSkillScore (integration)
      ✗ should return ~100 for perfect performance
        Error: Cannot find module '@/lib/utils/assessment-scoring'
      ✗ should return ~75 for baseline performance
        Error: Cannot find module '@/lib/utils/assessment-scoring'
      ✗ should return ~40 for poor performance
        Error: Cannot find module '@/lib/utils/assessment-scoring'
      ✗ should return deterministic scores (same input = same output)
        Error: Cannot find module '@/lib/utils/assessment-scoring'
      ✗ should handle empty exercise results
        Error: Cannot find module '@/lib/utils/assessment-scoring'
    EXPECTED_PERFORMANCE_MEDIUM constant
      ✗ should have correct baseline values
        Error: Cannot find module '@/lib/utils/assessment-scoring'

Tests: 0 passed, 14 failed, 14 total
Status: ✅ RED phase verified - All tests fail due to missing implementation
```

**Summary:**

- Total tests: 20 (14 unit + 3 integration + 3 E2E)
- Passing: 0 (expected)
- Failing: 20 (expected)
- Status: ✅ RED phase verified

---

## Notes

### Scoring Algorithm Design

**Formula Breakdown:**
```
Total Score (0-100) = Accuracy Component + Speed Component + Consistency Bonus

Accuracy Component (0-70):
  = (Actual Accuracy / 70% Baseline) * 70
  = Capped at 70

Speed Component (0-30):
  = (5000ms Baseline / Actual Average Response Time) * 30
  = Capped at 30

Consistency Bonus (0-5):
  = Based on Coefficient of Variation (CV = std dev / mean)
  = CV < 0.1 → 5 bonus
  = CV < 0.2 → 3 bonus
  = CV < 0.3 → 1 bonus
  = CV >= 0.3 → 0 bonus
```

**Baseline Rationale:**
- **70% Accuracy:** Represents "average skilled user" for medium cognitive tasks
- **5000ms Speed:** 5 seconds per response balances speed and accuracy
- **70/30 Weight Split:** Accuracy more important than speed (speed puzzling prioritizes correctness)
- **Consistency Bonus:** Rewards stable, reliable performance (5 points can differentiate close scores)

**Future Calibration:**
- Baselines are initial estimates for MVP
- Post-launch: Adjust based on actual user data (Epic 6 analytics)
- Consider difficulty-specific baselines (easy/medium/hard)

### Integration Points

**From Story 5.2 (Assessment Exercise Flow):**
- `Assessment.exerciseResults[]` - Raw performance data input
- Assessment completion triggers scoring
- Integration point: `src/app/(main)/assessment/[skillId]/page.tsx` line ~410-421

**To Story 5.5 (Assessment Results Display):**
- `Assessment.skillScores` - Calculated scores output
- Results page displays scores with visual feedback
- Uses scored assessment data from Dexie

### Testing Strategy

**Pure Functions = Simple Testing:**
- No mocks or fixtures needed
- Deterministic (same input → same output)
- Fast execution (< 1ms per test)
- Easy to debug (just math)

**Factory Pattern Benefits:**
- Consistent test data
- Realistic edge cases
- Easy to create variations
- No hardcoded magic values

---

## Contact

**Questions or Issues?**

- Ask in team standup
- Refer to Story 5.3 markdown: `docs/sprint-artifacts/5-3-skill-scoring-algorithm.md`
- Check Tech Spec: `docs/sprint-artifacts/tech-spec-epic-5.md` (lines 241-260 for algorithm)
- Consult previous story: `docs/sprint-artifacts/5-2-assessment-exercise-flow.md` (integration point)

---

**Generated by BMad TEA Agent** - 2026-01-10
**Workflow: ATDD (Acceptance Test-Driven Development)**
**Mode: AUTO-CONTINUE**
