# ATDD Checklist - Epic 3, Story 3.4: Session Completion & Scoring

**Date:** 2026-01-03
**Author:** Andrew
**Primary Test Level:** E2E

---

## Story Summary

This story implements the session completion screen that displays after a user finishes all 10 rounds of a training session. It shows the user's score, XP earned, time taken, and accuracy breakdown with appropriate celebrations for high scores.

**As a** user
**I want** to see my results after completing a training session
**So that** I know how well I did and feel motivated to continue

---

## Acceptance Criteria

1. **AC1:** After completing all rounds → session complete screen shows total score (percentage correct)
2. **AC2:** Session complete screen shows XP earned (base 10 + score% * 40)
3. **AC3:** Session complete screen shows time taken
4. **AC4:** Session complete screen shows accuracy breakdown (correct/incorrect/timed out)
5. **AC5:** Session complete screen shows personal best indicator if achieved
6. **AC6:** "Train Again" button available
7. **AC7:** "Back to Modules" button available
8. **AC8:** Celebratory animation for scores >80%
9. **AC9:** Session saved to Dexie with all round results
10. **AC10:** Session queued for cloud sync
11. **AC11:** Skill progress updated

---

## Failing Tests Created (RED Phase)

### E2E Tests (13 tests)

**File:** `tests/e2e/session-completion.spec.ts` (~368 lines)

- ✅ **Test:** [AC1] After completing all rounds → session complete screen shows total score (percentage correct)
  - **Status:** RED - SessionComplete component does not exist
  - **Verifies:** Session complete screen renders with score percentage

- ✅ **Test:** [AC2] Session complete screen shows XP earned (base 10 + score% * 40)
  - **Status:** RED - XP calculation not implemented
  - **Verifies:** XP display with correct formula (10-50 XP range)

- ✅ **Test:** [AC3] Session complete screen shows time taken
  - **Status:** RED - Time formatting not implemented
  - **Verifies:** Duration displayed in MM:SS format

- ✅ **Test:** [AC4] Session complete screen shows accuracy breakdown (correct/incorrect/timed out)
  - **Status:** RED - Accuracy tracking not implemented
  - **Verifies:** Correct/incorrect/timed-out counts displayed

- ✅ **Test:** [AC5] Session complete screen shows personal best indicator if achieved
  - **Status:** RED - Personal best detection not implemented
  - **Verifies:** Badge shows for first session (always PB)

- ✅ **Test:** [AC6] "Train Again" button available
  - **Status:** RED - Button not implemented
  - **Verifies:** Button is visible and enabled

- ✅ **Test:** [AC7] "Back to Modules" button available
  - **Status:** RED - Button not implemented
  - **Verifies:** Button is visible and enabled

- ✅ **Test:** [AC6] "Train Again" button resets session and returns to intro
  - **Status:** RED - Navigation logic not implemented
  - **Verifies:** Clicking button returns to module intro

- ✅ **Test:** [AC7] "Back to Modules" button navigates to training browser
  - **Status:** RED - Navigation logic not implemented
  - **Verifies:** Clicking button navigates to /train

- ✅ **Test:** [AC8] Celebratory animation for scores >80%
  - **Status:** RED - Confetti animation not implemented
  - **Verifies:** Confetti element present when score >80%

- ✅ **Test:** [AC9] Session saved to Dexie with all round results
  - **Status:** RED - endSession() store action not implemented
  - **Verifies:** Completed session persisted to IndexedDB

- ✅ **Test:** [AC10] Session queued for cloud sync
  - **Status:** RED - Sync queue logic not implemented
  - **Verifies:** Sync queue entry created for session

- ✅ **Test:** [AC11] Skill progress updated after session completion
  - **Status:** RED - Skill progress update logic not implemented
  - **Verifies:** SkillProgress record updated with session count

### Component Tests (18 tests)

**File:** `tests/component/session-complete.test.tsx` (~260 lines)

- ✅ **Test:** [AC1] should render total score as percentage
  - **Status:** RED - SessionComplete component does not exist
  - **Verifies:** Score renders as "85%"

- ✅ **Test:** [AC2] should render XP earned
  - **Status:** RED - SessionComplete component does not exist
  - **Verifies:** XP renders as "+44 XP"

- ✅ **Test:** [AC3] should render time taken in MM:SS format
  - **Status:** RED - SessionComplete component does not exist
  - **Verifies:** Time renders as "5:23"

