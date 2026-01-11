# Story 5.7: Assessment History & Progress

Status: ready-for-dev

## Story

As a **user**,
I want **to see my assessment history over time**,
So that **I can track how my skills have improved**.

## Acceptance Criteria

1. **AC-5.7.1:** Assessment history displays list of past assessments
   - Given I have taken multiple assessments
   - When I navigate to the assessment history section
   - Then I see a list of all my past assessments sorted by date (newest first)
   - And each assessment entry shows: completion date, overall score summary, time ago (relative)
   - And list is responsive (stacks on mobile, table on desktop)

2. **AC-5.7.2:** Score comparison between assessments displayed
   - Given I have taken at least 2 assessments
   - When viewing the assessment history
   - Then I see score comparison indicators between consecutive assessments
   - And improvements show with green up arrow (↑)
   - And declines show with red down arrow (↓)
   - And stable scores show with neutral dash (→)
   - And percentage change is calculated and displayed (e.g., "+12%", "-5%")

3. **AC-5.7.3:** Trend visualization shows skill scores over time
   - Given I have assessment history
   - When I view the trend visualization
   - Then I see a line chart showing skill scores over time
   - And each skill has a distinct colored line
   - And x-axis shows assessment dates
   - And y-axis shows skill scores (0-100 scale)
   - And I can toggle skills on/off in the legend
   - And hovering over data points shows exact values
   - And chart is responsive (adapts to screen size)

4. **AC-5.7.4:** Most improved skills highlighted
   - Given I have taken at least 2 assessments
   - When viewing assessment history
   - Then I see a "Most Improved Skills" section
   - And skills are ranked by improvement magnitude (highest improvement first)
   - And each improved skill shows: skill name, improvement percentage, badge/icon
   - And section displays top 3 most improved skills
   - And if no improvements, section shows encouraging message

5. **AC-5.7.5:** "Retake Assessment" button available
   - Given I am viewing assessment history
   - When I see the history page
   - Then I see a prominent "Retake Assessment" button
   - And clicking the button navigates to `/assessment`
   - And button is accessible on both desktop and mobile
   - And button styling matches UX design (primary action style)

6. **AC-5.7.6:** History accessible from multiple locations
   - Given I have completed at least one assessment
   - When I navigate to `/assessment/results`
   - Then I see a "View History" link or button
   - And when I navigate to `/progress` (future)
   - Then I see assessment history integrated into progress page
   - And history persists offline (Dexie)
   - And history syncs to cloud when online

## Tasks / Subtasks

