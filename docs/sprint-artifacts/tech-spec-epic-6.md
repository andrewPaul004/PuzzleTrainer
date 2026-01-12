# Epic Technical Specification: Progress Tracking & Dashboard

Date: 2026-01-11
Author: Andrew
Epic ID: epic-6
Status: Draft

---

## Overview

Epic 6 delivers a comprehensive progress tracking and dashboard system that serves as the home base for PuzzleTrainer users. This epic implements FR35-40, providing users with visibility into their training effectiveness through skill-level tracking, trend visualization, session history, streak monitoring, improvement metrics, and data export capabilities.

The dashboard acts as the primary landing page after authentication, presenting an at-a-glance view of the user's training status with gamified elements (XP bar, streak display) and quick access to continue training. The progress page provides deep analytics through interactive charts, detailed session history, and quantified improvement metrics. All data is sourced from the local Dexie IndexedDB (offline-first) with background sync to Supabase PostgreSQL.

## Objectives and Scope

**Objectives:**
1. Provide a motivating dashboard that users return to daily
2. Enable users to track skill improvement over time with quantified metrics
3. Surface insights that help users identify training patterns and weaknesses
4. Support data portability through comprehensive export functionality
5. Maintain sub-2s load times through local-first data architecture

**In Scope:**
- Dashboard page (`/dashboard`) with greeting, XP bar, streak display, quick stats, continue training CTA, recent activity
- Skill progress cards showing level, progress bar, sessions completed, last trained date, trend indicators
- Trend graphs (line charts) showing XP growth and per-skill progress over time with time range selectors
- Complete session history with filtering, pagination, and detailed breakdown modals
- Streak tracking system with milestone achievements and timezone-aware calculations
- Improvement metrics: percentage gains, personal bests, average score trends, response time improvements
- Data export feature generating comprehensive JSON backup of all user data

**Out of Scope:**
- Social features (leaderboards, comparing with friends) - Vision feature
- AI-powered insights or recommendations - Future enhancement
- Advanced analytics (time leak analysis, fatigue detection) - Growth feature
- Real-time multiplayer or competition simulation - Vision feature
- Native mobile app - Post-MVP
- Custom chart types beyond line graphs - Future enhancement

## System Architecture Alignment

**Architecture Context (from `docs/architecture.md`):**
- Next.js 15 App Router with React Server Components for initial page loads
- Dexie.js (IndexedDB) as primary data source for offline-first reads
- Zustand `gamificationStore` for XP, level, streak state
- Supabase PostgreSQL for cloud sync (background)
- shadcn/ui components: Card, Progress, Tabs, Dialog, Badge
- Recharts library for trend visualization (to be installed)

**Component Locations:**
- `src/app/(main)/dashboard/page.tsx` - Dashboard Server Component
- `src/app/(main)/progress/page.tsx` - Progress analytics page
- `src/components/shared/stats-card.tsx` - Reusable stat display
- `src/components/shared/trend-graph.tsx` - Line chart component
- `src/components/gamification/xp-bar.tsx` - XP progress bar (from Epic 7, pre-built)
- `src/components/gamification/streak-display.tsx` - Streak counter (from Epic 7, pre-built)

**Data Flow:**
1. User navigates to `/dashboard` → Server Component fetches initial data from Dexie
2. Client hydrates with `useLiveQuery` for reactive updates
3. User completes session → `gamificationStore` updates → Dexie writes → Dashboard rerenders
4. Background sync pushes to Supabase when online

**Key Constraints:**
- NFR1: Training exercises load in <2s → Dashboard must load even faster
- NFR2: 100ms interaction responsiveness → All data queries from local Dexie
- NFR13-16: Offline capability → No blocking Supabase calls
- WCAG AA: Graphs must have accessible color contrast, keyboard navigation, ARIA labels

## Detailed Design

### Services and Modules

