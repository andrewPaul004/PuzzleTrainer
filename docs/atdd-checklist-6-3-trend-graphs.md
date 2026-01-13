# ATDD Checklist: Story 6.3 - Trend Graphs

**Story Status**: ready-for-dev
**ATDD Phase**: RED (Tests written, awaiting implementation)
**Generated**: 2026-01-13
**Test Files Created**: 3 files (1 E2E, 2 Unit)

---

## Story Summary

As a **user**, I want **to see graphs of my progress over time**, so that **I can visualize my improvement**.

### Acceptance Criteria Breakdown

1. **AC-6.3.1**: Overall XP growth chart displays line graph over time
2. **AC-6.3.2**: Per-skill progress charts with skill selector
3. **AC-6.3.3**: Time range selector filters graph data
4. **AC-6.3.4**: Interactive hover tooltips show session details
5. **AC-6.3.5**: Trend line shows direction of improvement
6. **AC-6.3.6**: Empty state for skills with no data

---

## Test Files Created

### E2E Tests (Primary Test Level)

**File**: `tests/e2e/6-3-trend-graphs.spec.ts`

- ✅ [P0] AC-6.3.1: Overall XP growth chart displays on progress page
- ✅ [P0] AC-6.3.2: Skill selector changes graph to skill-specific view
- ✅ [P1] AC-6.3.3: Time range selector filters graph data - Week
- ✅ [P1] AC-6.3.3: Time range selector filters graph data - All Time
- ✅ [P1] AC-6.3.4: Hover tooltip displays session details - Overall XP
- ✅ [P1] AC-6.3.4: Hover tooltip displays session details - Skill chart
- ✅ [P1] AC-6.3.6: Empty state for skill with no training data
- ✅ [P2] AC-6.3.5: Trend line shows improvement direction - Positive slope
- ✅ [P2] AC-6.3.5: Trend line not shown for Overall XP chart
- ✅ [P2] Responsive layout - Mobile graph height
- ✅ [P2] Time range persists when switching between Overall/Skill views
- ✅ [P3] Keyboard navigation - Tab through graph controls
- ✅ [P3] Loading skeleton displays during data fetch

**Total**: 13 E2E test scenarios

### Unit Tests (Data Logic)

**File**: `tests/unit/utils/trend-data.test.ts`

- ✅ [P1] `getOverallXPGraphData`: 10 sessions over 5 days → cumulative XP
- ✅ [P1] `getOverallXPGraphData`: Filter to last 7 days for "week" time range
- ✅ [P1] `getOverallXPGraphData`: Return all sessions for "all" time range
- ✅ [P1] `getOverallXPGraphData`: Aggregate multiple sessions on same day
- ✅ [P2] `getOverallXPGraphData`: Return empty array when no sessions
- ✅ [P2] `getOverallXPGraphData`: Handle single session correctly
- ✅ [P1] `getSkillGraphData`: 8 sessions → 8 data points with scores
- ✅ [P1] `getSkillGraphData`: Filter by time range (month)
- ✅ [P2] `getSkillGraphData`: Return empty array for untrained skill
- ✅ [P1] `getSkillGraphData`: Do NOT aggregate by day (each session = data point)
- ✅ [P1] `formatDateLabel`: "week" → day names (Mon, Tue, Wed)
- ✅ [P1] `formatDateLabel`: "month" → short dates (Jan 15)
- ✅ [P1] `formatDateLabel`: "all" → month names (Jan, Feb, Mar)
- ✅ [P2] `formatDateLabel`: Handle different months correctly
- ✅ [P1] `aggregateSessionsByDay`: 3 sessions same day → 1 with summed XP
- ✅ [P1] `aggregateSessionsByDay`: Keep different days separate
- ✅ [P2] `aggregateSessionsByDay`: Return empty array for no sessions
- ✅ [P2] `aggregateSessionsByDay`: Handle single session unchanged

**Total**: 18 unit test scenarios

**File**: `tests/unit/utils/trend-line.test.ts`

