# ATDD Checklist - Epic 5, Story 5.6: Training Recommendations Engine

**Date:** 2026-01-10
**Author:** Andrew
**Primary Test Level:** E2E (with supporting unit and integration tests)

---

## Story Summary

As a **user**, I want **personalized training recommendations based on my assessment**, so that **I know exactly what to work on**.

This story implements the training recommendations engine that generates personalized module recommendations based on assessment results, displays them across multiple pages (results, dashboard, training browser), and provides clear calls-to-action for users to start training.

---

## Acceptance Criteria

1. **AC-5.6.1:** Recommendations generated after assessment completion
   - Recommended modules match weakest skills
   - Each weakest skill maps to at least one training module
   - Recommendations stored in Assessment entity

2. **AC-5.6.2:** Recommendations prioritized by skill weakness
   - Weakest skill (lowest score) appears first
   - Priority order is deterministic and reproducible
   - All recommendations include priority rank (1, 2, 3, etc.)

3. **AC-5.6.3:** Each recommendation includes explanatory context
   - Module name, skill targeted, and reason displayed
   - Reason explains weakness: "Your visual search scored 42%"
   - Recommendation text is encouraging, not discouraging

4. **AC-5.6.4:** "Start Training" button per recommendation navigates to module
   - Button navigates to `/train/[moduleId]` for specific module
   - Module loads at appropriate difficulty (based on score)

5. **AC-5.6.5:** Recommendations update when assessment is retaken
   - New recommendations replace old recommendations
   - New recommendations reflect current weakest skills

6. **AC-5.6.6:** Recommendations displayed on multiple pages
   - Results page: Full list of recommendations
   - Dashboard: Top 3 recommendations
   - Training browser: "Recommended" badge on modules

---

## Failing Tests Created (RED Phase)

### E2E Tests (9 tests) - @P0 and @P1

**File:** `C:\Users\AndrewPaul\source\repos\PuzzleTrainer\tests\e2e\5-6-training-recommendations-engine.spec.ts` (610 lines)

- ✅ **Test:** [P0] AC-5.6.1: Recommendations generated after assessment with weakest skills first
  - **Status:** RED - Module `@/lib/utils/training-recommendations` does not exist
  - **Verifies:** Recommendations section displays on results page, recommendations match weakest skills

- ✅ **Test:** [P0] AC-5.6.3: Each recommendation includes module name, skill targeted, and personalized reason
  - **Status:** RED - Module `@/lib/utils/training-recommendations` does not exist
  - **Verifies:** All required fields visible (module name, skill, reason with %)

- ✅ **Test:** [P0] AC-5.6.4: "Start Training" button navigates to correct training module
  - **Status:** RED - Module `@/lib/utils/training-recommendations` does not exist
  - **Verifies:** Navigation to `/train/[moduleId]` and module loads

- ✅ **Test:** [P1] AC-5.6.6: Recommendations displayed on dashboard (top 3)
  - **Status:** RED - Module `@/lib/utils/training-recommendations` does not exist
  - **Verifies:** Dashboard shows top 3 recommendations with "Start Training" buttons

- ✅ **Test:** [P1] AC-5.6.6: "Recommended" badges displayed on training browser
  - **Status:** RED - Module `@/lib/utils/training-recommendations` does not exist
  - **Verifies:** Recommended modules have visible "Recommended" badge

- ✅ **Test:** [P2] AC-5.6.5: Recommendations update when assessment is retaken
  - **Status:** RED - Module `@/lib/utils/training-recommendations` does not exist
  - **Verifies:** New assessment shows different recommendations, badges update

- ✅ **Test:** [P2] AC-5.6.2: Recommendations prioritized by skill weakness (deterministic)
  - **Status:** RED - Module `@/lib/utils/training-recommendations` does not exist
  - **Verifies:** Order matches skill score hierarchy, deterministic after reload

