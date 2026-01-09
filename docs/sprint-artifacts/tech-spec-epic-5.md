# Epic Technical Specification: Skill Assessment System

Date: 2026-01-08
Author: Andrew
Epic ID: 5
Status: Draft

---

## Overview

Epic 5 implements the **Skill Assessment System** - a diagnostic tool that measures user performance across four cognitive skill categories (Pattern Recognition, Color Discrimination, Mental Rotation, Visual Search) to identify weaknesses and generate personalized training recommendations. This fulfills FRs 7-13 from the PRD.

After this epic, new users can take a 5-10 minute assessment that produces a detailed skill profile, identifies their top 3-5 weaknesses, and recommends specific training modules. Returning users can retake the assessment to measure improvement over time, creating a feedback loop between assessment and training.

## Objectives and Scope

**In Scope:**
- Assessment hub with intro/explanation (FR7)
- Assessment exercise flow reusing Epic 3-4 training exercises (FR8)
- Skill scoring algorithm based on accuracy (70%) and speed (30%) (FR9)
- Weakness identification logic (top 3-5 lowest scores) (FR9)
- Assessment results display with radar chart or bar chart (FR10)
- Training recommendation engine mapping weaknesses to modules (FR11)
- Assessment retake functionality (FR12)
- Assessment history tracking with trend visualization (FR13)
- Integration with training module browser (show "Recommended" badges)

**Out of Scope (Future Enhancements):**
- AI-adaptive assessment difficulty (mentioned in PRD Growth features)
- Detailed "time leak analysis" (PRD Growth feature)
- Social/competitive leaderboards (PRD Vision features)
- Assessment reminders or scheduled reassessments

## System Architecture Alignment

**Architecture Components:**
- **Frontend:** Next.js App Router pages at `/assessment`, `/assessment/[skillId]`, `/assessment/results`
- **UI:** shadcn/ui components (Button, Card, Progress, Tabs), custom `AssessmentProgress`, `ResultsChart`, `SkillCard` components
- **State:** Zustand stores not needed (assessment state is transient during flow, results stored immediately)
- **Data Layer:** Dexie.js `assessments` table (already defined in Story 1.4), offline-first with sync
- **Exercise Generators:** Reuse existing generators from `src/lib/exercises/{module}/generator.ts` (Epic 3-4)
- **Scoring Logic:** New `src/lib/utils/assessment-scoring.ts` for skill score calculations
- **Sync:** Assessment results queue for Supabase sync via `syncQueue` table

**Consistency with Architecture Decisions:**
- Follows offline-first pattern: write to Dexie first, queue for sync
- Uses established naming conventions (kebab-case files, PascalCase components)
- Leverages existing exercise infrastructure (no duplication)
- Integrates with gamification system (assessment completion could trigger achievement)

## Detailed Design

### Services and Modules

| Module | Responsibility | Inputs | Outputs | Owner |
|--------|---------------|--------|---------|-------|
| **Assessment Hub Page** (`src/app/(main)/assessment/page.tsx`) | Display intro, check for existing assessments, start new or retake | User navigation | Assessment start trigger | Frontend |
| **Assessment Exercise Page** (`src/app/(main)/assessment/[skillId]/page.tsx`) | Run 2-3 exercises per skill, track performance | Skill ID from route | Exercise results (accuracy, speed) | Frontend |
| **Assessment Scoring Service** (`src/lib/utils/assessment-scoring.ts`) | Calculate skill scores (0-100) from exercise results | Exercise results array | Skill score object | Logic |
| **Weakness Identifier** (`src/lib/utils/assessment-scoring.ts`) | Identify top 3-5 weakest skills | All skill scores | Array of weak skill IDs | Logic |
| **Recommendation Engine** (`src/lib/utils/assessment-scoring.ts`) | Map weak skills to training modules | Weak skill IDs | Module recommendations array | Logic |
| **Results Display Page** (`src/app/(main)/assessment/results/page.tsx`) | Show radar/bar chart, weak areas, recommendations | Assessment ID from route/state | Visual results, CTA to training | Frontend |
| **Assessment History Page** (part of `/progress` or `/assessment`) | List past assessments, show trend charts | User ID | Assessment list, trend visualization | Frontend |
| **Exercise Generator Wrappers** (reuse existing) | Generate assessment-appropriate exercises | Difficulty = 'medium', exercise type | Exercise data | Logic (existing) |