- ✅ [P1] `linearRegression`: Positive slope for improving scores
- ✅ [P1] `linearRegression`: Negative slope for declining scores
- ✅ [P1] `linearRegression`: Zero slope for flat line
- ✅ [P1] `linearRegression`: Correct slope/intercept for standard data
- ✅ [P2] `linearRegression`: Handle 2 data points (minimum)
- ✅ [P2] `linearRegression`: Handle non-sequential X values
- ✅ [P2] `linearRegression`: Handle noisy data
- ✅ [P3] `linearRegression`: Handle vertical line edge case
- ✅ [P1] `calculateTrendLine`: Generate trend line for improving scores (5 sessions)
- ✅ [P1] `calculateTrendLine`: Generate trend line for declining scores (5 sessions)
- ✅ [P1] `calculateTrendLine`: Handle minimum valid case (2 data points)
- ✅ [P2] `calculateTrendLine`: Return empty array for single data point
- ✅ [P2] `calculateTrendLine`: Return empty array for zero data points
- ✅ [P2] `calculateTrendLine`: Handle noisy data and smooth to best fit line
- ✅ [P2] `calculateTrendLine`: Preserve original data point properties
- ✅ [P3] `calculateTrendLine`: Handle flat trend (all same Y values)

**Total**: 16 unit test scenarios

### Test Summary

- **Total Test Scenarios**: 47
- **E2E Tests**: 13 (primary validation)
- **Unit Tests**: 34 (data logic)
- **P0 Priority**: 2 scenarios
- **P1 Priority**: 24 scenarios
- **P2 Priority**: 16 scenarios
- **P3 Priority**: 5 scenarios

---

## Supporting Infrastructure

### Data Factories

**File**: `tests/support/helpers/db.ts` (extended)

- ✅ `seedUserWithSessions()` - Seeds database with sessions for testing
  - Parameters: userId, sessionCount, skillId, dateRange, scoreProgression
  - Supports: 'improving', 'declining', 'random' score patterns
  - Date ranges: 'last-7-days', 'last-30-days', 'last-60-days', 'last-90-days'

### Fixtures

**Existing Fixtures Used**:
- `setupGuestUser()` from `tests/support/helpers/auth.helper.ts`
- Dexie database via browser context evaluation

### Required data-testid Attributes

**Progress Page - Graphs Tab**:
- `data-testid="trend-graph"` - Main graph container
- `data-testid="skill-selector"` - Skill dropdown selector
- `data-testid="time-range-selector"` - Time range toggle group
- `data-testid="trend-graph-empty"` - Empty state container
- `data-testid="trend-graph-skeleton"` - Loading skeleton
- `data-testid="trend-tooltip"` - Custom tooltip (optional, Recharts provides default)

---

## Implementation Checklist

### Phase 1: Install Dependencies

#### Task 1: Install Recharts Library

- [ ] Run `npm install recharts` to add chart library
- [ ] Verify Recharts version compatible with React 19 (recharts@2.x)
- [ ] Test import in a component: `import { LineChart, Line } from 'recharts';`
- [ ] Run `npm run type-check` to verify no TypeScript errors

**Acceptance**: Package.json includes recharts dependency, no type errors

---

### Phase 2: Create Utility Functions

#### Task 2: Create Trend Data Utility

**File**: `src/lib/utils/trend-data.ts`

- [ ] Export `TimeRange` type: `'week' | 'month' | 'all'`
- [ ] Export `GraphDataPoint` interface:
  ```typescript
  interface GraphDataPoint {
    date: string; // ISO date YYYY-MM-DD
    dateLabel: string; // Formatted label for X-axis
    value: number; // XP or score
    sessionId?: string; // For tooltip lookup
    sessionCount?: number; // For aggregated days
  }
  ```
- [ ] Export `getOverallXPGraphData(userId: string, timeRange: TimeRange): Promise<GraphDataPoint[]>`
  - Query all sessions for user from Dexie
  - Filter by time range (subDays(7), subMonths(1), or all)
  - Sort by completedAt ASC
  - Aggregate sessions by day (sum XP for same date)
  - Calculate cumulative XP (running total)
  - Format date labels based on time range
- [ ] Export `getSkillGraphData(userId: string, skillId: string, timeRange: TimeRange): Promise<GraphDataPoint[]>`
  - Query sessions for user + skillId from Dexie
  - Filter by time range
  - Sort by completedAt ASC
  - Map each session to GraphDataPoint (value = session.score)
  - DO NOT aggregate by day (one data point per session)
- [ ] Export `formatDateLabel(date: Date, timeRange: TimeRange): string`
  - Week: format as day name (Mon, Tue, Wed) using `format(date, 'EEE')`
  - Month: format as short date (Jan 1, Jan 8) using `format(date, 'MMM d')`
  - All time: format as month (Jan, Feb, Mar) using `format(date, 'MMM')`
