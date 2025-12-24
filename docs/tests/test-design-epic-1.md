# Test Design: Epic 1 - Foundation & Infrastructure

**Epic ID**: 1
**Epic Name**: Foundation & Infrastructure
**Product**: PuzzleTrainer
**Test Architect**: Murat (Master Test Architect)
**Date Created**: 2025-12-13
**Status**: Draft
**Design Level**: Full (Epic-Level, Phase 4)

---

## Executive Summary

This test design provides comprehensive quality assurance strategy for Epic 1 (Foundation & Infrastructure), which establishes the complete technical foundation for PuzzleTrainer. The epic delivers a production-ready Next.js 15 application with offline-first capabilities (Dexie.js/IndexedDB), responsive design system (shadcn/ui), global state management (Zustand), PWA support (Serwist), and automated CI/CD pipeline.

**Quality Gates:**
- **Risk Score**: Highest identified risk = **6** (Dexie database initialization - data integrity critical)
- **Test Coverage**: 31 total test scenarios across 4 levels (Unit: 12, Integration: 9, Component: 5, E2E: 5)
- **Priority Distribution**: P0: 1 test | P1: 14 tests | P2: 13 tests | P3: 3 tests
- **Estimated Execution Time**: ~45 minutes (full suite), ~8 minutes (P0+P1 only)
- **Gate Decision Criteria**: PASS if all P0/P1 tests pass, no score≥6 risks unmitigated, production build succeeds

**Key Risks:**
1. **Dexie schema initialization failure** (Score: 6, MITIGATE) - Data loss risk for offline-first architecture
2. **Service worker caching complexity** (Score: 4, MONITOR) - Serwist new for Next.js 15
3. **Bundle size exceeds targets** (Score: 4, MONITOR) - Affects NFR1 (<2s load)
4. **Settings persistence fails in edge cases** (Score: 4, MONITOR) - LocalStorage quota/private mode issues

**Testing Philosophy:**
Following risk-based testing principles: depth scales with impact. Epic 1 is foundational work with **no direct revenue impact** but **high technical risk** (schema design, offline architecture). Coverage prioritizes data integrity (Dexie), build verification, and state management over cosmetic UI elements.

---

## Scope

### In Scope

**Stories Covered:**
- Story 1.1: Project Setup & Dependencies (AC1-4)
- Story 1.2: Design System Configuration (AC5-7)
- Story 1.3: Layout Components - Responsive Header & Navigation (AC8-9)
- Story 1.4: Dexie Database Setup (AC10-11)
- Story 1.5: Zustand State Management (AC12-13)
- Story 1.6: PWA Configuration (AC14-17)
- Story 1.7: CI/CD Pipeline Setup (AC18-21)
- All Stories: Production Build (AC22)

**Test Levels:**
- ✅ Unit Tests: Pure functions, stores, hooks (12 scenarios)
- ✅ Integration Tests: Database, API, CI pipeline (9 scenarios)
- ✅ Component Tests: Layout, design system (5 scenarios)
- ✅ E2E Tests: App load, responsive behavior, offline (5 scenarios)

**Functional Requirements Tested:**
- All 22 acceptance criteria from Epic 1 Tech Spec
- NFR2: Sub-100ms interactions (local-first Dexie)
- NFR13-16: Offline capability (service worker, IndexedDB)
- NFR1: <2s page load (bundle size monitoring)

### Out of Scope

**Not Tested in Epic 1:**
- ❌ Supabase cloud integration (Epic 2: Authentication)
- ❌ User authentication flows (Epic 2)
- ❌ Training exercises and generators (Epic 3+)
- ❌ Performance testing under load (deferred to NFR assessment)
- ❌ Cross-browser compatibility (focus on Chrome/Edge; Safari/Firefox in Epic 2)
- ❌ Accessibility WCAG AA compliance (comprehensive audit in UX Design epic)
- ❌ Visual regression testing (deferred until first feature epic)