### Data Models and Contracts

**Assessment Entity** (Dexie `assessments` table):
```typescript
interface Assessment {
  id: string;                           // UUID
  userId: string;                       // User ID (Supabase or guest)
  completedAt: Date;                    // ISO 8601 string
  skillScores: Record<string, number>;  // { 'pattern-recognition': 72, 'color-discrimination': 58, ... }
  weakestSkills: string[];              // ['color-discrimination', 'visual-search', 'mental-rotation']
  recommendations: string[];            // ['color-discrimination', 'visual-search'] (module IDs)
  exerciseResults: ExerciseResult[];    // Raw results from all exercises
  synced: boolean;                      // Cloud sync status
}

interface ExerciseResult {
  skillId: string;                      // 'pattern-recognition'
  exerciseType: string;                 // 'fragment-matching'
  accuracy: number;                     // 0-100 (percentage correct)
  averageResponseTime: number;          // milliseconds
  roundResults: {
    correct: boolean;
    responseTime: number;
  }[];
}
```

**Skill Score Calculation Contract:**
```typescript
interface SkillScoreInput {
  exerciseResults: ExerciseResult[];    // 2-3 results per skill
  expectedPerformance: {
    accuracyBaseline: number;           // e.g., 70% expected for medium difficulty
    speedBaseline: number;              // e.g., 5000ms expected
  };
}

interface SkillScoreOutput {
  score: number;                        // 0-100
  accuracyComponent: number;            // 0-70 (70% weight)
  speedComponent: number;               // 0-30 (30% weight)
  consistencyBonus: number;             // 0-5 bonus for low variance
}
```

### APIs and Interfaces

**Assessment Scoring API:**
```typescript
// src/lib/utils/assessment-scoring.ts

export function calculateSkillScore(
  exerciseResults: ExerciseResult[],
  expectedPerformance: ExpectedPerformance
): SkillScoreOutput;

export function identifyWeaknesses(
  skillScores: Record<string, number>,
  threshold?: number  // default: bottom 5 skills or all below 50
): string[];

export function generateRecommendations(
  weakSkills: string[],
  skillToModuleMap: Record<string, string>
): string[];

export function compareAssessments(
  previousAssessment: Assessment,
  currentAssessment: Assessment
): AssessmentComparison;
```

**Exercise Generator Reuse:**
```typescript
// Existing generators from Epic 3-4 with medium difficulty
import { FragmentMatchingGenerator } from '@/lib/exercises/pattern-recognition/generator';
import { GradientSortingGenerator } from '@/lib/exercises/color-discrimination/generator';
import { SameOrDifferentGenerator } from '@/lib/exercises/mental-rotation/generator';
import { TargetFindingGenerator } from '@/lib/exercises/visual-search/generator';

// Assessment wrapper
export function generateAssessmentExercise(skillId: string, exerciseNumber: number) {
  const difficulty = 'medium'; // fixed for assessment
  switch (skillId) {
    case 'pattern-recognition':
      return exerciseNumber === 1
        ? new FragmentMatchingGenerator().generate(difficulty)
        : new FindThePieceGenerator().generate(difficulty);
    // ... other skills
  }
}
```

**Data Access Layer:**
```typescript
// src/lib/db/index.ts (extend existing Dexie instance)
export async function saveAssessment(assessment: Omit<Assessment, 'id'>): Promise<string> {
  const id = crypto.randomUUID();
  await db.assessments.add({ ...assessment, id, synced: false });
  await db.syncQueue.add({
    operation: 'create',
    table: 'assessments',
    recordId: id,
    payload: assessment,
    createdAt: new Date().toISOString(),
  });
  return id;
}

export async function getAssessmentHistory(userId: string, limit = 10): Promise<Assessment[]> {
  return db.assessments
    .where('userId').equals(userId)
    .reverse()
    .sortBy('completedAt')
    .then(results => results.slice(0, limit));
}
```

### Workflows and Sequencing

**Assessment Flow (User Journey):**