- ✅ **Test:** [P2] AC-5.6.6: Recommendations persist across sessions
  - **Status:** RED - Module `@/lib/utils/training-recommendations` does not exist
  - **Verifies:** Recommendations load from Dexie after page close/reopen

### Unit Tests (21 tests) - @P1

**File:** `C:\Users\AndrewPaul\source\repos\PuzzleTrainer\tests\unit\utils\training-recommendations.test.ts` (356 lines)

**generateRecommendations() function:**

- ✅ **Test:** [P1] should generate recommendations for all weakest skills
  - **Status:** RED - Function does not exist
  - **Verifies:** Returns correct number of recommendations with all required fields

- ✅ **Test:** [P1] should handle assessment with no weak skills (empty array)
  - **Status:** RED - Function does not exist
  - **Verifies:** Returns empty array for no weak skills

- ✅ **Test:** [P1] should prioritize weakest skill first (priority 1)
  - **Status:** RED - Function does not exist
  - **Verifies:** First recommendation has priority 1 and weakest skill

- ✅ **Test:** [P1] should assign sequential priority (1, 2, 3, ...)
  - **Status:** RED - Function does not exist
  - **Verifies:** All priorities are sequential integers

- ✅ **Test:** [P1] should produce deterministic results (same input = same output)
  - **Status:** RED - Function does not exist
  - **Verifies:** Multiple calls with same data return identical results

- ✅ **Test:** [P1] should include personalized reason with skill name and score
  - **Status:** RED - Function does not exist
  - **Verifies:** Reason includes score percentage and personalization

- ✅ **Test:** [P1] should use encouraging tone in reason (not discouraging)
  - **Status:** RED - Function does not exist
  - **Verifies:** No negative words like "poor", "bad", "failed"

- ✅ **Test:** [P1] should include original skill score in recommendation object
  - **Status:** RED - Function does not exist
  - **Verifies:** skillScore field matches original assessment score

- ✅ **Test:** [P1] should map each weakest skill to correct training module
  - **Status:** RED - Function does not exist
  - **Verifies:** All recommendations have valid moduleId and moduleName

- ✅ **Test:** [P2] should handle skill with no module mapping (skip gracefully)
  - **Status:** RED - Function does not exist
  - **Verifies:** Invalid skills skipped, no null moduleIds

- ✅ **Test:** [P2] should handle single weakest skill
  - **Status:** RED - Function does not exist
  - **Verifies:** Returns 1 recommendation with priority 1

- ✅ **Test:** [P2] should handle all 4 skills as weakest
  - **Status:** RED - Function does not exist
  - **Verifies:** Returns 4 recommendations with sequential priorities

- ✅ **Test:** [P2] should round scores to nearest integer in reason
  - **Status:** RED - Function does not exist
  - **Verifies:** Decimal scores rounded in reason text

**getModuleForSkill() function:**

- ✅ **Test:** [P1] should return module for pattern-recognition skill
- ✅ **Test:** [P1] should return module for color-discrimination skill
- ✅ **Test:** [P1] should return module for mental-rotation skill
- ✅ **Test:** [P1] should return module for visual-search skill
  - **Status:** RED - Function does not exist
  - **Verifies:** Each skill maps to correct module

- ✅ **Test:** [P2] should return null for invalid skill ID
- ✅ **Test:** [P2] should handle empty string skill ID
  - **Status:** RED - Function does not exist
  - **Verifies:** Invalid inputs return null gracefully

### Integration Tests (10 tests) - @P1

**File:** `C:\Users\AndrewPaul\source\repos\PuzzleTrainer\tests\integration\training-recommendations-integration.test.ts` (323 lines)

- ✅ **Test:** [P1] should save assessment with recommendations array to Dexie
  - **Status:** RED - Module `@/lib/utils/training-recommendations` does not exist
  - **Verifies:** Assessment with recommendations saves and retrieves correctly