| Module | Responsibility | Input | Output | Dependencies |
|--------|---------------|-------|--------|--------------|
| **Dashboard Page** | Aggregate and display user training summary | User ID (from auth context) | Dashboard UI with stats, CTA, streak | Dexie, gamificationStore, XP/Streak components |
| **Progress Page** | Detailed analytics and session history | User ID, filters (date range, module) | Graphs, history list, metrics | Dexie, Recharts, date-fns |
| **Stats Aggregator** | Calculate quick stats (sessions this week, total XP, time trained) | User ID | Stats object `{ sessionsThisWeek, totalXP, totalTimeMs }` | Dexie sessions table |
| **Skill Progress Calculator** | Compute skill level and trend from session history | User ID, Skill ID | SkillProgress object with level, trend, lastTrained | Dexie sessions, progress tables |
| **Streak Calculator** | Determine current streak and longest streak | User ID, session dates | Streak object `{ current, longest, lastDate }` | gamificationStore, date-fns |
| **Improvement Metrics** | Calculate percentage gains, personal bests, trends | User ID, Skill ID (optional) | Metrics object with improvements, bests | Dexie sessions |
| **Data Exporter** | Export all user data as JSON | User ID | JSON file download | Dexie (all tables) |
| **Trend Graph Component** | Render line chart with time series data | Data points, time range, skill name | Interactive Recharts line graph | Recharts, date-fns |
| **Session History Query** | Paginated session list with filters | User ID, filters, page, limit | Paginated session list | Dexie sessions table |

### Data Models and Contracts

**Existing Data Models (from `docs/architecture.md:545-655`):**

```typescript
// Session (already defined in Epic 3)
interface Session {
  id: string;
  userId: string;
  moduleId: string;
  skillId: string;
  difficulty: 'easy' | 'medium' | 'hard';
  startedAt: Date;
  completedAt: Date;
  durationMs: number;
  score: number; // 0-100
  rounds: RoundResult[];
  xpEarned: number;
  synced: boolean;
}

// SkillProgress (already defined in Epic 3)
interface SkillProgress {
  id: string;
  userId: string;
  skillId: string;
  level: number; // 1-100
  sessionsCompleted: number;
  lastTrainedAt: Date;
  recordedAt: Date;
}

// GamificationState (already in gamificationStore from Epic 7)
interface GamificationState {
  xp: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  lastTrainingDate: Date | null;
}
```

**New Contracts for Epic 6:**

```typescript
// Dashboard Stats Aggregation
interface DashboardStats {
  sessionsThisWeek: number;
  totalXP: number;
  totalTimeMs: number;
  lastModuleTrained: string | null;
  recommendedModule: string | null;
}

// Skill Progress with Trend
interface SkillProgressWithTrend extends SkillProgress {
  trend: 'improving' | 'stable' | 'declining';
  averageScore: number;
  recentSessions: number; // Last 7 days
}

// Improvement Metrics
interface ImprovementMetrics {
  skillId: string;
  percentageImprovement: number; // Compared to first 5 sessions
  personalBest: number;
  averageScoreTrend: 'improving' | 'stable' | 'declining';
  averageResponseTimeMs: number;
  responseTimeImprovement: number; // Percentage
}

// Session History Item (for list display)
interface SessionHistoryItem {
  id: string;
  date: Date;
  moduleId: string;
  moduleName: string;
  score: number;
  durationMs: number;
  xpEarned: number;
}

// Trend Data Point (for graphs)
interface TrendDataPoint {
  date: Date;
  value: number; // XP, score, or other metric
  label?: string; // Optional label for tooltip
}

// Data Export Schema
interface UserDataExport {
  exportVersion: string; // "1.0"
  exportDate: Date;
  user: {
    id: string;
    email: string;
    displayName: string;
    createdAt: Date;
  };
  gamification: GamificationState;
  sessions: Session[];
  skillProgress: SkillProgress[];
  assessments: Assessment[]; // From Epic 5
  achievements: Achievement[]; // From Epic 7
  settings: {
    soundEnabled: boolean;
    defaultDifficulty: string;
    theme: string;
    colorBlindMode: string;
  };
}
```

### APIs and Interfaces

**Client-Side APIs (Utility Functions):**