- [ ] Export `aggregateSessionsByDay(sessions: Session[]): Session[]`
  - Group sessions with same date (ignore time)
  - Sum XP for that day
  - Return one session per day with aggregated values
- [ ] Add JSDoc comments with examples

**Acceptance**: Run `npm run test -- tests/unit/utils/trend-data.test.ts` → All tests pass

---

#### Task 3: Create Trend Line Calculation Utility

**File**: `src/lib/utils/trend-line.ts`

- [ ] Export `linearRegression(xValues: number[], yValues: number[]): { slope: number; intercept: number }`
  - Calculate mean of X and Y
  - Calculate slope: `m = Σ((x - x̄)(y - ȳ)) / Σ((x - x̄)²)`
  - Calculate intercept: `b = ȳ - m * x̄`
  - Handle edge case: denominator = 0 (all same X) → return slope = 0
- [ ] Export `calculateTrendLine(dataPoints: GraphDataPoint[]): GraphDataPoint[]`
  - If fewer than 2 data points, return empty array
  - Extract X values (index) and Y values (point.value)
  - Call linearRegression to get slope and intercept
  - Generate trend line data points: `trendValue = slope * index + intercept`
  - Return data points with added `trendValue` property
- [ ] Add JSDoc comments explaining linear regression formula

**Acceptance**: Run `npm run test -- tests/unit/utils/trend-line.test.ts` → All tests pass

---

### Phase 3: Create React Components

#### Task 4: Create TrendGraph Component

**File**: `src/components/shared/trend-graph.tsx`

- [ ] Define props interface:
  ```typescript
  interface TrendGraphProps {
    data: GraphDataPoint[];
    type: 'xp' | 'score';
    title: string;
    showTrendLine?: boolean; // Default false
    height?: number; // Default 300
    emptyStateMessage?: string;
    onEmptyStateCTA?: () => void;
  }
  ```
- [ ] Import Recharts components: `LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend`
- [ ] Handle empty state:
  - If `data.length === 0`, render Card with empty state message
  - Include chart icon (grayed out)
  - Show emptyStateMessage text
  - Show "Start Training" button if onEmptyStateCTA provided
  - Add `data-testid="trend-graph-empty"`
- [ ] Render ResponsiveContainer with `width="100%"` and `height={height}`
- [ ] Configure LineChart with data prop
- [ ] Configure CartesianGrid: `strokeDasharray="3 3"`, stroke color (muted)
- [ ] Configure XAxis:
  - `dataKey="dateLabel"`
  - Tick style: font size 12, muted color
  - Stroke: muted border color
- [ ] Configure YAxis:
  - For `type='xp'`: label "Cumulative XP"
  - For `type='score'`: label "Score (%)", domain [0, 100]
  - Tick style: font size 12, muted color
