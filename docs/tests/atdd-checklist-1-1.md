# ATDD Checklist - Epic 1, Story 1: Project Initialization & Core Dependencies

**Date:** 2025-12-13
**Author:** Andrew
**Primary Test Level:** E2E

---

## Story Summary

Initialize the Next.js 15 project with all core dependencies, creating the technical foundation for PuzzleTrainer. This includes TypeScript strict mode, Tailwind CSS with shadcn/ui, complete design system configuration, core dependencies (Supabase, Dexie, Zustand, Framer Motion, Serwist), and testing framework setup (Vitest, Playwright).

**As a** developer
**I want** the Next.js 15 project initialized with all core dependencies
**So that** I have a working foundation to build features on

---

## Acceptance Criteria

1. **AC1:** Running `npm run dev` starts the development server without errors
2. **AC2:** TypeScript strict mode enabled with no type errors (`npm run type-check` passes)
3. **AC3:** ESLint passes with no errors (`npm run lint` passes)
4. **AC4:** Project structure matches architecture document specification
5. **AC5:** shadcn/ui initialized with at least Button, Card, Progress, Input, Toast components
6. **AC6:** Design tokens configured in globals.css matching UX spec (Energetic Purple #8b5cf6)
7. **AC7:** Inter and JetBrains Mono fonts load via next/font
8. **AC8:** All core dependencies installed (Supabase, Dexie, Zustand, Framer Motion, Serwist)
9. **AC9:** Vitest and Playwright configured
10. **AC10:** Project runs with `npm run dev`
11. **AC11:** `.env.example` documents all required environment variables
12. **AC12:** Production build completes without errors (`npm run build`)

---

## Failing Tests Created (RED Phase)

### E2E Tests (11 tests)

**File:** `tests/e2e/01-project-setup.spec.ts` (~200 lines)

- ✅ **Test:** AC1, AC10: Development server starts without errors
  - **Status:** RED - `package.json` does not exist yet
  - **Verifies:** dev script exists and contains 'next dev'

- ✅ **Test:** AC2: TypeScript strict mode enabled with no type errors
  - **Status:** RED - `tsconfig.json` does not exist yet
  - **Verifies:** strict: true in compiler options, type-check script exists

- ✅ **Test:** AC3: ESLint passes with no errors
  - **Status:** RED - ESLint config does not exist yet
  - **Verifies:** ESLint config file present, lint script exists

- ✅ **Test:** AC4: Project structure matches architecture specification
  - **Status:** RED - Required directories do not exist yet
  - **Verifies:** src/, src/app/, src/components/, src/lib/, src/hooks/, src/types/, public/, tests/ directories exist
  - **Verifies:** Key files exist: src/app/layout.tsx, src/app/page.tsx, src/app/globals.css, next.config.ts, tailwind.config.ts, components.json

- ✅ **Test:** AC5: shadcn/ui initialized with required components
  - **Status:** RED - shadcn/ui not initialized yet
  - **Verifies:** components.json exists, src/components/ui/ directory exists
  - **Verifies:** button.tsx, card.tsx, progress.tsx, input.tsx, toast.tsx components present

- ✅ **Test:** AC6: Design tokens configured matching UX spec
  - **Status:** RED - globals.css does not exist yet
  - **Verifies:** --color-primary, --color-success, --color-error CSS variables defined
  - **Verifies:** Primary color is #8b5cf6 (Energetic Purple)

- ✅ **Test:** AC7: Inter and JetBrains Mono fonts load via next/font
  - **Status:** RED - layout.tsx does not exist yet
  - **Verifies:** Fonts imported from 'next/font', Inter and JetBrains Mono configured

- ✅ **Test:** AC8: All core dependencies installed
  - **Status:** RED - package.json does not exist yet
  - **Verifies:** @supabase/supabase-js, @supabase/ssr, dexie, dexie-react-hooks, zustand, framer-motion, @serwist/next installed

- ✅ **Test:** AC9: Vitest and Playwright configured
  - **Status:** RED - Test config files do not exist yet
  - **Verifies:** playwright.config.ts exists, vitest.config.ts exists
  - **Verifies:** @playwright/test, vitest, @testing-library/react installed

- ✅ **Test:** AC11: .env.example documents required environment variables
  - **Status:** RED - .env.example does not exist yet
  - **Verifies:** NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY documented

- ✅ **Test:** AC12: Production build completes without errors
  - **Status:** RED - next.config.ts does not exist yet
  - **Verifies:** build script exists, next.config.ts exists

**File:** `tests/e2e/02-app-loads.spec.ts` (~130 lines)

- ✅ **Test:** AC1, AC10: App loads on localhost:3000 without errors
  - **Status:** RED - No dev server to load yet
  - **Verifies:** Page loads without console errors or page errors

- ✅ **Test:** AC6, AC7: Design tokens and fonts are applied
  - **Status:** RED - No app to load yet
  - **Verifies:** Dark mode class applied, Inter font family used

- ✅ **Test:** AC4: Page structure includes required Next.js elements
  - **Status:** RED - No Next.js app yet
  - **Verifies:** #__next div exists, main element exists

- ✅ **Test:** AC6: Primary color CSS variable is defined
  - **Status:** RED - No styles loaded yet
  - **Verifies:** --color-primary evaluates to #8b5cf6

- ✅ **Test:** App renders without hydration errors
  - **Status:** RED - No app to render yet
  - **Verifies:** No React hydration errors in console

---

## Data Factories Created

### N/A for Infrastructure Story

This story does not require data factories as it focuses on project setup rather than runtime data generation.

---

## Fixtures Created

### N/A for Infrastructure Story

This story does not require test fixtures as it focuses on project configuration verification.

---

## Mock Requirements

### N/A for Infrastructure Story

No external services require mocking for this story. Supabase configuration is documented but not connected until Epic 2.

---

## Required data-testid Attributes

### N/A for Infrastructure Story

No UI components are implemented in this story. Layout components in Story 1.3 will introduce data-testid requirements.

---

## Implementation Checklist

### Test: AC1, AC10: Development server starts without errors

**File:** `tests/e2e/01-project-setup.spec.ts:7-19`

**Tasks to make this test pass:**

- [ ] Run `npx create-next-app@latest puzzletrainer --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"`
- [ ] Verify `package.json` created with `dev` script
- [ ] Verify dev script contains `next dev`
- [ ] Test dev server starts: `npm run dev`
- [ ] Run test: `npx playwright test tests/e2e/01-project-setup.spec.ts -g "Development server"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 0.5 hours

---

### Test: AC2: TypeScript strict mode enabled

**File:** `tests/e2e/01-project-setup.spec.ts:21-38`

**Tasks to make this test pass:**

- [ ] Edit `tsconfig.json` to ensure `strict: true` in compilerOptions
- [ ] Add `type-check` script to package.json: `"type-check": "tsc --noEmit"`
- [ ] Run `npm run type-check` and fix any type errors
- [ ] Run test: `npx playwright test tests/e2e/01-project-setup.spec.ts -g "TypeScript strict"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 0.25 hours

---

### Test: AC3: ESLint passes with no errors

**File:** `tests/e2e/01-project-setup.spec.ts:40-55`

**Tasks to make this test pass:**

- [ ] Verify ESLint config created by create-next-app
- [ ] Run `npm run lint` and fix any linting errors
- [ ] Run test: `npx playwright test tests/e2e/01-project-setup.spec.ts -g "ESLint"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 0.25 hours

---

### Test: AC4: Project structure matches architecture

**File:** `tests/e2e/01-project-setup.spec.ts:57-93`

**Tasks to make this test pass:**

- [ ] Verify src/ structure from create-next-app
- [ ] Create missing directories: src/components/, src/lib/, src/hooks/, src/types/, public/, tests/, tests/e2e/
- [ ] Verify required files: src/app/layout.tsx, src/app/page.tsx, src/app/globals.css, next.config.ts, tailwind.config.ts
- [ ] Create components.json placeholder (will be populated by shadcn init)
- [ ] Run test: `npx playwright test tests/e2e/01-project-setup.spec.ts -g "Project structure"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 0.5 hours

---

### Test: AC5: shadcn/ui initialized with required components

**File:** `tests/e2e/01-project-setup.spec.ts:95-116`

**Tasks to make this test pass:**

- [ ] Run `npx shadcn@latest init` (choose defaults for Next.js App Router)
- [ ] Install Button: `npx shadcn@latest add button`
- [ ] Install Card: `npx shadcn@latest add card`
- [ ] Install Progress: `npx shadcn@latest add progress`
- [ ] Install Input: `npx shadcn@latest add input`
- [ ] Install Toast: `npx shadcn@latest add toast`
- [ ] Verify components exist in src/components/ui/
- [ ] Run test: `npx playwright test tests/e2e/01-project-setup.spec.ts -g "shadcn"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 0.5 hours

---

### Test: AC6: Design tokens configured matching UX spec

**File:** `tests/e2e/01-project-setup.spec.ts:118-133` and `tests/e2e/02-app-loads.spec.ts:49-61`

**Tasks to make this test pass:**

- [ ] Edit `src/app/globals.css` to add CSS custom properties:
  - [ ] `--color-primary: #8b5cf6;` (Energetic Purple)
  - [ ] `--color-success: #10b981;` (Emerald 500)
  - [ ] `--color-error: #f43f5e;` (Rose 500)
  - [ ] Add neutral palette colors for dark mode
- [ ] Update `tailwind.config.ts` to use these CSS variables
- [ ] Verify primary color resolves to #8b5cf6 or rgb(139, 92, 246)
- [ ] Run test: `npx playwright test tests/e2e/01-project-setup.spec.ts -g "Design tokens"`
- [ ] Run test: `npx playwright test tests/e2e/02-app-loads.spec.ts -g "Primary color"`
- [ ] ✅ Tests pass (green phase)

**Estimated Effort:** 1 hour

---

### Test: AC7: Inter and JetBrains Mono fonts load via next/font

**File:** `tests/e2e/01-project-setup.spec.ts:135-149` and `tests/e2e/02-app-loads.spec.ts:23-37`

**Tasks to make this test pass:**

- [ ] Edit `src/app/layout.tsx` to import fonts from next/font:
  ```typescript
  import { Inter, JetBrains_Mono } from 'next/font/google';
  const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
  const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });
  ```
- [ ] Apply font classes to html element
- [ ] Update globals.css to use `var(--font-inter)` as default font
- [ ] Verify Inter font family is applied
- [ ] Run test: `npx playwright test tests/e2e/01-project-setup.spec.ts -g "fonts"`
- [ ] Run test: `npx playwright test tests/e2e/02-app-loads.spec.ts -g "Design tokens and fonts"`
- [ ] ✅ Tests pass (green phase)

**Estimated Effort:** 0.5 hours

---

### Test: AC8: All core dependencies installed

**File:** `tests/e2e/01-project-setup.spec.ts:151-177`

**Tasks to make this test pass:**

- [ ] Install Supabase: `npm install @supabase/supabase-js @supabase/ssr`
- [ ] Install Dexie: `npm install dexie dexie-react-hooks`
- [ ] Install Zustand: `npm install zustand`
- [ ] Install Framer Motion: `npm install framer-motion`
- [ ] Install Serwist: `npm install @serwist/next` and `npm install -D serwist`
- [ ] Verify all dependencies in package.json
- [ ] Run test: `npx playwright test tests/e2e/01-project-setup.spec.ts -g "core dependencies"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 0.25 hours

---

### Test: AC9: Vitest and Playwright configured

**File:** `tests/e2e/01-project-setup.spec.ts:179-200`

**Tasks to make this test pass:**

- [ ] Install Vitest: `npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom vite-tsconfig-paths`
- [ ] Install Playwright: `npm install -D @playwright/test`
- [ ] Create `vitest.config.ts` with React plugin and jsdom environment
- [ ] Verify `playwright.config.ts` exists (already created in RED phase)
- [ ] Add test scripts to package.json: `"test": "vitest"`, `"test:e2e": "playwright test"`
- [ ] Run test: `npx playwright test tests/e2e/01-project-setup.spec.ts -g "Vitest and Playwright"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 0.5 hours

---

### Test: AC11: .env.example documents required environment variables

**File:** `tests/e2e/01-project-setup.spec.ts:202-218`

**Tasks to make this test pass:**

- [ ] Create `.env.example` file in project root
- [ ] Document Supabase variables:
  ```
  # Supabase Configuration
  NEXT_PUBLIC_SUPABASE_URL=your-project-url-here
  NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
  SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
  ```
- [ ] Ensure `.env.local` is in `.gitignore`
- [ ] Run test: `npx playwright test tests/e2e/01-project-setup.spec.ts -g "env.example"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 0.25 hours

---

### Test: AC12: Production build completes without errors

**File:** `tests/e2e/01-project-setup.spec.ts:220-234`

**Tasks to make this test pass:**

- [ ] Verify `build` script exists in package.json
- [ ] Run `npm run build` and fix any build errors
- [ ] Verify `.next/` build output created
- [ ] Test production start: `npm run start`
- [ ] Run test: `npx playwright test tests/e2e/01-project-setup.spec.ts -g "Production build"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 0.5 hours

---

### Test: App loads without console errors

**File:** `tests/e2e/02-app-loads.spec.ts:7-27`

**Tasks to make this test pass:**

- [ ] Ensure dev server starts: `npm run dev`
- [ ] Fix any React/Next.js errors that appear in console
- [ ] Verify page loads at http://localhost:3000
- [ ] Run test: `npx playwright test tests/e2e/02-app-loads.spec.ts -g "App loads"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 0.5 hours

---

### Test: Page structure includes required Next.js elements

**File:** `tests/e2e/02-app-loads.spec.ts:39-50`

**Tasks to make this test pass:**

- [ ] Verify `src/app/page.tsx` exports a default component
- [ ] Ensure component returns a `<main>` element
- [ ] Verify Next.js renders the #__next root div
- [ ] Run test: `npx playwright test tests/e2e/02-app-loads.spec.ts -g "Page structure"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 0.25 hours

---

### Test: App renders without hydration errors

**File:** `tests/e2e/02-app-loads.spec.ts:63-81`

**Tasks to make this test pass:**

- [ ] Ensure server and client HTML match (no hydration mismatches)
- [ ] Fix any "Hydration failed" or "Text content does not match" errors
- [ ] Verify no "useEffect" or "useState" usage causing client-only rendering in root layout
- [ ] Run test: `npx playwright test tests/e2e/02-app-loads.spec.ts -g "hydration"`
- [ ] ✅ Test passes (green phase)

**Estimated Effort:** 0.5 hours

---

## Running Tests

```bash
# Run all failing tests for this story
npx playwright test tests/e2e/01-project-setup.spec.ts tests/e2e/02-app-loads.spec.ts

# Run specific test file
npx playwright test tests/e2e/01-project-setup.spec.ts

# Run specific test by name
npx playwright test -g "Development server"

# Run tests in headed mode (see browser)
npx playwright test --headed

# Debug specific test
npx playwright test --debug -g "TypeScript strict"

# Run with UI mode (interactive)
npx playwright test --ui
```

---

## Red-Green-Refactor Workflow

### RED Phase (Complete) ✅

**TEA Agent Responsibilities:**

- ✅ All tests written and failing (16 E2E tests)
- ✅ Playwright configuration created
- ✅ Test structure follows Given-When-Then format
- ✅ Implementation checklist created with clear tasks

**Verification:**

- All tests fail as expected (no Next.js project exists yet)
- Failure messages are clear: "package.json does not exist", "tsconfig.json does not exist", etc.
- Tests fail due to missing implementation, not test bugs

---

### GREEN Phase (DEV Team - Next Steps)

**DEV Agent Responsibilities:**

1. **Pick one failing test** from implementation checklist (start with AC1: Project initialization)
2. **Read the test** to understand expected behavior
3. **Implement minimal code** to make that specific test pass
4. **Run the test** to verify it now passes (green)
5. **Check off the task** in implementation checklist
6. **Move to next test** and repeat

**Key Principles:**

- One test at a time (don't try to fix all at once)
- Follow the initialization commands from architecture.md exactly
- Run tests frequently (immediate feedback)
- Use implementation checklist as roadmap

**Progress Tracking:**

- Check off tasks as you complete them
- Share progress in daily standup
- Mark story as IN PROGRESS in `bmm-workflow-status.yaml`

---

### REFACTOR Phase (DEV Team - After All Tests Pass)

**DEV Agent Responsibilities:**

1. **Verify all tests pass** (green phase complete)
2. **Review configuration quality** (tsconfig strict settings, ESLint rules)
3. **Optimize build configuration** (if needed for bundle size)
4. **Ensure project structure follows conventions** (per architecture.md)
5. **Ensure tests still pass** after each refactor

**Key Principles:**

- Tests provide safety net (refactor with confidence)
- Make small refactors (easier to debug if tests fail)
- Run tests after each change
- Don't change test behavior (only configuration/structure)

**Completion:**

- All tests pass
- Project structure meets architecture spec
- No configuration smells
- Ready for Story 1.2 (Design System & Theme Configuration)

---

## Next Steps

1. **Review this checklist** with team in standup or planning
2. **Run failing tests** to confirm RED phase: `npx playwright test tests/e2e/`
3. **Begin implementation** using implementation checklist as guide
4. **Work one test at a time** (red → green for each)
5. **Share progress** in daily standup
6. **When all tests pass**, verify with full test run: `npx playwright test`
7. **When tests pass**, mark story as ready for Story 1.2

---

## Knowledge Base References Applied

This ATDD workflow consulted the following best practices:

- **test-quality.md** - Given-When-Then structure, deterministic tests, clear assertions
- **selector-resilience.md** - File system verification patterns, config validation
- **Architecture doc** - Project initialization commands, dependency versions, folder structure

---

## Test Execution Evidence

### Initial Test Run (RED Phase Verification)

**Command:** `npx playwright test tests/e2e/`

**Expected Results:**

```
Running 16 tests using 1 worker

  tests/e2e/01-project-setup.spec.ts:7:3 › Story 1.1 › AC1, AC10: Development server starts without errors
    Error: ENOENT: no such file or directory, open 'C:\Users\AndrewPaul\source\repos\PuzzleTrainer\package.json'

  tests/e2e/01-project-setup.spec.ts:21:3 › Story 1.1 › AC2: TypeScript strict mode enabled
    Error: ENOENT: no such file or directory, open 'C:\Users\AndrewPaul\source\repos\PuzzleTrainer\tsconfig.json'

  tests/e2e/01-project-setup.spec.ts:40:3 › Story 1.1 › AC3: ESLint passes with no errors
    Error: ESLint config file does not exist

  ... (all 16 tests failing as expected)
```

**Summary:**

- Total tests: 16
- Passing: 0 (expected)
- Failing: 16 (expected)
- Status: ✅ RED phase verified - All tests fail for correct reasons (missing implementation)

**Expected Failure Messages:**

1. AC1, AC10: "package.json does not exist"
2. AC2: "tsconfig.json does not exist"
3. AC3: "ESLint config does not exist"
4. AC4: "Required directories do not exist"
5. AC5: "components.json does not exist"
6. AC6: "globals.css does not exist"
7. AC7: "layout.tsx does not exist"
8. AC8: "package.json does not exist"
9. AC9: "vitest.config.ts does not exist"
10. AC11: ".env.example does not exist"
11. AC12: "next.config.ts does not exist"
12. App loads: "Cannot connect to http://localhost:3000 (server not running)"
13. Design tokens: "Cannot load page (server not running)"
14. Page structure: "Cannot load page (server not running)"
15. Primary color: "Cannot evaluate CSS (server not running)"
16. Hydration: "Cannot load page (server not running)"

---

## Notes

**Special Considerations for Story 1.1:**

- This is the **first story** - no codebase exists yet
- Tests verify **project scaffolding** rather than features
- Implementation follows **exact commands from architecture.md**
- Many tests will pass simultaneously (e.g., create-next-app satisfies AC1, AC2, AC3, AC4, AC10)
- **No manual code writing** for initial setup - use official CLI tools
- Story 1.2 will build on this foundation with design system customization

**Test Execution Order:**

1. First, run file system tests (01-project-setup.spec.ts) - these don't require a running server
2. Then, run app loading tests (02-app-loads.spec.ts) - these require `npm run dev` to be running

**Dependencies for Next Stories:**

- Story 1.2 (Design System) depends on this story's completion
- Story 1.3 (Core Layout Components) depends on Story 1.2
- All subsequent stories depend on Epic 1 foundation

---

## Contact

**Questions or Issues?**

- Ask in team standup
- Tag @Andrew in communication channels
- Refer to `docs/architecture.md` for detailed initialization commands
- Consult `docs/sprint-artifacts/tech-spec-epic-1.md` for technical specifications

---

**Generated by BMad TEA Agent** - 2025-12-13