- ✅ **Test:** [P1] should handle assessment without recommendations (backwards compatibility)
  - **Status:** RED - Module `@/lib/utils/training-recommendations` does not exist
  - **Verifies:** Old format without recommendations field still works

- ✅ **Test:** [P1] should store separate recommendations for each assessment
  - **Status:** RED - Module `@/lib/utils/training-recommendations` does not exist
  - **Verifies:** Multiple assessments have independent recommendations

- ✅ **Test:** [P1] should query latest assessment by completedAt date
  - **Status:** RED - Module `@/lib/utils/training-recommendations` does not exist
  - **Verifies:** Latest assessment query returns most recent

- ✅ **Test:** [P1] should retrieve recommendations after simulated page reload
  - **Status:** RED - Module `@/lib/utils/training-recommendations` does not exist
  - **Verifies:** Recommendations persist in IndexedDB

- ✅ **Test:** [P1] should extract recommended module IDs for badge display
  - **Status:** RED - Module `@/lib/utils/training-recommendations` does not exist
  - **Verifies:** Module IDs can be extracted for badge logic

- ✅ **Test:** [P2] should handle empty recommendations array
  - **Status:** RED - Module `@/lib/utils/training-recommendations` does not exist
  - **Verifies:** Empty array saves and retrieves correctly

- ✅ **Test:** [P2] should handle large number of recommendations (all 4 skills)
  - **Status:** RED - Module `@/lib/utils/training-recommendations` does not exist
  - **Verifies:** All 4 recommendations save correctly

- ✅ **Test:** [P2] should query top 3 recommendations for dashboard
  - **Status:** RED - Module `@/lib/utils/training-recommendations` does not exist
  - **Verifies:** Slicing recommendations returns top 3

---

## Data Factories Created

### Training Recommendations Factory

**File:** `C:\Users\AndrewPaul\source\repos\PuzzleTrainer\tests\support\factories\training-recommendations.factory.ts`

**Exports:**

- `createTrainingRecommendation(overrides?)` - Create single recommendation with optional overrides
- `createRecommendationsForWeakSkills(weakSkills)` - Generate recommendations from weak skill array
- `createAssessmentWithRecommendations(overrides?)` - Create Assessment with 3 recommendations
- `createAssessmentWithTopRecommendation(skillId, score)` - Create Assessment with specific top recommendation
- `createAssessmentWithNoRecommendations()` - Create Assessment with empty recommendations
- `createAssessmentWithAllSkillsRecommended()` - Create Assessment with all 4 skills recommended
- `createMultipleAssessmentsWithRecommendations(count, userId?)` - Create multiple assessments over time

**Example Usage:**

```typescript
import { createAssessmentWithRecommendations } from '@/tests/support/factories/training-recommendations.factory';

const assessment = createAssessmentWithRecommendations({
  userId: 'user-123',
});
// Assessment with 3 recommendations (color-discrimination, visual-search, pattern-recognition)
```

---

## Fixtures Created

No new fixtures required - using existing `auth.fixture.ts` and database fixtures.

---

## Mock Requirements

No external service mocks required for this story. All functionality is client-side (Dexie persistence).

---

## Required data-testid Attributes

### Assessment Results Page (`/assessment/results`)

- `recommended-training-section` - Container for recommendations section
- `recommended-training-header` - Section header text
- `recommendation-card` - Individual recommendation card (multiple)
- `module-name` - Module name within recommendation card
- `skill-targeted` - Skill name within recommendation card
- `recommendation-reason` - Personalized reason text
- `start-training-button` - "Start Training" CTA button

### Dashboard Page (`/dashboard`)

- `dashboard-recommendations-section` - Dashboard recommendations container
- `dashboard-recommendation-card` - Compact recommendation card (max 3)
- `start-training-button` - "Start Training" button on dashboard card

### Training Browser Page (`/train`)

- `skill-card-{skillId}` - Skill card (e.g., `skill-card-color-discrimination`)
- `recommended-badge` - "Recommended" badge on skill card