```typescript
// src/lib/utils/dashboard-stats.ts
export async function getDashboardStats(userId: string): Promise<DashboardStats>
// Queries Dexie for sessions this week, total XP, total time
// Returns: { sessionsThisWeek, totalXP, totalTimeMs, lastModuleTrained, recommendedModule }

// src/lib/utils/skill-progress.ts
export async function getSkillProgressWithTrend(
  userId: string,
  skillId: string
): Promise<SkillProgressWithTrend>
// Calculates trend by comparing last 5 sessions to previous 5
// Trend = 'improving' if avg score increased by >5%, 'declining' if decreased >5%, else 'stable'

export async function getAllSkillProgress(
  userId: string
): Promise<SkillProgressWithTrend[]>
// Returns all skills with progress data, sorted by lastTrainedAt DESC

// src/lib/utils/streak-calculator.ts
export function calculateStreak(sessions: Session[]): {
  currentStreak: number;
  longestStreak: number;
}
// Timezone-aware streak calculation using date-fns
// A streak continues if sessions exist on consecutive calendar days (user's local timezone)

// src/lib/utils/improvement-metrics.ts
export async function getImprovementMetrics(
  userId: string,
  skillId?: string
): Promise<ImprovementMetrics[]>
// Calculates percentage improvement, personal bests, trends
// If skillId provided, returns single skill; otherwise returns all skills

// src/lib/utils/session-history.ts
export async function getSessionHistory(
  userId: string,
  filters: {
    moduleId?: string;
    startDate?: Date;
    endDate?: Date;
  },
  pagination: {
    page: number;
    limit: number;
  }
): Promise<{
  sessions: SessionHistoryItem[];
  total: number;
  hasMore: boolean;
}>
// Paginated session query with filters

// src/lib/utils/data-export.ts
export async function exportUserData(userId: string): Promise<UserDataExport>
// Queries all Dexie tables for user data
// Returns comprehensive export object
```

**Dexie Query Patterns:**

```typescript
// Dashboard stats query
const oneWeekAgo = subDays(new Date(), 7);
const sessionsThisWeek = await db.sessions
  .where('userId').equals(userId)
  .and(s => s.completedAt >= oneWeekAgo)
  .count();

// Skill progress query with useLiveQuery (reactive)
const progress = useLiveQuery(
  () => db.progress
    .where('userId').equals(userId)
    .toArray(),
  [userId]
);

// Session history with pagination
const sessions = await db.sessions
  .where('userId').equals(userId)
  .reverse() // Newest first
  .offset((page - 1) * limit)
  .limit(limit)
  .toArray();
```

**Component Props Interfaces:**

```typescript
// StatsCard.tsx
interface StatsCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: {
    direction: 'up' | 'down' | 'neutral';
    value: string;
  };
  onClick?: () => void;
}

// TrendGraph.tsx
interface TrendGraphProps {
  data: TrendDataPoint[];
  title: string;
  timeRange: 'week' | 'month' | 'all';
  yAxisLabel: string;
  color?: string; // Defaults to primary color
  height?: number; // Defaults to 300px
}

// SkillProgressCard.tsx (custom for Epic 6)
interface SkillProgressCardProps {
  skill: SkillProgressWithTrend;
  onClick?: () => void;
}
```

### Workflows and Sequencing

**Workflow 1: User Opens Dashboard**

```
┌─────────────────────────────────────────────────────────────┐
│ 1. User navigates to /dashboard                            │
└────────────────────┬────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. Server Component renders initial HTML                   │
│    - Fetches userId from auth context                      │
│    - Queries Dexie for initial stats (SSR-safe)            │
└────────────────────┬────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. Client hydrates with useLiveQuery                       │
│    - Dashboard becomes reactive to Dexie changes           │
│    - gamificationStore syncs XP, level, streak             │
└────────────────────┬────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. Display dashboard components                            │
│    - Greeting: "Welcome back, Andrew! Level 12"            │
│    - XP Bar: 450/500 XP to Level 13                        │
│    - Streak: 🔥 7 days                                      │
│    - Quick Stats: 5 sessions this week, 2.5 hrs trained    │
│    - Continue Training CTA: "Continue Pattern Recognition" │
│    - Recent Activity: Last 3 sessions summary              │
└─────────────────────────────────────────────────────────────┘
```

**Workflow 2: User Views Progress Analytics**

```
┌─────────────────────────────────────────────────────────────┐
│ 1. User navigates to /progress                             │
└────────────────────┬────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. Load Tabs: Overview | Skills | History                  │
│    Default tab: Overview                                    │
└────────────────────┬────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. Overview Tab                                             │
│    - XP Growth Chart (line graph, last 30 days)            │
│    - Quick Metrics: Total sessions, avg score, time        │
│    - Time range selector: Week | Month | All Time          │
└────────────────────┬────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. Skills Tab (user switches)                              │
│    - Grid of SkillProgressCards                            │
│    - Each card: skill name, level, progress bar, trend     │
│    - Click card → Drill into skill-specific graph          │
└────────────────────┬────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. Skill Detail Modal                                       │
│    - Skill-specific trend graph                            │
│    - Improvement metrics: +15% since first sessions        │
│    - Personal best: 95%                                     │
│    - Sessions completed: 24                                 │
│    - Close button returns to Skills tab                    │
└─────────────────────────────────────────────────────────────┘
```

