# PuzzleTrainer System-Level Test Design

_Generated: 2025-11-28 | Version: 1.0_
_Created using BMad Method - Test Design Workflow (System-Level Mode)_

---

## Executive Summary

This document defines the system-level testing strategy for PuzzleTrainer, a cognitive training application for speed puzzlers. The test design addresses the complete 21-skill cognitive model, gamification systems (XP, levels, streaks, achievements), real-time training drills, and the offline-capable PWA architecture.

**Risk-Based Approach**: Testing priority is calculated by probability × impact scoring. Revenue-critical paths (training drills, progression systems) receive P0 coverage, while supporting features scale appropriately.

**Test Pyramid Strategy**: Unit tests for cognitive skill algorithms and business logic, integration tests for API contracts and database operations, E2E tests for critical user journeys only.

---

## 1. Architecture Testability Assessment

### 1.1 Testability Score: **7.5/10** (Good)

| Factor | Score | Assessment |
|--------|-------|------------|
| Modularity | 8/10 | Clear separation: Frontend (Next.js) → API Routes → Services → Repository → Database |
| Dependency Injection | 7/10 | Service pattern enables mocking; some coupling in drizzle-orm layer |
| Side Effect Isolation | 7/10 | Prisma/Drizzle ORM testable with in-memory DB; WebSocket requires mocking |
| Observability | 7/10 | Structured logging planned; health endpoints TBD |
| State Management | 8/10 | Zustand stores are pure functions, easily testable |
| API Boundaries | 8/10 | REST API routes with clear request/response contracts |

### 1.2 Testability Enablers (Architecture Strengths)

| Enabler | Benefit |
|---------|---------|
| Next.js API Routes | Isolated endpoints, testable without full server |
| Prisma/Drizzle ORM | Database mocking via in-memory SQLite or test containers |
| Zustand State | Pure reducers, snapshot testing possible |
| shadcn/ui Components | Accessible by default, consistent selectors |
| PWA Service Worker | Offline scenarios testable via browser DevTools |
| TypeScript | Compile-time type safety reduces runtime errors |

### 1.3 Testability Concerns (Architecture Risks)

| Concern | Mitigation | Risk Score |
|---------|------------|------------|
| WebSocket Real-Time Updates | Mock WebSocket server for integration tests | 6 (Med-High) |
| Service Worker Caching | Use Playwright's offline simulation | 4 (Medium) |
| Timer-Based Exercises | Use fake timers (jest.useFakeTimers / Playwright clock) | 3 (Low-Med) |
| Randomized Puzzle Generation | Seed random number generators for deterministic tests | 3 (Low-Med) |
| External Auth (future OAuth) | Mock auth providers; focus on session management | 5 (Medium) |

### 1.4 Recommended Testability Improvements

| Improvement | Priority | Impact |
|-------------|----------|--------|
| Add `/api/health` endpoint with service status | High | Enables automated health checks, CI gates |
| Seed random generators for exercises | High | Deterministic test execution |
| Create factory functions for all domain entities | High | Consistent test data, parallel-safe |
| Implement request tracing (x-trace-id header) | Medium | Debugging, log correlation |
| Add circuit breaker for external services | Medium | Graceful degradation testing |

---

## 2. Architecturally Significant Requirements (ASRs)

### 2.1 ASR Identification

From PRD and Architecture, the following requirements are architecturally significant and require dedicated test coverage:

| ID | Requirement | Category | Risk Score | Test Level |
|----|-------------|----------|------------|------------|
| ASR-01 | Training drills must respond to user input within 100ms | PERF | 9 (Critical) | Unit + E2E |
| ASR-02 | Skill progression calculations must be accurate | BUS | 9 (Critical) | Unit |
| ASR-03 | XP and level calculations must prevent exploitation | SEC/BUS | 6 (High) | Unit + Integration |
| ASR-04 | Offline mode must preserve training session data | TECH | 6 (High) | E2E |
| ASR-05 | Assessment results must generate accurate skill profiles | BUS | 9 (Critical) | Unit + Integration |
| ASR-06 | Streak system must handle timezone edge cases | BUS | 6 (High) | Unit |
| ASR-07 | Real-time leaderboard updates within 2 seconds | PERF | 4 (Medium) | Integration |
| ASR-08 | User data must be isolated (multi-tenancy) | SEC | 9 (Critical) | Integration |
| ASR-09 | PWA must function offline with cached content | TECH | 6 (High) | E2E |
| ASR-10 | Authentication must protect all user routes | SEC | 9 (Critical) | Integration + E2E |

