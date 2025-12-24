# Architecture

## Executive Summary

PuzzleTrainer is a cognitive training web application designed for speed puzzlers to systematically improve their competitive performance. The architecture prioritizes sub-100ms interaction responsiveness for timed exercises, offline-first capability with sync, and cross-device progress persistence. Built as a Progressive Web Application (PWA) using Next.js 15 with the App Router, it leverages Dexie.js for local IndexedDB storage (enabling offline training) and Supabase for authentication and cloud synchronization.

## Project Initialization

First implementation story should execute:

```bash
# Create Next.js project with all recommended options
npx create-next-app@latest puzzletrainer --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"

cd puzzletrainer

# Initialize shadcn/ui
npx shadcn@latest init

# Install core dependencies
npm install @supabase/supabase-js @supabase/ssr dexie dexie-react-hooks zustand framer-motion

# Install PWA support
npm install @serwist/next
npm install -D serwist

# Install testing dependencies
npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom vite-tsconfig-paths @playwright/test
```

This establishes the base architecture with these decisions:
- Next.js 15 App Router with TypeScript
- Tailwind CSS for styling
- ESLint for code quality
- src/ directory structure
- @ import alias configured

## Decision Summary

| Category | Decision | Version | Affects FRs | Rationale |
|----------|----------|---------|-------------|-----------|
| Framework | Next.js | 15.x | All | App Router, React Server Components, excellent DX |
| Language | TypeScript | 5.x | All | Type safety, better tooling, fewer runtime errors |
| UI Components | shadcn/ui | latest | FR14-53 | UX spec requirement, accessible, customizable |
| Styling | Tailwind CSS | 4.x | All | UX spec requirement, utility-first, consistent |
| State Management | Zustand | 5.x | FR6, FR35-48 | Lightweight, persist middleware for offline |
| Local Database | Dexie.js | 4.x | FR6, NFR13-16 | IndexedDB wrapper, offline-first, reactive |
| Backend/Auth | Supabase | 2.x | FR1-6, NFR9-12 | Auth + PostgreSQL + real-time, generous free tier |
| PWA | Serwist | 9.x | NFR13-16 | Next.js 15 compatible service worker |
| Animation | Framer Motion | 11.x | FR18, UX | Smooth feedback animations, gesture support |
| Unit Testing | Vitest | 2.x | All | Fast, Vite-native, TypeScript support |
| E2E Testing | Playwright | 1.x | All | Cross-browser, reliable, official Next.js support |
| Deployment | Vercel | - | All | Native Next.js support, edge functions, analytics |

## Project Structure