**Workflow 3: Session History with Filtering**

```
┌─────────────────────────────────────────────────────────────┐
│ 1. User clicks History tab on /progress                    │
└────────────────────┬────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. Display filters                                          │
│    - Module filter: All | Pattern Recognition | Color...   │
│    - Date range: Last Week | Last Month | Custom           │
└────────────────────┬────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. Query Dexie with filters + pagination                   │
│    - getSessionHistory(userId, filters, {page: 1, limit: 50})│
│    - Returns paginated list                                 │
└────────────────────┬────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. Render session list                                      │
│    - Each row: date, module, score, duration, XP           │
│    - Click row → Open detail modal                         │
│    - Infinite scroll or "Load More" button                 │
└────────────────────┬────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. Session Detail Modal                                     │
│    - Round-by-round breakdown                               │
│    - Score: 85% (17/20 correct)                            │
│    - Avg response time: 3.2s                                │
│    - Difficulty: Medium                                     │
│    - Close button                                           │
└─────────────────────────────────────────────────────────────┘
```

**Workflow 4: Data Export**

```
┌─────────────────────────────────────────────────────────────┐
│ 1. User navigates to /settings                             │
│    Clicks "Export My Data" button                          │
└────────────────────┬────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. Call exportUserData(userId)                             │
│    - Queries all Dexie tables                              │
│    - Builds UserDataExport object                          │
└────────────────────┬────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. Generate JSON file                                       │
│    - Stringify with pretty-print (2-space indent)           │
│    - Filename: puzzletrainer-export-2026-01-11.json        │
└────────────────────┬────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. Trigger browser download                                 │
│    - Use download attribute or FileSaver library           │
│    - Show toast: "Data exported successfully"              │
└─────────────────────────────────────────────────────────────┘
```

**Workflow 5: Streak Calculation on Session Complete**

```
┌─────────────────────────────────────────────────────────────┐
│ 1. User completes training session                         │
│    (from Epic 3 session-complete flow)                     │
└────────────────────┬────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. Save session to Dexie                                    │
│    - Session record written with completedAt timestamp     │
└────────────────────┬────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. Update streak in gamificationStore                      │
│    - Get lastTrainingDate from store                       │
│    - Compare with today (timezone-aware)                   │
│    - If consecutive days: increment currentStreak          │
│    - If gap > 1 day: reset currentStreak to 1              │
│    - Update longestStreak if current > longest             │
└────────────────────┬────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. Check for streak milestones                             │
│    - If streak = 7, 30, 100, 365 → Trigger achievement    │
│    - Show celebration toast                                 │
└────────────────────┬────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. Persist to Dexie                                         │
│    - Update gamificationStore state in Dexie table         │
│    - Dashboard auto-updates via useLiveQuery               │
└─────────────────────────────────────────────────────────────┘
```

## Non-Functional Requirements

### Performance

**NFR1 Compliance: 2s Load Time**
- Dashboard must load in <2s on standard broadband (target: <1s)
- Use React Server Components for initial render (HTML streaming)
- All data queries from local Dexie (no blocking network calls)
- Skeleton loading states for async components
- Lazy load Recharts library (code splitting)

**Optimization Strategies:**
- Memoize expensive calculations (trend analysis, improvement metrics)
- Use `useLiveQuery` with dependency arrays to prevent unnecessary re-queries
- Paginate session history (50 items per page)
- Virtualize long lists if >100 items (react-window)
- Cache computed stats in memory during session

**Performance Targets:**
- Dashboard initial load: <1s
- Progress page with charts: <1.5s
- Session history query: <200ms for 1000 sessions
- Data export: <3s for 10,000 sessions

### Security

**Data Access:**
- All queries use authenticated userId from Supabase session
- No direct access to other users' data
- Dexie queries filtered by userId at query level
- Export feature validates user owns data before export

**Privacy:**
- Data export is client-side only (no server transmission)
- No telemetry or analytics without consent
- All data stored locally or in user's Supabase account
- No third-party data sharing