### 2.2 ASR Utility Tree (Quality Scenarios)

```
Quality Attribute
├── Performance (ASR-01, ASR-07)
│   ├── Training Drill Response: <100ms latency
│   ├── Leaderboard Updates: <2s propagation
│   └── Page Load: <3s Time to Interactive (TTI)
│
├── Reliability (ASR-04, ASR-09)
│   ├── Offline Training: Session preserved, syncs on reconnect
│   ├── Error Recovery: Graceful degradation, retry mechanisms
│   └── Data Integrity: No data loss during network transitions
│
├── Security (ASR-03, ASR-08, ASR-10)
│   ├── Authentication: All routes protected, JWT expiry enforced
│   ├── Authorization: Users access only their own data
│   └── Input Validation: XP/score manipulation prevented
│
└── Correctness (ASR-02, ASR-05, ASR-06)
    ├── Skill Calculations: Algorithm accuracy validated
    ├── Assessment Scoring: Correct skill profile generation
    └── Streak Logic: Timezone-aware, no false breaks
```

---

## 3. Test Levels Strategy

### 3.1 Test Pyramid Distribution

| Level | Target Coverage | Execution Time | Focus |
|-------|-----------------|----------------|-------|
| Unit | 80% of algorithms, business logic | <10s per test | Skill calculations, XP formulas, streak logic |
| Integration | API contracts, database operations | <30s per test | Auth flows, data persistence, service contracts |
| Component | UI components in isolation | <5s per test | Training drill UI, skill cards, gamification elements |
| E2E | Critical user journeys only | <90s per test | Onboarding, training session, assessment flow |

### 3.2 Test Level Selection Matrix

| Scenario | Unit | Integration | Component | E2E |
|----------|------|-------------|-----------|-----|
| Skill score calculation | **Primary** | - | - | - |
| XP award formula | **Primary** | - | - | - |
| Streak calculation | **Primary** | - | - | - |
| Training drill logic | **Primary** | Supplement | - | - |
| API endpoint contracts | - | **Primary** | - | - |
| User authentication | - | **Primary** | - | Supplement |
| Database transactions | - | **Primary** | - | - |
| Skill card rendering | - | - | **Primary** | - |
| Timer component | - | - | **Primary** | - |
| Feedback animations | - | - | **Primary** | - |
| First-time onboarding | - | - | - | **Primary** |
| Complete training session | - | - | - | **Primary** |
| Skill assessment flow | - | - | - | **Primary** |

### 3.3 Duplicate Coverage Guard

Before adding any test, verify:

1. Is this already tested at a lower level?
2. Can a unit test cover this instead of integration?
3. Can an integration test cover this instead of E2E?

**Acceptable Overlap:**
- Security paths (auth) tested at both integration and E2E
- Revenue-critical paths (training completion, XP award) tested at multiple levels

---

## 4. Test Priorities Matrix

### 4.1 Priority Definitions

| Priority | Criteria | Coverage Target | Execution |
|----------|----------|-----------------|-----------|
| P0 - Critical | Revenue-impacting, data integrity, security | 100% | Every PR, blocking |
| P1 - High | Core features, user-facing functionality | 95% | Every PR, non-blocking |
| P2 - Medium | Supporting features, edge cases | 80% | Daily builds |
| P3 - Low | Nice-to-have, cosmetic | 60% | Weekly builds |

### 4.2 Feature Priority Classification

| Feature | Priority | Justification |
|---------|----------|---------------|
| Training drill execution | P0 | Core value proposition, revenue-critical |
| Skill progression calculation | P0 | Data integrity, user trust |
| XP/Level system | P0 | Gamification core, exploitation prevention |
| User authentication | P0 | Security, data protection |
| Assessment flow | P1 | Onboarding differentiator |
| Streak system | P1 | Retention driver |
| Achievement system | P1 | Engagement layer |
| Leaderboards | P2 | Social feature, not core |
| Profile customization | P2 | Supporting feature |
| Settings management | P3 | Low impact |
| About/Help pages | P3 | Static content |