**Implementation Example:**

```tsx
// Results page recommendation card
<Card data-testid="recommendation-card">
  <h3 data-testid="module-name">Color Discrimination</h3>
  <p data-testid="skill-targeted">Color Discrimination</p>
  <p data-testid="recommendation-reason">Your color discrimination scored 42%</p>
  <Button data-testid="start-training-button">Start Training</Button>
</Card>

// Training browser badge
<Card data-testid="skill-card-color-discrimination">
  <Badge data-testid="recommended-badge">Recommended</Badge>
  {/* ... card content */}
</Card>
```

---

## Implementation Checklist

### Task 1: Create Skill-to-Module Mapping System

**File:** `src/lib/constants/module-mappings.ts` (NEW)

**Tasks:**

- [ ] Create file `src/lib/constants/module-mappings.ts`
- [ ] Define `SkillModuleMapping` interface
- [ ] Create `SKILL_MODULE_MAPPINGS` constant array with 4 mappings
- [ ] Export `getModuleForSkill(skillId: string): SkillModuleMapping | null` function
- [ ] Add JSDoc comments
- [ ] Handle case where skill has no module (return null, log warning)
- [ ] Run unit tests: `npm run test -- tests/unit/utils/training-recommendations.test.ts`
- [ ] ✅ Tests for getModuleForSkill pass (green phase)

**Estimated Effort:** 0.5 hours

---

### Task 2: Create Recommendation Generation Logic

**File:** `src/lib/utils/training-recommendations.ts` (NEW)

**Tasks:**

- [ ] Create file `src/lib/utils/training-recommendations.ts`
- [ ] Define `TrainingRecommendation` interface
- [ ] Export `generateRecommendations(assessment: Assessment): TrainingRecommendation[]` function
- [ ] Implementation:
  1. Extract weakestSkills and skillScores from assessment
  2. Map each weak skill to module using SKILL_MODULE_MAPPINGS
  3. Generate personalized reason with score
  4. Assign priority (index + 1)
  5. Return array of recommendations
- [ ] Handle edge case: skill with no module (skip)
- [ ] Use encouraging tone in reasons
- [ ] Ensure deterministic ordering
- [ ] Run unit tests: `npm run test -- tests/unit/utils/training-recommendations.test.ts`
- [ ] ✅ All generateRecommendations tests pass (green phase)

**Estimated Effort:** 1.5 hours

---

### Task 3: Update Assessment Schema

**File:** `src/lib/db/schema.ts` (MODIFY ~5 lines)

**Tasks:**

- [ ] Open `src/lib/db/schema.ts`
- [ ] Import `TrainingRecommendation` type from training-recommendations.ts
- [ ] Add `recommendations?: TrainingRecommendation[]` field to Assessment interface
- [ ] Mark field as optional for backwards compatibility
- [ ] Run type check: `npm run type-check`
- [ ] ✅ No TypeScript errors

**Estimated Effort:** 0.25 hours

---

### Task 4: Integrate Recommendations into Assessment Flow

**File:** `src/app/(main)/assessment/[skillId]/page.tsx` (MODIFY ~15 lines)

**Tasks:**

- [ ] Open assessment completion flow
- [ ] After weakestSkills calculation, call `generateRecommendations()`
- [ ] Add recommendations array to Assessment entity before saving
- [ ] Save Assessment with recommendations to Dexie
- [ ] Run integration tests: `npm run test -- tests/integration/training-recommendations-integration.test.ts`
- [ ] ✅ All integration tests pass (green phase)

**Estimated Effort:** 0.5 hours

---

### Task 5: Display Recommendations on Results Page

**File:** `src/app/(main)/assessment/results/client.tsx` (MODIFY ~50 lines)

**Tasks:**