```
┌─────────────────┐
│  User navigates │
│  to /assessment │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────────┐
│  Check for existing assessments     │
│  If exists: Show "Last taken: X"    │
│  If not: Show "Take your first!"    │
└────────┬────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│  User clicks "Start Assessment"     │
└────────┬────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│  For each skill (4 skills total):   │
│    - Generate 2-3 exercises         │
│    - Run exercise (timed)           │
│    - Store results (local state)    │
│  Progress bar: X of 4 skills        │
└────────┬────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│  All skills complete                │
│  Calculate skill scores             │
│  Identify weaknesses                │
│  Generate recommendations           │
└────────┬────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│  Save Assessment to Dexie           │
│  Queue for sync                     │
└────────┬────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│  Navigate to /assessment/results    │
│  Display:                           │
│    - Radar chart of all skills      │
│    - Weak areas highlighted         │
│    - Recommendations with CTAs      │
└─────────────────────────────────────┘
```

**Scoring Algorithm Sequence:**

```
Input: exerciseResults[] for a skill
  │
  ├─ Calculate Accuracy Component (70% weight)
  │   ├─ Average accuracy across all exercises
  │   ├─ Compare to baseline (70% expected)
  │   └─ Score: (actual / baseline) * 70, capped at 70
  │
  ├─ Calculate Speed Component (30% weight)
  │   ├─ Average response time across all exercises
  │   ├─ Compare to baseline (5000ms expected)
  │   └─ Score: (baseline / actual) * 30, capped at 30
  │
  ├─ Calculate Consistency Bonus (0-5 bonus)
  │   ├─ Measure variance in performance
  │   └─ Low variance = +5, high variance = 0
  │
  └─ Total Score = Accuracy + Speed + Consistency (0-100)
```

**Weakness Identification Logic:**
1. Sort all skill scores ascending (lowest first)
2. Take bottom 5 skills OR all skills scoring below 50 (whichever is fewer)
3. If tie at threshold, use consistency as tiebreaker (less consistent = weaker)
4. Return array of skill IDs

**Recommendation Generation Logic:**
1. Map each weak skill to its primary training module
2. Sort by weakness severity (weakest first)
3. Add explanatory text: "Your {skill} scored {score}% - work on this!"
4. Store module IDs in recommendations array

## Non-Functional Requirements

### Performance

| Requirement | Target | Implementation |
|-------------|--------|----------------|
| Assessment start latency | < 2s | Preload skill definitions, lazy-load exercise generators |
| Exercise generation | < 500ms per exercise | Reuse optimized generators from Epic 3-4 |
| Score calculation | < 100ms | Pure function, no async operations |
| Results page render | < 1s | Use lightweight charting library (Recharts), skeleton loading |
| History page load | < 1s | Limit query to 10 assessments, paginate if needed |
| Offline capability | 100% (no network required) | All operations use Dexie, sync queued for later |

**Performance Optimizations:**
- Chart data calculated once on results load, memoized
- Exercise generators instantiated lazily (dynamic imports)
- Assessment history uses indexed Dexie queries (`where('userId').equals()`)

### Security

| Aspect | Implementation |
|--------|----------------|
| Data isolation | RLS policies: users can only access own assessments |
| Assessment integrity | Results calculated client-side, no tampering possible (user can cheat but only affects self) |
| Guest assessment data | Stored locally only, not synced until account created |
| PII handling | No PII in assessment data beyond user ID |

**Security Notes:**
- Assessment results are non-sensitive (performance metrics only)
- No authentication bypass possible (middleware protects routes)
- Guest data isolated by localStorage `guestUserId`

### Reliability/Availability

| Requirement | Implementation |
|-------------|----------------|
| Partial assessment save | Save results after each skill (not just at end) |
| Resume incomplete assessment | Check Dexie for incomplete assessment on page load |
| Offline resilience | Full functionality offline, sync when reconnected |
| Data loss prevention | Write to Dexie immediately after each skill completion |
| Graceful degradation | If charting library fails, show table fallback |

**Failure Scenarios:**
- **Browser crash mid-assessment:** Partial results saved, offer resume or restart on next visit
- **Network loss:** No impact, assessment runs offline
- **Exercise generator fails:** Catch error, skip that exercise, continue with others
- **Scoring calculation error:** Log error, use fallback score (50), notify user

### Observability

| Signal | Implementation |
|--------|----------------|
| Assessment completion tracking | Log assessment ID + completion timestamp |
| Skill score distribution | Store raw scores for analytics |
| Exercise performance metrics | Store per-exercise accuracy/speed in `exerciseResults` |
| Error logging | Log scoring errors, chart rendering errors to console |
| User flow tracking | Log key events: assessment started, skill completed, assessment finished |