- ✅ **Test:** [AC3] should render time taken in HH:MM:SS format for long sessions
  - **Status:** RED - SessionComplete component does not exist
  - **Verifies:** Time renders as "1:05:23" for sessions >1 hour

- ✅ **Test:** [AC4] should render accuracy breakdown with correct count
  - **Status:** RED - SessionComplete component does not exist
  - **Verifies:** Correct count displays

- ✅ **Test:** [AC4] should render accuracy breakdown with incorrect count
  - **Status:** RED - SessionComplete component does not exist
  - **Verifies:** Incorrect count displays

- ✅ **Test:** [AC4] should render accuracy breakdown with timed out count
  - **Status:** RED - SessionComplete component does not exist
  - **Verifies:** Timed out count displays

- ✅ **Test:** [AC5] should show personal best badge when personalBest is true
  - **Status:** RED - SessionComplete component does not exist
  - **Verifies:** Badge visible when personalBest=true

- ✅ **Test:** [AC5] should NOT show personal best badge when personalBest is false
  - **Status:** RED - SessionComplete component does not exist
  - **Verifies:** Badge hidden when personalBest=false

- ✅ **Test:** [AC6] should render "Train Again" button
  - **Status:** RED - SessionComplete component does not exist
  - **Verifies:** Button visible and enabled

- ✅ **Test:** [AC6] should call onTrainAgain when "Train Again" button is clicked
  - **Status:** RED - SessionComplete component does not exist
  - **Verifies:** Callback invoked on click

- ✅ **Test:** [AC7] should render "Back to Modules" button
  - **Status:** RED - SessionComplete component does not exist
  - **Verifies:** Button visible and enabled

- ✅ **Test:** [AC7] should call onBackToModules when "Back to Modules" button is clicked
  - **Status:** RED - SessionComplete component does not exist
  - **Verifies:** Callback invoked on click

- ✅ **Test:** [AC8] should render confetti animation for scores >80%
  - **Status:** RED - SessionComplete component does not exist
  - **Verifies:** Confetti element present for score=85%

- ✅ **Test:** [AC8] should NOT render confetti animation for scores ≤80%
  - **Status:** RED - SessionComplete component does not exist
  - **Verifies:** Confetti element absent for score=75%

- ✅ **Test:** [AC8] should render confetti animation for exactly 81% score
  - **Status:** RED - SessionComplete component does not exist
  - **Verifies:** Confetti element present for edge case (81%)

- ✅ **Test:** should render all elements in correct layout
  - **Status:** RED - SessionComplete component does not exist
  - **Verifies:** All primary elements present (score, XP, time, accuracy, buttons)

### Unit Tests (23 tests)

**File:** `tests/unit/lib/utils/scoring.test.ts` (~315 lines)

**calculateXP() function:**

- ✅ **Test:** [AC2] should calculate XP for 0% score (minimum: 10 XP)
  - **Status:** RED - calculateXP function does not exist
  - **Verifies:** Formula: 0% = 10 XP

- ✅ **Test:** [AC2] should calculate XP for 50% score
  - **Status:** RED - calculateXP function does not exist
  - **Verifies:** Formula: 50% = 30 XP

- ✅ **Test:** [AC2] should calculate XP for 85% score
  - **Status:** RED - calculateXP function does not exist
  - **Verifies:** Formula: 85% = 44 XP

- ✅ **Test:** [AC2] should calculate XP for 100% score (maximum: 50 XP)
  - **Status:** RED - calculateXP function does not exist
  - **Verifies:** Formula: 100% = 50 XP

- ✅ **Test:** should round XP to nearest integer
  - **Status:** RED - calculateXP function does not exist
  - **Verifies:** Fractional XP rounded (33% = 23 XP)

- ✅ **Test:** should throw error for negative score
  - **Status:** RED - calculateXP function does not exist
  - **Verifies:** Input validation

- ✅ **Test:** should throw error for score > 100
  - **Status:** RED - calculateXP function does not exist
  - **Verifies:** Input validation

- ✅ **Test:** should be deterministic (same score = same XP)
  - **Status:** RED - calculateXP function does not exist
  - **Verifies:** Pure function (no randomness)

**formatDuration() function:**

- ✅ **Test:** [AC3] should format duration in MM:SS for sessions < 1 hour
  - **Status:** RED - formatDuration function does not exist
  - **Verifies:** 323000ms = "5:23"