```
puzzletrainer/
├── .github/
│   └── workflows/
│       ├── ci.yml                    # Lint, type-check, test
│       └── deploy.yml                # Vercel deployment
├── public/
│   ├── icons/                        # PWA icons (192x192, 512x512)
│   ├── audio/
│   │   ├── correct.mp3               # Success feedback sound
│   │   └── incorrect.mp3             # Error feedback sound
│   ├── manifest.json                 # PWA manifest
│   └── sw.js                         # Generated service worker
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── signup/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx            # Auth layout (no nav)
│   │   ├── (main)/
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx          # FR35: Dashboard
│   │   │   ├── assessment/
│   │   │   │   ├── page.tsx          # FR7-13: Assessment hub
│   │   │   │   ├── [skillId]/
│   │   │   │   │   └── page.tsx      # Individual skill test
│   │   │   │   └── results/
│   │   │   │       └── page.tsx      # FR10: Results display
│   │   │   ├── train/
│   │   │   │   ├── page.tsx          # FR14: Module browser
│   │   │   │   └── [moduleId]/
│   │   │   │       └── page.tsx      # FR15-21: Training session
│   │   │   ├── progress/
│   │   │   │   └── page.tsx          # FR35-40: Progress tracking
│   │   │   ├── achievements/
│   │   │   │   └── page.tsx          # FR45-46: Achievements
│   │   │   ├── settings/
│   │   │   │   └── page.tsx          # FR49-53: Settings
│   │   │   └── layout.tsx            # Main layout with nav
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   └── callback/
│   │   │   │       └── route.ts      # Supabase auth callback
│   │   │   └── sync/
│   │   │       └── route.ts          # Sync endpoint
│   │   ├── ~offline/
│   │   │   └── page.tsx              # Offline fallback page
│   │   ├── layout.tsx                # Root layout
│   │   ├── page.tsx                  # Landing page
│   │   └── globals.css               # Global styles + Tailwind
│   ├── components/
│   │   ├── ui/                       # shadcn/ui components
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── progress.tsx
│   │   │   ├── toast.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── input.tsx
│   │   │   ├── avatar.tsx
│   │   │   └── badge.tsx
│   │   ├── layout/
│   │   │   ├── header.tsx            # Desktop header with XP bar
│   │   │   ├── mobile-nav.tsx        # Bottom tab navigation
│   │   │   └── sidebar.tsx           # Desktop sidebar (if needed)
│   │   ├── training/
│   │   │   ├── exercise-container.tsx # Full-screen exercise wrapper
│   │   │   ├── countdown-timer.tsx    # 3-2-1 countdown
│   │   │   ├── session-timer.tsx      # Active session timer
│   │   │   ├── exercise-tile.tsx      # Clickable exercise tiles
│   │   │   ├── feedback-flash.tsx     # Green/red flash animation
│   │   │   └── session-complete.tsx   # Results + XP screen
│   │   ├── assessment/
│   │   │   ├── skill-card.tsx         # Skill with progress bar
│   │   │   ├── assessment-progress.tsx
│   │   │   └── results-chart.tsx
│   │   ├── gamification/
│   │   │   ├── xp-bar.tsx             # XP progress in header
│   │   │   ├── level-badge.tsx
│   │   │   ├── streak-display.tsx
│   │   │   ├── achievement-badge.tsx
│   │   │   └── daily-challenge.tsx
│   │   └── shared/
│   │       ├── stats-card.tsx
│   │       ├── trend-graph.tsx
│   │       └── empty-state.tsx
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts             # Browser Supabase client
│   │   │   ├── server.ts             # Server Supabase client
│   │   │   ├── middleware.ts         # Auth middleware helper
│   │   │   └── types.ts              # Database types
│   │   ├── db/
│   │   │   ├── index.ts              # Dexie database instance
│   │   │   ├── schema.ts             # IndexedDB schema
│   │   │   ├── hooks.ts              # useLiveQuery hooks
│   │   │   └── sync.ts               # Sync logic with Supabase
│   │   ├── stores/
│   │   │   ├── user-store.ts         # User state (Zustand)
│   │   │   ├── training-store.ts     # Active training session
│   │   │   ├── settings-store.ts     # User preferences (persisted)
│   │   │   └── gamification-store.ts # XP, level, streaks
│   │   ├── exercises/
│   │   │   ├── types.ts              # Exercise type definitions
│   │   │   ├── pattern-recognition/
│   │   │   │   ├── generator.ts      # Generate pattern exercises
│   │   │   │   └── scorer.ts         # Score calculation
│   │   │   ├── color-discrimination/
│   │   │   │   ├── generator.ts
│   │   │   │   └── scorer.ts
│   │   │   ├── mental-rotation/
│   │   │   │   ├── generator.ts
│   │   │   │   └── scorer.ts
│   │   │   └── visual-search/
│   │   │       ├── generator.ts
│   │   │       └── scorer.ts
│   │   ├── audio/
│   │   │   └── feedback.ts           # Audio playback utilities
│   │   ├── utils/
│   │   │   ├── cn.ts                 # Class name helper
│   │   │   ├── dates.ts              # Date formatting (date-fns)
│   │   │   └── scoring.ts            # XP calculations
│   │   └── constants/
│   │       ├── skills.ts             # 21-skill model definitions
│   │       ├── achievements.ts       # Achievement definitions
│   │       └── levels.ts             # Level thresholds
│   ├── hooks/
│   │   ├── use-audio.ts              # Audio feedback hook
│   │   ├── use-timer.ts              # Timer hook for exercises
│   │   ├── use-online-status.ts      # Network status
│   │   └── use-sync.ts               # Sync status hook
│   ├── types/
│   │   ├── exercise.ts               # Exercise types
│   │   ├── user.ts                   # User types
│   │   ├── progress.ts               # Progress types
│   │   └── gamification.ts           # XP, achievements, etc.
│   └── middleware.ts                 # Next.js middleware (auth)
├── tests/
│   ├── unit/
│   │   ├── exercises/                # Exercise generator tests
│   │   ├── stores/                   # Zustand store tests
│   │   └── utils/                    # Utility function tests
│   └── e2e/
│       ├── auth.spec.ts              # Authentication flows
│       ├── training.spec.ts          # Training session flows
│       └── assessment.spec.ts        # Assessment flows
├── .env.local                        # Local environment variables
├── .env.example                      # Example env file
├── components.json                   # shadcn/ui config
├── tailwind.config.ts                # Tailwind configuration
├── next.config.ts                    # Next.js + Serwist config
├── vitest.config.ts                  # Vitest configuration
├── playwright.config.ts              # Playwright configuration
├── tsconfig.json                     # TypeScript config
└── package.json
```

