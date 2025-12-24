# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**PuzzleTrainer** is a cognitive training web application for speed puzzlers built with Next.js 15 App Router, TypeScript, Tailwind CSS, and shadcn/ui. The app helps competitive jigsaw puzzlers train specific cognitive skills through targeted exercises and assessments.

**Key Documentation:**
- `docs/prd.md` - Product requirements and functional specs (53 FRs)
- `docs/architecture.md` - Complete technical architecture, patterns, and ADRs
- `docs/epics.md` - Epic breakdown and story planning
- `docs/ux-design-specification.md` - Design system and UX patterns
- `tests/README.md` - Test architecture and ATDD workflow

## Essential Commands

### Development
```bash
npm run dev              # Start Next.js dev server (http://localhost:3000)
npm run build            # Production build
npm run start            # Run production build
npm run type-check       # TypeScript validation (no emit)
npm run lint             # ESLint check
```

### Testing
```bash
# Unit Tests (Vitest)
npm run test             # Run all unit tests once
npm run test:watch       # Watch mode for development
npm run test -- path/to/file.test.ts  # Run specific test file

# E2E Tests (Playwright)
npm run test:e2e         # Run all E2E tests
npx playwright test --ui # Interactive mode
npx playwright test --debug -g "test name"  # Debug specific test
npx playwright show-report  # View HTML report

# Test by Priority (see tests/README.md)
npx playwright test --grep "@P0|@P1"  # Critical + High priority only
```

### Installing shadcn/ui Components
```bash
npx shadcn@latest add button    # Add specific component
npx shadcn@latest add dialog card tabs  # Add multiple components
```

## Architecture Overview

### Tech Stack
- **Framework:** Next.js 15 with App Router (React Server Components)
- **Language:** TypeScript 5 (strict mode)
- **Styling:** Tailwind CSS 4 + shadcn/ui (New York style, violet base color)
- **State:** Zustand (with persist middleware for settings)
- **Local DB:** Dexie.js (IndexedDB for offline-first)
- **Backend:** Supabase (auth + PostgreSQL, not yet implemented)
- **PWA:** Serwist (@serwist/next, not yet implemented)
- **Testing:** Vitest (unit), Playwright (E2E)

### Project Structure
```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Auth routes (future)
│   ├── (main)/            # Main app routes with nav (future)
│   ├── dev/design-system/ # Design system demo page
│   ├── layout.tsx         # Root layout (fonts, dark mode)
│   └── page.tsx           # Landing page
├── components/
│   └── ui/                # shadcn/ui components (button, card, progress, input, sonner)
├── hooks/                 # Custom React hooks (empty)
├── lib/
│   └── utils.ts           # cn() utility for className merging
└── types/                 # TypeScript types (empty)

tests/
├── e2e/                   # Playwright E2E tests
├── unit/                  # Vitest unit tests
├── component/             # Component tests
├── integration/           # Integration tests
└── support/               # Test helpers, fixtures, factories
```

### Path Aliases
Always use `@/` imports:
```typescript
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
```

## Design System