**Monitoring Points:**
- Assessment completion rate (started vs finished)
- Average time to complete assessment (target: 5-10 minutes)
- Skill score distributions (identify if baselines need adjustment)
- Recommendation click-through rate (do users follow recommendations?)

**Debugging Data:**
- Full `exerciseResults` array stored for investigation
- Scoring calculation intermediate values logged in dev mode
- Chart data structure available in browser devtools

## Dependencies and Integrations

### External Dependencies

| Dependency | Version | Purpose | Epic 5 Usage |
|------------|---------|---------|--------------|
| **next** | ^16.0.10 | Framework | App Router pages for assessment flow |
| **react** | ^19.2.3 | UI library | Assessment components |
| **dexie** | ^4.2.1 | IndexedDB wrapper | Store assessment results locally |
| **dexie-react-hooks** | ^4.2.0 | React integration | useLiveQuery for assessment history |
| **zustand** | ^5.0.9 | State management | (Not heavily used, assessment state is transient) |
| **@radix-ui/react-progress** | ^1.1.8 | UI primitive | Assessment progress indicator |
| **lucide-react** | ^0.561.0 | Icons | Skill icons, navigation icons |
| **date-fns** | ^4.1.0 | Date utilities | Format assessment dates, calculate time differences |
| **framer-motion** | ^12.23.26 | Animation | Page transitions, chart animations |
| **sonner** | ^2.0.7 | Toast notifications | Assessment complete notifications |

**Charting Library (New Dependency Required):**
- **recharts** (recommended): ^2.12.0 - Lightweight React charts, ~100KB gzipped
- Alternative: **chart.js** with react-chartjs-2 if more customization needed

**Installation:**
```bash
npm install recharts
npm install -D @types/recharts
```

### Internal Integration Points

| Integration | Description | Interface |
|-------------|-------------|-----------|
| **Epic 3-4 Exercise Generators** | Reuse existing generators for assessment exercises | `generateAssessmentExercise(skillId, exerciseNumber)` wrapper |
| **Training Module Browser** (Story 3.1) | Show "Recommended" badges based on assessment | Check `recommendations` array from latest assessment |
| **Gamification System** (Epic 7) | Trigger achievement on first assessment | Check for "First Assessment" achievement |
| **Dashboard** (Story 6.1) | Display assessment CTA and latest results | Query latest assessment from Dexie |
| **User Store** | Get current user ID for data isolation | `useUserStore(s => s.user.id)` |
| **Settings Store** | Respect difficulty preferences (medium fixed for assessment) | Read-only, no writes |
| **Sync Service** (Story 1.4) | Queue assessment results for cloud sync | Standard `syncQueue` pattern |

### Database Schema Integration

**Existing Dexie Schema** (from Story 1.4):
```typescript
assessments: '++id, userId, completedAt, synced'
```

**No schema changes required.** Assessment entity matches existing table structure.

### Component Reuse

| Component | Source | Usage in Epic 5 |
|-----------|--------|----------------|
| `Button`, `Card`, `Progress`, `Tabs` | shadcn/ui (Epic 1) | Assessment UI |
| `SkillCard` | Story 3.1 | Display skills in assessment results |
| `ExerciseContainer` | Story 3.2 | Run assessment exercises |
| `FeedbackFlash` | Story 3.3 | Immediate feedback during exercises |
| `SessionTimer` | Story 3.2 | Timer for assessment exercises |

### New Components Required

| Component | Purpose | Location |
|-----------|---------|----------|
| `AssessmentProgress` | Multi-step progress indicator (4 skills) | `src/components/assessment/assessment-progress.tsx` |
| `ResultsChart` | Radar or bar chart for skill visualization | `src/components/assessment/results-chart.tsx` |
| `RecommendationCard` | Display recommended modules with reasoning | `src/components/assessment/recommendation-card.tsx` |
| `AssessmentHistory` | Timeline of past assessments | `src/components/assessment/assessment-history.tsx` |

### API Integration

**Supabase:**
- Assessment results sync to `assessments` table (cloud)
- Row Level Security: users can only access own assessments
- No real-time subscriptions needed (assessment is offline-first)

**No external APIs required.** All assessment logic is client-side.

## Acceptance Criteria (Authoritative)