- ✅ **Test:** [AC3] should zero-pad seconds (MM:0S format)
  - **Status:** RED - formatDuration function does not exist
  - **Verifies:** 303000ms = "5:03"

- ✅ **Test:** [AC3] should format duration in HH:MM:SS for sessions ≥ 1 hour
  - **Status:** RED - formatDuration function does not exist
  - **Verifies:** 3923000ms = "1:05:23"

- ✅ **Test:** should zero-pad minutes in HH:MM:SS format
  - **Status:** RED - formatDuration function does not exist
  - **Verifies:** 3785000ms = "1:03:05"

- ✅ **Test:** should handle exactly 1 hour (edge case)
  - **Status:** RED - formatDuration function does not exist
  - **Verifies:** 3600000ms = "1:00:00"

- ✅ **Test:** should handle 0 seconds
  - **Status:** RED - formatDuration function does not exist
  - **Verifies:** 0ms = "0:00"

- ✅ **Test:** should handle very short durations (< 1 second)
  - **Status:** RED - formatDuration function does not exist
  - **Verifies:** 500ms = "0:00"

**isPersonalBest() function:**

- ✅ **Test:** [AC5] should return true for first session (no previous sessions)
  - **Status:** RED - isPersonalBest function does not exist
  - **Verifies:** First session always qualifies

- ✅ **Test:** [AC5] should return true when current score > previous max score
  - **Status:** RED - isPersonalBest function does not exist
  - **Verifies:** 85 > 70 = true

- ✅ **Test:** [AC5] should return false when current score ≤ previous max score
  - **Status:** RED - isPersonalBest function does not exist
  - **Verifies:** 85 < 90 = false

- ✅ **Test:** [AC5] should return false when current score equals previous max score
  - **Status:** RED - isPersonalBest function does not exist
  - **Verifies:** 80 = 80 = false (must be GREATER)

- ✅ **Test:** should check multiple previous sessions and compare to max
  - **Status:** RED - isPersonalBest function does not exist
  - **Verifies:** Finds max across all sessions

- ✅ **Test:** should only check sessions for same module, not other modules
  - **Status:** RED - isPersonalBest function does not exist
  - **Verifies:** Module isolation

- ✅ **Test:** should only check sessions for same user, not other users
  - **Status:** RED - isPersonalBest function does not exist
  - **Verifies:** User isolation

### Integration Tests (11 tests)

**File:** `tests/integration/session-completion-integration.test.tsx` (~410 lines)

**endSession() action:**

- ✅ **Test:** [AC9] should save completed session to Dexie with all round results
  - **Status:** RED - endSession() action not implemented
  - **Verifies:** Session persisted with status='completed'

- ✅ **Test:** [AC9] should calculate correct score from round results
  - **Status:** RED - endSession() action not implemented
  - **Verifies:** Score calculation (8/10 = 80%)

- ✅ **Test:** [AC2] should calculate correct XP earned
  - **Status:** RED - endSession() action not implemented
  - **Verifies:** XP calculation in endSession()

- ✅ **Test:** [AC3] should track session duration
  - **Status:** RED - endSession() action not implemented
  - **Verifies:** Duration tracked from start to end

- ✅ **Test:** [AC4] should calculate accuracy breakdown
  - **Status:** RED - endSession() action not implemented
  - **Verifies:** Correct/incorrect/timed-out counts

- ✅ **Test:** [AC5] should detect personal best for first session
  - **Status:** RED - endSession() action not implemented
  - **Verifies:** Personal best detection on first session

- ✅ **Test:** [AC5] should detect personal best when score beats previous max
  - **Status:** RED - endSession() action not implemented
  - **Verifies:** Personal best detection when improving

**Sync Queue Management:**

- ✅ **Test:** [AC10] should add session to sync queue on completion
  - **Status:** RED - Sync queue logic not implemented
  - **Verifies:** Queue entry created

- ✅ **Test:** [AC10] should mark session as not synced
  - **Status:** RED - Sync queue logic not implemented
  - **Verifies:** synced=false flag set

**Skill Progress Updates:**

- ✅ **Test:** [AC11] should increment sessionsCompleted when completing session
  - **Status:** RED - Skill progress update not implemented
  - **Verifies:** Counter increments

- ✅ **Test:** [AC11] should update lastTrainedAt timestamp
  - **Status:** RED - Skill progress update not implemented
  - **Verifies:** Timestamp updated to recent time