## FR Category to Architecture Mapping

| FR Category | Primary Location | Key Components | Data Storage |
|-------------|------------------|----------------|--------------|
| User Account & Data (FR1-6) | `src/app/(auth)/`, `src/lib/supabase/` | Auth pages, Supabase client | Supabase Auth + PostgreSQL |
| Skill Assessment (FR7-13) | `src/app/(main)/assessment/` | Assessment components, skill-card | Dexie (local) + Supabase (sync) |
| Training Modules (FR14-21) | `src/app/(main)/train/`, `src/lib/exercises/` | exercise-container, generators | Dexie (sessions) + Supabase |
| Pattern Recognition (FR22-24) | `src/lib/exercises/pattern-recognition/` | Tile-based UI, image processing | Generated at runtime |
| Color Discrimination (FR25-28) | `src/lib/exercises/color-discrimination/` | Color gradient UI | Generated at runtime |
| Mental Rotation (FR29-31) | `src/lib/exercises/mental-rotation/` | Rotated shape UI | Generated at runtime |
| Visual Search (FR32-34) | `src/lib/exercises/visual-search/` | Cluttered field UI | Generated at runtime |
| Progress Tracking (FR35-40) | `src/app/(main)/progress/`, `src/lib/db/` | Charts, stats cards | Dexie (local) + Supabase |
| Gamification (FR41-48) | `src/components/gamification/`, `src/lib/stores/` | XP bar, achievements | Zustand + Dexie + Supabase |
| Settings (FR49-53) | `src/app/(main)/settings/`, `src/lib/stores/` | Settings form | Zustand persist (localStorage) |

## Technology Stack Details

### Core Technologies

#### Next.js 15 (App Router)
- **Why:** React Server Components for performance, built-in routing, API routes, excellent Vercel integration
- **Configuration:** App Router with `src/` directory, TypeScript strict mode
- **Key Features Used:** Server Components, Route Groups, Dynamic Routes, Middleware, API Routes

#### TypeScript 5
- **Why:** Type safety prevents bugs, better IDE support, self-documenting code
- **Configuration:** Strict mode enabled, path aliases configured
- **Key Features:** Discriminated unions for exercise types, generics for stores

#### Tailwind CSS 4 + shadcn/ui
- **Why:** UX spec requirement, utility-first CSS, accessible components
- **Configuration:** Custom theme colors (Energetic Purple), dark mode default
- **Components Used:** Button, Card, Progress, Input, Toast, Dialog, Tabs, Avatar, Badge

### Data Layer

#### Dexie.js (IndexedDB)
- **Why:** Offline-first capability, reactive queries via `useLiveQuery()`, excellent performance
- **Tables:**
  - `users` - Local user profile cache
  - `assessments` - Assessment results and history
  - `sessions` - Training session records
  - `progress` - Skill progress over time
  - `achievements` - Earned achievements
  - `syncQueue` - Pending sync operations

```typescript
// src/lib/db/schema.ts
import Dexie, { type Table } from 'dexie';

export interface Session {
  id: string;
  oduleId: string;
  startedAt: Date;
  completedAt?: Date;
  score: number;
  difficulty: number;
  rounds: RoundResult[];
  synced: boolean;
}

export class PuzzleTrainerDB extends Dexie {
  sessions!: Table<Session>;
  assessments!: Table<Assessment>;
  progress!: Table<SkillProgress>;
  achievements!: Table<Achievement>;
  syncQueue!: Table<SyncOperation>;

  constructor() {
    super('puzzletrainer');
    this.version(1).stores({
      sessions: '++id, oduleId, startedAt, synced',
      assessments: '++id, completedAt, synced',
      progress: '++id, skillId, recordedAt',
      achievements: '++id, earnedAt',
      syncQueue: '++id, operation, createdAt'
    });
  }
}

export const db = new PuzzleTrainerDB();
```