### 4.3 Prioritized Test Scenarios

#### P0 - Critical (Must ship with 100% coverage)

| ID | Scenario | Level | ASR |
|----|----------|-------|-----|
| P0-01 | User can complete a training drill with immediate feedback | E2E | ASR-01 |
| P0-02 | Correct/incorrect responses are accurately recorded | Unit + Int | ASR-02 |
| P0-03 | Skill scores update correctly after training session | Unit | ASR-02 |
| P0-04 | XP is awarded based on performance metrics | Unit | ASR-03 |
| P0-05 | Level progression triggers at correct XP thresholds | Unit | ASR-03 |
| P0-06 | Unauthenticated users cannot access protected routes | Int + E2E | ASR-10 |
| P0-07 | Users can only access their own data | Int | ASR-08 |
| P0-08 | Assessment generates accurate skill profile | Unit + Int | ASR-05 |

#### P1 - High (Target 95% coverage)

| ID | Scenario | Level | ASR |
|----|----------|-------|-----|
| P1-01 | First-time user can complete onboarding flow | E2E | - |
| P1-02 | Returning user can resume training quickly (<3 taps) | E2E | - |
| P1-03 | Streak increments on consecutive daily training | Unit | ASR-06 |
| P1-04 | Streak handles timezone edge cases correctly | Unit | ASR-06 |
| P1-05 | Achievements unlock at correct thresholds | Unit | - |
| P1-06 | Training session can be paused and resumed | Int | - |
| P1-07 | Guest users can later convert to accounts | Int | - |

#### P2 - Medium (Target 80% coverage)

| ID | Scenario | Level | ASR |
|----|----------|-------|-----|
| P2-01 | Leaderboard displays correct rankings | Int | ASR-07 |
| P2-02 | Leaderboard updates within 2 seconds | Int | ASR-07 |
| P2-03 | User can view skill progress history | Int | - |
| P2-04 | Analytics dashboard shows accurate metrics | Int | - |
| P2-05 | Skill recommendations are personalized | Unit | - |

---

## 5. Non-Functional Requirements Testing

### 5.1 NFR Testing Matrix

| NFR Category | Test Approach | Tools | Threshold |
|--------------|---------------|-------|-----------|
| Performance | k6 load testing | k6, Lighthouse | p95 < 500ms, TTI < 3s |
| Security | Playwright E2E + npm audit | Playwright, npm audit | Zero critical/high vulnerabilities |
| Reliability | Playwright error handling | Playwright | 99.9% uptime, graceful degradation |
| Maintainability | CI coverage + jscpd | Jest, jscpd | 80% coverage, <5% duplication |

### 5.2 Performance Testing Strategy

**Tool Selection: k6 for load testing** (NOT Playwright for performance)

```javascript
// Recommended k6 thresholds for PuzzleTrainer
export const options = {
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests under 500ms
    http_req_failed: ['rate<0.01'],   // Error rate under 1%
  },
};
```

**Performance NFR Scenarios:**

| Scenario | Threshold | Test |
|----------|-----------|------|
| Training drill response | < 100ms | k6 API test |
| Dashboard load | < 2s TTI | Lighthouse CI |
| Assessment completion | < 3s processing | k6 API test |
| Leaderboard update | < 2s propagation | k6 + WebSocket test |

**Performance NFR Status:**
- [ ] CONCERNS - Load testing infrastructure not yet defined
- [ ] Baseline metrics need to be established
- [ ] k6 scripts need to be created during Epic 1 implementation

### 5.3 Security Testing Strategy

**Automated Security Tests (Playwright E2E):**

| Test | Validation |
|------|------------|
| Auth route protection | Unauthenticated users redirected to login |
| JWT token expiry | Expired tokens trigger re-authentication |
| RBAC enforcement | Users cannot access other users' data |
| XSS prevention | User input sanitized in all display contexts |
| CSRF protection | State-changing requests require valid tokens |

**Security NFR Status:**
- [ ] CONCERNS - OWASP testing approach needs clarification
- [ ] Penetration testing scope TBD
- [ ] Secret management validation needed