These criteria are extracted from Epic 5 stories in `docs/epics.md` and serve as the authoritative definition of done.

### AC-5.1: Assessment Hub & Introduction (Story 5.1)
1. ✅ Assessment intro page at `/assessment` displays purpose, skill categories, estimated time (5-10 min)
2. ✅ "Start Assessment" button visible and functional
3. ✅ "Skip for Now" option available with note about generic recommendations
4. ✅ If assessment taken previously: "Retake Assessment" with last assessment date shown
5. ✅ Partial assessment progress shown if incomplete assessment exists in Dexie

### AC-5.2: Assessment Exercise Flow (Story 5.2)
1. ✅ User completes 2-3 exercises per skill category (Pattern Recognition, Color Discrimination, Mental Rotation, Visual Search)
2. ✅ Each exercise is simplified version of training exercises at medium difficulty
3. ✅ Progress bar shows overall assessment completion (X of 4 skills)
4. ✅ No score displayed during assessment (reduce pressure)
5. ✅ "Exit" option saves partial progress to Dexie

### AC-5.3: Skill Scoring Algorithm (Story 5.3)
1. ✅ Skill score calculated 0-100 based on: accuracy (70% weight) + speed (30% weight)
2. ✅ Accuracy component: (actual accuracy / 70% baseline) * 70, capped at 70
3. ✅ Speed component: (5000ms baseline / actual avg response time) * 30, capped at 30
4. ✅ Consistency bonus: 0-5 points for low variance across exercises
5. ✅ Scoring is deterministic (same inputs = same outputs)
6. ✅ Scores stored per skill in Assessment.skillScores object

### AC-5.4: Weakness Identification (Story 5.4)
1. ✅ Top 3-5 lowest scoring skills flagged as "weaknesses"
2. ✅ Skills ranked from weakest to strongest
3. ✅ Tie-breaking uses consistency (less consistent = weaker)
4. ✅ Results stored in Assessment.weakestSkills array

### AC-5.5: Assessment Results Display (Story 5.5)
1. ✅ Results page at `/assessment/results` displays after assessment completion
2. ✅ Radar chart or bar chart visualizes all skill scores (0-100 scale)
3. ✅ Top 3-5 weakest skills highlighted as "Focus Areas"
4. ✅ Comparison to previous assessment if exists (improvement arrows: ↑ ↓ →)
5. ✅ "View Recommended Training" CTA navigates to training modules
6. ✅ Assessment saved to Dexie and queued for sync

### AC-5.6: Training Recommendations Engine (Story 5.6)
1. ✅ Recommended modules match weakest skills (1:1 mapping)
2. ✅ Priority order: weakest skill first
3. ✅ Each recommendation shows: module name, skill targeted, reason ("Your X scored Y%")
4. ✅ "Start Training" button per recommendation navigates to module
5. ✅ Recommendations stored in Assessment.recommendations array
6. ✅ Recommendations update if assessment retaken
7. ✅ "Recommended" badge shown on skill cards in training module browser

### AC-5.7: Assessment History & Progress (Story 5.7)
1. ✅ Assessment history page shows list of past assessments with dates
2. ✅ Score comparison between consecutive assessments displayed
3. ✅ Trend visualization (line chart) shows skill scores over time
4. ✅ Most improved skills highlighted
5. ✅ "Retake Assessment" button available
6. ✅ History accessible from results page and progress section

## Traceability Mapping

| AC ID | Spec Section(s) | Component(s) / API(s) | Test Idea |
|-------|----------------|---------------------|-----------|
| AC-5.1 | Services: Assessment Hub Page | `src/app/(main)/assessment/page.tsx` | E2E: Navigate to /assessment, verify intro content, click "Start", verify navigation |
| AC-5.2 | Services: Assessment Exercise Page, Workflows: Assessment Flow | `src/app/(main)/assessment/[skillId]/page.tsx`, `ExerciseContainer` | E2E: Complete 2 exercises per skill, verify progress bar updates, exit mid-assessment, verify resume |
| AC-5.3 | APIs: Assessment Scoring, Data Models: SkillScoreOutput | `calculateSkillScore()` in `assessment-scoring.ts` | Unit: Test scoring with various inputs, verify 70/30 weight, verify caps, verify determinism |
| AC-5.4 | APIs: Weakness Identifier | `identifyWeaknesses()` in `assessment-scoring.ts` | Unit: Test with various score distributions, verify top 3-5 selection, verify tie-breaking |
| AC-5.5 | Services: Results Display Page, Data Models: Assessment | `src/app/(main)/assessment/results/page.tsx`, `ResultsChart` | E2E: Complete assessment, verify results page shows chart, weaknesses highlighted, Dexie save |
| AC-5.6 | APIs: Recommendation Engine, Integrations: Training Module Browser | `generateRecommendations()`, Training module browser badge logic | Unit: Test recommendation generation, E2E: Verify badges on training page |
| AC-5.7 | Services: Assessment History Page, Data Access: getAssessmentHistory | Assessment history component, Dexie query | E2E: Take 2 assessments, verify history shows both, verify trend chart |