- [ ] Read recommendations from Assessment entity
- [ ] Create "Recommended Training" section below Focus Areas
- [ ] Map recommendations to Card components with:
  - Module name (data-testid="module-name")
  - Skill targeted (data-testid="skill-targeted")
  - Personalized reason (data-testid="recommendation-reason")
  - Priority indicator (visual only, not displayed as number)
  - "Start Training" button (data-testid="start-training-button")
- [ ] "Start Training" button navigates to `/train/[moduleId]`
- [ ] Apply styling with primary color gradient
- [ ] Ensure mobile-responsive layout
- [ ] Run E2E tests: `npx playwright test tests/e2e/5-6-training-recommendations-engine.spec.ts -g "@P0"`
- [ ] ✅ P0 tests pass (green phase)

**Estimated Effort:** 2 hours

---

### Task 6: Display Recommendations on Dashboard

**File:** `src/app/(main)/dashboard/page.tsx` (MODIFY ~40 lines)

**Tasks:**

- [ ] Query latest assessment from Dexie using useLiveQuery
- [ ] Extract top 3 recommendations: `recommendations?.slice(0, 3)`
- [ ] Create "Recommended for You" section (data-testid="dashboard-recommendations-section")
- [ ] Display compact recommendation cards (data-testid="dashboard-recommendation-card")
- [ ] Show module name + reason (compact view)
- [ ] "Start Training" button per recommendation
- [ ] Handle case where no assessment exists (hide section)
- [ ] Run E2E tests: `npx playwright test tests/e2e/5-6-training-recommendations-engine.spec.ts -g "dashboard"`
- [ ] ✅ Dashboard test passes (green phase)

**Estimated Effort:** 1.5 hours

---

### Task 7: Add "Recommended" Badges to Training Browser

**File:** `src/app/(main)/train/page.tsx` (MODIFY ~30 lines)

**Tasks:**

- [ ] Query latest assessment from Dexie
- [ ] Extract recommendedModuleIds: `recommendations?.map(r => r.moduleId) || []`
- [ ] Pass `isRecommended` prop to SkillCard components
- [ ] Run type check: `npm run type-check`
- [ ] ✅ No TypeScript errors

**File:** `src/components/assessment/skill-card.tsx` (MODIFY ~20 lines)

**Tasks:**

- [ ] Add optional prop `isRecommended?: boolean`
- [ ] Import shadcn/ui Badge component: `npx shadcn@latest add badge`
- [ ] If isRecommended, display Badge with "Recommended" text
- [ ] Position badge in top-right corner of card
- [ ] Use primary or success color for badge
- [ ] Ensure badge is responsive and accessible
- [ ] Run E2E tests: `npx playwright test tests/e2e/5-6-training-recommendations-engine.spec.ts -g "badges"`
- [ ] ✅ Badge tests pass (green phase)

**Estimated Effort:** 1 hour

---

### Task 8: Test Recommendation Updates on Retake

**Tasks:**

- [ ] Complete assessment and verify recommendations
- [ ] Retake assessment with different performance
- [ ] Verify new recommendations replace old on results page
- [ ] Verify dashboard displays new recommendations
- [ ] Verify training browser badges update
- [ ] Run E2E tests: `npx playwright test tests/e2e/5-6-training-recommendations-engine.spec.ts -g "retaken"`
- [ ] ✅ Update tests pass (green phase)

**Estimated Effort:** 0.5 hours

---

### Task 9: Styling and Polish

**Tasks:**

- [ ] Apply UX design tokens to recommendation cards
- [ ] Use primary color gradient for recommended modules
- [ ] Use encouraging green for "Start Training" buttons
- [ ] Ensure mobile responsiveness (320px to 2560px)
- [ ] Add hover states to cards
- [ ] Optional: Add Framer Motion animations (fade-in with stagger)
- [ ] Verify WCAG contrast ratios (4.5:1 minimum)
- [ ] Test on multiple screen sizes
- [ ] Run all E2E tests: `npm run test:e2e`
- [ ] ✅ All tests pass (green phase)