#### Supabase (PostgreSQL + Auth)
- **Why:** Authentication, cloud storage, real-time capabilities, generous free tier
- **Auth Methods:** Email/password, magic link, guest-to-account conversion
- **Tables Mirror:** Dexie schema for sync compatibility
- **Row Level Security:** User can only access own data

#### Zustand (State Management)
- **Why:** Lightweight, no boilerplate, persist middleware for settings
- **Stores:**
  - `userStore` - Current user, auth state
  - `trainingStore` - Active session state (timer, score, round)
  - `settingsStore` - Persisted preferences (sound, theme, difficulty)
  - `gamificationStore` - XP, level, streak (syncs with Dexie)

```typescript
// src/lib/stores/settings-store.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface SettingsState {
  soundEnabled: boolean;
  defaultDifficulty: 'easy' | 'medium' | 'hard';
  theme: 'dark' | 'light' | 'system';
  colorBlindMode: 'none' | 'deuteranopia' | 'protanopia' | 'tritanopia';
  setSoundEnabled: (enabled: boolean) => void;
  setDefaultDifficulty: (difficulty: 'easy' | 'medium' | 'hard') => void;
  setTheme: (theme: 'dark' | 'light' | 'system') => void;
  setColorBlindMode: (mode: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      soundEnabled: true,
      defaultDifficulty: 'medium',
      theme: 'dark',
      colorBlindMode: 'none',
      setSoundEnabled: (enabled) => set({ soundEnabled: enabled }),
      setDefaultDifficulty: (difficulty) => set({ defaultDifficulty: difficulty }),
      setTheme: (theme) => set({ theme }),
      setColorBlindMode: (mode) => set({ colorBlindMode: mode }),
    }),
    {
      name: 'puzzletrainer-settings',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
```

### Integration Points

#### Offline-First Sync Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   React UI      │────▶│   Dexie.js      │────▶│   Sync Service  │
│   Components    │     │   (IndexedDB)   │     │                 │
└─────────────────┘     └─────────────────┘     └────────┬────────┘
                                                         │
                              ┌───────────────────────────┘
                              ▼
                        ┌─────────────────┐
                        │    Supabase     │
                        │   PostgreSQL    │
                        └─────────────────┘
```

**Sync Strategy:**
1. All writes go to Dexie first (instant, works offline)
2. Operations queued in `syncQueue` table with timestamp
3. When online, background sync processes queue
4. Conflicts resolved by timestamp (last-write-wins)
5. On reconnect, pull remote changes, merge with local

#### Authentication Flow

```
┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐
│  Login   │──▶│ Supabase │──▶│ Callback │──▶│  Store   │
│  Page    │   │   Auth   │   │  Route   │   │  Session │
└──────────┘   └──────────┘   └──────────┘   └──────────┘
                                                   │
                              ┌────────────────────┘
                              ▼
                        ┌──────────┐
                        │  Dexie   │
                        │  Cache   │
                        └──────────┘
```

## Implementation Patterns

These patterns ensure consistent implementation across all AI agents:

### Naming Conventions

| Element | Convention | Example |
|---------|------------|---------|
| React Components | PascalCase | `SkillCard`, `ExerciseContainer` |
| Component Files | kebab-case.tsx | `skill-card.tsx`, `exercise-container.tsx` |
| Hooks | camelCase, use prefix | `useTimer`, `useOnlineStatus` |
| Hook Files | kebab-case.ts | `use-timer.ts`, `use-online-status.ts` |
| Zustand Stores | camelCase, Store suffix | `useSettingsStore`, `useTrainingStore` |
| Store Files | kebab-case-store.ts | `settings-store.ts`, `training-store.ts` |
| API Routes | kebab-case folders | `/api/auth/callback/route.ts` |
| Database Tables | snake_case | `training_sessions`, `user_progress` |
| TypeScript Types | PascalCase | `Session`, `SkillProgress`, `Achievement` |
| Constants | SCREAMING_SNAKE_CASE | `MAX_ROUNDS`, `XP_PER_LEVEL` |
| CSS Classes | Tailwind utilities | `bg-primary text-primary-foreground` |

### Code Organization Patterns

| Pattern | Rule | Example |
|---------|------|---------|
| Component Co-location | Styles, tests, types alongside component | `skill-card.tsx`, `skill-card.test.tsx` |
| Feature Folders | Group by feature in `app/` | `app/(main)/train/[moduleId]/page.tsx` |
| Barrel Exports | Index files for clean imports | `components/ui/index.ts` exports all |
| Path Aliases | Use `@/` for src imports | `import { Button } from '@/components/ui/button'` |
| Server vs Client | 'use client' only when needed | Default to Server Components |

### API Response Format

All API responses follow this structure:

```typescript
// Success response
{
  "data": { /* actual data */ },
  "error": null
}