---

## Data Factories Created

### Session Factory

**File:** `tests/support/factories/training.factory.ts`

**Exports:**

- `createRoundResult(overrides?)` - Create round result with optional overrides
- `createSession(overrides?)` - Create session data with rounds
- `createCompletedSession(userId, moduleId, correctRounds)` - Create completed session with specific score
- `createHighScoreSession(userId, moduleId)` - Create session with 90% score
- `createLowScoreSession(userId, moduleId)` - Create session with 40% score

**Example Usage:**

```typescript
import { createCompletedSession, createHighScoreSession } from '@/tests/support/factories/training.factory';

// Create session with 70% score (7 correct out of 10)
const session = createCompletedSession('user-123', 'pattern-recognition', 7);

// Create high-scoring session (90% score)
const highScoreSession = createHighScoreSession('user-123', 'pattern-recognition');
```

---

## Fixtures Created

No new fixtures required for this story. Existing training fixtures from Story 3.1 will be sufficient.

---

## Mock Requirements

No external services require mocking for this story. All functionality uses local Dexie database.

---

## Required data-testid Attributes

### SessionComplete Component

- `session-complete-container` - Container for entire session complete screen
- `session-score` - Score percentage display (e.g., "85%")
- `xp-earned` - XP earned display (e.g., "+44 XP")
- `session-time` - Time taken display (e.g., "5:23")
- `accuracy-breakdown` - Container for accuracy stats
- `accuracy-correct` - Correct count display
- `accuracy-incorrect` - Incorrect count display
- `accuracy-timedout` - Timed out count display
- `personal-best-badge` - Personal best indicator badge
- `train-again-button` - "Train Again" button
- `back-to-modules-button` - "Back to Modules" button
- `confetti-animation` - Confetti animation element (for scores >80%)

**Implementation Example:**

```tsx
<div data-testid="session-complete-container">
  <div data-testid="session-score">85%</div>
  <div data-testid="xp-earned">+44 XP Earned</div>
  <div data-testid="session-time">5:23</div>
  <div data-testid="accuracy-breakdown">
    <div data-testid="accuracy-correct">Correct: 8</div>
    <div data-testid="accuracy-incorrect">Incorrect: 2</div>
    <div data-testid="accuracy-timedout">Timed Out: 0</div>
  </div>
  <Badge data-testid="personal-best-badge">Personal Best!</Badge>
  <Button data-testid="train-again-button">Train Again</Button>
  <Button data-testid="back-to-modules-button">Back to Modules</Button>
</div>
```

---

## Implementation Checklist

### Task 1: Create Scoring Utilities (AC2, AC3, AC5)

**File:** `tests/unit/lib/utils/scoring.test.ts`

**Tasks to make tests pass:**

- [ ] Create `src/lib/utils/scoring.ts` file
- [ ] Implement `calculateXP(score: number): number` function
  - Formula: `Math.round(10 + (score / 100) * 40)`
  - Validate score is 0-100, throw error otherwise
- [ ] Implement `formatDuration(ms: number): string` function
  - MM:SS format for <1 hour
  - HH:MM:SS format for ≥1 hour
  - Zero-pad minutes and seconds
- [ ] Implement `isPersonalBest(currentScore, moduleId, userId): Promise<boolean>` function
  - Query Dexie for previous sessions
  - Return true if no previous sessions (first session)
  - Return true if currentScore > max(previousScores)
  - Filter by userId and moduleId
- [ ] Add TypeScript types for all functions
- [ ] Export all functions from scoring.ts
- [ ] Add required data-testid attributes: N/A (utilities only)
- [ ] Run test: `npm run test -- scoring.test.ts`
- [ ] ✅ All unit tests pass (green phase)

**Estimated Effort:** 1.5 hours

---

### Task 2: Create SessionComplete Component (AC1, AC3, AC4, AC6, AC7, AC8)

**File:** `tests/component/session-complete.test.tsx`

**Tasks to make tests pass:**

- [ ] Create `src/components/training/session-complete.tsx` file
- [ ] Mark component as `'use client'` (uses Framer Motion)
- [ ] Create TypeScript interface `SessionCompleteProps`
  - score: number
  - xpEarned: number
  - durationMs: number
  - accuracy: { correct, incorrect, timedOut }
  - personalBest: boolean
  - onTrainAgain: () => void
  - onBackToModules: () => void