**Rationale for Deferrals:**
- Supabase integration requires cloud project setup (Epic 2 dependency)
- Performance testing requires user-facing features to generate realistic load
- Cross-browser testing adds execution time without high-value feedback at this stage
- Visual regression requires stable UI (Epic 1 has placeholder layouts only)

---

## Risk Assessment

### Risk Categories

Risks classified using **TECH, SEC, PERF, DATA, BUS, OPS** taxonomy from risk governance framework.

### Risk Scoring Matrix

**Probability Scale:**
- 1 = Unlikely (standard implementation, low uncertainty)
- 2 = Possible (edge cases or partial unknowns)
- 3 = Likely (known issues, new integrations, high ambiguity)

**Impact Scale:**
- 1 = Minor (cosmetic issues or easy workarounds)
- 2 = Degraded (partial feature loss or manual workaround)
- 3 = Critical (blockers, data/security/regulatory exposure)

**Action Thresholds:**
- Score 1-3: DOCUMENT (awareness only)
- Score 4-5: MONITOR (watch closely, plan mitigations)
- Score 6-8: MITIGATE (CONCERNS at gate until mitigated)
- Score 9: BLOCK (automatic FAIL until resolved or waived)

### Identified Risks

| Risk ID | Category | Title | Probability | Impact | Score | Action | Mitigation Plan |
|---------|----------|-------|-------------|--------|-------|--------|-----------------|
| RISK-001 | DATA | Dexie database schema initialization fails or corrupts data | 2 | 3 | **6** | **MITIGATE** | Comprehensive integration tests for all 6 tables; unit tests for schema versioning; E2E validation of data persistence across browser restart |
| RISK-002 | TECH | Service worker caching strategy causes stale content or offline failures | 2 | 2 | 4 | MONITOR | E2E tests for offline fallback page; manual testing with DevTools network offline mode; version-based cache invalidation strategy |
| RISK-003 | PERF | Bundle size exceeds 200KB target, affecting NFR1 (<2s load) | 2 | 2 | 4 | MONITOR | Bundle analyzer in CI/CD; code splitting for training modules (future epics); tree-shaking verification |
| RISK-004 | DATA | Settings store fails to persist in private browsing or quota exceeded | 2 | 2 | 4 | MONITOR | Integration tests for localStorage persistence; error handling for quota exceeded; fallback to in-memory state |
| RISK-005 | TECH | TypeScript strict mode causes type errors blocking development | 1 | 2 | 2 | DOCUMENT | CI/CD integration test for `tsc --noEmit`; developer onboarding includes strict mode guidelines |
| RISK-006 | OPS | CI/CD pipeline fails due to GitHub Actions config or environment issues | 2 | 2 | 4 | MONITOR | Integration tests for CI workflow execution; test on pull request before merging; manual verification of secrets |
| RISK-007 | TECH | useLiveQuery reactive queries cause performance issues or memory leaks | 2 | 2 | 4 | MONITOR | Integration tests for query reactivity; unit tests for cleanup on unmount; performance profiling in future epics |
| RISK-008 | BUS | Offline fallback page provides poor UX, confusing users | 2 | 1 | 2 | DOCUMENT | E2E test for offline page display; manual UX review; analytics tracking for offline usage (future) |
| RISK-009 | SEC | Environment variables leak secrets via .env.local committed to Git | 1 | 3 | 3 | DOCUMENT | .gitignore includes .env.local; .env.example documents all vars; CI check for committed secrets (future) |

**Risk Summary:**
- **Total Risks**: 9
- **Critical Blockers (Score 9)**: 0
- **High Risks (Score 6-8)**: 1 (RISK-001: Dexie schema)
- **Medium Risks (Score 4-5)**: 5 (Service worker, bundle size, persistence, CI/CD, queries)
- **Low Risks (Score 1-3)**: 3 (TypeScript, offline UX, secrets)

**Gate Impact:**
- **Decision**: CONCERNS (1 high-risk scenario requiring mitigation)
- **Blocker**: None (no score=9 risks)
- **Recommendation**: Implement comprehensive Dexie testing (RISK-001 mitigation) before marking epic complete. All P1 tests must pass.