// Error response
{
  "data": null,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable error message",
    "details": { /* optional additional info */ }
  }
}
```

### Error Handling Strategy

| Context | Pattern | Implementation |
|---------|---------|----------------|
| API Errors | Return error object, log server-side | `{ data: null, error: { code, message } }` |
| Component Errors | Error boundaries | `error.tsx` in route segments |
| Async Operations | try/catch with toast feedback | Toast notification for user |
| Validation | Zod schemas | Validate at API boundaries |
| Network Errors | Offline detection + queue | Queue operations when offline |

```typescript
// Standard error boundary in app/(main)/train/error.tsx
'use client';

export default function TrainingError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h2 className="text-xl font-semibold mb-4">Something went wrong</h2>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
```

### Loading State Patterns

| Context | Pattern |
|---------|---------|
| Page Loading | `loading.tsx` with skeleton |
| Button Loading | Spinner inside button, disabled state |
| Data Fetching | Skeleton components matching final layout |
| Exercise Loading | Full-screen loading with progress indicator |

### Date/Time Handling

| Aspect | Decision |
|--------|----------|
| Storage | ISO 8601 strings in databases |
| Display | Relative time for recent (date-fns `formatDistanceToNow`) |
| Timezone | User's local timezone for display |
| Library | date-fns (tree-shakeable) |

### Logging Strategy

| Environment | Level | Output |
|-------------|-------|--------|
| Development | debug, info, warn, error | Console |
| Production | warn, error | Vercel logs |
| Format | JSON structured | `{ level, message, timestamp, context }` |

```typescript
// Simple logging utility
const log = {
  debug: (msg: string, ctx?: object) =>
    process.env.NODE_ENV === 'development' && console.debug(JSON.stringify({ level: 'debug', message: msg, ...ctx })),
  info: (msg: string, ctx?: object) =>
    console.info(JSON.stringify({ level: 'info', message: msg, timestamp: new Date().toISOString(), ...ctx })),
  warn: (msg: string, ctx?: object) =>
    console.warn(JSON.stringify({ level: 'warn', message: msg, timestamp: new Date().toISOString(), ...ctx })),
  error: (msg: string, ctx?: object) =>
    console.error(JSON.stringify({ level: 'error', message: msg, timestamp: new Date().toISOString(), ...ctx })),
};
```

## Consistency Rules

### Component Consistency

| Rule | Standard |
|------|----------|
| Button sizes | `sm`, `default`, `lg` only (shadcn defaults) |
| Card padding | `p-4` (md) for content, `p-6` for featured |
| Spacing between sections | `space-y-6` or `gap-6` |
| Border radius | Use shadcn defaults (`rounded-md`, `rounded-lg`) |
| Focus rings | Default shadcn focus ring (violet) |

### Exercise Consistency

| Rule | Standard |
|------|----------|
| Countdown | Always 3-2-1 countdown before exercise starts |
| Round duration | Configurable per module, default 30 seconds |
| Feedback flash | 300ms duration, green (#10b981) or red (#f43f5e) |
| Audio feedback | Play immediately on correct/incorrect, respect settings |
| Session complete | Always show XP earned, score, option to continue |

### Gamification Consistency

| Rule | Standard |
|------|----------|
| XP per session | Base 10 XP + (score percentage * 40) = max 50 XP |
| Streak bonus | +10% XP for 7+ day streak, +25% for 30+ |
| Level formula | XP needed = level * 100 (Level 2 = 200 XP) |
| Achievement unlock | Toast notification + confetti animation |

## Data Architecture

### Core Data Models

```typescript
// User (Supabase + local cache)
interface User {
  id: string;
  email: string;
  displayName: string;
  createdAt: Date;
  lastSyncedAt: Date;
}

// Skill (static definition)
interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  description: string;
  iconName: string;
}