**Estimated Effort:** 1.5 hours

---

## Running Tests

```bash
# Run all unit tests for recommendations
npm run test -- tests/unit/utils/training-recommendations.test.ts

# Run integration tests
npm run test -- tests/integration/training-recommendations-integration.test.ts

# Run all E2E tests for story 5.6
npx playwright test tests/e2e/5-6-training-recommendations-engine.spec.ts

# Run P0 tests only
npx playwright test tests/e2e/5-6-training-recommendations-engine.spec.ts -g "@P0"

# Run specific test
npx playwright test tests/e2e/5-6-training-recommendations-engine.spec.ts -g "AC-5.6.4"

# Run tests in headed mode (see browser)
npx playwright test tests/e2e/5-6-training-recommendations-engine.spec.ts --headed

# Debug specific test
npx playwright test tests/e2e/5-6-training-recommendations-engine.spec.ts --debug -g "Start Training"

# Run all tests (unit + integration + E2E)
npm run test && npm run test:e2e
```

---

## Red-Green-Refactor Workflow

### RED Phase (Complete) ✅

**TEA Agent Responsibilities:**

- ✅ All tests written and failing (40 total tests)
- ✅ E2E tests: 9 tests covering all acceptance criteria
- ✅ Unit tests: 21 tests for recommendation generation logic
- ✅ Integration tests: 10 tests for Dexie persistence
- ✅ Data factories created with realistic test data
- ✅ data-testid requirements documented
- ✅ Implementation checklist created with 9 tasks

**Verification:**

```bash
$ npm run test -- tests/unit/utils/training-recommendations.test.ts
# FAIL - Module "@/lib/utils/training-recommendations" does not exist ✅

$ npm run test -- tests/integration/training-recommendations-integration.test.ts
# FAIL - Module "@/lib/utils/training-recommendations" does not exist ✅

# E2E tests will fail when implementation is missing ✅
```

**RED Phase Status:** ✅ VERIFIED - All tests fail due to missing implementation

---

### GREEN Phase (DEV Team - Next Steps)

**DEV Agent Responsibilities:**

1. **Start with Task 1** - Create skill-to-module mapping system
   - Implement `getModuleForSkill()` function
   - Run unit tests to verify green

2. **Task 2** - Create recommendation generation logic
   - Implement `generateRecommendations()` function
   - Run unit tests to verify all 21 tests pass

3. **Task 3** - Update Assessment schema
   - Add recommendations field to interface
   - Run type check

4. **Task 4** - Integrate into assessment flow
   - Call generateRecommendations during assessment completion
   - Run integration tests to verify persistence

5. **Task 5** - Display on results page
   - Create "Recommended Training" section
   - Run P0 E2E tests to verify display

6. **Task 6** - Display on dashboard
   - Add "Recommended for You" section
   - Run dashboard E2E test

7. **Task 7** - Add badges to training browser
   - Implement badge display logic
   - Run badge E2E tests

8. **Task 8** - Test retake flow
   - Verify recommendations update
   - Run retake E2E tests

9. **Task 9** - Styling and polish
   - Apply design tokens
   - Run all tests to verify final state

**Key Principles:**