- [ ] Add Tooltip component with custom content (TrendGraphTooltip)
- [ ] Add Legend if showTrendLine=true
- [ ] Add primary Line:
  - `type="monotone"` (smooth curve)
  - `dataKey="value"`
  - `stroke="hsl(var(--primary))"` (#8b5cf6)
  - `strokeWidth={2}`
  - `dot={{ r: 4, fill: 'hsl(var(--primary))' }}`
  - `activeDot={{ r: 6 }}`
  - `name="Cumulative XP"` or `"Session Score"`
- [ ] Add trend line if showTrendLine=true:
  - `type="monotone"`
  - `dataKey="trendValue"`
  - `stroke="hsl(var(--muted-foreground))"` (#94a3b8)
  - `strokeWidth={2}`
  - `strokeDasharray="5 5"` (dashed)
  - `dot={false}`
  - `name="Trend Line"`
- [ ] Add title above chart (H3, semibold)
- [ ] Add `data-testid="trend-graph"` to container
- [ ] Wrap component with React.memo for performance

**Acceptance**: Component renders without errors, displays chart with Recharts

---

#### Task 5: Create Custom Tooltip Component

**File**: `src/components/shared/trend-graph-tooltip.tsx`

- [ ] Define props interface:
  ```typescript
  interface TrendGraphTooltipProps {
    active?: boolean;
    payload?: any[];
    label?: string;
    type: 'xp' | 'score';
    sessions: Session[];
  }
  ```
- [ ] Implement Recharts custom tooltip (active and payload props from Recharts)
- [ ] Render Card with high contrast background (bg-popover)
- [ ] For `type='xp'`, show:
  - Date (formatted: "Monday, Jan 15")
  - XP earned that session (or day total if aggregated)
  - Cumulative XP up to that point
- [ ] For `type='score'`, show:
  - Date (formatted: "Monday, Jan 15")
  - Module name (lookup from session.moduleId)
  - Score: {value}%
  - Duration: {durationMs} formatted as "2m 30s"
- [ ] Add ARIA label for accessibility
- [ ] Style with WCAG AA contrast (4.5:1)
- [ ] Add subtle drop shadow for depth

**Acceptance**: Tooltip displays on hover with correct data

---

#### Task 6: Create TrendGraphSkeleton Component

**File**: `src/components/shared/trend-graph-skeleton.tsx`

- [ ] Use Card component with p-6
- [ ] Add skeleton title bar (Skeleton component, h-6, w-1/3)
- [ ] Add skeleton chart area (Skeleton component, h-[300px], w-full, mt-4)
- [ ] Add subtle pulse animation (default Skeleton behavior)
- [ ] Match layout of actual TrendGraph component
- [ ] Add `data-testid="trend-graph-skeleton"`

**Acceptance**: Skeleton displays during loading, matches graph layout

---

#### Task 7: Create Time Range Selector Component

**File**: `src/components/progress/time-range-selector.tsx`

- [ ] Define props interface:
  ```typescript
  interface TimeRangeSelectorProps {
    value: TimeRange;
    onChange: (timeRange: TimeRange) => void;
  }
  ```
- [ ] Install shadcn/ui ToggleGroup if not exists: `npx shadcn@latest add toggle-group`
- [ ] Use ToggleGroup component for 3 options
- [ ] Render 3 ToggleGroupItem components:
  - "Week" (value="week")
  - "Month" (value="month")
  - "All Time" (value="all")
- [ ] Apply selected state styling (primary color background)
- [ ] Add keyboard navigation (Arrow keys, Tab)
- [ ] Add ARIA label: "Select time range"
- [ ] Add `data-testid="time-range-selector"`
- [ ] Responsive sizing (compact on mobile)

**Acceptance**: Toggle group displays, selection changes graph

---

#### Task 8: Create Skill Selector Component

**File**: `src/components/progress/skill-selector.tsx`

- [ ] Define props interface:
  ```typescript
  interface SkillSelectorProps {
    selectedSkillId: string | null; // null = Overall XP
    onChange: (skillId: string | null) => void;
    skills: Skill[];
  }
  ```
- [ ] Use Select component (shadcn/ui) for dropdown
- [ ] Add SelectTrigger with SelectValue placeholder
- [ ] Add SelectContent with SelectGroup
- [ ] Add SelectItem for "Overall XP" (value="overall")
- [ ] Add SelectSeparator
- [ ] Map over skills and add SelectItem for each:
  - value={skill.id}
  - Display skill icon + name
- [ ] Handle onChange to call props.onChange with skillId (map "overall" to null)
- [ ] Add keyboard navigation (Up/Down arrows, Enter to select)
- [ ] Add ARIA label: "Select skill to view progress"
- [ ] Add `data-testid="skill-selector"`

**Acceptance**: Dropdown displays skills, selection changes graph

---

### Phase 4: Integrate into Progress Page

#### Task 9: Integrate Trend Graphs into Progress Page

**File**: `src/app/(main)/progress/client.tsx`

- [ ] Import TrendGraph, TimeRangeSelector, SkillSelector components
- [ ] Import trend-data utilities and trend-line utilities
- [ ] Import SKILLS constant
- [ ] Add state for timeRange: `const [timeRange, setTimeRange] = useState<TimeRange>('month');`
- [ ] Add state for selectedSkillId: `const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);`
- [ ] Add useLiveQuery for graph data:
  ```typescript
  const graphData = useLiveQuery(
    async () => {
      if (!userId) return [];
      if (selectedSkillId === null) {
        return getOverallXPGraphData(userId, timeRange);
      } else {
        return getSkillGraphData(userId, selectedSkillId, timeRange);
      }
    },
    [userId, selectedSkillId, timeRange]
  );
  ```
- [ ] Get all sessions for tooltip lookup:
  ```typescript
  const sessions = useLiveQuery(
    () => db.sessions.where('userId').equals(userId).sortBy('completedAt'),
    [userId]
  );
  ```
- [ ] Calculate trend line data with useMemo:
  ```typescript
  const trendLineData = useMemo(() => {
    if (selectedSkillId && graphData && graphData.length >= 3) {
      return calculateTrendLine(graphData);
    }
    return null;
  }, [selectedSkillId, graphData]);
  ```
- [ ] Merge graphData with trendLineData:
  ```typescript
  const chartData = useMemo(() => {
    if (!graphData) return [];
    return graphData.map((point, i) => ({
      ...point,
      trendValue: trendLineData?.[i]?.value || null,
    }));
  }, [graphData, trendLineData]);
  ```
- [ ] Add new tab "Graphs" to Tabs component (after Skills, before History)
- [ ] In Graphs tab, render controls section:
  - SkillSelector component (full width, top)
  - TimeRangeSelector component (right-aligned, below skill selector)
- [ ] Render TrendGraph component:
  - Pass chartData
  - `type={selectedSkillId ? 'score' : 'xp'}`
  - Title based on selectedSkillId (e.g., "Pattern Recognition Progress" or "Overall XP Growth")
  - `showTrendLine={selectedSkillId !== null}`
  - sessions prop for tooltip
- [ ] Add loading skeleton while graphData is undefined:
  - `{!graphData ? <TrendGraphSkeleton /> : <TrendGraph ... />}`
- [ ] Handle empty state (no sessions at all): show message + "Start Training" CTA

**Acceptance**: Progress page displays Graphs tab with functional chart

---

### Phase 5: Styling and Responsive Layout

#### Task 10: Styling and Responsive Layout

- [ ] Apply UX design tokens from globals.css
- [ ] TrendGraph styling:
  - Chart container: bg-card, border, rounded-lg, p-6
  - Primary line color: --color-primary (#8b5cf6)
  - Trend line color: --color-muted-foreground (#94a3b8)
  - Grid lines: --color-border with opacity
- [ ] Tooltip styling:
  - Background: bg-popover (high contrast)
  - Border: border-border
  - Text: text-popover-foreground
  - Drop shadow: shadow-lg
- [ ] Time range selector styling:
  - Selected: bg-primary, text-primary-foreground
  - Unselected: bg-muted, text-muted-foreground
  - Hover: bg-accent
- [ ] Skill selector styling:
  - Match Select component defaults (shadcn/ui)
  - Icon + text layout in dropdown items
- [ ] Responsive breakpoints:
  - Mobile (<768px): Graph height 250px, smaller controls
  - Tablet (768-1023px): Graph height 300px
  - Desktop (1024px+): Graph height 350px
- [ ] Controls layout:
  - Mobile: Stack vertically (skill selector, then time range)
  - Desktop: Skill selector left, time range right (flex justify-between)
- [ ] Ensure WCAG contrast ratios (4.5:1 for text)

**Acceptance**: Graphs look polished, responsive on all screen sizes

---

### Phase 6: Accessibility and UX Polish

#### Task 11: Accessibility and UX Polish

- [ ] Add aria-label to TrendGraph: "Progress graph showing [XP/Skill] over time"
- [ ] Add aria-label to time range selector: "Select time range"
- [ ] Add aria-label to skill selector: "Select skill to view progress"
- [ ] Ensure keyboard navigation works:
  - Tab to skill selector, Enter to open, Arrow keys to select
  - Tab to time range selector, Arrow keys to switch
  - Tab through data points on graph (focus ring visible)
- [ ] Add focus indicators (2px ring) for interactive elements
- [ ] Test with screen reader (VoiceOver, NVDA):
  - Graph type announced ("Line chart")
  - Data points readable with values
  - Controls announced correctly
- [ ] Ensure WCAG contrast for tooltip text (4.5:1)
- [ ] Add loading skeleton with aria-busy="true" during data fetch

**Acceptance**: All keyboard navigation works, screen reader announces correctly

---

### Phase 7: Performance Optimization

#### Task 12: Performance Optimization

- [ ] Use useMemo for expensive calculations:
  - Trend line calculation
  - Data aggregation by day
  - Chart data merging
- [ ] Use React.memo for TrendGraph component
- [ ] Use React.memo for TrendGraphTooltip component
- [ ] Optimize Dexie queries:
  - Use .where() for skillId filtering
  - Limit query results with time range filter
- [ ] Debounce time range/skill selector changes (150ms) to reduce re-queries
- [ ] Profile graph render time (target: <300ms for 50 data points)
- [ ] Test with large dataset (100+ sessions) to verify performance

**Acceptance**: Graph renders smoothly, no lag with 100+ sessions

---

## Red-Green-Refactor Workflow

### RED Phase (Complete) ✅

- ✅ All tests written and failing
- ✅ Test files: E2E (13 tests), Unit (34 tests)
- ✅ Data factories created (seedUserWithSessions)
- ✅ data-testid attributes documented

### GREEN Phase (DEV Team)

1. **Pick one failing test** (start with P0, then P1)
2. **Implement minimal code** to make it pass (don't over-engineer)
3. **Run test** to verify green: `npm run test:e2e -- 6-3-trend-graphs.spec.ts`
4. **Move to next test**
5. **Repeat until all tests pass**

**Recommended Implementation Order**:
1. Install Recharts (Task 1)
2. Create trend-data utility (Task 2) → Run unit tests
3. Create trend-line utility (Task 3) → Run unit tests
4. Create TrendGraph component (Task 4) → Verify no errors
5. Create Skeleton (Task 6) → Add to progress page
6. Create Time Range Selector (Task 7) → Wire up
7. Create Skill Selector (Task 8) → Wire up
8. Create Tooltip (Task 5) → Wire up
9. Integrate into Progress Page (Task 9) → Run E2E tests
10. Polish styling and accessibility (Tasks 10-11)
11. Optimize performance (Task 12)

### REFACTOR Phase (DEV Team)

1. **All tests passing** (green)
2. **Improve code quality**:
   - Extract duplications
   - Add missing TypeScript types
   - Improve variable names
   - Add comments for complex logic
3. **Optimize performance**:
   - useMemo for expensive calculations
   - React.memo for components
   - Debounce user input
4. **Ensure tests still pass** after refactoring

---

## Running Tests

### Run All E2E Tests

```bash
npm run test:e2e -- 6-3-trend-graphs.spec.ts
```

### Run Specific E2E Test

```bash
npx playwright test --debug -g "Overall XP growth chart displays on progress page"
```

### Run Unit Tests

```bash
# Trend data utility tests
npm run test -- tests/unit/utils/trend-data.test.ts

# Trend line utility tests
npm run test -- tests/unit/utils/trend-line.test.ts
```

### Run Tests in Watch Mode

```bash
npm run test:watch -- tests/unit/utils/trend-data.test.ts
```

### Run Tests in Headed Mode (See Browser)

```bash
npm run test:e2e -- 6-3-trend-graphs.spec.ts --headed
```

---

## Knowledge Base References Applied

- **fixture-architecture.md**: Pure function → fixture pattern (seedUserWithSessions)
- **data-factories.md**: Factory patterns with dynamic data generation
- **test-quality.md**: Deterministic tests, isolated, explicit assertions, Given-When-Then format
- **selector-resilience.md**: data-testid selectors for stability
- **test-levels-framework.md**: E2E for user journeys, Unit for data logic

---

## Next Steps for DEV Team

1. ✅ Review this ATDD checklist
2. ✅ Run failing tests to understand expected behavior
3. ✅ Implement one test at a time (RED → GREEN)
4. ✅ Refactor with confidence (tests provide safety net)
5. ✅ Share progress in daily standup
6. ✅ Mark story as "review" when all tests pass

---

## Success Criteria

**Definition of Done**:
- [ ] All P0 and P1 E2E tests passing (13 scenarios)
- [ ] All unit tests passing (34 scenarios)
- [ ] TypeScript strict mode: 0 errors (`npm run type-check`)
- [ ] Production build succeeds (`npm run build`)
- [ ] Recharts integrated and charts rendering correctly
- [ ] Responsive design: Mobile (375px), Tablet (768px), Desktop (1024px+)
- [ ] Accessibility: WCAG AA compliance, keyboard navigation, screen reader tested
- [ ] Performance: Graph renders in <300ms with 50+ data points
- [ ] No regressions in existing tests

**Output File**: `C:\Users\AndrewPaul\source\repos\PuzzleTrainer\docs\atdd-checklist-6-3-trend-graphs.md`