---

## Test Strategy

### Testing Approach

**Risk-Based Testing:**
Following Murat's philosophy: **"Risk-based testing. Depth scales with impact. Quality gates backed by data. Tests mirror usage."**

- **High-risk areas** (Dexie, state management, build): Comprehensive coverage at multiple levels (unit + integration + E2E)
- **Medium-risk areas** (PWA, CI/CD, responsive layout): Integration and E2E coverage with manual verification
- **Low-risk areas** (fonts, design tokens, environment docs): Minimal coverage, manual checks acceptable

**Test Pyramid:**
- **Unit Tests (39%)**: 12/31 scenarios - Pure functions, stores, hooks
- **Integration Tests (29%)**: 9/31 scenarios - Database, API, CI pipeline
- **Component Tests (16%)**: 5/31 scenarios - Layout, design system
- **E2E Tests (16%)**: 5/31 scenarios - Full app, responsive, offline

**Justification:** Epic 1 is infrastructure-heavy (Dexie, Zustand, build config) with minimal UI. Unit and integration tests provide fastest feedback for schema/state logic. E2E tests validate critical paths (app load, offline, responsive behavior).

### Test Levels Selection

| Test Level | Use Case | Epic 1 Examples |
|------------|----------|-----------------|
| **Unit** | Pure functions, business logic, isolated components | Zustand stores initialization, useOnlineStatus hook, font loading verification |
| **Integration** | Component interaction, database operations, API contracts | Dexie 6 tables created, settings persist to localStorage, CI workflow runs |
| **Component** | UI components in isolation, props/events, visual states | Desktop header renders, mobile nav renders, shadcn Button component |
| **E2E** | Critical user journeys, cross-system workflows, compliance | App loads without errors, responsive layout switches, offline fallback displays |

**Anti-Pattern Avoidance:**
- ❌ No E2E tests for business logic (use unit tests)
- ❌ No unit tests for framework behavior (use integration/E2E)
- ❌ No duplicate coverage unless defense-in-depth justified (e.g., Dexie tested at unit AND integration)

### Priority Assignment

**Priority-to-Risk Mapping:**
- **P0 (Critical)**: Score 9 risks OR production build verification → 1 test
- **P1 (High)**: Score 6-8 risks OR core functionality → 14 tests
- **P2 (Medium)**: Score 4-5 risks OR secondary features → 13 tests
- **P3 (Low)**: Score 1-3 risks OR cosmetic/documentation → 3 tests

**Execution Strategy:**
1. **P0 first** (fail fast on critical issues) - ~2 min
2. **P1 second** (core functionality) - ~6 min
3. **P2 if time permits** (secondary features) - ~25 min
4. **P3 only in full regression** (low-value scenarios) - ~12 min

---

## Test Coverage Matrix

### Story 1.1: Project Setup & Dependencies

| Test ID | Scenario | AC | Test Level | Priority | Risk Score | Estimated Time | Prerequisites |
|---------|----------|-----|------------|----------|------------|----------------|---------------|
| E2E-001 | Development server starts without errors | AC1 | E2E | P1 | 4 | 1 min | Node 20+, npm install complete |
| INT-001 | TypeScript compilation passes with strict mode | AC2 | Integration | P1 | 2 | 30s | tsconfig.json configured |
| INT-002 | ESLint passes with no errors | AC3 | Integration | P2 | 2 | 30s | .eslintrc.js configured |
| INT-003 | Project structure matches architecture spec | AC4 | Integration | P2 | 2 | 1 min | Manual verification or script |

**Story 1.1 Coverage:** 4 tests (1 E2E, 3 Integration) | P1: 2, P2: 2

---

### Story 1.2: Design System Configuration

