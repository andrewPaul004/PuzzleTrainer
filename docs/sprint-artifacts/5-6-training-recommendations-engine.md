# Story 5.6: Training Recommendations Engine

Status: in-progress (Phase 1 Core Logic Complete - awaiting Phase 2 UI Display)

## Story

As a **user**,
I want **personalized training recommendations based on my assessment**,
So that **I know exactly what to work on**.

## Acceptance Criteria

1. **AC-5.6.1:** Recommendations generated after assessment completion
   - Given assessment results are available with skillScores and weakestSkills
   - When recommendations are generated
   - Then recommended modules match weakest skills
   - And each weakest skill maps to at least one training module
   - And recommendations are stored in Assessment entity

2. **AC-5.6.2:** Recommendations prioritized by skill weakness
   - Given multiple weak skills identified
   - When recommendations are ordered
   - Then weakest skill (lowest score) appears first
   - And second weakest appears second, and so on
   - And priority order is deterministic and reproducible
   - And all recommendations include priority rank (1, 2, 3, etc.)

3. **AC-5.6.3:** Each recommendation includes explanatory context
   - Given a recommended module
   - When displayed to the user
   - Then I see: module name, skill targeted, and reason for recommendation
   - And reason explains my weakness: "Your visual search scored 42%"
   - And reason is personalized to my specific score
   - And recommendation text is encouraging, not discouraging

4. **AC-5.6.4:** "Start Training" button per recommendation navigates to module
   - Given I see a list of recommendations
   - When I click "Start Training" for a recommendation
   - Then I navigate to `/train/[moduleId]` for that specific module
   - And the module loads at the appropriate difficulty (based on score)
   - And I can immediately begin training

5. **AC-5.6.5:** Recommendations update when assessment is retaken
   - Given I have taken the assessment previously
   - When I retake the assessment and complete it
   - Then new recommendations replace old recommendations
   - And new recommendations reflect current weakest skills
   - And previous recommendations are not shown
   - And recommendations stored in latest Assessment entity

6. **AC-5.6.6:** Recommendations displayed on multiple pages
   - Given I have completed an assessment
   - When I navigate to `/assessment/results`
   - Then I see my recommendations listed
   - And when I navigate to `/dashboard`
   - Then I see my top 3 recommendations
   - And when I navigate to `/train`
   - Then recommended modules display "Recommended" badge
   - And recommendations persist across sessions (Dexie)

## Tasks / Subtasks