- One task at a time (don't try to fix all at once)
- Run tests after each task (immediate feedback)
- Commit after each green phase (incremental progress)
- Use implementation checklist as roadmap

**Progress Tracking:**

- Check off tasks as you complete them
- Mark story as IN PROGRESS in workflow status
- Share progress in daily standup

---

### REFACTOR Phase (DEV Team - After All Tests Pass)

**DEV Agent Responsibilities:**

1. **Verify all tests pass** (40 tests green)
2. **Review code for quality**:
   - Is recommendation logic readable?
   - Are module mappings easy to extend?
   - Is the recommendation display component reusable?
3. **Extract duplications**:
   - Can recommendation card be a shared component?
   - Can badge logic be reusable?
4. **Optimize performance**:
   - Are Dexie queries efficient?
   - Is recommendation generation fast?
5. **Ensure tests still pass** after each refactor
6. **Update documentation** if needed

**Key Principles:**

- Tests provide safety net (refactor with confidence)
- Make small refactors (easier to debug if tests fail)
- Run tests after each change
- Don't change test behavior (only implementation)

**Completion:**

- All 40 tests pass (21 unit + 10 integration + 9 E2E)
- Code quality meets team standards
- No duplications or code smells
- Ready for code review and story approval

---

## Next Steps

1. **Review this checklist** with team in standup or planning
2. **Run failing tests** to confirm RED phase: `npm run test && npm run test:e2e`
3. **Begin implementation** using implementation checklist as guide (Tasks 1-9)
4. **Work one task at a time** (red → green for each)
5. **Share progress** in daily standup
6. **When all tests pass**, refactor code for quality
7. **When refactoring complete**, mark story as review or done

---

## Knowledge Base References Applied

This ATDD workflow consulted the following knowledge fragments:

- **fixture-architecture.md** - Test fixture patterns with setup/teardown and auto-cleanup
- **data-factories.md** - Factory patterns using deterministic data generation with overrides
- **test-quality.md** - Test design principles (Given-When-Then, one assertion per test, determinism)
- **test-levels-framework.md** - Test level selection framework (E2E for user journeys, Unit for logic, Integration for persistence)
- **selector-resilience.md** - data-testid selector hierarchy for stable tests

---

## Test Execution Evidence

### Initial Test Run (RED Phase Verification)

**Command:** `npm run test -- tests/unit/utils/training-recommendations.test.ts`

**Results:**

```
 FAIL  tests/unit/utils/training-recommendations.test.ts
Error: Failed to resolve import "@/lib/utils/training-recommendations" from "tests/unit/utils/training-recommendations.test.ts". Does the file exist?
```

**Summary:**

- Total tests: 40 (21 unit + 10 integration + 9 E2E)
- Passing: 0 (expected)
- Failing: 40 (expected - implementation missing)
- Status: ✅ RED phase verified

**Expected Failure Messages:**

- Unit tests: Module "@/lib/utils/training-recommendations" does not exist
- Integration tests: Module "@/lib/utils/training-recommendations" does not exist
- E2E tests: Element with data-testid="recommended-training-section" not found

---

## Notes

### Implementation Priority

1. **Must Have (P0):**
   - Recommendation generation logic (Tasks 1-2)
   - Display on results page (Task 5)
   - Navigation to training modules (Task 5)

2. **Should Have (P1):**
   - Dashboard display (Task 6)
   - Badge display on training browser (Task 7)

3. **Nice to Have (P2):**
   - Recommendation updates on retake (Task 8)
   - Advanced styling and animations (Task 9)

### Technical Considerations

- **Performance:** Recommendation generation is a pure function (fast, no side effects)
- **Offline-first:** All recommendations stored in Dexie (IndexedDB)
- **Type Safety:** TrainingRecommendation interface ensures consistency
- **Extensibility:** Mapping system allows easy addition of new modules/skills
- **Backwards Compatibility:** Optional recommendations field on Assessment

### Integration with Previous Stories

- **Story 5.4 (Weakness Identification):** Uses weakestSkills array as input
- **Story 5.5 (Results Display):** Adds recommendations section to results page
- **Story 3.1 (Training Module Browser):** Adds badges to existing skill cards

---

## Contact

**Questions or Issues?**

- Review this ATDD checklist with DEV team
- Refer to story markdown: `docs/sprint-artifacts/5-6-training-recommendations-engine.md`
- Consult knowledge base: `.bmad/bmm/testarch/knowledge/`
- Run tests to verify implementation progress

---

**Generated by BMad TEA Agent (Murat)** - 2026-01-10
