# Epic Technical Specification: Foundation & Infrastructure

Date: 2025-11-28
Author: Andrew
Epic ID: 1
Status: Draft

---

## Overview

Epic 1 establishes the complete technical foundation for PuzzleTrainer, a cognitive training web application for speed puzzlers. This epic delivers the core infrastructure that enables all subsequent feature development - a deployable Next.js 15 application with a fully configured design system, offline-first data layer using Dexie.js/IndexedDB, global state management via Zustand, PWA capability with service workers, and a CI/CD pipeline for automated testing and deployment. Upon completion, the application will be production-ready for feature development with all architectural patterns and conventions established.

This foundation directly supports the PRD's core requirements: sub-100ms interaction responsiveness (NFR2), offline-first capability (NFR13-16), cross-device progress persistence, and WCAG AA accessibility compliance.

## Objectives and Scope

**In Scope:**
- Next.js 15 App Router project initialization with TypeScript strict mode
- Complete dependency installation (Supabase, Dexie, Zustand, Framer Motion, Serwist)
- shadcn/ui design system with PuzzleTrainer "Energetic Purple" theme (#8b5cf6)
- Core layout components (responsive header, mobile bottom nav, main layouts)
- Dexie.js IndexedDB database with complete schema for offline storage
- Zustand stores for user, training, settings, and gamification state
- PWA configuration with Serwist service worker for offline capability
- GitHub Actions CI/CD pipeline with lint, type-check, and test stages
- Vitest unit testing and Playwright E2E testing configuration
- Environment variable setup for Supabase integration

**Out of Scope:**
- Supabase project creation and cloud database setup (Epic 2)
- Authentication flows and user account management (Epic 2)
- Training exercises and exercise generators (Epic 3)
- Any user-facing features beyond layout scaffolding

## System Architecture Alignment

This epic implements the foundational layer of the architecture defined in `docs/architecture.md`:

**Framework Stack:**
- Next.js 15 with App Router, React Server Components, TypeScript 5 strict mode
- Tailwind CSS 4 with shadcn/ui component library
- Project structure following `src/` directory convention with `@/` import alias

**Data Layer:**
- Dexie.js for IndexedDB (local offline storage) with tables: users, assessments, sessions, progress, achievements, syncQueue
- Zustand for client state management with persist middleware for settings

**PWA Infrastructure:**
- Serwist for service worker generation (Next.js 15 compatible)
- Offline fallback page and network status detection
- Static asset caching with CacheFirst strategy

**CI/CD Pipeline:**
- GitHub Actions for automated lint, type-check, and test runs
- Vercel deployment integration for production and preview environments

## Detailed Design

### Services and Modules

| Module | Responsibility | Location | Dependencies |
|--------|---------------|----------|--------------|
| **Next.js App Shell** | Root layout, routing, middleware | `src/app/` | Next.js 15, React 19 |
| **Design System** | Theme tokens, global styles, shadcn components | `src/app/globals.css`, `src/components/ui/` | Tailwind CSS 4, shadcn/ui |
| **Layout Components** | Header, mobile nav, responsive containers | `src/components/layout/` | shadcn/ui, Framer Motion |
| **Dexie Database** | Local IndexedDB storage, schema, hooks | `src/lib/db/` | Dexie.js 4, dexie-react-hooks |
| **Zustand Stores** | Global state management | `src/lib/stores/` | Zustand 5 |
| **PWA Service Worker** | Offline caching, install prompt | `next.config.ts`, `public/` | Serwist 9 |
| **CI/CD Pipeline** | Automated testing and deployment | `.github/workflows/` | GitHub Actions, Vercel |

### Data Models and Contracts

**Dexie.js IndexedDB Schema (`src/lib/db/schema.ts`):**

```typescript
// User (local cache)
interface User {
  id: string;              // UUID
  email: string;
  displayName: string;
  createdAt: Date;
  lastSyncedAt: Date;
}

// Training Session
interface Session {
  id: string;              // UUID
  oduleId: string;        // e.g., "pattern-recognition"
  oduleId: string;
  oduleId: string;
  userId: string;
  oduleId: string;
  oduleId: string;
  skillId: string;
  difficulty: 'easy' | 'medium' | 'hard';
  startedAt: Date;
  completedAt?: Date;
  status: 'in_progress' | 'completed' | 'abandoned';
  durationMs: number;
  score: number;           // 0-100
  rounds: RoundResult[];
  xpEarned: number;
  synced: boolean;
}

interface RoundResult {
  roundNumber: number;
  correct: boolean;
  responseTimeMs: number;
  timestamp: Date;
}

// Skill Assessment
interface Assessment {
  id: string;
  oduleId: string;
  userId: string;
  completedAt: Date;
  skillScores: Record<string, number>;  // skillId -> score 0-100
  weakestSkills: string[];
  recommendations: string[];
  synced: boolean;
}

// Skill Progress
interface SkillProgress {
  id: string;
  oduleId: string;
  userId: string;
  oduleId: string;
  skillId: string;
  level: number;           // 1-100
  sessionsCompleted: number;
  lastTrainedAt: Date;
  recordedAt: Date;
  synced: boolean;
}

// Achievement
interface Achievement {
  id: string;
  oduleId: string;
  oduleId: string;
  userId: string;
  achievementId: string;
  earnedAt: Date;
  synced: boolean;
}

// Sync Queue
interface SyncOperation {
  id: string;
  operation: 'create' | 'update' | 'delete';
  table: string;
  recordId: string;
  payload: unknown;
  createdAt: Date;
  attempts: number;
}
```

**Dexie Table Indexes:**

```typescript
this.version(1).stores({
  users: '++id, oduleId, email',
  sessions: '++id, oduleId, oduleId, oduleId, oduleId, oduleId, oduleId, oduleId, userId, moduleId, startedAt, synced',
  assessments: '++id, oduleId, oduleId, oduleId, oduleId, oduleId, oduleId, oduleId, userId, completedAt, synced',
  progress: '++id, oduleId, oduleId, oduleId, oduleId, oduleId, oduleId, userId, skillId, recordedAt',
  achievements: '++id, oduleId, oduleId, oduleId, oduleId, oduleId, oduleId, oduleId, oduleId, userId, earnedAt',
  syncQueue: '++id, operation, createdAt'
});
```

**Zustand Store Contracts:**

```typescript
// User Store (src/lib/stores/user-store.ts)
interface UserState {
  user: User | null;
  isGuest: boolean;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  setGuest: (guestId: string) => void;
  logout: () => void;
}

// Training Store (src/lib/stores/training-store.ts)
interface TrainingState {
  isActive: boolean;
  moduleId: string | null;
  difficulty: 'easy' | 'medium' | 'hard';
  currentRound: number;
  totalRounds: number;
  score: number;
  startTime: Date | null;
  isPaused: boolean;
  startSession: (moduleId: string, difficulty: string) => void;
  recordRound: (correct: boolean, responseTime: number) => void;
  endSession: () => void;
  pauseSession: () => void;
  resumeSession: () => void;
}

// Settings Store (src/lib/stores/settings-store.ts) - PERSISTED
interface SettingsState {
  soundEnabled: boolean;
  defaultDifficulty: 'easy' | 'medium' | 'hard';
  theme: 'dark' | 'light' | 'system';
  colorBlindMode: 'none' | 'deuteranopia' | 'protanopia' | 'tritanopia';
  setSoundEnabled: (enabled: boolean) => void;
  setDefaultDifficulty: (difficulty: string) => void;
  setTheme: (theme: string) => void;
  setColorBlindMode: (mode: string) => void;
}

// Gamification Store (src/lib/stores/gamification-store.ts)
interface GamificationState {
  xp: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  lastTrainingDate: Date | null;
  addXp: (amount: number) => void;
  updateStreak: () => void;
  resetStreak: () => void;
}
```

### APIs and Interfaces

This epic does not implement API endpoints. API routes will be added in Epic 2 (Authentication) with:

- `POST /api/auth/callback` - Supabase auth callback handler
- `POST /api/sync` - Cloud sync endpoint

**Internal Interfaces:**

| Interface | Purpose | Signature |
|-----------|---------|-----------|
| `useLiveQuery<T>` | Reactive Dexie queries | `(querier: () => Promise<T>) => T \| undefined` |
| `useOnlineStatus` | Network status hook | `() => { isOnline: boolean, wasOffline: boolean }` |
| `useTimer` | Training timer hook | `(duration: number) => { remaining: number, isExpired: boolean, reset: () => void }` |

### Workflows and Sequencing

**Application Bootstrap Sequence:**

```
1. Next.js App Load
   ├── Load root layout (src/app/layout.tsx)
   ├── Initialize fonts (Inter, JetBrains Mono via next/font)
   └── Apply theme class to <html>

2. Client-Side Initialization
   ├── Initialize Dexie database
   ├── Initialize Zustand stores (settings from localStorage)
   ├── Register service worker (Serwist)
   └── Check online status

3. Layout Rendering
   ├── Desktop (≥1024px): Render header with nav, XP placeholder
   └── Mobile (<1024px): Render bottom tab navigation
```

**Offline Detection Flow:**

```
1. useOnlineStatus hook monitors navigator.onLine
2. On offline: Show offline indicator in header
3. On online after offline: Trigger sync queue processing
```

## Non-Functional Requirements

### Performance

| Requirement | Target | Implementation |
|-------------|--------|----------------|
| NFR1: Page Load | < 2s on broadband | Code splitting, optimized images, edge caching via Vercel |
| NFR2: Interactions | < 100ms response | Local-first data (Dexie), optimistic UI updates |
| NFR3: Mobile Smoothness | 60fps animations | Framer Motion with `will-change`, reduced motion support |
| NFR4: Image Optimization | Fast load, no quality loss | Next.js `<Image>` component, WebP format |
| Bundle Size | < 200KB initial JS | Tree-shaking, dynamic imports for training modules |

### Security

| Aspect | Implementation |
|--------|----------------|
| Environment Variables | `.env.local` for secrets, `.env.example` for documentation |
| Client-Side Storage | IndexedDB (browser-managed security), no sensitive data stored |
| Content Security Policy | Configured in `next.config.ts` headers |
| HTTPS | Enforced via Vercel deployment |

### Reliability/Availability

| Requirement | Implementation |
|-------------|----------------|
| NFR13: Offline Training | Service worker caches app shell and static assets |
| NFR14: Offline Sync | SyncQueue table stores pending operations |
| NFR15: Connection Handling | Graceful degradation, offline indicator, queue operations |
| NFR16: No Data Loss | Dexie writes atomic, round results saved incrementally |
| Edge Deployment | Vercel Edge Network for global availability |

### Observability

| Aspect | Implementation |
|--------|----------------|
| Logging (Dev) | Console with structured JSON format |
| Logging (Prod) | Vercel logs for warn/error levels |
| Error Tracking | Error boundaries in route segments |
| Build Analysis | `@next/bundle-analyzer` for bundle size monitoring |

## Dependencies and Integrations

**Core Dependencies (package.json):**

| Package | Version | Purpose |
|---------|---------|---------|
| next | 15.x | React framework with App Router |
| react, react-dom | 19.x | UI library |
| typescript | 5.x | Type safety |
| tailwindcss | 4.x | Utility-first CSS |
| @supabase/supabase-js | 2.x | Supabase client (prep for Epic 2) |
| @supabase/ssr | 0.5.x | Next.js SSR integration |
| dexie | 4.x | IndexedDB wrapper |
| dexie-react-hooks | 1.x | React hooks for Dexie |
| zustand | 5.x | State management |
| framer-motion | 11.x | Animations |
| @serwist/next | 9.x | PWA service worker |

**Dev Dependencies:**

| Package | Version | Purpose |
|---------|---------|---------|
| vitest | 2.x | Unit testing |
| @testing-library/react | 16.x | React testing utilities |
| @playwright/test | 1.x | E2E testing |
| eslint | 9.x | Linting |
| serwist | 9.x | Service worker build tools |

**External Services:**

| Service | Integration Point | Epic |
|---------|------------------|------|
| Vercel | Deployment target | Epic 1 |
| Supabase | Auth + Database | Epic 2 (configured here) |
| GitHub Actions | CI/CD runner | Epic 1 |

## Acceptance Criteria (Authoritative)

1. **AC1:** Running `npm run dev` starts the development server without errors
2. **AC2:** TypeScript strict mode enabled with no type errors (`npm run type-check` passes)
3. **AC3:** ESLint passes with no errors (`npm run lint` passes)
4. **AC4:** Project structure matches architecture document specification
5. **AC5:** shadcn/ui initialized with at least Button, Card, Progress, Input, Toast components
6. **AC6:** Design tokens configured in globals.css matching UX spec (Energetic Purple #8b5cf6)
7. **AC7:** Inter and JetBrains Mono fonts load via next/font
8. **AC8:** Desktop layout shows top header with navigation placeholders at ≥1024px
9. **AC9:** Mobile layout shows bottom tab navigation at <1024px
10. **AC10:** Dexie database initializes with all 6 tables (users, sessions, assessments, progress, achievements, syncQueue)
11. **AC11:** useLiveQuery hook returns reactive data from Dexie
12. **AC12:** All 4 Zustand stores initialize correctly (user, training, settings, gamification)
13. **AC13:** Settings store persists to localStorage and survives browser restart
14. **AC14:** PWA manifest.json present with correct app metadata and icons
15. **AC15:** Service worker registers and caches static assets
16. **AC16:** Offline fallback page displays when accessing uncached route offline
17. **AC17:** useOnlineStatus hook correctly detects online/offline state
18. **AC18:** GitHub Actions CI workflow runs lint, type-check, and test on push
19. **AC19:** Vitest configured with at least one passing test
20. **AC20:** Playwright configured with at least one passing E2E test
21. **AC21:** `.env.example` documents all required environment variables
22. **AC22:** Production build completes without errors (`npm run build`)

## Traceability Mapping

| AC | Story | PRD/NFR | Component/File |
|----|-------|---------|----------------|
| AC1-4 | 1.1 | All | Project root, tsconfig.json |
| AC5-7 | 1.2 | UX Spec 1.1, 1.2 | globals.css, components.json |
| AC8-9 | 1.3 | UX Spec 4.1, 8.1 | src/components/layout/ |
| AC10-11 | 1.4 | NFR13-16 | src/lib/db/ |
| AC12-13 | 1.5 | FR6 | src/lib/stores/ |
| AC14-17 | 1.6 | NFR13-16 | next.config.ts, public/, src/hooks/ |
| AC18-21 | 1.7 | All | .github/workflows/, tests/ |
| AC22 | All | All | Build verification |

## Risks, Assumptions, Open Questions

**Risks:**

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Serwist configuration complexity with Next.js 15 | Medium | Medium | Follow official docs, test offline behavior early |
| Dexie schema migrations in future versions | Low | High | Design schema with future extensibility, version from v1 |
| Tailwind CSS 4 breaking changes | Low | Medium | Pin version, test upgrade path before adopting |
| Bundle size exceeds targets | Medium | Medium | Monitor with bundle analyzer, code split aggressively |

**Assumptions:**

- Node.js 20+ LTS is available in development and CI environments
- Vercel project is created and linked to the repository
- Developer has access to create GitHub repository and configure Actions
- shadcn/ui components are compatible with Next.js 15 App Router

**Open Questions:**

| Question | Decision Owner | Resolution Path |
|----------|---------------|-----------------|
| Exact Supabase environment variable names | Epic 2 | Finalize during Epic 2 story 2.1 |
| PWA icon design/assets | Andrew | Create or source before story 1.6 |
| Specific Lighthouse performance targets | Andrew | Define baseline after Epic 1 completion |

## Test Strategy Summary

**Unit Testing (Vitest):**

| Area | Coverage Target | Key Tests |
|------|-----------------|-----------|
| Zustand Stores | 90% | State mutations, persistence |
| Dexie Hooks | 80% | Query execution, error handling |
| Utility Functions | 100% | Date formatting, XP calculations |

**E2E Testing (Playwright):**

| Flow | Priority | Key Scenarios |
|------|----------|---------------|
| App Load | P0 | App loads without errors, layout renders correctly |
| Navigation | P0 | Desktop nav works, mobile nav works |
| Offline | P1 | App shows offline indicator, fallback page works |

**Manual Testing:**

| Area | Checklist |
|------|-----------|
| Responsive Design | Test at 320px, 768px, 1024px, 1280px breakpoints |
| PWA Install | Test install prompt on Chrome, Safari |
| Offline Behavior | Test with DevTools network offline mode |

**CI Pipeline Stages:**

```yaml
1. Lint (ESLint)
2. Type Check (tsc --noEmit)
3. Unit Tests (vitest run)
4. E2E Tests (playwright test)
5. Build (next build)
6. Deploy (Vercel)
```