| Test ID | Scenario | AC | Test Level | Priority | Risk Score | Estimated Time | Prerequisites |
|---------|----------|-----|------------|----------|------------|----------------|---------------|
| COMP-001 | shadcn/ui Button component renders correctly | AC5 | Component | P2 | 2 | 2 min | shadcn init, components installed |
| COMP-002 | Design tokens (Energetic Purple #8b5cf6) applied in globals.css | AC6 | Component | P2 | 2 | 1 min | globals.css configured |
| UNIT-001 | Inter and JetBrains Mono fonts load via next/font | AC7 | Unit | P3 | 1 | 1 min | fonts configured in layout.tsx |

**Story 1.2 Coverage:** 3 tests (1 Unit, 2 Component) | P2: 2, P3: 1

---

### Story 1.3: Layout Components

| Test ID | Scenario | AC | Test Level | Priority | Risk Score | Estimated Time | Prerequisites |
|---------|----------|-----|------------|----------|------------|----------------|---------------|
| COMP-003 | Desktop header with nav placeholders renders at ≥1024px | AC8 | Component | P2 | 2 | 2 min | Header component implemented |
| COMP-004 | Mobile bottom tab navigation renders at <1024px | AC9 | Component | P2 | 2 | 2 min | MobileNav component implemented |
| E2E-002 | Responsive layout switches correctly across breakpoints (320px, 768px, 1024px, 1280px) | AC8, AC9 | E2E | P2 | 2 | 3 min | Full layout implemented, Playwright configured |

**Story 1.3 Coverage:** 3 tests (2 Component, 1 E2E) | P2: 3

---

### Story 1.4: Dexie Database Setup

| Test ID | Scenario | AC | Test Level | Priority | Risk Score | Estimated Time | Prerequisites |
|---------|----------|-----|------------|----------|------------|----------------|---------------|
| UNIT-002 | Dexie database schema initializes with correct version | AC10 | Unit | P1 | 6 | 2 min | Dexie installed, schema.ts created |
| INT-004 | All 6 tables created (users, sessions, assessments, progress, achievements, syncQueue) | AC10 | Integration | P1 | 6 | 3 min | IndexedDB available (browser env) |
| INT-005 | useLiveQuery hook returns reactive data from Dexie | AC11 | Integration | P1 | 4 | 3 min | dexie-react-hooks installed |
| UNIT-003 | Dexie table indexes match schema definition | AC10 | Unit | P1 | 6 | 2 min | Schema definition complete |

**Story 1.4 Coverage:** 4 tests (2 Unit, 2 Integration) | P1: 4 | **HIGH RISK** (Score 6)

**Risk Mitigation (RISK-001):**
- Multi-level testing (unit + integration) for Dexie schema
- Validation of all 6 tables and indexes
- Future: Schema migration tests when version bumps occur

---

### Story 1.5: Zustand State Management

| Test ID | Scenario | AC | Test Level | Priority | Risk Score | Estimated Time | Prerequisites |
|---------|----------|-----|------------|----------|------------|----------------|---------------|
| UNIT-004 | UserStore initializes with default state | AC12 | Unit | P1 | 2 | 1 min | Zustand installed, userStore created |
| UNIT-005 | TrainingStore initializes with default state | AC12 | Unit | P1 | 2 | 1 min | trainingStore created |
| UNIT-006 | SettingsStore initializes with default state | AC12 | Unit | P1 | 2 | 1 min | settingsStore with persist middleware |
| UNIT-007 | GamificationStore initializes with default state | AC12 | Unit | P1 | 2 | 1 min | gamificationStore created |
| INT-006 | SettingsStore persists to localStorage | AC13 | Integration | P1 | 4 | 2 min | Browser env with localStorage |
| INT-007 | SettingsStore survives browser restart (localStorage persistence) | AC13 | Integration | P1 | 4 | 3 min | Playwright with context persistence |

**Story 1.5 Coverage:** 6 tests (4 Unit, 2 Integration) | P1: 6

---

### Story 1.6: PWA Configuration

| Test ID | Scenario | AC | Test Level | Priority | Risk Score | Estimated Time | Prerequisites |
|---------|----------|-----|------------|----------|------------|----------------|---------------|
| INT-008 | PWA manifest.json present with correct metadata and icons | AC14 | Integration | P2 | 2 | 1 min | manifest.json in public/, icons generated |
| E2E-003 | Service worker registers and caches static assets | AC15 | E2E | P2 | 4 | 4 min | Serwist configured, production build |
| E2E-004 | Offline fallback page displays when accessing uncached route offline | AC16 | E2E | P2 | 2 | 3 min | Offline fallback page created |
| UNIT-008 | useOnlineStatus hook detects online/offline state | AC17 | Unit | P1 | 2 | 2 min | useOnlineStatus hook implemented |

**Story 1.6 Coverage:** 4 tests (1 Unit, 1 Integration, 2 E2E) | P1: 1, P2: 3

---

### Story 1.7: CI/CD Pipeline Setup

| Test ID | Scenario | AC | Test Level | Priority | Risk Score | Estimated Time | Prerequisites |
|---------|----------|-----|------------|----------|------------|----------------|---------------|
| INT-009 | GitHub Actions CI workflow runs lint, type-check, test on push | AC18 | Integration | P2 | 4 | 5 min | .github/workflows/ci.yml created, GitHub repo |
| INT-010 | Vitest configured with at least one passing test | AC19 | Integration | P1 | 2 | 2 min | vitest.config.ts, example test file |
| E2E-005 | Playwright configured with at least one passing E2E test | AC20 | E2E | P1 | 2 | 3 min | playwright.config.ts, example spec |
| MANUAL-001 | .env.example documents all required environment variables | AC21 | Manual | P3 | 3 | 5 min | .env.example file created |

**Story 1.7 Coverage:** 4 tests (2 Integration, 1 E2E, 1 Manual) | P1: 2, P2: 1, P3: 1

---

### All Stories: Production Build

| Test ID | Scenario | AC | Test Level | Priority | Risk Score | Estimated Time | Prerequisites |
|---------|----------|-----|------------|----------|------------|----------------|---------------|
| INT-011 | Production build completes without errors (npm run build) | AC22 | Integration | **P0** | 4 | 3 min | All dependencies installed, configs complete |

**Production Build Coverage:** 1 test (Integration) | **P0: 1** (Gate blocker)

---

### Coverage Summary

**Total Test Scenarios:** 31

**By Test Level:**
- Unit: 12 tests (39%)
- Integration: 9 tests (29%)
- Component: 5 tests (16%)
- E2E: 5 tests (16%)

**By Priority:**
- P0: 1 test (3%) - Production build
- P1: 14 tests (45%) - Core functionality (Dexie, stores, build verification)
- P2: 13 tests (42%) - Secondary features (layout, PWA, CI/CD)
- P3: 3 tests (10%) - Low-value (fonts, env docs)

**By Risk Score:**
- Score 6: 3 tests (Dexie schema - HIGH RISK)
- Score 4: 7 tests (Service worker, persistence, CI/CD)
- Score 2: 18 tests (Standard implementations)
- Score 1-3: 3 tests (Low-risk cosmetic/docs)

**Acceptance Criteria Coverage:** 22/22 ACs mapped to at least one test (100%)

---

## Test Execution Order

### Phase 1: P0 Smoke Tests (Gate Blocker) - ~2 min

**Purpose:** Verify production build succeeds. **FAIL = Epic incomplete.**

| Test ID | Scenario | Expected Time |
|---------|----------|---------------|
| INT-011 | Production build completes without errors | 3 min |

**Gate Decision:** If P0 fails → FAIL (do not proceed to Phase 2)

---

### Phase 2: P1 Core Functionality - ~6 min

**Purpose:** Validate high-risk areas (Dexie, stores, build tooling).

**Execution Order (dependency-based):**

| Order | Test ID | Scenario | Expected Time |
|-------|---------|----------|---------------|
| 1 | E2E-001 | Development server starts without errors | 1 min |
| 2 | INT-001 | TypeScript compilation passes | 30s |
| 3 | UNIT-002 | Dexie database schema initializes | 2 min |
| 4 | INT-004 | All 6 Dexie tables created | 3 min |
| 5 | UNIT-003 | Dexie table indexes match schema | 2 min |
| 6 | INT-005 | useLiveQuery returns reactive data | 3 min |
| 7 | UNIT-004 | UserStore initializes | 1 min |
| 8 | UNIT-005 | TrainingStore initializes | 1 min |
| 9 | UNIT-006 | SettingsStore initializes | 1 min |
| 10 | UNIT-007 | GamificationStore initializes | 1 min |
| 11 | INT-006 | SettingsStore persists to localStorage | 2 min |
| 12 | INT-007 | SettingsStore survives browser restart | 3 min |
| 13 | UNIT-008 | useOnlineStatus hook detects offline | 2 min |
| 14 | INT-010 | Vitest configured with passing test | 2 min |
| 15 | E2E-005 | Playwright configured with passing test | 3 min |

**Total P1 Time:** ~28 min (parallelizable to ~10 min with 3 workers)

**Gate Decision:** If >2 P1 tests fail → CONCERNS (investigate before proceeding)

---

### Phase 3: P2 Secondary Features - ~25 min

**Purpose:** Validate layout, design system, PWA, CI/CD.

| Order | Test ID | Scenario | Expected Time |
|-------|---------|----------|---------------|
| 16 | INT-002 | ESLint passes | 30s |
| 17 | INT-003 | Project structure matches spec | 1 min |
| 18 | COMP-001 | shadcn Button component renders | 2 min |
| 19 | COMP-002 | Design tokens applied | 1 min |
| 20 | COMP-003 | Desktop header renders at ≥1024px | 2 min |
| 21 | COMP-004 | Mobile nav renders at <1024px | 2 min |
| 22 | E2E-002 | Responsive layout switches | 3 min |
| 23 | INT-008 | PWA manifest present | 1 min |
| 24 | E2E-003 | Service worker registers | 4 min |
| 25 | E2E-004 | Offline fallback displays | 3 min |
| 26 | INT-009 | GitHub Actions CI workflow runs | 5 min |

**Total P2 Time:** ~24.5 min (parallelizable to ~8 min with 3 workers)

---

### Phase 4: P3 Low Priority - ~12 min

**Purpose:** Cosmetic/documentation checks. **Optional in CI.**

| Order | Test ID | Scenario | Expected Time |
|-------|---------|----------|---------------|
| 27 | UNIT-001 | Fonts load via next/font | 1 min |
| 28 | MANUAL-001 | .env.example documents all vars | 5 min |

**Total P3 Time:** ~6 min

---

### Total Execution Time

**Full Suite:** ~60 min (sequential) | ~25 min (parallelized with 3 workers)

**CI Execution (P0 + P1 only):** ~30 min (sequential) | ~12 min (parallelized)

**Smoke Tests (P0 only):** ~3 min

---

## Prerequisites & Environment

### Development Environment

**Required Software:**
- Node.js 20+ LTS
- npm 10+ or pnpm 9+
- Git 2.40+
- VS Code (recommended) with extensions:
  - ESLint
  - Tailwind CSS IntelliSense
  - Prettier
  - TypeScript Vue Plugin (Volar)

**Project Setup:**
```bash
# Clone repository
git clone <repo-url>
cd puzzletrainer

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with Supabase credentials (Epic 2 - use placeholders for Epic 1)

# Verify setup
npm run dev        # Development server should start
npm run type-check # TypeScript compilation should pass
npm run lint       # ESLint should pass
```

### Test Environment

**Unit Tests (Vitest):**
- Vitest 2.x installed
- jsdom for browser API mocks (localStorage, IndexedDB)
- @testing-library/react for component utilities

**Integration Tests:**
- In-memory IndexedDB (fake-indexeddb or browser env)
- Node.js test environment for CI/CD workflow tests

**Component Tests (Playwright Component Testing):**
- @playwright/experimental-ct-react installed
- Isolated component rendering (no full app)

**E2E Tests (Playwright):**
- Playwright 1.x installed
- Chromium, Firefox, WebKit browsers (Chrome primary for Epic 1)
- Test data: Factory functions for generating mock data
- Network interception: `page.waitForResponse()` for API calls
- Offline testing: `context.setOffline(true)` for PWA validation

**CI/CD Environment:**
- GitHub Actions runner (ubuntu-latest)
- Node.js 20 via actions/setup-node@v4
- Playwright browsers installed via `npx playwright install --with-deps`
- Secrets configured: (none required for Epic 1, placeholders for Epic 2)

### Test Data

**Epic 1 has minimal test data requirements (no user-facing features yet):**

| Data Type | Source | Usage |
|-----------|--------|-------|
| Dexie Schema Mock Data | Factory functions in `tests/factories/dexie-factories.ts` | Integration tests for database operations |
| User Settings Mock | `{ soundEnabled: true, defaultDifficulty: 'medium', theme: 'dark', colorBlindMode: 'none' }` | Zustand store persistence tests |
| PWA Manifest Mock | `public/manifest.json` with test icons | Integration test for manifest validation |

**Future Epics:** Comprehensive test data factories for users, sessions, assessments (Epic 2+)

---

## Resource Estimates

### Test Development Effort

**Assumption:** 1 developer (full-stack with testing experience)

| Story | Test Count | Estimated Dev Time | Rationale |
|-------|------------|-------------------|-----------|
| 1.1: Project Setup | 4 tests | 2 hours | Straightforward CI integration tests |
| 1.2: Design System | 3 tests | 3 hours | Component testing setup + shadcn exploration |
| 1.3: Layout Components | 3 tests | 4 hours | Responsive testing complexity (multiple breakpoints) |
| 1.4: Dexie Database | 4 tests | 6 hours | **HIGH EFFORT** - Schema validation, IndexedDB mocking |
| 1.5: Zustand Stores | 6 tests | 4 hours | Store testing patterns well-documented |
| 1.6: PWA Configuration | 4 tests | 5 hours | Service worker testing requires production build |
| 1.7: CI/CD Pipeline | 4 tests | 3 hours | GitHub Actions workflow validation |
| Production Build | 1 test | 1 hour | Simple build verification |

**Total Development Effort:** ~28 hours (~3.5 days)

**Breakdown:**
- Test scaffolding and framework setup: 6 hours
- Test implementation: 18 hours
- Test data factories and utilities: 3 hours
- Documentation and review: 1 hour

### Test Maintenance Effort

**Ongoing Maintenance (per sprint):** ~2 hours

- Update tests when dependencies upgrade (Next.js, Playwright, Vitest)
- Refactor tests when project structure changes
- Add regression tests for bugs discovered in production

**Flakiness Budget:** <5% flake rate acceptable (Epic 1 tests are deterministic, low flakiness risk)

---

## Gate Criteria

### Quality Gate: Epic 1 Completion

**Gate Type:** Manual (reviewed by Andrew/Tech Lead before merging to main)

**Decision Criteria:**

| Criterion | Requirement | Pass/Fail |
|-----------|-------------|-----------|
| **P0 Tests** | 1/1 passing (100%) | **BLOCKER** if failed |
| **P1 Tests** | ≥12/14 passing (85%+) | **CONCERNS** if <85% |
| **P2 Tests** | ≥9/13 passing (70%+) | PASS if ≥70% |
| **P3 Tests** | Best effort | No gate impact |
| **Risk Mitigation** | RISK-001 (Dexie) mitigated via passing INT-004, UNIT-002, UNIT-003 | **CONCERNS** if Dexie tests fail |
| **Production Build** | `npm run build` succeeds | **BLOCKER** if failed |
| **Type Check** | `npm run type-check` passes | **BLOCKER** if failed |
| **Linting** | `npm run lint` passes | CONCERNS if failed |
| **Coverage Gaps** | All 22 ACs have ≥1 test | **FAIL** if gaps exist |

**Gate Decision Matrix:**

| P0 Pass Rate | P1 Pass Rate | Risk Mitigation | Decision |
|--------------|--------------|-----------------|----------|
| 100% | ≥85% | Dexie tests pass | **PASS** ✅ |
| 100% | ≥85% | Dexie tests fail | **CONCERNS** ⚠️ |
| 100% | <85% | Any | **CONCERNS** ⚠️ |
| <100% | Any | Any | **FAIL** ❌ |

**Waiver Process:**
- If gate = CONCERNS: Tech Lead approval required with documented mitigation plan and deadline
- If gate = FAIL: Epic incomplete, must resolve blockers before proceeding to Epic 2

---

## Appendices

### Appendix A: Test Automation Stack

**Test Frameworks:**
- Vitest 2.x: Unit and integration tests
- Playwright 1.x: E2E and component tests
- @testing-library/react: Component assertions and user interactions

**Utilities:**
- fake-indexeddb: Mock IndexedDB for unit tests
- @testing-library/jest-dom: Custom matchers for DOM assertions
- Playwright fixtures: Page objects and test data factories

**CI/CD:**
- GitHub Actions: Automated test execution on push/PR
- Playwright Test Reporter: HTML report with screenshots/videos on failure
- Bundle analyzer: Track bundle size in CI

### Appendix B: Risk Governance Summary

**Risk Scoring Formula:** `Probability (1-3) × Impact (1-3) = Score (1-9)`

**Epic 1 Risk Profile:**
- Highest Risk: Score 6 (Dexie schema) → **MITIGATE** with comprehensive testing
- Medium Risks: 5 scenarios (Score 4) → **MONITOR** with integration/E2E tests
- Low Risks: 3 scenarios (Score 1-3) → **DOCUMENT** with minimal coverage

**Gate Decision:**
- No score=9 blockers → PASS/CONCERNS eligible
- 1 score=6 risk (Dexie) → Mitigation plan: Multi-level testing (unit + integration)
- Gate = **CONCERNS** until Dexie tests pass (RISK-001 mitigated)

### Appendix C: Test ID Naming Convention

**Format:** `{LEVEL}-{SEQ}`

**Examples:**
- `UNIT-001`: First unit test
- `INT-004`: Fourth integration test
- `COMP-003`: Third component test
- `E2E-002`: Second E2E test
- `MANUAL-001`: First manual test

**Cross-Reference to ACs:**
- Each test maps to ≥1 acceptance criteria via "AC" column in Coverage Matrix
- Traceability ensures no AC gaps

### Appendix D: Known Limitations & Future Work

**Deferred to Future Epics:**
1. **Schema migration testing** (Epic 1 uses version 1 only; migrations in Epic 4+)
2. **Cross-browser testing** (Safari/Firefox compatibility deferred to Epic 2)
3. **Performance testing under load** (requires user-facing features in Epic 3+)
4. **Visual regression testing** (stable UI required, deferred to Epic 3+)
5. **Accessibility WCAG AA audit** (comprehensive audit in UX Design epic)

**Assumptions:**
- Supabase environment variables are placeholders (actual values in Epic 2)
- PWA icons are placeholder assets (final design in UX Design epic)
- Offline sync logic tested in Epic 2 (Epic 1 only validates offline storage)

---

**Document Version:** 1.0
**Last Updated:** 2025-12-13
**Approved By:** Pending (Andrew/Tech Lead)
**Next Review:** After Epic 1 Story 1.4 completion (Dexie setup)

---

_Generated by BMAD Method Test Design Workflow v1.0_
_Test Architect: Murat (Master Test Architect)_
_Risk Governance Framework: probability-impact.md, risk-governance.md_
_Test Levels Framework: test-levels-framework.md_
_Priorities Matrix: test-priorities-matrix.md_