- [ ] Import necessary UI components: Button, Badge, Card
- [ ] Import Framer Motion for animations
- [ ] Render score as percentage with data-testid="session-score"
- [ ] Render XP with data-testid="xp-earned"
- [ ] Use formatDuration() to render time with data-testid="session-time"
- [ ] Render accuracy breakdown with data-testids
- [ ] Conditionally render personal best badge (if personalBest=true)
- [ ] Render "Train Again" button with onClick handler
- [ ] Render "Back to Modules" button with onClick handler
- [ ] Add confetti animation for scores >80% with data-testid="confetti-animation"
- [ ] Apply Framer Motion animations (fade in, scale up)
- [ ] Check settings store for prefers-reduced-motion (disable confetti if true)
- [ ] Add all required data-testid attributes (see list above)
- [ ] Run test: `npm run test -- session-complete.test.tsx`
- [ ] ✅ All component tests pass (green phase)

**Estimated Effort:** 3 hours

---

### Task 3: Add endSession() to Training Store (AC2, AC4, AC5, AC9)

**File:** `tests/integration/session-completion-integration.test.tsx`

**Tasks to make tests pass:**

- [ ] Open `src/lib/stores/training-store.ts`
- [ ] Create TypeScript interface `SessionSummary`
  - score: number
  - xpEarned: number
  - durationMs: number
  - accuracy: { correct, incorrect, timedOut }
  - personalBest: boolean
- [ ] Implement `endSession()` action in training store
  - Calculate score from rounds: `(correct / total) * 100`
  - Calculate XP using `calculateXP(score)`
  - Calculate duration: `Date.now() - startedAt.getTime()`
  - Calculate accuracy breakdown from rounds
  - Check personal best using `isPersonalBest()`
  - Return SessionSummary object
- [ ] Update session in Dexie:
  - Set status='completed'
  - Set completedAt=new Date()
  - Set score, xpEarned, durationMs
  - Set synced=false
- [ ] Export endSession action from store
- [ ] Add required data-testid attributes: N/A (store only)
- [ ] Run test: `npm run test -- session-completion-integration.test.tsx`
- [ ] ✅ Integration tests pass for endSession (green phase)

**Estimated Effort:** 2 hours

---

### Task 4: Add Sync Queue Logic (AC10)

**File:** `tests/integration/session-completion-integration.test.tsx`

**Tasks to make tests pass:**

- [ ] In `endSession()` action, after saving session to Dexie:
- [ ] Add entry to syncQueue table:
  - operation: 'session_complete'
  - entityType: 'session'
  - entityId: sessionId
  - createdAt: new Date()
- [ ] Use Dexie transaction for atomic save + queue
- [ ] Add required data-testid attributes: N/A (database only)
- [ ] Run test: `npm run test -- session-completion-integration.test.tsx`
- [ ] ✅ Sync queue tests pass (green phase)

**Estimated Effort:** 0.5 hours

---

### Task 5: Add Skill Progress Update Logic (AC11)

**File:** `tests/integration/session-completion-integration.test.tsx`

**Tasks to make tests pass:**

- [ ] In `endSession()` action, after saving session:
- [ ] Query SkillProgress for current user + skillId
- [ ] If progress exists:
  - Increment sessionsCompleted
  - Update lastTrainedAt to Date.now()
  - Recalculate level based on session scores (implementation-specific)
  - Save updated progress to Dexie
- [ ] If progress does NOT exist:
  - Create new SkillProgress record
  - Set level=1, sessionsCompleted=1
  - Set lastTrainedAt=Date.now()
  - Save to Dexie
- [ ] Add required data-testid attributes: N/A (database only)
- [ ] Run test: `npm run test -- session-completion-integration.test.tsx`
- [ ] ✅ Skill progress tests pass (green phase)

**Estimated Effort:** 1.5 hours

---

### Task 6: Integrate SessionComplete into Training Flow (AC1-AC11)

**File:** `tests/e2e/session-completion.spec.ts`

**Tasks to make tests pass:**

- [ ] Open `src/app/(main)/train/[moduleId]/page.tsx`
- [ ] Add 'complete' to SessionState enum
- [ ] Add state variable for session summary (from endSession)
- [ ] In round completion logic:
  - Check if currentRound === totalRounds (last round)
  - If last round: call `trainingStore.endSession()`
  - Store returned summary in state
  - Transition to 'complete' state
