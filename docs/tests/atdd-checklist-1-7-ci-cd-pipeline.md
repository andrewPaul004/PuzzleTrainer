# ATDD Checklist - Epic 1, Story 1.7: CI/CD Pipeline Setup

**Date:** 2025-12-24
**Author:** Claude Sonnet 4.5 (TEA Agent)
**Primary Test Level:** E2E Infrastructure Validation

---

## Story Summary

This story establishes automated testing and deployment infrastructure to ensure code quality and reliable deployments.

**As a** developer
**I want** automated testing and deployment on every push
**So that** code quality is maintained and deployments are reliable

---

## Acceptance Criteria

1. **AC1:** Running the CI pipeline executes `npm run lint` (ESLint) and fails build if linting errors exist
2. **AC2:** Running the CI pipeline executes `npm run type-check` (TypeScript) and fails build if type errors exist
3. **AC3:** Running the CI pipeline executes `npm run test` (Vitest unit tests) and fails build if tests fail
4. **AC4:** Running the CI pipeline executes `npm run test:e2e` (Playwright E2E tests) and fails build if tests fail
5. **AC5:** On pushes to `main` branch, the pipeline automatically deploys to Vercel production environment
6. **AC6:** On pull requests, the pipeline deploys to Vercel preview environment and comments the preview URL on the PR
7. **AC7:** Build fails immediately if any CI check (lint, type-check, test, e2e) fails
8. **AC8:** Vercel deployment includes all required environment variables for Supabase integration

---

## Failing Tests Created (RED Phase)

### E2E Tests (26 tests - 22 failing, 4 passing)

**File:** `tests/e2e/11-ci-cd-pipeline.spec.ts` (402 lines)

#### AC1: GitHub Actions CI workflow executes lint check (3 tests)

- ✅ **Test:** should have GitHub Actions CI workflow file
  - **Status:** RED - ENOENT: no such file or directory `.github/workflows/ci.yml`
  - **Verifies:** CI workflow file exists at expected path

- ✅ **Test:** should configure lint step in CI workflow
  - **Status:** RED - ENOENT: no such file or directory `.github/workflows/ci.yml`
  - **Verifies:** Workflow contains `npm run lint` step

- ✅ **Test:** should fail CI build if linting errors exist
  - **Status:** RED - ENOENT: no such file or directory `.github/workflows/ci.yml`
  - **Verifies:** Lint step configured to fail build on error (default behavior)

#### AC2: GitHub Actions CI workflow executes type-check (2 tests)

- ✅ **Test:** should configure type-check step in CI workflow
  - **Status:** RED - ENOENT: no such file or directory `.github/workflows/ci.yml`
  - **Verifies:** Workflow contains `npm run type-check` step

- ✅ **Test:** should fail CI build if type errors exist
  - **Status:** RED - ENOENT: no such file or directory `.github/workflows/ci.yml`
  - **Verifies:** Type-check step configured to fail build on error

#### AC3: GitHub Actions CI workflow executes unit tests (2 tests)

- ✅ **Test:** should configure unit test step in CI workflow
  - **Status:** RED - ENOENT: no such file or directory `.github/workflows/ci.yml`
  - **Verifies:** Workflow contains `npm run test` step

- ✅ **Test:** should fail CI build if unit tests fail
  - **Status:** RED - ENOENT: no such file or directory `.github/workflows/ci.yml`
  - **Verifies:** Unit test step configured to fail build on error

#### AC4: GitHub Actions CI workflow executes E2E tests (3 tests)

- ✅ **Test:** should configure E2E test step in CI workflow
  - **Status:** RED - ENOENT: no such file or directory `.github/workflows/ci.yml`
  - **Verifies:** Workflow contains `npm run test:e2e` step

- ✅ **Test:** should install Playwright browsers in CI workflow
  - **Status:** RED - ENOENT: no such file or directory `.github/workflows/ci.yml`
  - **Verifies:** Workflow installs Playwright browsers with `playwright install --with-deps`