**Vulnerability Prevention:**
- No SQL injection risk (Dexie uses native IndexedDB)
- No XSS risk in exported JSON (browser-native download)
- Input validation on filters (date ranges, moduleId)
- Sanitize user input in chart labels

### Reliability/Availability

**Offline Capability (NFR13-16):**
- Dashboard works 100% offline (reads from Dexie)
- Progress page works offline with cached data
- Data export works offline (local data)
- Graceful handling if Recharts fails to load

**Error Handling:**
- If Dexie query fails, show error toast + retry button
- If no sessions exist, show empty state with CTA to start training
- If chart rendering fails, show data in table format fallback
- If export fails, log error and show user-friendly message

**Data Integrity:**
- Streak calculation idempotent (can rerun without corruption)
- Improvement metrics handle edge cases (single session, zero scores)
- Date range filters validated (startDate < endDate)

### Observability

**Logging:**
- Log slow queries (>500ms) to console in dev mode
- Log export file size and duration
- Log chart rendering errors
- Track dashboard load time with `performance.mark()`

**Monitoring (Production):**
- Vercel analytics for page load times
- Error boundary catches and reports UI crashes
- Track Dexie query performance in Vercel logs

**Debugging:**
- Dev-only stats panel showing query times, cache hits
- Console logs for streak calculation steps (dev mode)
- Export includes metadata for debugging (timestamps, counts)

## Dependencies and Integrations

**Existing Dependencies (Already Installed):**

| Package | Version | Purpose | Used In |
|---------|---------|---------|---------|
| `recharts` | ^3.6.0 | Data visualization library for trend graphs | TrendGraph component, Progress page |
| `dexie` | ^4.2.1 | IndexedDB wrapper for local data storage | All data queries, offline-first |
| `dexie-react-hooks` | ^4.2.0 | React hooks for Dexie (`useLiveQuery`) | Dashboard, Progress pages |
| `zustand` | ^5.0.9 | State management for gamification | gamificationStore (XP, level, streak) |
| `date-fns` | ^4.1.0 | Date manipulation and formatting | Streak calculation, date displays |
| `framer-motion` | ^12.23.26 | Animation library | XP bar animations, streak celebrations |
| `sonner` | ^2.0.7 | Toast notifications | Export success, error messages |
| `@radix-ui/react-tabs` | ^1.1.13 | Accessible tabs component (shadcn/ui) | Progress page tabs |
| `@radix-ui/react-dialog` | ^1.1.15 | Modal dialog (shadcn/ui) | Session detail modal |
| `@radix-ui/react-progress` | ^1.1.8 | Progress bar (shadcn/ui) | Skill progress bars |

**New Dependencies Required:**

None! All required dependencies are already installed.

**Integration Points:**

**From Epic 3 (Training Framework):**
- `Session` data model and Dexie table
- `SkillProgress` data model and Dexie table
- Session completion flow triggers dashboard updates

**From Epic 7 (Gamification - Pre-built):**
- `gamificationStore` (XP, level, streak state)
- `XPBar` component (to be used in dashboard)
- `StreakDisplay` component (to be used in dashboard)
- XP calculation logic in `src/lib/utils/scoring.ts`

**From Epic 5 (Assessment):**
- `Assessment` data model for export feature
- Recommended modules based on weak skills

**From Epic 1 (Foundation):**
- Dexie database instance (`src/lib/db/index.ts`)
- shadcn/ui components (Card, Progress, Tabs, Dialog, Badge)
- Auth context for userId

**External Service Integrations:**
- Supabase: Background sync only (no blocking calls)
- Vercel Analytics: Page load performance tracking

**File Structure Dependencies:**

```
New files to create in Epic 6:
src/
├── app/(main)/
│   ├── dashboard/
│   │   └── page.tsx                    # Main dashboard page
│   └── progress/
│       └── page.tsx                    # Progress analytics page
├── components/
│   ├── shared/
│   │   ├── stats-card.tsx              # Reusable stat display
│   │   └── trend-graph.tsx             # Recharts wrapper
│   └── progress/
│       ├── skill-progress-card.tsx     # Skill card with trend
│       └── session-history-list.tsx    # Paginated session list
└── lib/
    └── utils/
        ├── dashboard-stats.ts          # Dashboard aggregation
        ├── skill-progress.ts           # Skill level calculation
        ├── streak-calculator.ts        # Streak logic
        ├── improvement-metrics.ts      # Metrics calculation
        ├── session-history.ts          # Session queries
        └── data-export.ts              # Export functionality
```