### 5.4 Reliability Testing Strategy

**Resilience Tests (Playwright E2E):**

| Test | Validation |
|------|------------|
| API 500 error handling | User sees friendly error message + retry option |
| Network disconnection | Offline mode activates, data preserved |
| Network reconnection | Data syncs automatically, no data loss |
| Service degradation | Graceful fallbacks for non-critical features |

**Reliability NFR Status:**
- [ ] PASS - Architecture supports offline mode via PWA
- [ ] CONCERNS - Circuit breaker pattern not yet implemented
- [ ] Health check endpoints need to be added

### 5.5 Maintainability Testing Strategy

**CI-Based Quality Gates:**

| Metric | Threshold | Tool |
|--------|-----------|------|
| Test coverage | >= 80% | Jest/Vitest + coverage report |
| Code duplication | < 5% | jscpd |
| Type safety | Zero any types in new code | TypeScript strict mode |
| Vulnerability scan | Zero critical/high | npm audit |

**Maintainability NFR Status:**
- [ ] CONCERNS - Coverage baseline not established
- [ ] CI pipeline needs quality gate configuration

---

## 6. Test Data Strategy

### 6.1 Factory Functions

All test data should be created via factory functions with the following pattern:

```typescript
// Example factory pattern
export function createUser(overrides?: Partial<User>): User {
  return {
    id: faker.string.uuid(),
    email: faker.internet.email(),
    name: faker.person.fullName(),
    level: 1,
    xp: 0,
    createdAt: new Date(),
    ...overrides,
  };
}

export function createTrainingSession(overrides?: Partial<TrainingSession>): TrainingSession {
  return {
    id: faker.string.uuid(),
    userId: faker.string.uuid(),
    skillId: 'pattern-recognition',
    startedAt: new Date(),
    completedAt: null,
    score: 0,
    roundsCompleted: 0,
    ...overrides,
  };
}
```

### 6.2 Required Factories

| Entity | Factory Function | Key Overrides |
|--------|------------------|---------------|
| User | `createUser()` | level, xp, streakDays |
| Skill | `createSkill()` | category, currentLevel |
| TrainingSession | `createTrainingSession()` | skillId, score |
| Exercise | `createExercise()` | type, difficulty |
| Achievement | `createAchievement()` | criteria, unlockedAt |
| AssessmentResult | `createAssessmentResult()` | skillScores |

### 6.3 Test Data Isolation

- Use unique IDs (faker.string.uuid()) for all entities
- Clean up created data via fixture teardown
- Never use hardcoded IDs or emails
- Support parallel test execution with isolated data

---

## 7. Test Environment Strategy

### 7.1 Environment Configuration

| Environment | Purpose | Database | Auth |
|-------------|---------|----------|------|
| Local | Developer testing | SQLite in-memory | Mock |
| CI | Automated testing | PostgreSQL container | Mock |
| Staging | E2E validation | PostgreSQL (isolated) | Real (test accounts) |
| Production | Smoke tests only | Read-only access | Service account |

### 7.2 Test Database Strategy

**Unit Tests:** No database (pure functions)
**Integration Tests:** In-memory SQLite or Docker PostgreSQL
**E2E Tests:** Docker PostgreSQL with test seed data

### 7.3 CI Pipeline Integration

```yaml
# Recommended CI stages
stages:
  - lint-and-type-check
  - unit-tests (parallel)
  - integration-tests (requires database container)
  - e2e-tests (requires full environment)
  - security-scan
  - coverage-report
```

---

## 8. Risk Assessment Summary

### 8.1 Testing Risk Register

| Risk ID | Description | Probability | Impact | Score | Mitigation |
|---------|-------------|-------------|--------|-------|------------|
| TR-01 | Timer-based tests flaky | 3 | 2 | 6 | Use fake timers exclusively |
| TR-02 | Random exercise generation non-deterministic | 2 | 3 | 6 | Seed all RNGs |
| TR-03 | WebSocket tests unreliable | 2 | 2 | 4 | Mock WebSocket, test separately |
| TR-04 | Offline tests environment-dependent | 2 | 2 | 4 | Use Playwright offline simulation |
| TR-05 | Performance baselines undefined | 3 | 3 | 9 | Establish baselines in Epic 1 |