**FR to AC Mapping:**
- FR7 (comprehensive assessment quiz) → AC-5.1, AC-5.2
- FR8 (covers all skill categories) → AC-5.2
- FR9 (calculate scores, identify weaknesses) → AC-5.3, AC-5.4
- FR10 (view detailed results) → AC-5.5
- FR11 (generate recommendations) → AC-5.6
- FR12 (retake assessment) → AC-5.1, AC-5.7
- FR13 (track assessment history) → AC-5.7

## Risks, Assumptions, Open Questions

### Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| **[RISK]** Scoring baselines may not be calibrated correctly (70% accuracy, 5000ms speed) | Medium | Start with reasonable estimates, monitor actual user performance in Epic 6, adjust baselines in future if needed |
| **[RISK]** Assessment may be too long (target 5-10 min, 2-3 exercises × 4 skills = 8-12 exercises) | Medium | Test with 2 exercises per skill first (8 total), measure completion time, add 3rd exercise only if needed |
| **[RISK]** Charting library bundle size impact (~100KB for recharts) | Low | Use dynamic import for results page, lazy load chart component |
| **[RISK]** Users may not follow recommendations (low engagement) | Low | Make recommendations prominent on dashboard and training browser, track click-through in Epic 6 |
| **[RISK]** Weakness identification may not be meaningful (all scores similar) | Low | If variance is low, display message: "You're well-rounded! Pick any module to improve" |

### Assumptions

| Assumption | Validation |
|------------|-----------|
| **[ASSUMPTION]** Reusing Epic 3-4 exercise generators at medium difficulty is sufficient for assessment | Validated in implementation, may adjust if exercises feel too easy/hard |
| **[ASSUMPTION]** 2-3 exercises per skill provides enough data for reliable scoring | Industry standard for quick assessments, can extend to 3 if variance is too high |
| **[ASSUMPTION]** Users understand radar/bar charts without explanation | Provide brief legend, test with initial users |
| **[ASSUMPTION]** Medium difficulty is appropriate baseline for new users | Adjust messaging if many users score very high or very low |
| **[ASSUMPTION]** Assessment results are actionable (users know what to do with them) | Provide clear "Start Training" CTAs on weak skills |

### Open Questions

| Question | Answer/Plan |
|----------|------------|
| **[QUESTION]** Should assessment track partial completion if user exits mid-skill? | YES - Save after each skill completion, offer resume on return |
| **[QUESTION]** Should assessment results include percentile ranking vs other users? | NO for MVP (no data yet), consider in Epic 6 after user base grows |
| **[QUESTION]** Should there be a minimum time between retakes to prevent gaming? | NO for MVP (users can retake anytime), monitor for abuse |
| **[QUESTION]** Should assessment give immediate feedback per exercise or only at end? | Only at END - no feedback during assessment to reduce pressure (per Story 5.2 AC4) |
| **[QUESTION]** What happens if user has no weak skills (all scores high)? | Show message: "You're performing well across all skills! Continue training any module to improve further." No specific recommendations. |

## Test Strategy Summary

### Test Levels

| Level | Coverage | Focus Areas |
|-------|----------|-------------|
| **Unit Tests** | Scoring logic, weakness identification, recommendations | Pure functions in `assessment-scoring.ts` |
| **Component Tests** | Chart rendering, progress indicator, results display | React components with mock data |
| **Integration Tests** | Assessment flow, Dexie writes, exercise generation | Multi-component interactions |
| **E2E Tests** | Full assessment journey, retake, history | User-facing workflows |

### Test Priorities (per tests/README.md framework)