## Acceptance Criteria (Authoritative)

These acceptance criteria are extracted from Epic 6 stories in `docs/epics.md:1431-1660` and serve as the authoritative definition of done for this epic.

### AC-6.1: Dashboard Layout & Overview (Story 6.1)

**Given** I am logged in
**When** I navigate to dashboard (`/dashboard`)
**Then** I see:
- Greeting with my name and current level
- XP bar showing progress to next level
- Current streak display (flame icon + days)
- Quick stats: sessions this week, total XP, time trained
- "Continue Training" CTA (last module or recommended)
- Daily challenge card (if available)
- Recent activity summary

**And** layout matches UX spec "Gamified Experience" direction
**And** stats load from local Dexie (fast) with sync indicator

### AC-6.2: Skill Progress Cards (Story 6.2)

**Given** I am on the dashboard or progress page
**When** viewing skill progress
**Then** I see cards for each trained skill showing:
- Skill name and icon
- Current level (1-100)
- Progress bar to next level
- Sessions completed
- Last trained date
- Trend indicator (improving/stable/declining)

**And** skills are sorted by: recommended first, then by most recently trained
**And** untrained skills show "Not started" state

### AC-6.3: Trend Graphs (Story 6.3)

**Given** I navigate to `/progress`
**When** viewing my progress
**Then** I see:
- Overall XP growth chart (line graph over time)
- Per-skill progress charts (selectable)
- Time range selector (week/month/all time)
- Data points for each training session
- Trend line showing direction

**And** graphs are interactive (hover for details)
**And** empty states for skills with no data

### AC-6.4: Session History (Story 6.4)

**Given** I am on the progress page
**When** I view session history
**Then** I see:
- List of all sessions, newest first
- Each session shows: date, module, score, duration, XP earned
- Filter by module/skill
- Filter by date range
- Pagination or infinite scroll for large histories

**And** clicking a session shows detailed breakdown
**And** empty state if no sessions yet

### AC-6.5: Streak Tracking System (Story 6.5)

**Given** I complete a training session
**When** streak is calculated
**Then**:
- Current streak increments if I trained yesterday or today
- Streak resets to 1 if more than 1 day gap
- Longest streak is recorded
- Streak milestone achievements triggered (7 days, 30 days, etc.)
- Streak is displayed on dashboard

**And** streak uses user's local timezone
**And** streak persists across sessions (Dexie + sync)

### AC-6.6: Improvement Metrics (Story 6.6)

**Given** I have training history
**When** viewing progress page
**Then** I see:
- Percentage improvement per skill (compared to first session)
- Personal bests per module
- Average score trend (improving/stable/declining)
- Response time improvements
- Total training time

**And** metrics update after each session
**And** celebration for new personal bests

### AC-6.7: Data Export (Story 6.7)

**Given** I am in settings
**When** I click "Export My Data"
**Then**:
- JSON file downloads containing all my data:
  - Profile information
  - All assessments
  - All training sessions
  - All progress records
  - All achievements
  - Settings preferences
- File is named `puzzletrainer-export-{date}.json`
- Confirmation message shown

**And** export works offline (from local Dexie)
**And** format is human-readable

## Traceability Mapping

| AC ID | PRD FR | Spec Section | Components/APIs | Test Approach |
|-------|--------|--------------|-----------------|---------------|
| **AC-6.1** | FR35 | Services & Modules: Dashboard Page | `dashboard/page.tsx`, `getDashboardStats()`, `XPBar`, `StreakDisplay` | E2E: Navigate to dashboard, verify all elements present. Unit: Test stats aggregation logic |
| **AC-6.2** | FR35 | Data Models: SkillProgressWithTrend | `skill-progress-card.tsx`, `getSkillProgressWithTrend()`, Dexie progress table | Unit: Test trend calculation (improving/stable/declining). Component: Test card rendering with mock data |
| **AC-6.3** | FR36 | APIs & Interfaces: TrendGraph | `progress/page.tsx`, `trend-graph.tsx`, Recharts, `TrendDataPoint[]` | E2E: Select time ranges, verify chart updates. Component: Test Recharts integration with mock data |
| **AC-6.4** | FR37 | APIs & Interfaces: Session History Query | `session-history-list.tsx`, `getSessionHistory()`, Dexie sessions table | Unit: Test pagination logic, filter logic. E2E: Apply filters, verify results. Test with 1000+ sessions |
| **AC-6.5** | FR38 | Workflows: Streak Calculation | `streak-calculator.ts`, `calculateStreak()`, gamificationStore, date-fns | Unit: Test streak logic with various date scenarios (consecutive, gap, timezone edge cases). Integration: Test session completion triggers update |
| **AC-6.6** | FR39 | APIs & Interfaces: Improvement Metrics | `improvement-metrics.ts`, `getImprovementMetrics()`, Dexie queries | Unit: Test percentage calculation, personal best tracking, trend analysis. Edge case: single session |
| **AC-6.7** | FR40 | APIs & Interfaces: Data Export | `data-export.ts`, `exportUserData()`, all Dexie tables | Unit: Test export object structure. E2E: Click export, verify JSON file downloads with correct schema. Test offline |