- ✅ **Test:** should fail CI build if E2E tests fail
  - **Status:** RED - ENOENT: no such file or directory `.github/workflows/ci.yml`
  - **Verifies:** E2E test step configured to fail build on error

#### AC5: Main branch push triggers production deployment (2 tests)

- ✅ **Test:** should configure workflow trigger on main branch push
  - **Status:** RED - ENOENT: no such file or directory `.github/workflows/ci.yml`
  - **Verifies:** Workflow triggers on push to main/master branch

- ✅ **Test:** should have deployment configuration for production
  - **Status:** RED - ENOENT: no such file or directory `.github/workflows/ci.yml` or `deploy.yml`
  - **Verifies:** Deployment step exists in CI or separate deploy workflow

#### AC6: Pull requests trigger preview deployment (2 tests)

- ✅ **Test:** should configure workflow trigger on pull requests
  - **Status:** RED - ENOENT: no such file or directory `.github/workflows/ci.yml`
  - **Verifies:** Workflow triggers on pull_request events

- ✅ **Test:** should have Vercel preview deployment configuration
  - **Status:** RED - ENOENT: no such file or directory with Vercel config
  - **Verifies:** Vercel deployment configured for previews

#### AC7: Build fails immediately if any check fails (2 tests)

- ✅ **Test:** should not have continue-on-error for critical steps
  - **Status:** RED - ENOENT: no such file or directory `.github/workflows/ci.yml`
  - **Verifies:** Critical steps don't have continue-on-error enabled

- ✅ **Test:** should use default fail-fast strategy
  - **Status:** RED - ENOENT: no such file or directory `.github/workflows/ci.yml`
  - **Verifies:** Workflow uses fail-fast strategy (default)

#### AC8: Vercel deployment includes required environment variables (2 tests)

- ✅ **Test:** should document Supabase environment variables in .env.example
  - **Status:** GREEN - PASSING (already exists)
  - **Verifies:** .env.example documents NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY

- ✅ **Test:** should reference environment variables in deployment workflow
  - **Status:** RED - ENOENT: no such file or directory with Vercel config
  - **Verifies:** Deployment workflow references Vercel configuration

#### Additional CI/CD Infrastructure Tests (6 tests)

- ✅ **Test:** should use Node.js 20.x in CI workflow
  - **Status:** RED - ENOENT: no such file or directory `.github/workflows/ci.yml`
  - **Verifies:** Workflow uses Node.js 20.x

- ✅ **Test:** should use npm ci for faster, deterministic installs
  - **Status:** RED - ENOENT: no such file or directory `.github/workflows/ci.yml`
  - **Verifies:** Workflow uses `npm ci` instead of `npm install`

- ✅ **Test:** should enable npm caching for faster CI runs
  - **Status:** RED - ENOENT: no such file or directory `.github/workflows/ci.yml`
  - **Verifies:** Workflow enables npm caching in setup-node action

- ✅ **Test:** should configure CI-specific settings for Playwright
  - **Status:** GREEN - PASSING (already configured in playwright.config.ts)
  - **Verifies:** Playwright config has CI-specific settings (workers: 1, retries: 2)

- ✅ **Test:** should include production build step in CI workflow
  - **Status:** RED - ENOENT: no such file or directory `.github/workflows/ci.yml`
  - **Verifies:** Workflow includes `npm run build` step

- ✅ **Test:** should use webpack mode for production builds in CI
  - **Status:** GREEN - PASSING (already configured in package.json)
  - **Verifies:** Build script uses NEXT_FORCE_WEBPACK=1 for Serwist compatibility

#### GitHub Repository Secrets Documentation (1 test)

- ✅ **Test:** should document required GitHub secrets in README or docs
  - **Status:** GREEN - PASSING (documented in CLAUDE.md)
  - **Verifies:** Documentation includes VERCEL_TOKEN secret requirements

#### Vercel Project Configuration (1 test)

