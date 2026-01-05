# Story Pre-Submission Checklist

Use this checklist before marking any story as "ready for review" or "done".

## Critical Verification (MUST PASS)

### TypeScript Strict Mode
- [ ] `npm run type-check` passes with **0 errors**
  - **Note:** `npm run build` can succeed even with type errors
  - Run type-check separately: `npm run type-check`
  - Check output for "Found 0 errors"

### Production Build
- [ ] `npm run build` succeeds without errors
- [ ] Build output shows no warnings or errors

### File Existence Verification
- [ ] All files claimed "created" in story markdown actually exist in codebase
  - Grep story file for file paths mentioned
  - Verify each file exists: `ls <file-path>`
- [ ] All test files claimed "written" can be found
  - Unit tests: `tests/unit/**/*.test.ts`
  - Component tests: `tests/component/**/*.test.tsx`
  - E2E tests: `tests/e2e/**/*.spec.ts`

## Testing Requirements

### Unit Tests
- [ ] Unit tests pass: `npm run test`
- [ ] All claimed tests are actually running (check test output)
- [ ] Test coverage includes critical logic paths

### E2E Tests
- [ ] E2E tests pass (if applicable): `npm run test:e2e`
- [ ] P0 (critical) tests must pass 100%
- [ ] P1 (high priority) tests should pass if possible

### Test-ID Attributes (CRITICAL for E2E)
- [ ] `data-testid` attributes added to ALL interactive elements **during implementation**
  - Buttons, inputs, links, dropdowns, dialogs, etc.
  - Naming convention: `{component}-{element}` (e.g., `session-timer-display`)
- [ ] Test-IDs added BEFORE writing E2E tests (not after tests fail)

## Code Quality

### Task Completion Honesty
- [ ] All tasks marked [x] are actually complete
- [ ] No tasks marked complete without verifying implementation
- [ ] No false completion claims in story notes

### Acceptance Criteria
- [ ] All acceptance criteria implemented and verified
- [ ] Evidence provided for each AC in story markdown
- [ ] No ACs skipped or partially implemented

## State Management (if applicable)

### Zustand Persist Stores
- [ ] If syncing with Zustand persist store, use `useEffect` pattern:
  ```typescript
  const value = useSettingsStore(s => s.value);
  useEffect(() => {
    setLocalValue(value);
  }, [value]);
  ```
- [ ] NOT direct assignment in render (causes race condition)

### Dexie Offline-First
- [ ] All data writes go to Dexie first
- [ ] Sync queue operations added for cloud sync
- [ ] Guest vs. authenticated user handling correct

## Accessibility & UX

### Data Attributes for Testing
- [ ] `data-testid` on all interactive elements
- [ ] `aria-label` on icon-only buttons
- [ ] `aria-describedby` for form field errors

### Responsive Design
- [ ] Tested on mobile viewport (375px)
- [ ] Tested on tablet viewport (768px)
- [ ] Tested on desktop viewport (1024px+)

### Reduced Motion
- [ ] Animations respect `prefers-reduced-motion`
- [ ] Fallback behavior for reduced motion users

## Documentation

### Dev Notes
- [ ] Story markdown includes "Dev Notes" section
- [ ] Learnings from previous stories documented
- [ ] Deviations from spec justified with rationale

### Code Comments
- [ ] Complex logic has explanatory comments
- [ ] "Why" comments, not just "what" comments
- [ ] No unnecessary comments (self-evident code)

## Pre-Review Self-Check

### Before Requesting Code Review
- [ ] Self-review: Read your own code changes line-by-line
- [ ] Check for console.logs, debugger statements, commented code
- [ ] Verify no sensitive data (API keys, credentials) committed
- [ ] Git commit messages are clear and descriptive

### Story Status
- [ ] Story status reflects actual completion (not aspirational)
- [ ] Use workflow tools to update status (not manual edits)

## Epic-Specific Checks

### Epic 4: Color Discrimination
- [ ] Delta-E color calculations implemented correctly
- [ ] Color blindness mode compatibility verified
- [ ] Colors meet WCAG contrast requirements (where applicable)

### Epic 4: Mental Rotation
- [ ] Rotation math verified (angles, mirroring)
- [ ] Shape assets loaded and rendering correctly
- [ ] Same/different detection logic tested

### Epic 4: Visual Search
- [ ] Distractor generation controlled and predictable
- [ ] Target placement randomized but fair
- [ ] Field density matches difficulty setting

---

## Checklist Summary

**Minimum Requirements (MUST PASS):**
- ✅ `npm run type-check` → 0 errors
- ✅ `npm run build` → success
- ✅ All claimed files exist
- ✅ All test-id attributes added
- ✅ All tasks actually complete

**Before Marking "Ready for Review":**
- ✅ All checkboxes above verified
- ✅ Self-review completed
- ✅ No known blockers remaining

**If ANY checkbox is unchecked:**
- ❌ Do NOT mark story as "done"
- ❌ Do NOT request code review
- ❌ Fix issues first, then re-verify

---

**Usage:**
1. Copy this checklist to your story working notes
2. Check each item as you complete it
3. Verify ALL items before requesting review
4. Use this checklist for EVERY story (no exceptions)

**Last Updated:** 2026-01-04 (Epic 3 Retrospective)