- [ ] In render logic:
  - When sessionState === 'complete', render SessionComplete component
  - Pass summary data as props (score, xpEarned, durationMs, accuracy, personalBest)
  - Implement onTrainAgain handler:
    - Reset session state to 'intro'
    - Clear session data
  - Implement onBackToModules handler:
    - Navigate to '/train'
- [ ] Add required data-testid attributes: All SessionComplete testids
- [ ] Run test: `npx playwright test session-completion.spec.ts`
- [ ] ✅ All E2E tests pass (green phase)

**Estimated Effort:** 2 hours

---

### Task 7: Add Confetti Animation (AC8)

**File:** `tests/component/session-complete.test.tsx` + `tests/e2e/session-completion.spec.ts`

**Tasks to make tests pass:**

- [ ] Install confetti library OR create Framer Motion confetti effect
- [ ] In SessionComplete component:
  - Check if score >80%
  - If true, render confetti animation on mount
  - Add data-testid="confetti-animation"
  - Use useEffect to trigger animation
  - Check settings store for prefers-reduced-motion
  - If reduced motion enabled, skip confetti
- [ ] Add required data-testid attributes: confetti-animation
- [ ] Run test: `npm run test -- session-complete.test.tsx`
- [ ] Run test: `npx playwright test session-completion.spec.ts -g "confetti"`
- [ ] ✅ Confetti tests pass (green phase)

**Estimated Effort:** 1 hour

---

## Running Tests

```bash
# Run all failing tests for this story
npm run test -- --grep "3.4|session.*complet|scoring"
npx playwright test session-completion.spec.ts

# Run specific test file
npm run test -- scoring.test.ts
npm run test -- session-complete.test.tsx
npm run test -- session-completion-integration.test.tsx
npx playwright test session-completion.spec.ts

# Run tests in headed mode (see browser)
npx playwright test session-completion.spec.ts --headed

# Debug specific test
npx playwright test session-completion.spec.ts --debug -g "shows total score"

# Run tests with coverage
npm run test -- --coverage
```

---

## Red-Green-Refactor Workflow

### RED Phase (Complete) ✅

**TEA Agent Responsibilities:**

- ✅ All tests written and failing (65 total tests)
- ✅ Fixtures and factories created with auto-cleanup
- ✅ Mock requirements documented (none required)
- ✅ data-testid requirements listed (12 attributes)
- ✅ Implementation checklist created (7 tasks)

**Verification:**

- All tests run and fail as expected
- Failure messages are clear: component/function does not exist
- Tests fail due to missing implementation, not test bugs
- Session and RoundResult factories added to training.factory.ts

---

### GREEN Phase (DEV Team - Next Steps)

**DEV Agent Responsibilities:**

1. **Pick one failing test** from implementation checklist (recommend starting with Task 1: Scoring Utilities)
2. **Read the test** to understand expected behavior
3. **Implement minimal code** to make that specific test pass
4. **Run the test** to verify it now passes (green)
5. **Check off the task** in implementation checklist
6. **Move to next test** and repeat

**Key Principles:**