- ✅ **Test:** should have Vercel configuration file or GitHub workflow integration
  - **Status:** RED - No vercel.json or workflow integration found
  - **Verifies:** Vercel configuration exists

---

## Data Factories Created

**No data factories required for this story.**

This story focuses on CI/CD infrastructure validation. Tests verify file existence and configuration content rather than dynamic data generation. All test data is static configuration content.

---

## Fixtures Created

**No custom fixtures required for this story.**

Tests use standard Playwright test infrastructure for file system operations. No test fixtures with auto-cleanup are needed as tests are read-only validation of configuration files.

---

## Mock Requirements

**No external service mocks required for this story.**

Tests validate CI/CD configuration files and GitHub Actions workflow structure. No runtime API calls or external service dependencies exist in these tests.

---

## Required data-testid Attributes

**No data-testid attributes required for this story.**

This story focuses on CI/CD pipeline infrastructure. Tests validate workflow configuration files (.yml) and project configuration (package.json, playwright.config.ts) rather than UI elements.

---

## Implementation Checklist

### Test Group 1: Create GitHub Actions CI Workflow File

**File:** `tests/e2e/11-ci-cd-pipeline.spec.ts` (AC1-AC4)

**Tasks to make these tests pass:**

- [ ] Create `.github/workflows/` directory structure
- [ ] Create `.github/workflows/ci.yml` file
- [ ] Add workflow name: "CI"
- [ ] Configure workflow triggers:
  - [ ] `on: push: branches: [main, master]`
  - [ ] `on: pull_request: branches: [main, master]`
- [ ] Define job: `test` running on `ubuntu-latest`
- [ ] Add step: Checkout code (`actions/checkout@v4`)
- [ ] Add step: Setup Node.js 20.x with npm caching (`actions/setup-node@v4`)
- [ ] Add step: Install dependencies (`npm ci`)
- [ ] Add step: Run lint (`npm run lint`)
- [ ] Add step: Run type-check (`npm run type-check`)
- [ ] Add step: Run unit tests (`npm run test`)
- [ ] Add step: Install Playwright browsers (`npx playwright install --with-deps`)
- [ ] Add step: Run E2E tests (`npm run test:e2e`)
- [ ] Add step: Run production build (`npm run build`)
- [ ] Run tests: `npm run test:e2e -- 11-ci-cd-pipeline.spec.ts -g "AC1|AC2|AC3|AC4|Additional CI/CD Infrastructure"`
- [ ] ✅ Tests pass (green phase)

**Estimated Effort:** 2 hours

---

### Test Group 2: Add Vercel Deployment Configuration

**File:** `tests/e2e/11-ci-cd-pipeline.spec.ts` (AC5-AC6)

**Tasks to make these tests pass:**

- [ ] Option A: Integrate deployment in `.github/workflows/ci.yml` OR
- [ ] Option B: Create separate `.github/workflows/deploy.yml` file
- [ ] Add Vercel CLI installation step
- [ ] Add Vercel authentication using `VERCEL_TOKEN` secret
- [ ] Configure production deployment:
  - [ ] Trigger on push to main branch (after CI passes)
  - [ ] Use `vercel --prod` command
- [ ] Configure preview deployment:
  - [ ] Trigger on pull requests
  - [ ] Use `vercel` command (no --prod flag)
  - [ ] Add step to comment preview URL on PR
- [ ] Set up conditional deployment (only after CI checks pass)
- [ ] Run tests: `npm run test:e2e -- 11-ci-cd-pipeline.spec.ts -g "AC5|AC6"`
- [ ] ✅ Tests pass (green phase)

**Estimated Effort:** 2 hours

---

### Test Group 3: Configure Fail-Fast Strategy

**File:** `tests/e2e/11-ci-cd-pipeline.spec.ts` (AC7)

**Tasks to make these tests pass:**