// SkillProgress (tracked per user per skill)
interface SkillProgress {
  id: string;
  oduleId: string
  oduleId: string
  userId: string;
  oduleId: string
  skillId: string;
  oduleId: string
  level: number; // 1-100
  oduleId: string
  sessionsCompleted: number;
  lastTrainedAt: Date;
  recordedAt: Date;
}

// Session (individual training session)
interface Session {
  id: string;
  userId: string;
  oduleId: string;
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

// RoundResult (individual exercise attempt)
interface RoundResult {
  roundNumber: number;
  correct: boolean;
  responseTimeMs: number;
  timestamp: Date;
}

// Assessment
interface Assessment {
  id: string;
  oduleId: string
  userId: string;
  completedAt: Date;
  skillScores: Record<string, number>; // skillId -> score 0-100
  weakestSkills: string[]; // Top 3-5 skillIds
  recommendations: string[]; // Recommended module IDs
}

// Achievement
interface Achievement {
  id: string;
  oduleId: string
  userId: string;
  achievementId: string; // References static achievement def
  earnedAt: Date;
  synced: boolean;
}

// Gamification State
interface GamificationState {
  xp: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  lastTrainingDate: Date | null;
}
```

### Database Relationships

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│    User     │────<│   Session   │────<│ RoundResult │
└─────────────┘     └─────────────┘     └─────────────┘
       │                   │
       │                   │
       ▼                   ▼
┌─────────────┐     ┌─────────────┐
│ Achievement │     │    Skill    │
└─────────────┘     └─────────────┘
       │                   │
       │                   │
       ▼                   ▼
┌─────────────┐     ┌─────────────┐
│  Progress   │────>│   Module    │
└─────────────┘     └─────────────┘
```

## Security Architecture

### Authentication

| Aspect | Implementation |
|--------|----------------|
| Provider | Supabase Auth |
| Methods | Email/password, magic link |
| Session | JWT stored in httpOnly cookie |
| Guest Mode | Anonymous session, upgradeable to full account |
| Password Reset | Supabase email flow |

### Authorization

| Rule | Implementation |
|------|----------------|
| Data Access | Row Level Security (RLS) in Supabase |
| Policy | Users can only read/write their own data |
| Guest Access | Full functionality, data stored locally only |
| API Protection | Middleware validates session on protected routes |

### Data Protection

| Aspect | Implementation |
|--------|----------------|
| At Rest | Supabase encrypts PostgreSQL data |
| In Transit | HTTPS only, Vercel handles TLS |
| Local Storage | IndexedDB (browser-managed security) |
| Sensitive Data | Passwords never stored client-side |
| Data Export | Users can export all their data (FR40) |
| Data Deletion | Full account and data deletion available (NFR11) |

## Performance Considerations

### NFR Compliance

| NFR | Target | Implementation |
|-----|--------|----------------|
| NFR1 | 2s load | Code splitting, optimized images, edge caching |
| NFR2 | 100ms interactions | Local-first data, optimistic updates |
| NFR3 | Mobile smoothness | Framer Motion with `will-change`, reduced motion support |
| NFR4 | Optimized images | Next.js Image component, WebP format |

### Optimization Strategies

| Strategy | Implementation |
|----------|----------------|
| Code Splitting | Dynamic imports for training modules |
| Image Optimization | Next.js `<Image>`, blur placeholders |
| Font Loading | `next/font` with Inter and JetBrains Mono |
| Caching | Service worker caches static assets, Dexie caches data |
| Bundle Size | Tree-shaking, analyze with `@next/bundle-analyzer` |

### Exercise Performance

| Optimization | Reason |
|--------------|--------|
| Preload next exercise | Generate next round while current displays |
| Canvas for complex visuals | DOM manipulation too slow for some exercises |
| Web Workers | Offload exercise generation to background thread |
| RequestAnimationFrame | Smooth timer updates at 60fps |

## Deployment Architecture

### Infrastructure

```
┌─────────────────────────────────────────────────────────────┐
│                         Vercel                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │   Edge      │  │   Static    │  │  Serverless │         │
│  │   Network   │  │   Assets    │  │  Functions  │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                        Supabase                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │ PostgreSQL  │  │    Auth     │  │   Storage   │         │
│  │  Database   │  │   Service   │  │  (future)   │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
└─────────────────────────────────────────────────────────────┘
```

### Environment Configuration

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase admin key (server only) | Yes |

### CI/CD Pipeline

1. **On Push to `main`:**
   - Run lint (`npm run lint`)
   - Run type check (`npm run type-check`)
   - Run unit tests (`npm run test`)
   - Run E2E tests (`npm run test:e2e`)
   - Deploy to Vercel production

2. **On Pull Request:**
   - All checks above
   - Deploy to Vercel preview URL
   - Comment preview URL on PR

## Development Environment

### Prerequisites

- Node.js 20+ (LTS)
- npm 10+ or pnpm 9+
- Git
- VS Code (recommended)

### Recommended VS Code Extensions

- ESLint
- Tailwind CSS IntelliSense
- Prettier
- TypeScript Vue Plugin (Volar)
- GitLens

### Setup Commands

```bash
# Clone repository
git clone <repo-url>
cd puzzletrainer

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with Supabase credentials

# Run database migrations (Supabase)
npx supabase db push

# Start development server
npm run dev

# Run tests
npm run test        # Unit tests
npm run test:e2e    # E2E tests

# Build for production
npm run build

# Type check
npm run type-check

# Lint
npm run lint
```

## Architecture Decision Records (ADRs)

### ADR-001: Next.js 15 with App Router

**Status:** Accepted

**Context:** Need a React framework that supports SSR, API routes, and has excellent DX.

**Decision:** Use Next.js 15 with App Router.

**Rationale:**
- React Server Components for better performance
- Built-in routing and layouts
- Native Vercel deployment
- shadcn/ui designed for Next.js
- Strong community and documentation

**Consequences:** Requires learning App Router patterns if unfamiliar.

---

### ADR-002: Dexie.js for Offline-First Storage

**Status:** Accepted

**Context:** Need offline capability (NFR13-16) with reactive data queries.

**Decision:** Use Dexie.js as IndexedDB wrapper for local storage.

**Rationale:**
- Excellent React integration via `useLiveQuery()`
- Works offline without additional setup
- Good performance for read-heavy workloads
- Simpler than full offline-first frameworks

**Consequences:** Requires custom sync logic with Supabase.

**Alternatives Considered:**
- RxDB: More complex, overkill for this use case
- PouchDB: Older, less React-friendly
- WatermelonDB: React Native focused

---

### ADR-003: Supabase for Backend Services

**Status:** Accepted

**Context:** Need authentication, cloud storage, and potential real-time features.

**Decision:** Use Supabase for auth and PostgreSQL storage.

**Rationale:**
- All-in-one: Auth + Database + Storage
- Generous free tier (50k MAU)
- Row Level Security for data protection
- Good Next.js integration via `@supabase/ssr`
- Open source, no vendor lock-in risk

**Consequences:** Offline sync requires custom implementation.

**Alternatives Considered:**
- Firebase: Better offline but vendor lock-in
- Auth0 + PlanetScale: More complex setup
- Clerk + Neon: Higher cost at scale

---

### ADR-004: Zustand for Client State

**Status:** Accepted

**Context:** Need lightweight state management for UI state and persisted settings.

**Decision:** Use Zustand with persist middleware.

**Rationale:**
- Minimal boilerplate
- No provider wrapper needed
- Built-in persist middleware
- Excellent TypeScript support
- Works well alongside Dexie for different concerns

**Consequences:** Teams familiar with Redux may need adjustment.

---

### ADR-005: Serwist for PWA Support

**Status:** Accepted

**Context:** Need service worker for offline support (NFR13-16).

**Decision:** Use Serwist (maintained fork of Workbox) for Next.js 15.

**Rationale:**
- Actively maintained for Next.js 15
- Built on Google's Workbox
- Configurable caching strategies
- Offline fallback page support

**Consequences:** Requires careful cache invalidation strategy.

**Alternatives Considered:**
- next-pwa: Less active maintenance
- Custom service worker: More work, less reliable

---

### ADR-006: Vitest + Playwright Testing Strategy

**Status:** Accepted

**Context:** Need comprehensive testing for reliability.

**Decision:** Vitest for unit tests, Playwright for E2E.

**Rationale:**
- Vitest: Fast, Vite-native, excellent DX
- Playwright: Cross-browser, reliable, official Next.js support
- Async Server Components tested via E2E (per Next.js docs)
- Good balance of speed and coverage

**Consequences:** Two test frameworks to maintain.

---

_Generated by BMAD Decision Architecture Workflow v1.0_
_Date: 2025-11-24_
_For: Andrew_