### 8.2 Open Questions (Require Clarification)

| Question | Impact | Owner |
|----------|--------|-------|
| What OAuth providers will be supported? | Auth testing scope | Architect |
| What is the performance baseline for training drills? | Performance thresholds | TEA + Dev |
| Will there be external API integrations? | Contract testing scope | Architect |
| What is the data retention policy? | Test data cleanup | PM |

---

## 9. Implementation Recommendations

### 9.1 Epic 1 Testing Focus

When implementing Epic 1 (Foundation & Infrastructure), prioritize:

1. **Establish test infrastructure** - Jest/Vitest config, factory functions, database fixtures
2. **Create auth integration tests** - Session management, route protection
3. **Define performance baselines** - Measure current state, set thresholds
4. **Add health check endpoint** - `/api/health` for CI validation

### 9.2 Test File Organization

```
tests/
├── unit/
│   ├── skills/           # Skill calculation tests
│   ├── progression/      # XP, level, streak tests
│   └── exercises/        # Exercise logic tests
├── integration/
│   ├── api/              # API endpoint tests
│   ├── auth/             # Authentication tests
│   └── database/         # Repository tests
├── e2e/
│   ├── onboarding/       # First-time user flows
│   ├── training/         # Training session flows
│   └── assessment/       # Assessment flows
├── fixtures/
│   ├── factories.ts      # Entity factories
│   └── database.ts       # Database fixtures
└── support/
    ├── helpers.ts        # Test utilities
    └── mocks/            # Mock implementations
```

### 9.3 Definition of Done for Tests

Every test must meet these criteria:

- [ ] No hard waits (use `waitForResponse`, element state)
- [ ] No conditionals (tests execute same path every run)
- [ ] < 300 lines (split large tests)
- [ ] < 90 seconds execution (optimize with API setup)
- [ ] Self-cleaning (fixture teardown)
- [ ] Explicit assertions (no hidden assertions in helpers)
- [ ] Unique data (faker for all generated values)
- [ ] Parallel-safe (no shared state)

---

## 10. Gate Decision Preparation

### 10.1 Current Status

| Category | Status | Notes |
|----------|--------|-------|
| Security | CONCERNS | Auth flow defined but implementation pending |
| Performance | CONCERNS | Baselines not established, k6 not configured |
| Reliability | CONCERNS | Offline architecture planned, needs validation |
| Maintainability | CONCERNS | Coverage targets set, CI gates not configured |

### 10.2 Pre-Implementation Readiness

Before starting Epic 1 implementation:

- [ ] Factory functions for User, Skill, TrainingSession created
- [ ] Test database configuration (SQLite in-memory) verified
- [ ] CI pipeline with test stages configured
- [ ] Performance baseline measurement plan documented
- [ ] Security test checklist reviewed

### 10.3 Traceability Requirements

Each epic's test design document must include:

1. **Acceptance Criteria → Test Mapping**: Every AC maps to at least one test
2. **Test ID Format**: `{EPIC}.{STORY}-{LEVEL}-{SEQ}` (e.g., `1.3-UNIT-001`)
3. **Coverage Report**: Generated and stored in CI artifacts
4. **Risk Assessment**: Epic-specific risks identified and mitigated

---

## Appendix A: Tool Recommendations

| Purpose | Tool | Rationale |
|---------|------|-----------|
| Unit Testing | Vitest | Fast, TypeScript-native, Jest-compatible |
| Integration Testing | Vitest + Supertest | API testing, database integration |
| E2E Testing | Playwright | Cross-browser, mobile, network mocking |
| Component Testing | Playwright CT or Storybook | Isolated UI component testing |
| Load Testing | k6 | Industry standard, scriptable, CI-friendly |
| Coverage | Vitest coverage (c8) | Built-in, fast |
| Accessibility | axe-playwright | Automated a11y validation |

## Appendix B: Related Documents

- PRD: `docs/prd.md`
- Architecture: `docs/architecture.md`
- UX Design: `docs/ux-design-specification.md`
- Epics: `docs/epics.md`

---

_This System-Level Test Design was generated by TEA (Test Architect) as part of the BMad Method Phase 3 implementation readiness workflow. All recommendations are based on risk-based testing principles with probability × impact scoring._