- [ ] Task 1: Create Assessment History Query Logic (AC: #1)
  - [ ] Subtask 1.1: Create `src/lib/db/assessment-queries.ts`
  - [ ] Subtask 1.2: Export function `getAssessmentHistory(userId: string, limit?: number): Promise<Assessment[]>`
  - [ ] Subtask 1.3: Query Dexie assessments table:
    ```typescript
    return db.assessments
      .where('userId').equals(userId)
      .reverse()
      .sortBy('completedAt')
      .then(results => results.slice(0, limit || 10));
    ```
  - [ ] Subtask 1.4: Add JSDoc comments with usage examples
  - [ ] Subtask 1.5: Handle edge case: no assessments (return empty array)
  - [ ] Subtask 1.6: Add unit tests for query logic (empty, single, multiple assessments)

- [ ] Task 2: Create Assessment Comparison Logic (AC: #2, #4)
  - [ ] Subtask 2.1: Extend `src/lib/utils/assessment-comparison.ts` (created in Story 5.5)
  - [ ] Subtask 2.2: Export function `compareAssessmentList(assessments: Assessment[]): AssessmentComparison[]`
  - [ ] Subtask 2.3: Implementation:
    - For each consecutive pair of assessments (current, previous):
      - Calculate per-skill score deltas
      - Calculate overall score change
      - Determine trend direction (up, down, stable)
      - Calculate percentage change
    - Return array of comparisons
  - [ ] Subtask 2.4: Export function `identifyMostImprovedSkills(comparisons: AssessmentComparison[]): ImprovedSkill[]`
  - [ ] Subtask 2.5: Implementation:
    - Aggregate improvements across all assessments
    - Sort by improvement magnitude (highest first)
    - Return top 3 most improved skills
    - Handle edge case: no improvements (return empty array)
  - [ ] Subtask 2.6: Define interfaces:
    ```typescript
    interface AssessmentComparison {
      currentId: string;
      previousId: string;
      currentDate: Date;
      previousDate: Date;
      skillChanges: Record<string, SkillChange>;
      overallChange: number; // percentage
    }
    interface SkillChange {
      skillId: string;
      previous: number;
      current: number;
      delta: number; // absolute change
      percentChange: number; // percentage
      trend: 'up' | 'down' | 'stable';
    }
    interface ImprovedSkill {
      skillId: string;
      skillName: string;
      totalImprovement: number; // percentage
      assessmentsImproved: number; // count
    }
    ```
  - [ ] Subtask 2.7: Add unit tests for comparison logic (2 assessments, 5 assessments, no improvements)

- [ ] Task 3: Create Assessment History Page (AC: #1, #2, #4, #5)
  - [ ] Subtask 3.1: Create `src/app/(main)/assessment/history/page.tsx`
  - [ ] Subtask 3.2: Set up Server Component with data loading:
    ```typescript
    import { getAssessmentHistory } from '@/lib/db/assessment-queries';
    import { getCurrentUserId } from '@/lib/auth'; // or useUserStore for client

    export default async function AssessmentHistoryPage() {
      const userId = await getCurrentUserId();
      const assessments = await getAssessmentHistory(userId);
      // ... render
    }
    ```
  - [ ] Subtask 3.3: If client-side data needed, create `client.tsx` and use `useLiveQuery`:
    ```typescript
    'use client';
    const assessments = useLiveQuery(
      () => db.assessments
        .where('userId').equals(userId)
        .reverse()
        .sortBy('completedAt'),
      [userId]
    );
    ```
  - [ ] Subtask 3.4: Display assessment list (newest first)
  - [ ] Subtask 3.5: Show completion date (formatted: "Jan 10, 2026" or relative: "2 days ago")
  - [ ] Subtask 3.6: Show overall score summary per assessment
  - [ ] Subtask 3.7: Display score comparison indicators (↑ ↓ →) with percentage change
  - [ ] Subtask 3.8: Add "Most Improved Skills" section with top 3
  - [ ] Subtask 3.9: Add prominent "Retake Assessment" button at top
  - [ ] Subtask 3.10: Handle empty state: "No assessments yet - Take your first!"
  - [ ] Subtask 3.11: Make responsive (mobile: cards, desktop: table)

- [ ] Task 4: Create Trend Chart Component (AC: #3)
  - [ ] Subtask 4.1: Create `src/components/assessment/trend-chart.tsx`
  - [ ] Subtask 4.2: Use Recharts library (already installed in Epic 5)
  - [ ] Subtask 4.3: Component props:
    ```typescript
    interface TrendChartProps {
      assessments: Assessment[];
      skills: string[]; // skill IDs to display
    }
    ```
  - [ ] Subtask 4.4: Transform assessment data to chart format:
    ```typescript
    const chartData = assessments.map(a => ({
      date: formatDate(a.completedAt),
      ...a.skillScores, // spread all skill scores
    }));
    ```
  - [ ] Subtask 4.5: Render LineChart with:
    - XAxis: assessment dates
    - YAxis: skill scores (0-100)
    - Line per skill (distinct color from UX color palette)
    - Legend with skill names
    - Tooltip on hover showing exact values
  - [ ] Subtask 4.6: Add skill toggle functionality (click legend to hide/show lines)
  - [ ] Subtask 4.7: Make responsive:
    - Mobile: height 300px, compact legend
    - Desktop: height 400px, full legend
  - [ ] Subtask 4.8: Handle edge cases:
    - Single assessment: show point, not line
    - No assessments: empty state message
  - [ ] Subtask 4.9: Add accessibility: ARIA labels, keyboard navigation

- [ ] Task 5: Integrate History Link from Results Page (AC: #6)
  - [ ] Subtask 5.1: Modify `src/app/(main)/assessment/results/client.tsx`
  - [ ] Subtask 5.2: Add "View History" button or link below recommendations section
  - [ ] Subtask 5.3: Button navigates to `/assessment/history`
  - [ ] Subtask 5.4: Style as secondary action (not primary CTA)
  - [ ] Subtask 5.5: Test navigation flow: results → history → retake

- [ ] Task 6: Unit Tests for Comparison Logic (AC: #2, #4) @P1
  - [ ] Subtask 6.1: Create or extend `tests/unit/utils/assessment-comparison.test.ts`
  - [ ] Subtask 6.2: Test `compareAssessmentList()`:
    - 2 assessments: verify delta calculations
    - 5 assessments: verify all pairs compared
    - Identical scores: verify stable trend (→)
    - Improved scores: verify up trend (↑)
    - Declined scores: verify down trend (↓)
    - Edge case: single assessment (return empty comparison array)
  - [ ] Subtask 6.3: Test `identifyMostImprovedSkills()`:
    - Multiple improvements: verify top 3 ranking
    - All skills declined: return empty array
    - Tie in improvement: use alphabetical tiebreaker
  - [ ] Subtask 6.4: Test percentage change calculations (verify math)
  - [ ] Subtask 6.5: Run unit tests with `npm run test`

- [ ] Task 7: Integration Tests for History Query (AC: #1) @P1
  - [ ] Subtask 7.1: Create `tests/integration/assessment-history-integration.test.ts`
  - [ ] Subtask 7.2: Test `getAssessmentHistory()`:
    - Insert 3 assessments into Dexie
    - Query history
    - Verify 3 assessments returned
    - Verify sorted by date (newest first)
  - [ ] Subtask 7.3: Test limit parameter:
    - Insert 10 assessments
    - Query with limit=5
    - Verify 5 returned
  - [ ] Subtask 7.4: Test empty history (no assessments)
  - [ ] Subtask 7.5: Test persistence across sessions:
    - Save assessments
    - Simulate browser restart (clear memory state, keep IndexedDB)
    - Query again
    - Verify assessments still present
  - [ ] Subtask 7.6: Run integration tests with `npm run test`

- [ ] Task 8: E2E Tests for Assessment History Flow (AC: all) @P0
  - [ ] Subtask 8.1: Create `tests/e2e/5-7-assessment-history-progress.spec.ts`
  - [ ] Subtask 8.2: Test [P0] View assessment history after completing assessments:
    - Complete 2 assessments (vary scores to create improvements)
    - Navigate to /assessment/history
    - Verify 2 assessments listed
    - Verify newest first
    - Verify dates and scores displayed
  - [ ] Subtask 8.3: Test [P0] Score comparison indicators:
    - Take assessment 1 with low scores
    - Take assessment 2 with improved scores
    - Navigate to history
    - Verify improvement indicators (↑) and percentage changes
  - [ ] Subtask 8.4: Test [P1] Trend chart displays:
    - Complete 3 assessments with varying scores
    - Navigate to history
    - Verify trend chart renders
    - Verify lines for each skill
    - Hover over point, verify tooltip shows exact value
  - [ ] Subtask 8.5: Test [P1] Most improved skills section:
    - Complete assessments with clear improvements
    - Navigate to history
    - Verify "Most Improved Skills" section displays
    - Verify top 3 skills shown with improvement percentages
  - [ ] Subtask 8.6: Test [P1] "Retake Assessment" button:
    - Navigate to history
    - Click "Retake Assessment"
    - Verify navigation to /assessment
  - [ ] Subtask 8.7: Test [P2] Navigation from results page:
    - Complete assessment
    - On results page, click "View History"
    - Verify navigation to /assessment/history
  - [ ] Subtask 8.8: Test [P2] Empty state:
    - New user (no assessments)
    - Navigate to /assessment/history
    - Verify empty state message
    - Verify "Take your first assessment" CTA
  - [ ] Subtask 8.9: Run E2E tests with `npx playwright test`

- [ ] Task 9: Styling and Responsive Design (AC: #1, #3)
  - [ ] Subtask 9.1: Apply UX design tokens to history page:
    - Use Card component for assessment entries
    - Use primary color for trend lines
    - Use semantic colors for trend indicators (green up, red down, gray stable)
  - [ ] Subtask 9.2: Mobile layout:
    - Assessment cards stack vertically
    - Chart height reduced (300px)
    - "Retake Assessment" button full-width
  - [ ] Subtask 9.3: Desktop layout:
    - Assessment table with columns (Date, Skills, Change, Overall)
    - Chart height increased (400px)
    - "Retake Assessment" button fixed-width, right-aligned
  - [ ] Subtask 9.4: Tablet breakpoint (768px+):
    - Hybrid layout (2-column grid for assessment cards)
    - Chart uses responsive container
  - [ ] Subtask 9.5: Add spacing between sections (space-y-6 or gap-6)
  - [ ] Subtask 9.6: Ensure WCAG contrast ratios (4.5:1 for text)
  - [ ] Subtask 9.7: Test on multiple screen sizes (320px to 2560px)

- [ ] Task 10: Performance Optimization (AC: #3)
  - [ ] Subtask 10.1: Memoize chart data transformation:
    ```typescript
    const chartData = useMemo(() => transformToChartData(assessments), [assessments]);
    ```
  - [ ] Subtask 10.2: Lazy-load Recharts library (dynamic import):
    ```typescript
    const TrendChart = dynamic(() => import('@/components/assessment/trend-chart'), {
      loading: () => <Skeleton height={400} />,
    });
    ```
  - [ ] Subtask 10.3: Limit history query to 10 assessments by default
  - [ ] Subtask 10.4: Add pagination if more than 10 assessments (future enhancement, note in dev notes)
  - [ ] Subtask 10.5: Use Dexie indexed queries for fast lookups
  - [ ] Subtask 10.6: Profile page load time (target: < 1s)

- [ ] Task 11: Documentation and Dev Notes
  - [ ] Subtask 11.1: Update story markdown with implementation notes
  - [ ] Subtask 11.2: Document assessment comparison algorithm
  - [ ] Subtask 11.3: Document trend chart data transformation logic
  - [ ] Subtask 11.4: Note any deviations from original plan
  - [ ] Subtask 11.5: Update file list with created/modified files
  - [ ] Subtask 11.6: Document test results (unit, integration, E2E)
  - [ ] Subtask 11.7: Mark story status as "review" in sprint-status.yaml

## Dev Notes

### Requirements Context Summary

**From Epics (epics.md:1402-1429):**

Story 5.7 implements the assessment history and progress tracking feature, allowing users to see all their past assessments, compare scores between assessments, visualize trends over time, and identify their most improved skills.

**As a user, I want to see my assessment history over time, so that I can track how my skills have improved.**

**Key Requirements:**
- List of past assessments with dates (newest first)
- Score comparison between consecutive assessments (↑ ↓ → indicators)
- Trend visualization (line chart) showing skill scores over time
- Most improved skills highlighted (top 3)
- "Retake Assessment" button prominently displayed
- History accessible from results page and progress section
- Data persists offline (Dexie) and syncs to cloud

**From Tech Spec (tech-spec-epic-5.md:468-475):**
- **AC-5.7.1:** Assessment history page shows list with dates
- **AC-5.7.2:** Score comparison between consecutive assessments
- **AC-5.7.3:** Trend visualization (line chart) shows skill scores over time
- **AC-5.7.4:** Most improved skills highlighted
- **AC-5.7.5:** "Retake Assessment" button available
- **AC-5.7.6:** History accessible from results page and progress section

**From Architecture (architecture.md):**
- Query logic: `src/lib/db/assessment-queries.ts`
- Comparison logic: `src/lib/utils/assessment-comparison.ts` (extend from Story 5.5)
- Trend chart: `src/components/assessment/trend-chart.tsx` (new component)
- History page: `src/app/(main)/assessment/history/page.tsx`
- Offline-first: query from Dexie, sync status not blocking

**From UX Design Specification (ux-design-specification.md):**
- Gamified design direction: encouraging, motivating
- Semantic colors: green for improvements (↑), red for declines (↓), gray for stable (→)
- Responsive design: mobile cards, desktop table
- Chart height: mobile 300px, desktop 400px
- Section spacing: space-y-6 or gap-6

### Learnings from Previous Story

**From Story 5.6 (Training Recommendations Engine) - Status: done (Code Review Iteration 2 APPROVED 2026-01-10)**

#### Assessment Entity (Complete from Story 5.5-5.6):

```typescript
// src/lib/db/schema.ts
interface Assessment {
  id: string;                           // UUID
  userId: string;                       // User ID
  completedAt: Date;                    // ISO 8601 string
  skillScores: Record<string, number>;  // ✅ Story 5.3 (0-100 scale)
  weakestSkills: string[];              // ✅ Story 5.4 (ordered weakest to strongest)
  recommendations: TrainingRecommendation[]; // ✅ Story 5.6
  exerciseResults: ExerciseResult[];    // Raw exercise data
  synced: boolean;                      // Sync status
}
```

#### What Story 5.7 MUST Implement:

**1. Query Assessment History from Dexie:**
- Input: User ID
- Process: Query Dexie assessments table, sort by completedAt descending
- Output: Array of Assessment entities (newest first)
- Limit: Default 10 assessments for performance

**2. Compare Consecutive Assessments:**
- Input: Array of Assessment entities (sorted)
- Process: For each consecutive pair, calculate skill score deltas and trends
- Output: Array of AssessmentComparison objects with per-skill changes and overall change
- Display: ↑ (improvement), ↓ (decline), → (stable within 5% threshold)

**3. Visualize Trends with Line Chart:**
- Input: Array of Assessment entities
- Process: Transform to chart format (dates on x-axis, skill scores on y-axis)
- Output: Recharts LineChart component with one line per skill
- Interaction: Toggle skills, hover for exact values

**4. Identify Most Improved Skills:**
- Input: Array of AssessmentComparison objects
- Process: Aggregate improvements per skill, sort by magnitude
- Output: Top 3 most improved skills with improvement percentages

**5. Display History Page:**
- Route: `/assessment/history`
- Sections: Assessment list, trend chart, most improved skills, "Retake Assessment" CTA
- Responsive: Mobile cards, desktop table
- Empty state: "No assessments yet - Take your first!"

**6. Link from Results Page:**
- Modify: `src/app/(main)/assessment/results/client.tsx`
- Add: "View History" link below recommendations section
- Navigate to: `/assessment/history`

#### Integration Points:

**From Story 5.5 (Assessment Comparison Logic - REUSE):**
```typescript
// src/lib/utils/assessment-comparison.ts
// EXTEND this file with new functions for history comparison
// Existing: compareAssessments(prev, curr) for single pair
// New: compareAssessmentList(assessments[]) for all consecutive pairs
```

**From Story 5.6 (Results Page - MODIFY):**
```typescript
// src/app/(main)/assessment/results/client.tsx
// Story 5.7 will ADD "View History" link at bottom
```

**From Story 5.3-5.4 (Assessment Entity - REUSE):**
```typescript
// Assessment.skillScores and Assessment.weakestSkills already populated
// Story 5.7 will READ these fields to compare across assessments
```

#### Files from Story 5.5 (EXTEND):

1. `src/lib/utils/assessment-comparison.ts` - Add `compareAssessmentList()` and `identifyMostImprovedSkills()`

#### Files from Story 5.6 (NO CHANGES):

1. `src/lib/utils/training-recommendations.ts` - Recommendation generation (complete)
2. `src/lib/constants/module-mappings.ts` - Skill-to-module mapping (complete)

#### Quality Standards from Story 5.6:

**Must Maintain:**
- ✅ TypeScript strict mode: 0 errors (REQUIRED)
- ✅ Production build: SUCCESS
- ✅ Responsive design: Mobile and desktop
- ✅ Accessibility: WCAG AA compliance
- ✅ Offline-first: History displays from Dexie
- ✅ Test coverage: @P0 for critical path, @P1 for core features

**Testing Priorities for Story 5.7:**
- [P0] Assessment history displays after completing assessments
- [P0] Score comparison indicators and percentage changes
- [P1] Trend chart renders with skill lines
- [P1] Most improved skills section displays
- [P2] Navigation from results page to history

#### Technical Implementation Notes:

**Assessment History Query:**
```typescript
// src/lib/db/assessment-queries.ts
export async function getAssessmentHistory(
  userId: string,
  limit: number = 10
): Promise<Assessment[]> {
  return db.assessments
    .where('userId').equals(userId)
    .reverse()
    .sortBy('completedAt')
    .then(results => results.slice(0, limit));
}
```

**Comparison Logic:**
```typescript
// src/lib/utils/assessment-comparison.ts (extend existing)
export function compareAssessmentList(
  assessments: Assessment[]
): AssessmentComparison[] {
  const comparisons: AssessmentComparison[] = [];

  for (let i = 0; i < assessments.length - 1; i++) {
    const current = assessments[i]; // newer
    const previous = assessments[i + 1]; // older

    const skillChanges = Object.keys(current.skillScores).reduce((acc, skillId) => {
      const prev = previous.skillScores[skillId] || 0;
      const curr = current.skillScores[skillId] || 0;
      const delta = curr - prev;
      const percentChange = prev > 0 ? (delta / prev) * 100 : 0;

      acc[skillId] = {
        skillId,
        previous: prev,
        current: curr,
        delta,
        percentChange,
        trend: Math.abs(delta) < 5 ? 'stable' : delta > 0 ? 'up' : 'down',
      };
      return acc;
    }, {} as Record<string, SkillChange>);

    comparisons.push({
      currentId: current.id,
      previousId: previous.id,
      currentDate: current.completedAt,
      previousDate: previous.completedAt,
      skillChanges,
      overallChange: calculateOverallChange(skillChanges),
    });
  }

  return comparisons;
}
```

**Most Improved Skills:**
```typescript
// src/lib/utils/assessment-comparison.ts
export function identifyMostImprovedSkills(
  comparisons: AssessmentComparison[]
): ImprovedSkill[] {
  const improvements: Record<string, { total: number; count: number }> = {};

  comparisons.forEach(comp => {
    Object.values(comp.skillChanges).forEach(change => {
      if (change.trend === 'up') {
        if (!improvements[change.skillId]) {
          improvements[change.skillId] = { total: 0, count: 0 };
        }
        improvements[change.skillId].total += change.percentChange;
        improvements[change.skillId].count += 1;
      }
    });
  });

  return Object.entries(improvements)
    .map(([skillId, { total, count }]) => ({
      skillId,
      skillName: getSkillName(skillId),
      totalImprovement: total,
      assessmentsImproved: count,
    }))
    .sort((a, b) => b.totalImprovement - a.totalImprovement)
    .slice(0, 3);
}
```

**Trend Chart Data Transformation:**
```typescript
// Inside TrendChart component
const chartData = useMemo(() => {
  return assessments.map(assessment => ({
    date: format(new Date(assessment.completedAt), 'MMM d'),
    ...assessment.skillScores, // spread all skill scores as data points
  }));
}, [assessments]);
```

**Chart Configuration:**
```typescript
<LineChart data={chartData} width={chartWidth} height={chartHeight}>
  <XAxis dataKey="date" />
  <YAxis domain={[0, 100]} />
  <Tooltip />
  <Legend />
  {skillIds.map((skillId, index) => (
    <Line
      key={skillId}
      type="monotone"
      dataKey={skillId}
      stroke={SKILL_COLORS[index % SKILL_COLORS.length]}
      strokeWidth={2}
      dot={{ r: 4 }}
    />
  ))}
</LineChart>
```

### Project Structure Notes

**Story 5.7 File Plan:**

**Files to CREATE:**
1. `src/lib/db/assessment-queries.ts` - Dexie query functions for assessment history
2. `src/app/(main)/assessment/history/page.tsx` - Assessment history page
3. `src/app/(main)/assessment/history/client.tsx` - Client component for history display
4. `src/components/assessment/trend-chart.tsx` - Line chart component for skill trends
5. `tests/unit/utils/assessment-comparison.test.ts` - Unit tests for comparison logic (extend existing)
6. `tests/integration/assessment-history-integration.test.ts` - Integration tests
7. `tests/e2e/5-7-assessment-history-progress.spec.ts` - E2E tests

**Files to MODIFY:**
1. `src/lib/utils/assessment-comparison.ts` - Add `compareAssessmentList()` and `identifyMostImprovedSkills()` (~100 lines)
2. `src/app/(main)/assessment/results/client.tsx` - Add "View History" link (~10 lines)

**Files that ALREADY EXIST (NO CHANGES):**
- `src/lib/utils/assessment-scoring.ts` - Scoring logic (Story 5.3-5.4, complete)
- `src/lib/utils/training-recommendations.ts` - Recommendations (Story 5.6, complete)
- `src/components/assessment/results-chart.tsx` - Results chart (Story 5.5, different from trend chart)
- `src/lib/db/schema.ts` - Assessment entity (Story 5.3-5.6, complete)

**Folder Structure After Story 5.7:**
```
src/lib/db/
├── index.ts                          # ✅ EXISTS (Story 1.4)
├── schema.ts                         # ✅ EXISTS (Story 5.3-5.6), NO CHANGES
├── hooks.ts                          # ✅ EXISTS (Story 1.4)
├── sync.ts                           # ✅ EXISTS (Story 1.4)
└── assessment-queries.ts             # 🆕 CREATE (Story 5.7)

src/lib/utils/
├── assessment-scoring.ts             # ✅ EXISTS (Story 5.3-5.4), NO CHANGES
├── assessment-comparison.ts          # ✅ EXISTS (Story 5.5), EXTEND for list comparison
└── training-recommendations.ts       # ✅ EXISTS (Story 5.6), NO CHANGES

src/app/(main)/assessment/
├── page.tsx                          # ✅ EXISTS (Story 5.1)
├── [skillId]/
│   └── page.tsx                      # ✅ EXISTS (Story 5.2-5.4)
├── results/
│   ├── page.tsx                      # ✅ EXISTS (Story 5.5)
│   └── client.tsx                    # ✅ EXISTS (Story 5.5-5.6), MODIFY for history link
└── history/                          # 🆕 CREATE (Story 5.7)
    ├── page.tsx                      # 🆕 CREATE
    └── client.tsx                    # 🆕 CREATE

src/components/assessment/
├── skill-card.tsx                    # ✅ EXISTS (Story 3.1)
├── assessment-progress.tsx           # ✅ EXISTS (Story 5.2)
├── results-chart.tsx                 # ✅ EXISTS (Story 5.5), NO CHANGES
├── focus-areas.tsx                   # ✅ EXISTS (Story 5.5), NO CHANGES
└── trend-chart.tsx                   # 🆕 CREATE (Story 5.7)

tests/unit/utils/
├── assessment-scoring.test.ts        # ✅ EXISTS (Story 5.3-5.4), NO CHANGES
├── assessment-comparison.test.ts     # ✅ EXISTS (Story 5.5), EXTEND for list tests
└── training-recommendations.test.ts  # ✅ EXISTS (Story 5.6), NO CHANGES

tests/integration/
├── assessment-scoring-integration.test.ts # ✅ EXISTS (Story 5.3-5.4), NO CHANGES
├── assessment-results-integration.test.ts # ✅ EXISTS (Story 5.5), NO CHANGES
├── training-recommendations-integration.test.ts # ✅ EXISTS (Story 5.6), NO CHANGES
└── assessment-history-integration.test.ts # 🆕 CREATE (Story 5.7)

tests/e2e/
├── 5-1-assessment-hub.spec.ts        # ✅ EXISTS (Story 5.1)
├── 5-2-assessment-exercise-flow.spec.ts # ✅ EXISTS (Story 5.2)
├── 5-3-skill-scoring-algorithm.spec.ts # ✅ EXISTS (Story 5.3)
├── 5-4-weakness-identification.spec.ts # ✅ EXISTS (Story 5.4)
├── 5-5-assessment-results-display.spec.ts # ✅ EXISTS (Story 5.5)
├── 5-6-training-recommendations-engine.spec.ts # ✅ EXISTS (Story 5.6)
└── 5-7-assessment-history-progress.spec.ts # 🆕 CREATE (Story 5.7)
```

### Key Design Decisions

1. **History Query Limit: Default 10 Assessments**
   - Rationale: Balance between showing sufficient history and performance
   - Implementation: Optional `limit` parameter in `getAssessmentHistory()`
   - Future: Add pagination for users with > 10 assessments (note in dev notes)
   - Extensibility: Easy to add "Load More" button later

2. **Trend Threshold: 5% Change for Stable vs Up/Down**
   - Rationale: Small fluctuations (< 5%) are noise, not meaningful trends
   - Implementation: `trend: Math.abs(delta) < 5 ? 'stable' : ...`
   - Display: → for stable, ↑ for up, ↓ for down
   - User benefit: Clearer signal, less noise in comparisons

3. **Most Improved Skills: Top 3 Only**
   - Rationale: Focus on significant improvements, avoid overwhelming user
   - Implementation: Sort by total improvement percentage, take first 3
   - Display: Badge or icon per skill, with percentage and count of improvements
   - User benefit: Clear, actionable feedback on progress

4. **Chart Data: Line Chart with Multiple Lines (One per Skill)**
   - Rationale: Line chart best shows trends over time, multiple lines allow comparison
   - Implementation: Recharts LineChart with one Line component per skill
   - Interaction: Toggle skills in legend, hover for exact values
   - Responsive: Mobile 300px height, desktop 400px height

5. **Comparison Logic: Consecutive Pairs Only**
   - Rationale: Comparing to previous assessment is most meaningful for trend
   - Implementation: Loop through assessments array, compare i and i+1
   - Alternative considered: Compare all to first baseline (too complex, less actionable)
   - User benefit: Clear progression narrative

6. **Empty State: Encouraging CTA**
   - Rationale: First-time users should feel motivated to take first assessment
   - Implementation: "No assessments yet - Take your first!" with CTA button
   - Style: Large, friendly message with primary action button
   - User benefit: Clear next action

7. **History Link from Results Page: Secondary Action**
   - Rationale: Primary action on results is "View Recommendations", history is secondary
   - Implementation: Link below recommendations section, styled as secondary button
   - Navigation: `/assessment/results` → `/assessment/history`
   - User benefit: Accessible but not distracting from primary flow

8. **Dexie Queries: Indexed and Sorted**
   - Rationale: Fast queries for responsive UI, especially on mobile
   - Implementation: `where('userId').equals(userId).reverse().sortBy('completedAt')`
   - Performance: O(log n) lookup with index, O(n log n) sort
   - User benefit: Instant history display, no loading delays

### References

- **Epics:** [docs/epics.md](../../epics.md#story-57-assessment-history--progress)
  - Story 5.7 requirements: lines 1402-1429
  - Epic 5 overview: lines 1212-1220
  - Prerequisites: Story 5.6 (Training Recommendations Engine)

- **PRD:** [docs/prd.md](../../prd.md)
  - Assessment history: FR13 (track assessment history and show progress)
  - Assessment retake: FR12 (retake assessment to measure improvement)

- **Tech Spec:** [tech-spec-epic-5.md](./tech-spec-epic-5.md)
  - Assessment History & Progress: lines 468-475
  - Acceptance criteria: lines 468-475
  - Data models: lines 69-92 (Assessment entity)

- **Architecture:** [docs/architecture.md](../../architecture.md)
  - Query logic: src/lib/db/assessment-queries.ts
  - Comparison logic: src/lib/utils/assessment-comparison.ts (extend)
  - Project structure: lines 56-214

- **UX Design Specification:** [docs/ux-design-specification.md](../../ux-design-specification.md)
  - Color system: lines 115-153 (semantic colors for trends)
  - Design direction: lines 158-183 (gamified experience)
  - Responsive design: lines 372-397

- **Previous Stories:**
  - [5-1-assessment-hub-introduction.md](./5-1-assessment-hub-introduction.md) - Assessment structure
  - [5-2-assessment-exercise-flow.md](./5-2-assessment-exercise-flow.md) - Assessment completion
  - [5-3-skill-scoring-algorithm.md](./5-3-skill-scoring-algorithm.md) - Skill scores (REUSE)
  - [5-4-weakness-identification.md](./5-4-weakness-identification.md) - Weakest skills (REUSE)
  - [5-5-assessment-results-display.md](./5-5-assessment-results-display.md) - Results display (REFERENCE)
  - [5-6-training-recommendations-engine.md](./5-6-training-recommendations-engine.md) - Recommendations (REFERENCE)

- **Epic 5 Tech Context:**
  - [tech-spec-epic-5.md](./tech-spec-epic-5.md) - Complete Epic 5 technical specification
  - Assessment History: lines 468-475 (Story 5.7)
  - Data models: lines 69-92 (Assessment entity structure)

## Dev Agent Record

### Context Reference

- docs/sprint-artifacts/5-7-assessment-history-progress.context.xml

### Agent Model Used

{{agent_model_name_version}}

### Debug Log References

### Completion Notes List

### File List

## Change Log

**2026-01-10 - Story 5.7 Created**
- Story drafted by create-story workflow (AUTO-CONTINUE mode)
- Requirements extracted from epics.md (lines 1402-1429) and tech-spec-epic-5.md (lines 468-475)
- Previous story learnings incorporated from Story 5.6 (Training Recommendations Engine - done)
- 11 tasks defined with 100+ subtasks total
- 6 acceptance criteria mapped to tasks
- Dependencies identified: NO NEW PACKAGES (uses existing Recharts from Epic 5 setup)
- Integration points: Extend assessment-comparison.ts, add history page, modify results page for link
- Ready for story-ready workflow to generate technical context