- [ ] Verify no `continue-on-error: true` on critical steps (lint, type-check, test, e2e, build)
- [ ] Ensure default `fail-fast: true` behavior (default in GitHub Actions)
- [ ] Test workflow: Introduce a linting error and verify build fails
- [ ] Test workflow: Fix linting error and verify build continues
- [ ] Run tests: `npm run test:e2e -- 11-ci-cd-pipeline.spec.ts -g "AC7"`
- [ ] ✅ Tests pass (green phase)

**Estimated Effort:** 1 hour

---

### Test Group 4: Vercel Project Configuration

**File:** `tests/e2e/11-ci-cd-pipeline.spec.ts` (AC8)

**Tasks to make these tests pass:**

- [ ] Create Vercel project at vercel.com (if not already created)
- [ ] Link local project to Vercel using `vercel link` (generates .vercel folder)
- [ ] Add GitHub repository secrets:
  - [ ] `VERCEL_TOKEN` - Vercel authentication token
  - [ ] `VERCEL_ORG_ID` - Vercel organization ID (from .vercel/project.json)
  - [ ] `VERCEL_PROJECT_ID` - Vercel project ID (from .vercel/project.json)
- [ ] Configure Vercel project environment variables (in Vercel dashboard):
  - [ ] `NEXT_PUBLIC_SUPABASE_URL` (Preview + Production)
  - [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Preview + Production)
  - [ ] `SUPABASE_SERVICE_ROLE_KEY` (Production only)
- [ ] Verify environment variables accessible in deployments
- [ ] Run tests: `npm run test:e2e -- 11-ci-cd-pipeline.spec.ts -g "AC8|Vercel Project Configuration"`
- [ ] ✅ Tests pass (green phase)

**Estimated Effort:** 1.5 hours

---

### Test Group 5: Documentation and Testing

**File:** `tests/e2e/11-ci-cd-pipeline.spec.ts` (All)

**Tasks to make these tests pass:**

- [ ] Update README.md:
  - [ ] Add GitHub Actions CI status badge
  - [ ] Document CI/CD workflow (what runs when)
  - [ ] Document deployment process (main = production, PRs = preview)
  - [ ] Document how to run checks locally before pushing
  - [ ] Add troubleshooting section for common CI failures
- [ ] Document GitHub secrets setup process
- [ ] Create test PR to verify:
  - [ ] CI workflow runs all checks
  - [ ] Vercel preview deployment succeeds
  - [ ] Preview URL commented on PR
- [ ] Merge test PR to main:
  - [ ] Verify production deployment succeeds
  - [ ] Test deployed app functionality
- [ ] Run full test suite: `npm run test:e2e -- 11-ci-cd-pipeline.spec.ts`
- [ ] ✅ All 26 tests pass (green phase)

**Estimated Effort:** 2 hours

---

## Running Tests

```bash
# Run all failing tests for this story
npm run test:e2e -- 11-ci-cd-pipeline.spec.ts

# Run specific test group
npm run test:e2e -- 11-ci-cd-pipeline.spec.ts -g "AC1"

# Run tests in headed mode (see browser - not applicable for file validation tests)
npm run test:e2e -- 11-ci-cd-pipeline.spec.ts --headed

# Debug specific test
npm run test:e2e -- 11-ci-cd-pipeline.spec.ts --debug -g "should have GitHub Actions CI workflow file"

# Run tests with full output
npm run test:e2e -- 11-ci-cd-pipeline.spec.ts --reporter=list
```

---

## Red-Green-Refactor Workflow

### RED Phase (Complete) ✅

**TEA Agent Responsibilities:**

- ✅ All tests written and failing (22 of 26 tests failing as expected)
- ✅ Fixtures and factories created (N/A for infrastructure tests)
- ✅ Mock requirements documented (N/A for infrastructure tests)
- ✅ data-testid requirements listed (N/A for infrastructure tests)
- ✅ Implementation checklist created

**Verification:**