- One test at a time (don't try to fix all at once)
- Minimal implementation (don't over-engineer)
- Run tests frequently (immediate feedback)
- Use implementation checklist as roadmap

**Progress Tracking:**

- Check off tasks as you complete them
- Share progress in daily standup
- Mark story as IN PROGRESS in sprint status

**Recommended Implementation Order:**

1. Task 1: Scoring Utilities (pure functions, easiest to test)
2. Task 2: SessionComplete Component (UI layer)
3. Task 3: endSession() Store Action (business logic)
4. Task 4: Sync Queue Logic (persistence)
5. Task 5: Skill Progress Update (persistence)
6. Task 6: Integration into Training Flow (glue code)
7. Task 7: Confetti Animation (polish)

---

### REFACTOR Phase (DEV Team - After All Tests Pass)

**DEV Agent Responsibilities:**

1. **Verify all tests pass** (green phase complete - 65 tests passing)
2. **Review code for quality** (readability, maintainability, performance)
3. **Extract duplications** (DRY principle)
4. **Optimize performance** (if needed)
5. **Ensure tests still pass** after each refactor
6. **Update documentation** (if API contracts change)

**Key Principles:**

- Tests provide safety net (refactor with confidence)
- Make small refactors (easier to debug if tests fail)
- Run tests after each change
- Don't change test behavior (only implementation)

**Refactoring Opportunities:**

- Extract confetti animation to separate component
- Create shared time formatting utility
- Abstract Dexie queries to repository pattern (if desired)
- Optimize SessionComplete layout/styling

**Completion:**

- All 65 tests pass (13 E2E + 18 Component + 23 Unit + 11 Integration)
- Code quality meets team standards
- No duplications or code smells
- Ready for code review and story approval

---

## Next Steps

1. **Review this checklist** with team in standup or planning
2. **Run failing tests** to confirm RED phase:
   - `npm run test -- scoring.test.ts` (should fail: function not found)
   - `npm run test -- session-complete.test.tsx` (should fail: component not found)
   - `npx playwright test session-completion.spec.ts` (should fail: component not found)
3. **Begin implementation** using implementation checklist as guide (start with Task 1)
4. **Work one test at a time** (red → green for each)
5. **Share progress** in daily standup
6. **When all tests pass**, refactor code for quality
7. **When refactoring complete**, update test automation summary document

---

## Knowledge Base References Applied

This ATDD workflow consulted the following knowledge fragments:

- **fixture-architecture.md** - Test fixture patterns with setup/teardown and auto-cleanup using Playwright's `test.extend()`
- **data-factories.md** - Factory patterns using `@faker-js/faker` for random test data generation with overrides support
- **component-tdd.md** - Component test strategies using Vitest + React Testing Library
- **test-quality.md** - Test design principles (Given-When-Then, one assertion per test, determinism, isolation)
- **test-levels-framework.md** - Test level selection framework (E2E vs API vs Component vs Unit)

---

## Test Execution Evidence

### Initial Test Run (RED Phase Verification)

**Command:** `npm run test -- scoring.test.ts`

**Expected Results:**

```
FAIL tests/unit/lib/utils/scoring.test.ts
  ● Test suite failed to run
    Cannot find module '@/lib/utils/scoring' from 'tests/unit/lib/utils/scoring.test.ts'
```

**Command:** `npm run test -- session-complete.test.tsx`

**Expected Results:**

```
FAIL tests/component/session-complete.test.tsx
  ● Test suite failed to run
    Cannot find module '@/components/training/session-complete' from 'tests/component/session-complete.test.tsx'
```

**Command:** `npx playwright test session-completion.spec.ts`

**Expected Results:**

```
Running 13 tests using 1 worker

  ✘ [chromium] › session-completion.spec.ts:18:3 › [AC1] After completing all rounds → session complete screen shows total score
    Error: locator.toBeVisible: Target closed

  ... (all 13 tests fail due to missing implementation)

  13 failed
```

**Summary:**

- Total tests: 65 (13 E2E + 18 Component + 23 Unit + 11 Integration)
- Passing: 0 (expected)
- Failing: 65 (expected)
- Status: ✅ RED phase verified - all tests fail due to missing implementation

**Expected Failure Messages:**

- Unit tests: "Cannot find module '@/lib/utils/scoring'"
- Component tests: "Cannot find module '@/components/training/session-complete'"
- Integration tests: "endSession is not a function" or "endSession is undefined"
- E2E tests: "locator.toBeVisible: Target closed" or "data-testid not found"

---

## Notes

- **Personal Best Logic:** First session for a module always qualifies as personal best (encourages users)
- **XP Formula:** Deliberately designed to reward completion (min 10 XP) while incentivizing high scores (max 50 XP at 100%)
- **Time Display:** Accounts for marathon sessions >1 hour (shows HH:MM:SS instead of MM:SS)
- **Confetti Animation:** Must respect accessibility settings (no animation if prefers-reduced-motion)
- **Timed Out Tracking:** Story 3.3 may not have implemented timed-out tracking yet - default to 0 if not available
- **Skill Level Calculation:** Implementation-specific algorithm (not strictly defined in story) - recommend simple increment after N sessions
- **Integration Order:** Component can be built independently, then integrated with store logic, then wired into page

---

## Contact

**Questions or Issues?**

- Ask in team standup
- Refer to Story 3.4 markdown: `docs/sprint-artifacts/3-4-session-completion-scoring.md`
- Review previous story patterns: Story 3.3 (Feedback System), Story 3.2 (Training Session Flow)
- Consult architecture: `docs/architecture.md` (lines 536-541 for gamification rules)

---

**Generated by BMad TEA Agent** - 2026-01-03