**Cross-Epic Traceability:**

| Epic 6 Component | Depends On (Epic) | Provides To (Epic) |
|------------------|-------------------|-------------------|
| Dashboard Stats | Epic 3 (Session data), Epic 7 (XP/Level) | - |
| Skill Progress | Epic 3 (SkillProgress table) | Epic 5 (Recommendations) |
| Streak Calculator | Epic 3 (Session completion) | Epic 7 (Streak achievements) |
| Data Export | Epic 1-5 (All data models) | - |
| Trend Graphs | Epic 3 (Session history) | - |

## Risks, Assumptions, Open Questions

### Risks

| Risk | Impact | Mitigation |
|------|--------|-----------|
| **RISK-1: Recharts bundle size** | Medium - May slow initial page load | Lazy load Recharts only when Progress page accessed. Consider switching to lighter Chart.js if needed |
| **RISK-2: Large session histories slow queries** | Medium - Dashboard slow for power users with 10,000+ sessions | Implement pagination, add Dexie indexes on userId + completedAt, cache aggregated stats |
| **RISK-3: Streak calculation timezone edge cases** | Low - User travels across timezones, streak incorrectly breaks | Use consistent timezone (store user's primary timezone preference), document known limitations |
| **RISK-4: Trend calculation ambiguity for sparse data** | Low - User trains 1x/month, trend shows "declining" incorrectly | Require minimum 10 sessions before showing trend, or show "Not enough data" |
| **RISK-5: XP/Streak components from Epic 7 not ready** | High - Blocks dashboard implementation | Fallback: Create placeholder components in Epic 6 if Epic 7 not started. Coordinate with SM |

### Assumptions

| Assumption | Rationale | Validation |
|------------|-----------|-----------|
| **ASSUMP-1: Epic 7 gamificationStore exists** | Architecture doc specifies Epic 7 first, but sprint status shows Epic 6 started before Epic 7 | Verify gamificationStore implementation exists. If not, create minimal store for Epic 6 |
| **ASSUMP-2: Session data available from Epic 3** | Epic 3 completed, sessions stored in Dexie | Query Dexie sessions table in tests to confirm schema matches |
| **ASSUMP-3: User has completed assessment (for recommendations)** | Epic 5 completed before Epic 6 | If no assessment, dashboard shows generic "Start Training" CTA |
| **ASSUMP-4: Date-fns handles all timezone cases** | Trusted library, widely used | Unit tests cover timezone edge cases (DST transitions, UTC boundaries) |
| **ASSUMP-5: Recharts accessible by default** | Library claims WCAG compliance | Manual accessibility audit with screen reader, keyboard nav tests |
| **ASSUMP-6: Users want JSON export (not CSV)** | PRD FR40 doesn't specify format | JSON chosen for completeness, can add CSV later if requested |

### Open Questions

| Question | Decision Needed By | Options | Recommendation |
|----------|-------------------|---------|----------------|
| **Q-1: How to calculate skill "level" 1-100?** | Story 6.2 | (A) Sum of session scores, (B) Average of last 10 sessions, (C) Proprietary formula based on improvement rate | **Option B** - Average of last 10 sessions, capped at 100. Simple, understandable |
| **Q-2: What defines "improving" trend?** | Story 6.2 | (A) >5% avg increase, (B) >10% increase, (C) Positive slope regression | **Option A** - >5% increase comparing last 5 sessions to previous 5. Sensitive enough to motivate |
| **Q-3: Should dashboard be default landing page?** | Story 6.1 | (A) Yes, redirect /  → /dashboard, (B) No, keep landing page separate | **Option A** - Authenticated users expect dashboard as home. Landing page for logged-out only |
| **Q-4: Empty state for new users with no sessions?** | Story 6.1 | (A) Show zeros with "Get started" CTA, (B) Show onboarding tutorial, (C) Redirect to assessment | **Option A** - Simple, user controls journey. Assessment optional per PRD |
| **Q-5: Recharts or Chart.js?** | Story 6.3 | (A) Recharts (React-native, 75KB), (B) Chart.js (smaller, 50KB, more config) | **Recharts already installed** - Use it, monitor bundle size |

### Notes

- **Note-1:** Epic 6 can proceed independently of Epic 7 if we stub out gamificationStore with minimal implementation
- **Note-2:** Dashboard is high-visibility page - prioritize polish and perceived performance (skeleton states, instant feedback)
- **Note-3:** Consider adding a "What's this?" tooltip for trend indicators to educate users on improving/stable/declining logic

## Test Strategy Summary

### Test Pyramid Approach

**Unit Tests (60% coverage target):**
- All utility functions in `lib/utils/` (dashboard-stats, skill-progress, streak-calculator, improvement-metrics, session-history, data-export)
- Streak calculation edge cases: consecutive days, gap >1 day, same-day multiple sessions, DST transitions, timezone UTC boundaries
- Trend calculation: improving (>5%), stable (-5% to +5%), declining (<-5%), insufficient data (<10 sessions)
- Improvement metrics: percentage gains, personal bests, edge cases (single session, all zeros)
- Data export: schema validation, all tables included, format correctness

**Component Tests (25% coverage target):**
- `StatsCard`: Renders title, value, trend indicator, onClick handler
- `TrendGraph`: Recharts integration, data point rendering, time range selector, hover interactions
- `SkillProgressCard`: Displays skill data, trend badge, progress bar, onClick
- `SessionHistoryList`: Pagination, filtering, empty state

**Integration Tests (10% coverage target):**
- Dashboard page: Load stats from Dexie, useLiveQuery reactivity
- Progress page: Tab switching, graph rendering with real data
- Session completion → streak update → dashboard rerender
- Filter session history → Dexie query → UI update

**E2E Tests (5% coverage target, P1 priority):**
- [@P1] Navigate to /dashboard, verify all sections present
- [@P1] Complete session, verify dashboard stats update
- [@P1] Navigate to /progress, switch tabs, verify content
- [@P1] Apply session history filters, verify results
- [@P1] Export data, verify JSON file downloads
- [@P2] Time range selector on graphs works
- [@P2] Click skill card, verify detail modal

### Test Data Strategy

**Fixtures:**
- `mockSessions.ts`: 50 session records spanning 30 days, varied scores, multiple modules
- `mockSkillProgress.ts`: 8 skills with varied levels, trends, last trained dates
- `mockGamificationState.ts`: XP=450, level=12, streak=7 days

**Fake Data Generation:**
- Use `@faker-js/faker` for user names, dates
- Use `fake-indexeddb` for Dexie mocks in unit tests
- Generate sessions with realistic score distribution (normal distribution, mean=75, stddev=15)

### Critical Test Scenarios

| Scenario | Priority | Test Type | Rationale |
|----------|----------|-----------|-----------|
| Dashboard loads <1s with 1000 sessions | P0 | Performance | NFR1 compliance |
| Streak correctly calculated across DST transition | P1 | Unit | Common edge case, user-impacting |
| Trend graph renders 365 data points without lag | P1 | Integration | Power user scenario |
| Export includes all data for user with 10,000 sessions | P1 | E2E | Data integrity critical |
| Session history filters work offline | P1 | E2E | Offline-first compliance |
| Empty state shown for new user with 0 sessions | P2 | Component | UX consistency |

### Testing Tools

- **Unit:** Vitest with fake-indexeddb for Dexie mocks
- **Component:** @testing-library/react with mock data
- **E2E:** Playwright with real IndexedDB
- **Performance:** Lighthouse CI, custom `performance.mark()` logging
- **Accessibility:** axe-core, manual screen reader testing (VoiceOver)

### Test Automation Strategy

- Run unit tests on every commit (pre-commit hook)
- Run E2E P0+P1 tests in CI before merge
- Run full E2E suite nightly
- Manual exploratory testing after each story completion
- Accessibility audit after Epic 6 complete