- [x] Task 1: Create Skill-to-Module Mapping System (AC: #1)
  - [x] Subtask 1.1: Create `src/lib/constants/module-mappings.ts`
  - [x] Subtask 1.2: Define mapping structure:
    ```typescript
    interface SkillModuleMapping {
      skillId: string;
      moduleId: string;
      moduleName: string;
      moduleDescription: string;
    }
    const SKILL_MODULE_MAPPINGS: SkillModuleMapping[] = [
      { skillId: 'pattern-recognition', moduleId: 'pattern-recognition', moduleName: 'Pattern Recognition', moduleDescription: '...' },
      { skillId: 'color-discrimination', moduleId: 'color-discrimination', moduleName: 'Color Discrimination', moduleDescription: '...' },
      { skillId: 'mental-rotation', moduleId: 'mental-rotation', moduleName: 'Mental Rotation', moduleDescription: '...' },
      { skillId: 'visual-search', moduleId: 'visual-search', moduleName: 'Visual Search', moduleDescription: '...' },
    ];
    ```
  - [x] Subtask 1.3: Export function `getModuleForSkill(skillId: string): SkillModuleMapping | null`
  - [x] Subtask 1.4: Ensure all 4 MVP skills map to existing training modules
  - [x] Subtask 1.5: Add JSDoc comments explaining mapping purpose
  - [x] Subtask 1.6: Handle case where skill has no module (return null, log warning)

- [ ] Task 2: Create Recommendation Generation Logic (AC: #1, #2, #3)
  - [ ] Subtask 2.1: Create `src/lib/utils/training-recommendations.ts`
  - [ ] Subtask 2.2: Define TrainingRecommendation interface:
    ```typescript
    interface TrainingRecommendation {
      moduleId: string;
      moduleName: string;
      skillTargeted: string;
      reason: string; // e.g., "Your visual search scored 42%"
      priority: number; // 1 = highest priority
      skillScore: number; // Original score for context
    }
    ```
  - [ ] Subtask 2.3: Export function `generateRecommendations(assessment: Assessment): TrainingRecommendation[]`
  - [ ] Subtask 2.4: Implementation steps:
    1. Extract weakestSkills array from assessment
    2. For each weakest skill (in order):
       - Map skill to module using SKILL_MODULE_MAPPINGS
       - Get skill score from assessment.skillScores
       - Generate personalized reason: `"Your ${skillName} scored ${score}%"`
       - Create TrainingRecommendation with priority (1st weakest = priority 1)
    3. Return array of recommendations (3-5 items)
  - [ ] Subtask 2.5: Handle edge case: weakest skill has no module (skip, log warning)
  - [ ] Subtask 2.6: Ensure deterministic ordering (same input = same output)
  - [ ] Subtask 2.7: Add encouraging tone to reasons: "scored 42%" → "scored 42% - let's improve that!"
  - [ ] Subtask 2.8: Add unit tests for recommendation generation

- [ ] Task 3: Integrate Recommendations into Assessment Flow (AC: #1, #5)
  - [ ] Subtask 3.1: Modify `src/app/(main)/assessment/[skillId]/page.tsx`
  - [ ] Subtask 3.2: After assessment completion (when weakestSkills calculated):
    ```typescript
    const recommendations = generateRecommendations({
      skillScores,
      weakestSkills,
      exerciseResults: state.exerciseResults,
    });

    const assessment: Assessment = {
      // ... existing fields
      recommendations, // Add recommendations array
    };
    ```
  - [ ] Subtask 3.3: Update Assessment interface in `src/lib/db/schema.ts`:
    ```typescript
    interface Assessment {
      // ... existing fields
      recommendations?: TrainingRecommendation[]; // Optional for backwards compatibility
    }
    ```
  - [ ] Subtask 3.4: Save Assessment with recommendations to Dexie
  - [ ] Subtask 3.5: Verify recommendations persist across sessions
  - [ ] Subtask 3.6: Test recommendation generation with various skill score distributions

- [ ] Task 4: Display Recommendations on Results Page (AC: #3, #4, #6)
  - [ ] Subtask 4.1: Modify `src/app/(main)/assessment/results/client.tsx`
  - [ ] Subtask 4.2: Read recommendations from Assessment entity
  - [ ] Subtask 4.3: Create "Recommended Training" section below Focus Areas
  - [ ] Subtask 4.4: Display each recommendation in a Card:
    - Module name as header
    - Skill targeted (e.g., "Pattern Recognition")
    - Personalized reason (e.g., "Your pattern recognition scored 38%")
    - Priority indicator (1st, 2nd, 3rd)
    - "Start Training" button
  - [ ] Subtask 4.5: Style recommendations with primary color gradient (gamified feel)
  - [ ] Subtask 4.6: "Start Training" button navigates to `/train/[moduleId]`
  - [ ] Subtask 4.7: Ensure mobile-responsive layout (cards stack vertically)
  - [ ] Subtask 4.8: Test with 3, 4, and 5 recommendations
  - [ ] Subtask 4.9: Test "Start Training" navigation flow

- [ ] Task 5: Display Recommendations on Dashboard (AC: #6)
  - [ ] Subtask 5.1: Modify `src/app/(main)/dashboard/page.tsx` (Story 6.1 - future)
  - [ ] Subtask 5.2: Query latest assessment from Dexie:
    ```typescript
    const latestAssessment = useLiveQuery(() =>
      db.assessments
        .where('userId').equals(userId)
        .reverse()
        .sortBy('completedAt')
        .then(results => results[0])
    );
    ```
  - [ ] Subtask 5.3: Display top 3 recommendations in a "Recommended for You" section
  - [ ] Subtask 5.4: Show compact recommendation cards (module name + reason)
  - [ ] Subtask 5.5: "Start Training" button per recommendation
  - [ ] Subtask 5.6: Handle case where no assessment exists (skip section)
  - [ ] Subtask 5.7: Test dashboard recommendations display
  - [ ] Subtask 5.8: Ensure recommendations update after new assessment

- [ ] Task 6: Add "Recommended" Badges to Training Browser (AC: #6)
  - [ ] Subtask 6.1: Modify `src/app/(main)/train/page.tsx` (Story 3.1)
  - [ ] Subtask 6.2: Query latest assessment from Dexie (same as dashboard)
  - [ ] Subtask 6.3: Extract recommendedModuleIds from assessment.recommendations:
    ```typescript
    const recommendedModuleIds = latestAssessment?.recommendations?.map(r => r.moduleId) || [];
    ```
  - [ ] Subtask 6.4: Pass `isRecommended` prop to SkillCard component:
    ```typescript
    <SkillCard
      skill={skill}
      isRecommended={recommendedModuleIds.includes(skill.id)}
    />
    ```
  - [ ] Subtask 6.5: Modify `src/components/assessment/skill-card.tsx`
  - [ ] Subtask 6.6: Add optional prop `isRecommended?: boolean`
  - [ ] Subtask 6.7: If isRecommended, display "Recommended" badge:
    - Use shadcn/ui Badge component
    - Position: top-right corner of card
    - Color: primary (#8b5cf6) or success (#10b981)
    - Text: "Recommended" or "Recommended for You"
  - [ ] Subtask 6.8: Test badge display on recommended modules
  - [ ] Subtask 6.9: Test that non-recommended modules have no badge
  - [ ] Subtask 6.10: Ensure badge is responsive and accessible

- [ ] Task 7: Handle Recommendation Updates on Retake (AC: #5)
  - [ ] Subtask 7.1: Verify that new assessment creates new Assessment entity
  - [ ] Subtask 7.2: Verify that new assessment has its own recommendations array
  - [ ] Subtask 7.3: Verify that results page displays latest recommendations
  - [ ] Subtask 7.4: Verify that dashboard displays latest recommendations
  - [ ] Subtask 7.5: Verify that training browser badges update after retake
  - [ ] Subtask 7.6: Test complete flow: assessment 1 → recommendations → retake → new recommendations
  - [ ] Subtask 7.7: Ensure old recommendations are not displayed anywhere

- [ ] Task 8: Unit Tests for Recommendation Logic (AC: #1, #2, #3) @P1
  - [ ] Subtask 8.1: Create `tests/unit/utils/training-recommendations.test.ts`
  - [ ] Subtask 8.2: Test generateRecommendations():
    - 3 weak skills → 3 recommendations
    - 5 weak skills → 5 recommendations
    - Weakest skill = priority 1, second weakest = priority 2, etc.
    - Reason includes skill name and score
    - moduleId maps correctly to skillId
  - [ ] Subtask 8.3: Test edge cases:
    - Assessment with no weak skills (return empty array)
    - Weak skill with no module mapping (skip that skill)
    - All skills weak (all 4 recommended)
  - [ ] Subtask 8.4: Test determinism: same input → same output
  - [ ] Subtask 8.5: Test reason personalization with different scores (20%, 50%, 70%)
  - [ ] Subtask 8.6: Run unit tests with `npm run test`

- [ ] Task 9: Integration Tests for Recommendation Persistence (AC: #6) @P1
  - [ ] Subtask 9.1: Create or extend `tests/integration/training-recommendations-integration.test.ts`
  - [ ] Subtask 9.2: Test assessment save with recommendations:
    - Complete assessment
    - Generate recommendations
    - Save Assessment to Dexie with recommendations array
    - Query back from Dexie
    - Verify recommendations array present and correct
  - [ ] Subtask 9.3: Test recommendations persist across sessions:
    - Save assessment
    - Reload page (simulate browser restart)
    - Query assessment
    - Verify recommendations still present
  - [ ] Subtask 9.4: Test recommendation update on retake:
    - Complete first assessment (recommendations A)
    - Complete second assessment (recommendations B)
    - Verify latest assessment has recommendations B
    - Verify old assessment A still has original recommendations
  - [ ] Subtask 9.5: Run integration tests with `npm run test`

- [ ] Task 10: E2E Tests for Recommendation Flow (AC: #4, #6) @P0
  - [ ] Subtask 10.1: Create `tests/e2e/5-6-training-recommendations-engine.spec.ts`
  - [ ] Subtask 10.2: Test [P0] Complete assessment and see recommendations:
    - Navigate to /assessment
    - Complete all 4 skills (vary scores to create weak skills)
    - Verify redirect to /assessment/results
    - Verify "Recommended Training" section displays
    - Verify 3-5 recommendations shown with module names, reasons
  - [ ] Subtask 10.3: Test [P0] Start training from recommendation:
    - Click "Start Training" on first recommendation
    - Verify navigation to /train/[moduleId]
    - Verify module loads correctly
  - [ ] Subtask 10.4: Test [P1] Recommended badges on training browser:
    - Complete assessment
    - Navigate to /train
    - Verify recommended modules have "Recommended" badge
    - Verify non-recommended modules have no badge
  - [ ] Subtask 10.5: Test [P1] Dashboard recommendations display:
    - Complete assessment
    - Navigate to /dashboard
    - Verify top 3 recommendations displayed
    - Verify "Start Training" buttons work
  - [ ] Subtask 10.6: Test [P2] Recommendations update on retake:
    - Complete first assessment (create weak skills A)
    - Note recommendations
    - Retake assessment (create different weak skills B)
    - Verify new recommendations reflect B, not A
    - Verify training browser badges update
  - [ ] Subtask 10.7: Run E2E tests with `npx playwright test`

- [ ] Task 11: Styling and Polish (AC: #3, #4)
  - [ ] Subtask 11.1: Apply UX design tokens to recommendation cards:
    - Use primary color gradient for recommended modules
    - Use encouraging green for "Start Training" buttons
    - Use muted colors for priority indicators
  - [ ] Subtask 11.2: Ensure recommendation cards match gamified design direction
  - [ ] Subtask 11.3: Add spacing between recommendations (gap-4 or space-y-4)
  - [ ] Subtask 11.4: Ensure mobile responsiveness:
    - Recommendations stack vertically on mobile
    - "Start Training" button full-width on mobile
    - Badge positioning adapts to card size
  - [ ] Subtask 11.5: Add hover states to recommendation cards
  - [ ] Subtask 11.6: Add animations with Framer Motion (optional):
    - Recommendations fade-in with stagger
    - Badge pulse animation on initial display
  - [ ] Subtask 11.7: Test on multiple screen sizes (320px to 2560px)
  - [ ] Subtask 11.8: Verify WCAG contrast ratios (4.5:1 for text)

- [ ] Task 12: Documentation and Dev Notes
  - [ ] Subtask 12.1: Update story markdown with implementation notes
  - [ ] Subtask 12.2: Document recommendation generation algorithm
  - [ ] Subtask 12.3: Document skill-to-module mapping strategy
  - [ ] Subtask 12.4: Note any deviations from original plan
  - [ ] Subtask 12.5: Update file list with created/modified files
  - [ ] Subtask 12.6: Document test results (unit, integration, E2E)
  - [ ] Subtask 12.7: Mark story status as "review" in sprint-status.yaml

## Dev Notes

### Requirements Context Summary

**From Epics (epics.md:1371-1400):**

Story 5.6 implements the training recommendations engine that generates personalized module recommendations based on assessment results, displays them across multiple pages, and provides clear calls-to-action for users to start training.

**As a user, I want personalized training recommendations based on my assessment, so that I know exactly what to work on.**

**Key Requirements:**
- Recommended modules match weakest skills from assessment
- Priority order: weakest skill first
- Each recommendation shows: module name, skill targeted, why recommended
- "Start Training" button per recommendation
- Recommendations update if assessment is retaken
- Recommendations shown on: results page, dashboard, training browser (badges)

**From Tech Spec (tech-spec-epic-5.md:459-465):**
- **AC-5.6:** Recommendations generated from weakestSkills array
- **AC-5.6:** Priority order (weakest first)
- **AC-5.6:** Personalized reasons ("Your visual search scored 42%")
- **AC-5.6:** "Start Training" button navigates to module
- **AC-5.6:** Recommendations persist in Assessment entity
- **AC-5.6:** Display on multiple pages (results, dashboard, train browser)

**From Architecture (architecture.md):**
- Recommendation logic: `src/lib/utils/training-recommendations.ts`
- Module mappings: `src/lib/constants/module-mappings.ts`
- Display on results page, dashboard, training browser
- Offline-first: recommendations persist in Dexie

**From UX Design Specification (ux-design-specification.md):**
- Gamified design direction: encouraging, motivating
- Primary color gradient for recommended modules
- "Recommended" badge on training browser
- Mobile-responsive card layout
- Section spacing: space-y-6 or gap-6

### Learnings from Previous Story

**From Story 5.5 (Assessment Results Display) - Status: done (Completion Verified 2026-01-10)**

#### Assessment Entity (Ready to Use):

```typescript
// src/lib/db/schema.ts
interface Assessment {
  id: string;                           // UUID
  userId: string;                       // User ID
  completedAt: Date;                    // ISO 8601 string
  skillScores: Record<string, number>;  // ✅ Story 5.3
  weakestSkills: string[];              // ✅ Story 5.4 (ordered weakest to strongest)
  exerciseResults: ExerciseResult[];    // Raw exercise data
  synced: boolean;                      // Sync status
  recommendations?: TrainingRecommendation[]; // 🆕 Story 5.6 will add this field
}
```

#### What Story 5.6 MUST Implement:

**1. Generate Recommendations from weakestSkills:**
- Input: Assessment entity with `weakestSkills` array (already populated by Story 5.4)
- Process: Map each weakest skill to a training module
- Output: Array of TrainingRecommendation objects

**2. Store Recommendations in Assessment Entity:**
- Add `recommendations` field to Assessment interface
- Save recommendations during assessment completion flow
- Persist to Dexie for offline access

**3. Display Recommendations on Results Page:**
- Read recommendations from Assessment entity
- Display in "Recommended Training" section
- Include "Start Training" button per recommendation

**4. Display Recommendations on Dashboard:**
- Query latest assessment from Dexie
- Show top 3 recommendations in "Recommended for You" section
- Provide quick-start CTAs

**5. Add "Recommended" Badges to Training Browser:**
- Query latest assessment from Dexie
- Extract recommendedModuleIds from recommendations array
- Pass isRecommended prop to SkillCard component
- Display badge on recommended modules

#### Integration Points:

**From Story 5.5 (Results Page):**
```typescript
// src/app/(main)/assessment/results/client.tsx
// Story 5.6 will ADD "Recommended Training" section below Focus Areas
```

**From Story 5.4 (Weakness Identification):**
```typescript
// weakestSkills array is already ordered from weakest to strongest
// Story 5.6 will use this ordering for priority (1st weakest = priority 1)
```

**From Story 5.2 (Assessment Flow):**
```typescript
// src/app/(main)/assessment/[skillId]/page.tsx
// Story 5.6 will MODIFY assessment completion to include recommendations generation
```

**From Story 3.1 (Training Module Browser):**
```typescript
// src/app/(main)/train/page.tsx
// Story 5.6 will MODIFY to query latest assessment and display badges
```

#### Files from Story 5.5 (DO NOT MODIFY):

1. `src/lib/utils/assessment-comparison.ts` - Comparison logic (Story 5.5)
2. `src/components/assessment/results-chart.tsx` - Chart component (Story 5.5)
3. `src/components/assessment/focus-areas.tsx` - Focus areas display (Story 5.5)

#### Files from Story 5.4 (DO NOT MODIFY):

1. `src/lib/utils/assessment-scoring.ts` - Scoring and weakness identification
2. Assessment.weakestSkills array (already computed and ordered)

#### Quality Standards from Story 5.5:

**Must Maintain:**
- ✅ TypeScript strict mode: 0 errors (REQUIRED)
- ✅ Production build: SUCCESS
- ✅ Responsive design: Mobile and desktop
- ✅ Accessibility: WCAG AA compliance
- ✅ Offline-first: Recommendations display from Dexie
- ✅ Test coverage: @P0 for critical path, @P1 for core features

**Testing Priorities for Story 5.6:**
- [P0] Recommendations generated after assessment
- [P0] Start training from recommendation navigates correctly
- [P1] Recommended badges display on training browser
- [P1] Dashboard recommendations display top 3
- [P2] Recommendations update after retake

#### Technical Implementation Notes:

**Skill-to-Module Mapping:**
- MVP: 4 skills map to 4 modules (1:1 mapping)
- Future: Multiple modules per skill (e.g., Pattern Recognition → 2 modules)
- Mapping stored in constants file for easy updates

**Recommendation Generation Algorithm:**
```typescript
function generateRecommendations(assessment: Assessment): TrainingRecommendation[] {
  // 1. Get weakestSkills array (already ordered by Story 5.4)
  const { weakestSkills, skillScores } = assessment;

  // 2. Map each weak skill to a module
  const recommendations = weakestSkills.map((skillId, index) => {
    const module = getModuleForSkill(skillId);
    const score = skillScores[skillId];

    return {
      moduleId: module.id,
      moduleName: module.name,
      skillTargeted: module.skillName,
      reason: `Your ${module.skillName.toLowerCase()} scored ${Math.round(score)}%`,
      priority: index + 1, // 1st weakest = priority 1
      skillScore: score,
    };
  }).filter(Boolean); // Remove nulls if skill has no module

  return recommendations;
}
```

**Personalized Reasons:**
- Format: "Your [skill name] scored [score]%"
- Examples:
  - "Your pattern recognition scored 38%"
  - "Your color discrimination scored 45%"
  - "Your mental rotation scored 52%"
- Encouraging tone: Add "- let's improve that!" or similar (optional)

**Priority Display:**
- Priority 1 (weakest): Display first, most prominent
- Priority 2-3: Standard prominence
- Priority 4-5: Still visible but less emphasis
- Do NOT display priority number to user (internal only)

### Project Structure Notes

**Story 5.6 File Plan:**

**Files to CREATE:**
1. `src/lib/constants/module-mappings.ts` - Skill-to-module mapping
2. `src/lib/utils/training-recommendations.ts` - Recommendation generation logic
3. `tests/unit/utils/training-recommendations.test.ts` - Unit tests
4. `tests/integration/training-recommendations-integration.test.ts` - Integration tests
5. `tests/e2e/5-6-training-recommendations-engine.spec.ts` - E2E tests

**Files to MODIFY:**
1. `src/lib/db/schema.ts` - Add recommendations field to Assessment interface (~5 lines)
2. `src/app/(main)/assessment/[skillId]/page.tsx` - Generate recommendations on completion (~15 lines)
3. `src/app/(main)/assessment/results/client.tsx` - Display recommendations section (~50 lines)
4. `src/app/(main)/train/page.tsx` - Query latest assessment, pass isRecommended prop (~30 lines)
5. `src/components/assessment/skill-card.tsx` - Add isRecommended prop and badge display (~20 lines)
6. `src/app/(main)/dashboard/page.tsx` - Display top 3 recommendations (Story 6.1 - future, ~40 lines)

**Files that ALREADY EXIST (NO CHANGES):**
- `src/lib/utils/assessment-scoring.ts` - Scoring logic (Story 5.3-5.4, complete)
- `src/lib/utils/assessment-comparison.ts` - Comparison logic (Story 5.5, complete)
- `src/components/assessment/results-chart.tsx` - Chart component (Story 5.5, complete)
- `src/components/assessment/focus-areas.tsx` - Focus areas display (Story 5.5, complete)

**Folder Structure After Story 5.6:**
```
src/lib/constants/
├── skills.ts                         # ✅ EXISTS (Story 3.1)
├── achievements.ts                   # ⏳ FUTURE (Story 7.4)
├── levels.ts                         # ⏳ FUTURE (Story 7.1)
└── module-mappings.ts                # 🆕 CREATE (Story 5.6)

src/lib/utils/
├── assessment-scoring.ts             # ✅ EXISTS (Story 5.3-5.4), NO CHANGES
├── assessment-comparison.ts          # ✅ EXISTS (Story 5.5), NO CHANGES
└── training-recommendations.ts       # 🆕 CREATE (Story 5.6)

src/app/(main)/assessment/
├── page.tsx                          # ✅ EXISTS (Story 5.1)
├── [skillId]/
│   └── page.tsx                      # ✅ EXISTS (Story 5.2-5.4), MODIFY for recommendations
└── results/
    ├── page.tsx                      # ✅ EXISTS (Story 5.5)
    └── client.tsx                    # ✅ EXISTS (Story 5.5), MODIFY for recommendations

src/app/(main)/train/
└── page.tsx                          # ✅ EXISTS (Story 3.1), MODIFY for badges

src/components/assessment/
├── skill-card.tsx                    # ✅ EXISTS (Story 3.1), MODIFY for badge
├── assessment-progress.tsx           # ✅ EXISTS (Story 5.2)
├── results-chart.tsx                 # ✅ EXISTS (Story 5.5), NO CHANGES
└── focus-areas.tsx                   # ✅ EXISTS (Story 5.5), NO CHANGES

tests/unit/utils/
├── assessment-scoring.test.ts        # ✅ EXISTS (Story 5.3-5.4), NO CHANGES
├── assessment-comparison.test.ts     # ✅ EXISTS (Story 5.5), NO CHANGES
└── training-recommendations.test.ts  # 🆕 CREATE (Story 5.6)

tests/integration/
├── assessment-scoring-integration.test.ts # ✅ EXISTS (Story 5.3-5.4), NO CHANGES
├── assessment-results-integration.test.ts # ✅ EXISTS (Story 5.5), NO CHANGES
└── training-recommendations-integration.test.ts # 🆕 CREATE (Story 5.6)

tests/e2e/
├── 5-1-assessment-hub.spec.ts        # ✅ EXISTS (Story 5.1)
├── 5-2-assessment-exercise-flow.spec.ts # ✅ EXISTS (Story 5.2)
├── 5-3-skill-scoring-algorithm.spec.ts # ✅ EXISTS (Story 5.3)
├── 5-4-weakness-identification.spec.ts # ✅ EXISTS (Story 5.4)
├── 5-5-assessment-results-display.spec.ts # ✅ EXISTS (Story 5.5)
└── 5-6-training-recommendations-engine.spec.ts # 🆕 CREATE (Story 5.6)
```

### Key Design Decisions

1. **Skill-to-Module Mapping: 1:1 for MVP**
   - Rationale: All 4 MVP skills have exactly 1 training module
   - Future: Support multiple modules per skill (N:M mapping)
   - Implementation: Simple array lookup in module-mappings.ts
   - Extensibility: Easy to add more mappings later

2. **Priority Order: Use weakestSkills Array Order**
   - Rationale: Story 5.4 already ordered skills from weakest to strongest
   - Implementation: Priority = index + 1 (1st element = priority 1)
   - Display: Most prominent for priority 1, less for 2-5
   - Do NOT show priority number to user (internal only)

3. **Reason Personalization: Score-based Template**
   - Rationale: Simple, clear, consistent format
   - Template: "Your [skill name] scored [score]%"
   - Tone: Neutral-to-encouraging (avoid discouragement)
   - Future: More sophisticated reasons based on specific weaknesses

4. **Recommendations Storage: In Assessment Entity**
   - Rationale: Recommendations are tied to specific assessment
   - Implementation: Add recommendations array to Assessment interface
   - Persistence: Saved to Dexie with assessment
   - Updates: New assessment = new recommendations (replace old)

5. **Display Locations: Results, Dashboard, Training Browser**
   - Results page: Full recommendations list with details
   - Dashboard: Top 3 recommendations (compact view)
   - Training browser: "Recommended" badge on modules
   - Consistency: All locations query latest assessment from Dexie

6. **"Recommended" Badge Design: Prominent but Not Overwhelming**
   - Position: Top-right corner of SkillCard
   - Color: Primary (#8b5cf6) or success (#10b981)
   - Text: "Recommended" (keep it short)
   - Style: shadcn/ui Badge component with custom color
   - Animation: Optional subtle pulse on initial display

7. **Navigation Flow: Direct to Module**
   - "Start Training" button → `/train/[moduleId]`
   - Pre-select difficulty based on score:
     - Score < 40: Easy
     - Score 40-65: Medium
     - Score > 65: Hard
   - Rationale: User can start training immediately, no extra steps

8. **Update Behavior: New Assessment Replaces Old Recommendations**
   - New assessment creates new Assessment entity with new recommendations
   - Old assessment entities keep their original recommendations (history)
   - Latest assessment is always used for display
   - Rationale: Users see current recommendations, but history is preserved

### References

- **Epics:** [docs/epics.md](../../epics.md#story-56-training-recommendations-engine)
  - Story 5.6 requirements: lines 1371-1400
  - Epic 5 overview: lines 1212-1220
  - Prerequisites: Story 5.5 (Assessment Results Display)

- **PRD:** [docs/prd.md](../../prd.md)
  - Training recommendations: FR11 (generate personalized training recommendations)
  - Recommended modules: FR14 (browse modules by category with recommendations)

- **Tech Spec:** [tech-spec-epic-5.md](./tech-spec-epic-5.md)
  - Training Recommendations Engine: lines 67-73
  - Acceptance criteria: lines 459-465
  - Data models: lines 69-92 (Assessment entity)

- **Architecture:** [docs/architecture.md](../../architecture.md)
  - Module mappings: src/lib/constants/module-mappings.ts
  - Recommendation logic: src/lib/utils/training-recommendations.ts
  - Project structure: lines 56-214

- **UX Design Specification:** [docs/ux-design-specification.md](../../ux-design-specification.md)
  - Color system: lines 115-153 (primary, success colors for badges)
  - Design direction: lines 158-183 (gamified experience)
  - Component library: lines 264-289 (Badge component)
  - Responsive design: lines 372-397

- **Previous Stories:**
  - [5-1-assessment-hub-introduction.md](./5-1-assessment-hub-introduction.md) - Assessment structure
  - [5-2-assessment-exercise-flow.md](./5-2-assessment-exercise-flow.md) - Assessment completion
  - [5-3-skill-scoring-algorithm.md](./5-3-skill-scoring-algorithm.md) - Skill scores (REUSE)
  - [5-4-weakness-identification.md](./5-4-weakness-identification.md) - Weakest skills (REUSE)
  - [5-5-assessment-results-display.md](./5-5-assessment-results-display.md) - Results display (MODIFY)

- **Epic 5 Tech Context:**
  - [tech-spec-epic-5.md](./tech-spec-epic-5.md) - Complete Epic 5 technical specification
  - Weakness identification: lines 262-267 (Story 5.4)
  - Results display: lines 405-409 (Story 5.5)

## Dev Agent Record

### Context Reference

- docs/sprint-artifacts/5-6-training-recommendations-engine.context.xml (generated 2026-01-10)

### Agent Model Used

Claude Sonnet 4.5 (claude-sonnet-4-5-20250929)

### Debug Log References

**Implementation Session 2026-01-10:**
- TDD Red-Green-Refactor approach followed throughout
- RED Phase: Created comprehensive unit tests (19 tests) before implementation
- GREEN Phase: Implemented module mappings and recommendation generation logic
- All tests passing: 19 unit tests + 9 integration tests = 28 total
- TypeScript strict mode: 0 errors
- Production build: SUCCESS

### Completion Notes List

**Core Implementation Complete (Tasks 1-3, 8-9):**
1. ✅ Skill-to-Module Mapping System created (`src/lib/constants/module-mappings.ts`)
   - All 4 MVP skills mapped to training modules
   - Comprehensive JSDoc documentation
   - Edge case handling (null returns, console warnings)

2. ✅ Recommendation Generation Logic (`src/lib/utils/training-recommendations.ts`)
   - generateRecommendations() function implemented
   - TrainingRecommendation interface defined and exported
   - Priority ordering by weakness (weakest = priority 1)
   - Personalized reasons with skill name and score
   - Deterministic output (same input = same output)
   - Helper functions: getRecommendedDifficulty(), getTopRecommendations()

3. ✅ Assessment Integration (`src/app/(main)/assessment/[skillId]/page.tsx`)
   - Recommendations generated on assessment completion
   - Saved to Assessment entity in Dexie
   - Dev logging for debugging

4. ✅ Schema Updates (`src/lib/db/schema.ts`)
   - Assessment.recommendations field updated to TrainingRecommendation[]
   - Type import added from training-recommendations module

5. ✅ Training Browser Integration (`src/app/(main)/train/page.tsx`)
   - Extracts recommendedModuleIds from latest assessment
   - Passes isRecommended prop to SkillCard components

6. ✅ Unit Tests (19 tests, 100% passing)
   - AC-5.6.1: Recommendations generation from weakest skills
   - AC-5.6.2: Priority ordering and determinism
   - AC-5.6.3: Personalized reasons with encouraging tone
   - Module mapping function tests
   - Edge case coverage

7. ✅ Integration Tests (9 tests, 100% passing)
   - Dexie persistence with recommendations array
   - Query latest assessment with recommendations
   - Backwards compatibility (assessments without recommendations)
   - Recommendation updates on retake

**Remaining Tasks (4-7, 10-12): TO BE IMPLEMENTED**
- Task 4: Display recommendations on results page (client.tsx modification)
- Task 5: Display recommendations on dashboard (Story 6.1 - future)
- Task 6: Add "Recommended" badges to training browser (SkillCard modification)
- Task 7: Test recommendation updates on retake
- Task 10: E2E tests for recommendation flow (@P0/@P1)
- Task 11: Styling and polish (animations, responsive design)
- Task 12: Documentation updates

**Test Results:**
- Unit Tests: 19/19 passing (100%)
- Integration Tests: 9/9 passing (100%)
- TypeScript: 0 errors (strict mode)
- Production Build: SUCCESS

### File List

**Created:**
- src/lib/constants/module-mappings.ts (131 lines)
- src/lib/utils/training-recommendations.ts (222 lines)
- tests/unit/utils/training-recommendations.test.ts (475 lines)
- tests/integration/training-recommendations-integration.test.ts (390 lines)

**Modified:**
- src/lib/db/schema.ts (+2 lines: import, recommendations field type change)
- src/app/(main)/assessment/[skillId]/page.tsx (+23 lines: recommendation generation)
- src/app/(main)/train/page.tsx (+3 lines: extract recommendedModuleIds)
- tests/support/factories/training.factory.ts (+1 line: type change)
- tests/support/factories/training-recommendations.factory.ts (created, 200 lines)
- tests/unit/utils/assessment-helpers.test.ts (5 lines: remove old recommendations)
- tests/integration/assessment-results-integration.test.ts (+18 lines: update recommendations format)

## Change Log

**2026-01-10 - Story 5.6 Created**
- Story drafted by create-story workflow (AUTO-CONTINUE mode)
- Requirements extracted from epics.md (lines 1371-1400) and tech-spec-epic-5.md (lines 459-465)
- Previous story learnings incorporated from Story 5.5 (Assessment Results Display - done)
- 12 tasks defined with 120+ subtasks total
- 6 acceptance criteria mapped to tasks
- Dependencies identified: NO NEW PACKAGES (uses existing shadcn/ui Badge)
- Integration points: Assessment entity (add recommendations field), results page (MODIFY), training browser (MODIFY), dashboard (future)
- Ready for story-ready workflow to generate technical context

**2026-01-10 - Core Implementation Complete (Phase 1)**
- TDD Red-Green-Refactor: 28 tests written first (19 unit + 9 integration), then implementation
- Tasks 1-3 complete: Module mappings, recommendation generation, assessment integration
- Tasks 8-9 complete: Unit tests and integration tests (100% passing)
- TypeScript strict mode: 0 errors
- Production build: SUCCESS
- Partial AC coverage: AC-5.6.1 (generation), AC-5.6.2 (priority), AC-5.6.3 (personalization) COMPLETE
- Remaining: Display on results page, badges on training browser, E2E tests
- Status: Partial implementation ready for Phase 2 (UI display components)