### Theme
- **Base Color:** Violet (Energetic Purple #8b5cf6)
- **Default Mode:** Dark mode (system preference detection in layout.tsx:32-47)
- **Fonts:**
  - Sans: Inter (`var(--font-inter)`)
  - Mono: JetBrains Mono (`var(--font-jetbrains-mono)`)

### Design Tokens (src/app/globals.css)
All colors, spacing, radius, and transitions defined as CSS custom properties:
- Primary: `--color-primary` (#8b5cf6)
- Background: `--color-bg` (#0c0a1d)
- Card: `--color-card` (#1a1333)
- Semantic: `--color-success`, `--color-error`, `--color-warning`, `--color-info`
- Spacing: `--space-xs` through `--space-2xl` (4px base unit)
- Radius: `--radius-sm` through `--radius-full`

### Component Patterns
shadcn/ui configuration (components.json):
- Style: "new-york"
- RSC: enabled
- Base color: violet
- CSS variables: enabled

## Data Architecture (Future Implementation)

### Offline-First Pattern
1. All writes go to Dexie (IndexedDB) first
2. Operations queued for sync when online
3. Background sync to Supabase PostgreSQL
4. Last-write-wins conflict resolution

### Key Data Models (see architecture.md:545-655)
- User, Session, RoundResult, Assessment, Achievement, SkillProgress
- Zustand stores: userStore, trainingStore, settingsStore, gamificationStore
- Dexie tables: sessions, assessments, progress, achievements, syncQueue

## Implementation Patterns

### Naming Conventions
| Type | Convention | Example |
|------|-----------|---------|
| React Components | PascalCase | `SkillCard`, `ExerciseContainer` |
| Component Files | kebab-case.tsx | `skill-card.tsx` |
| Hooks | camelCase with use prefix | `useTimer`, `useOnlineStatus` |
| Hook Files | kebab-case.ts | `use-timer.ts` |
| Stores | camelCase with Store suffix | `useSettingsStore` |
| Store Files | kebab-case-store.ts | `settings-store.ts` |
| Types | PascalCase | `Session`, `SkillProgress` |
| Constants | SCREAMING_SNAKE_CASE | `MAX_ROUNDS`, `XP_PER_LEVEL` |

### Component Structure
- Default to React Server Components
- Add `'use client'` only when needed (state, effects, browser APIs)
- Use Tailwind utility classes
- Consistent spacing: `space-y-6` or `gap-6` between sections
- Card padding: `p-4` (default), `p-6` (featured)

### Error Handling
- API errors: Return `{ data: null, error: { code, message, details? } }`
- Component errors: Use error boundaries (`error.tsx` in route segments)
- Async operations: try/catch with toast feedback
- Network errors: Queue operations when offline (future)

### Date/Time
- Storage: ISO 8601 strings
- Display: Relative time with date-fns `formatDistanceToNow`
- Timezone: User's local timezone

## Testing Strategy (ATDD Workflow)

### Test Levels
1. **Unit Tests:** Pure functions, utilities, isolated logic
2. **Integration Tests:** Component interaction, build pipeline
3. **E2E Tests:** User journeys, acceptance criteria

### Test Priorities (see tests/README.md:109-126)
- **[P0] Critical:** Production build, must pass before deploy
- **[P1] High:** Core functionality, ATDD acceptance tests
- **[P2] Medium:** Helper utilities, secondary features
- **[P3] Low:** Edge cases, rarely-used features

### ATDD Phases
1. **RED:** Write tests first (they fail)
2. **GREEN:** Implement to pass tests
3. **REFACTOR:** Improve while keeping tests green

### Current Coverage
- Story 1.1 (Project Setup): ✅ 45 tests passing
- Story 1.2 (Design System): ✅ 141 tests passing
- **Total: 186 test scenarios**

## Development Workflow

### Starting New Features
1. Review story markdown in `docs/sprint-artifacts/`
2. Review ATDD checklist in `docs/tests/atdd-checklist-*.md`
3. Run existing tests to ensure GREEN state
4. Write new tests (RED phase)
5. Implement feature (GREEN phase)
6. Refactor and optimize
7. Update test automation summary

### Running Single Test During Development
```bash
# Vitest (fast feedback)
npm run test:watch -- path/to/file.test.ts

# Playwright (specific test)
npx playwright test --debug -g "exact test name"
```

### Before Committing
```bash
npm run type-check   # Must pass
npm run lint         # Must pass
npm run test         # Unit tests must pass
npm run test:e2e     # E2E tests must pass (or at least P0+P1)
```

## Key Architecture Decisions (ADRs in architecture.md:815-942)

1. **Next.js 15 App Router:** Server Components, built-in routing, Vercel deployment
2. **Dexie.js for Offline:** Reactive queries, works offline, simpler than RxDB
3. **Supabase Backend:** Auth + PostgreSQL + real-time, generous free tier
4. **Zustand State:** Minimal boilerplate, persist middleware, TypeScript-friendly
5. **Serwist PWA:** Maintained for Next.js 15, Workbox-based
6. **Vitest + Playwright:** Fast unit tests, reliable cross-browser E2E

## Consistency Rules

### Exercise Patterns (Future Implementation)
- Always 3-2-1 countdown before start
- 300ms feedback flash (green #10b981 or red #f43f5e)
- Audio feedback respects settings
- Session complete shows XP, score, continue option

### Gamification (Future Implementation)
- XP per session: Base 10 + (score% * 40) = max 50 XP
- Streak bonus: +10% for 7+ days, +25% for 30+ days
- Level formula: XP needed = level * 100
- Achievement unlock: Toast + confetti animation

## Important Notes

- **TypeScript Strict Mode:** Always enabled, no type errors allowed
- **Dark Mode Default:** Applied via inline script in layout.tsx to prevent flash
- **Path Aliases:** Always use `@/` not relative imports
- **shadcn/ui:** All UI components come from shadcn, keep New York style
- **Offline-First:** All data writes go to local storage first (when implemented)
- **No Time Estimates:** Focus on what needs to be done, not when

## BMad Methodology Context

This project uses the BMad Method (Build, Measure, Adapt, Deploy) workflow:
- Stories in `docs/sprint-artifacts/`
- ATDD checklists in `docs/`
- Test automation summaries track coverage
- Follow test-levels-framework and test-priorities-matrix
- Use pure functions + fixtures pattern for tests