| Priority | Tests | Rationale |
|----------|-------|-----------|
| **[P0] Critical** | Complete assessment end-to-end, results display, Dexie save | Must work for Epic to be viable |
| **[P1] High** | Scoring algorithm accuracy, weakness identification, recommendations generation | Core business logic |
| **[P2] Medium** | Assessment history, trend charts, partial save/resume | Important but not blocking initial use |
| **[P3] Low** | Edge cases (all high scores, all low scores, ties) | Nice to have, rare scenarios |

### Test Coverage by Story

**Story 5.1 (Assessment Hub):**
- E2E [P0]: Navigate to /assessment, verify intro content
- E2E [P1]: Click "Start", verify navigation to first skill
- E2E [P2]: Verify "Retake" button shows if assessment exists

**Story 5.2 (Assessment Flow):**
- E2E [P0]: Complete full assessment (4 skills, 2 exercises each)
- E2E [P1]: Verify progress bar updates after each skill
- E2E [P2]: Exit mid-assessment, verify resume option
- Integration [P1]: Verify exercise generators called correctly

**Story 5.3 (Scoring Algorithm):**
- Unit [P0]: Test scoring with perfect accuracy (100%) and fast speed (2000ms) → expect score near 100
- Unit [P0]: Test scoring with baseline performance (70% accuracy, 5000ms) → expect score near 70
- Unit [P1]: Test scoring with poor performance (50% accuracy, 8000ms) → expect score near 40
- Unit [P1]: Test consistency bonus calculation (low variance vs high variance)
- Unit [P1]: Test score capping (components don't exceed max values)

**Story 5.4 (Weakness Identification):**
- Unit [P0]: Test with clear weak skills (scores: 30, 40, 50, 80) → expect [30, 40, 50]
- Unit [P1]: Test with all skills below threshold → expect bottom 5
- Unit [P1]: Test tie-breaking logic (equal scores with different consistency)

**Story 5.5 (Results Display):**
- E2E [P0]: Complete assessment, verify results page loads
- E2E [P0]: Verify chart displays all 4 skill scores
- E2E [P1]: Verify weak skills highlighted
- Component [P1]: Test chart with various score distributions
- Integration [P0]: Verify Dexie save after assessment

**Story 5.6 (Recommendations):**
- Unit [P0]: Test recommendation generation with weak skills
- E2E [P1]: Verify "Recommended" badges on training browser
- E2E [P1]: Click recommendation CTA, verify navigation to module

**Story 5.7 (Assessment History):**
- E2E [P2]: Take 2 assessments, verify history shows both
- E2E [P2]: Verify trend chart displays correctly
- Unit [P1]: Test assessment comparison logic (calculate deltas)

### Test Tools & Frameworks

| Test Type | Tool | Configuration |
|-----------|------|---------------|
| Unit | Vitest | `npm run test` - covers pure functions |
| Component | Vitest + React Testing Library | Mock chart library, test component behavior |
| Integration | Vitest + fake-indexeddb | Test Dexie writes, exercise generation |
| E2E | Playwright | `npm run test:e2e` - full browser tests |

### Test Data & Fixtures

**Assessment Fixtures:**
```typescript
// tests/support/fixtures/assessment-fixtures.ts
export const mockAssessment = {
  id: 'test-assessment-1',
  userId: 'test-user',
  completedAt: new Date('2026-01-08'),
  skillScores: {
    'pattern-recognition': 72,
    'color-discrimination': 58,
    'mental-rotation': 85,
    'visual-search': 64
  },
  weakestSkills: ['color-discrimination', 'visual-search'],
  recommendations: ['color-discrimination', 'visual-search'],
  exerciseResults: [/* ... */],
  synced: false
};
```

### Edge Cases to Test

1. **All skills score above 80** → No weak skills, show generic message
2. **All skills score below 50** → All skills recommended, prioritize weakest
3. **Assessment incomplete** → Resume flow works correctly
4. **First assessment vs retake** → UI adapts correctly
5. **No previous assessment** → History shows empty state
6. **Exercise generator fails** → Graceful error, skip exercise, continue

### Performance Test Targets (from NFR section)

- Assessment start: < 2s
- Exercise generation: < 500ms per exercise
- Score calculation: < 100ms
- Results page render: < 1s
- History page load: < 1s

**Test Approach:** Run Lighthouse performance audit, measure with Chrome DevTools Performance tab.