- All tests run and fail as expected
- Failure messages are clear: "ENOENT: no such file or directory `.github/workflows/ci.yml`"
- Tests fail due to missing implementation (CI workflow files don't exist yet)
- 4 tests already passing (existing configuration in package.json, playwright.config.ts, .env.example, CLAUDE.md)

**Test Execution Evidence:**
```
Running 26 tests using 4 workers
  22 failed
  4 passed (25.1s)
```

---

### GREEN Phase (DEV Team - Next Steps)

**DEV Agent Responsibilities:**

1. **Pick one failing test** from implementation checklist (start with Test Group 1)
2. **Read the test** to understand expected configuration
3. **Implement minimal configuration** to make that specific test pass
4. **Run the test** to verify it now passes (green)
5. **Check off the task** in implementation checklist
6. **Move to next test** and repeat

**Key Principles:**

- One test group at a time (don't try to fix all at once)
- Start with Test Group 1 (GitHub Actions CI workflow) - foundation for all other tests
- Follow test expectations exactly (workflow structure, step names, commands)
- Run tests frequently for immediate feedback
- Use implementation checklist as roadmap

**Progress Tracking:**

- Check off tasks as you complete them
- Share progress in daily standup
- Mark story as IN PROGRESS in `docs/sprint-artifacts/1-7-ci-cd-pipeline-setup.md`

**Recommended Implementation Order:**

1. **Test Group 1** - Create GitHub Actions CI workflow (foundation)
2. **Test Group 3** - Configure fail-fast strategy (verify CI workflow works correctly)
3. **Test Group 2** - Add Vercel deployment configuration (requires external setup)
4. **Test Group 4** - Vercel project configuration (external Vercel dashboard setup)
5. **Test Group 5** - Documentation and end-to-end testing (verification)

---

### REFACTOR Phase (DEV Team - After All Tests Pass)

**DEV Agent Responsibilities:**

1. **Verify all tests pass** (26/26 tests green)
2. **Review workflow configuration** for clarity and maintainability
3. **Optimize CI performance**:
   - Verify npm caching enabled
   - Consider parallel job execution if appropriate
   - Review timeout values
4. **Ensure documentation is complete** (README.md, troubleshooting guide)
5. **Test actual CI/CD flow**:
   - Create test PR and verify preview deployment
   - Merge to main and verify production deployment
6. **Update documentation** if workflow structure changes

**Key Principles:**

- Tests provide safety net (refactor workflow with confidence)
- Make small configuration changes (easier to debug if tests fail)
- Run tests after each change
- Don't change test behavior (only implementation/configuration)

**Completion:**

- All 26 tests pass
- CI workflow runs successfully on GitHub
- Preview deployments work for PRs
- Production deployments work for main branch
- Documentation is complete and accurate
- Ready for code review and story approval

---

## Next Steps

1. **Review this checklist** with team in standup or planning
2. **Run failing tests** to confirm RED phase: `npm run test:e2e -- 11-ci-cd-pipeline.spec.ts`
3. **Begin implementation** using implementation checklist as guide (start with Test Group 1)
4. **Work one test group at a time** (red → green for each group)
5. **Share progress** in daily standup
6. **When all tests pass**, refactor configuration for quality and performance
7. **When refactoring complete**, update story status to "review" in story markdown

---

## Knowledge Base References Applied

This ATDD workflow consulted the following knowledge fragments:

- **test-quality.md** - Test design principles (deterministic tests, isolated validation, explicit assertions)
- **test-levels-framework.md** - Test level selection framework (E2E for infrastructure validation)
- **fixture-architecture.md** - Not applicable (no fixtures needed for file validation tests)
- **data-factories.md** - Not applicable (no dynamic data needed for configuration validation)
- **network-first.md** - Not applicable (no network calls in infrastructure tests)
- **component-tdd.md** - Not applicable (no UI components in this story)

See `.bmad/bmm/testarch/knowledge/tea-index.csv` for complete knowledge fragment mapping.

---

## Test Execution Evidence

### Initial Test Run (RED Phase Verification)

**Command:** `npm run test:e2e -- 11-ci-cd-pipeline.spec.ts`

**Results:**

```
Running 26 tests using 4 workers

22 failed
  [chromium] › AC1: GitHub Actions CI workflow executes lint check › should have GitHub Actions CI workflow file
    Error: expect(received).toBeTruthy()
    Received: false

  [chromium] › AC1: GitHub Actions CI workflow executes lint check › should configure lint step in CI workflow
    Error: ENOENT: no such file or directory, open '.github/workflows/ci.yml'

  [chromium] › AC1: GitHub Actions CI workflow executes lint check › should fail CI build if linting errors exist
    Error: ENOENT: no such file or directory, open '.github/workflows/ci.yml'

  [chromium] › AC2: GitHub Actions CI workflow executes type-check › should configure type-check step in CI workflow
    Error: ENOENT: no such file or directory, open '.github/workflows/ci.yml'

  [chromium] › AC2: GitHub Actions CI workflow executes type-check › should fail CI build if type errors exist
    Error: ENOENT: no such file or directory, open '.github/workflows/ci.yml'

  [chromium] › AC3: GitHub Actions CI workflow executes unit tests › should configure unit test step in CI workflow
    Error: ENOENT: no such file or directory, open '.github/workflows/ci.yml'

  [chromium] › AC3: GitHub Actions CI workflow executes unit tests › should fail CI build if unit tests fail
    Error: ENOENT: no such file or directory, open '.github/workflows/ci.yml'

  [chromium] › AC4: GitHub Actions CI workflow executes E2E tests › should configure E2E test step in CI workflow
    Error: ENOENT: no such file or directory, open '.github/workflows/ci.yml'

  [chromium] › AC4: GitHub Actions CI workflow executes E2E tests › should install Playwright browsers in CI workflow
    Error: ENOENT: no such file or directory, open '.github/workflows/ci.yml'

  [chromium] › AC4: GitHub Actions CI workflow executes E2E tests › should fail CI build if E2E tests fail
    Error: ENOENT: no such file or directory, open '.github/workflows/ci.yml'

  [chromium] › AC5: Main branch push triggers production deployment › should configure workflow trigger on main branch push
    Error: ENOENT: no such file or directory, open '.github/workflows/ci.yml'

  [chromium] › AC5: Main branch push triggers production deployment › should have deployment configuration for production
    Error: ENOENT: no such file or directory, open '.github/workflows/ci.yml' or 'deploy.yml'

  [chromium] › AC6: Pull requests trigger preview deployment › should configure workflow trigger on pull requests
    Error: ENOENT: no such file or directory, open '.github/workflows/ci.yml'

  [chromium] › AC6: Pull requests trigger preview deployment › should have Vercel preview deployment configuration
    Error: ENOENT: no such file or directory with Vercel config

  [chromium] › AC7: Build fails immediately if any check fails › should not have continue-on-error for critical steps
    Error: ENOENT: no such file or directory, open '.github/workflows/ci.yml'

  [chromium] › AC7: Build fails immediately if any check fails › should use default fail-fast strategy
    Error: ENOENT: no such file or directory, open '.github/workflows/ci.yml'

  [chromium] › AC8: Vercel deployment includes required environment variables › should reference environment variables in deployment workflow
    Error: ENOENT: no such file or directory with Vercel config

  [chromium] › Additional CI/CD Infrastructure Tests › should use Node.js 20.x in CI workflow
    Error: ENOENT: no such file or directory, open '.github/workflows/ci.yml'

  [chromium] › Additional CI/CD Infrastructure Tests › should use npm ci for faster, deterministic installs
    Error: ENOENT: no such file or directory, open '.github/workflows/ci.yml'

  [chromium] › Additional CI/CD Infrastructure Tests › should enable npm caching for faster CI runs
    Error: ENOENT: no such file or directory, open '.github/workflows/ci.yml'

  [chromium] › Additional CI/CD Infrastructure Tests › should include production build step in CI workflow
    Error: ENOENT: no such file or directory, open '.github/workflows/ci.yml'

  [chromium] › Vercel Project Configuration › should have Vercel configuration file or GitHub workflow integration
    Error: No vercel.json or workflow integration found

4 passed (25.1s)
  [chromium] › AC8: Vercel deployment includes required environment variables › should document Supabase environment variables in .env.example
    PASS - .env.example already documents required variables

  [chromium] › Additional CI/CD Infrastructure Tests › should configure CI-specific settings for Playwright
    PASS - playwright.config.ts already configured with CI settings

  [chromium] › Additional CI/CD Infrastructure Tests › should use webpack mode for production builds in CI
    PASS - package.json build script uses NEXT_FORCE_WEBPACK=1

  [chromium] › GitHub Repository Secrets Documentation › should document required GitHub secrets in README or docs
    PASS - CLAUDE.md documents VERCEL_TOKEN
```

**Summary:**

- Total tests: 26
- Passing: 4 (expected - existing configuration)
- Failing: 22 (expected - missing CI/CD implementation)
- Status: ✅ RED phase verified

**Expected Failure Messages:**

All failing tests show clear, actionable errors:
- Primary failure: `ENOENT: no such file or directory, open '.github/workflows/ci.yml'`
- This indicates missing GitHub Actions workflow files
- Failures are due to missing implementation, not test bugs

**Passing Tests Indicate:**
- `.env.example` already documents required Supabase environment variables (AC8 partial)
- `playwright.config.ts` already has CI-specific configuration (workers: 1, retries: 2)
- `package.json` build script already uses webpack mode for Serwist compatibility
- `CLAUDE.md` already documents GitHub secrets requirements

---

## Notes

### Special Considerations for This Story

- **External Dependencies**: This story requires:
  - GitHub repository (already exists)
  - Vercel account and project setup (requires manual creation)
  - GitHub repository secrets configuration (requires manual setup in GitHub settings)

- **Manual Setup Required**:
  1. Create Vercel project at vercel.com
  2. Run `vercel link` locally to generate .vercel folder
  3. Add GitHub secrets: VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID
  4. Configure Vercel project environment variables in Vercel dashboard

- **Testing CI/CD Workflow**:
  - Initial tests validate configuration file structure
  - Full validation requires pushing to GitHub and observing workflow execution
  - Create test PR to verify preview deployment
  - Merge to main to verify production deployment

- **Build Configuration Note**:
  - Build script must use `NEXT_FORCE_WEBPACK=1` for Serwist compatibility
  - This is already configured in package.json (test passing)
  - CI workflow must use same build command

- **Environment Variables**:
  - Supabase variables documented in .env.example (test passing)
  - Actual Supabase credentials not yet available (Epic 2 dependency)
  - Vercel project can be configured with placeholder values for now
  - Update with real Supabase credentials when Epic 2 is implemented

### Implementation Tips

1. **Start with GitHub Actions CI workflow** (Test Group 1) - this is the foundation
2. **Use GitHub Actions Marketplace** for actions: `actions/checkout@v4`, `actions/setup-node@v4`
3. **Reference existing project configuration**: See playwright.config.ts for CI settings example
4. **Vercel CLI documentation**: https://vercel.com/docs/cli for deployment commands
5. **Test locally first**: Run all scripts (`npm run lint`, `npm run type-check`, etc.) locally before pushing
6. **Incremental verification**: Push workflow changes to a test branch and verify in GitHub Actions UI

---

## Contact

**Questions or Issues?**

- Ask in team standup
- Reference story markdown: `docs/sprint-artifacts/1-7-ci-cd-pipeline-setup.md`
- Consult architecture: `docs/architecture.md` (CI/CD Pipeline section)
- GitHub Actions docs: https://docs.github.com/en/actions
- Vercel CLI docs: https://vercel.com/docs/cli
- Playwright CI docs: https://playwright.dev/docs/ci

---

**Generated by BMad TEA Agent** - 2025-12-24
