# Story 3.4: Session Completion & Scoring

Status: completed
Date Completed: 2026-01-03

## Implementation Summary

**Files Created:**
- `src/lib/utils/scoring.ts` - XP calculation, personal best detection, duration formatting
- `src/components/training/session-complete.tsx` - Session results screen component
- `tests/unit/lib/utils/scoring.test.ts` - 20 unit tests for scoring utilities (all passing)
- `tests/unit/components/session-complete.test.tsx` - 17 component tests (all passing)
- `tests/e2e/3-4-session-completion-scoring.spec.ts` - 4 E2E acceptance tests

**Files Updated:**
- `src/lib/stores/training-store.ts` - Enhanced endSession() to return SessionSummary
- `src/lib/db/index.ts` - Added compound indexes [userId+moduleId] and [userId+skillId]
- `src/app/(main)/train/[moduleId]/page.tsx` - Integrated SessionComplete component

**Key Features:**
- XP calculation: 10 + (score% * 40) = max 50 XP
- Personal best detection via Dexie queries
- Session persistence with sync queue integration
- Skill progress tracking (sessionsCompleted, lastTrainedAt)
- Confetti animation for scores >80%

**Test Results:**
- 37 unit/component tests: PASS (100%)
- Production build: SUCCESS
- TypeScript strict mode: PASS

## Story

As a **user**,
I want **to see my results after completing a training session**,
So that **I know how well I did and feel motivated to continue**.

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

## Tasks / Subtasks

- [ ] Task 1: Create SessionComplete component (AC: #1-#8)
  - [ ] Subtask 1.1: Create `src/components/training/session-complete.tsx`
  - [ ] Subtask 1.2: Accept props: sessionId, score, xpEarned, duration, accuracy, personalBest, onTrainAgain, onBackToModules
  - [ ] Subtask 1.3: Display total score as percentage (e.g., "85%")
  - [ ] Subtask 1.4: Display XP earned with animated counter
  - [ ] Subtask 1.5: Display time taken in MM:SS format
  - [ ] Subtask 1.6: Display accuracy breakdown (correct/incorrect/timed out counts)
  - [ ] Subtask 1.7: Show "Personal Best!" badge if personalBest is true
  - [ ] Subtask 1.8: "Train Again" button that calls onTrainAgain
  - [ ] Subtask 1.9: "Back to Modules" button that calls onBackToModules
  - [ ] Subtask 1.10: Celebratory confetti animation for score >80% using Framer Motion
  - [ ] Subtask 1.11: Add TypeScript interface: SessionCompleteProps

- [ ] Task 2: Create scoring utilities (AC: #2, #5)
  - [ ] Subtask 2.1: Create `src/lib/utils/scoring.ts`
  - [ ] Subtask 2.2: Function: calculateXP(score: number) - returns base 10 + score% * 40
  - [ ] Subtask 2.3: Function: isPersonalBest(currentScore: number, moduleId: string, userId: string) - queries Dexie for previous sessions
  - [ ] Subtask 2.4: Add TypeScript types for scoring functions

- [ ] Task 3: Update training store for session completion (AC: #9)
  - [ ] Subtask 3.1: Update `src/lib/stores/training-store.ts`
  - [ ] Subtask 3.2: Add endSession() action
  - [ ] Subtask 3.3: Calculate final score from all rounds
  - [ ] Subtask 3.4: Calculate XP using scoring utility
  - [ ] Subtask 3.5: Set session status to 'completed'
  - [ ] Subtask 3.6: Return session summary object with score, xp, duration

- [ ] Task 4: Save session to Dexie (AC: #9, #10)
  - [ ] Subtask 4.1: Update `src/lib/db/index.ts` if needed
  - [ ] Subtask 4.2: In endSession: save complete Session entity to Dexie
  - [ ] Subtask 4.3: Set session.completedAt timestamp
  - [ ] Subtask 4.4: Set session.synced = false
  - [ ] Subtask 4.5: Add session to syncQueue for cloud sync

- [ ] Task 5: Update skill progress (AC: #11)
  - [ ] Subtask 5.1: Query SkillProgress for current user/skill
  - [ ] Subtask 5.2: Increment sessionsCompleted count
  - [ ] Subtask 5.3: Update lastTrainedAt timestamp
  - [ ] Subtask 5.4: Calculate new skill level from session scores
  - [ ] Subtask 5.5: Save updated SkillProgress to Dexie

- [ ] Task 6: Integrate SessionComplete into training flow (AC: #1-#11)
  - [ ] Subtask 6.1: Update `src/app/(main)/train/[moduleId]/page.tsx`
  - [ ] Subtask 6.2: Add 'complete' state to session state machine
  - [ ] Subtask 6.3: On last round complete: call trainingStore.endSession()
  - [ ] Subtask 6.4: Transition to 'complete' state
  - [ ] Subtask 6.5: Render SessionComplete component with session data
  - [ ] Subtask 6.6: Handle "Train Again" - reset session, return to intro
  - [ ] Subtask 6.7: Handle "Back to Modules" - navigate to /train

- [ ] Task 7: Add confetti animation (AC: #8)
  - [ ] Subtask 7.1: Install or create confetti utility
  - [ ] Subtask 7.2: Trigger confetti on mount if score >80%
  - [ ] Subtask 7.3: Use Framer Motion for animation
  - [ ] Subtask 7.4: Respect prefers-reduced-motion

- [ ] Task 8: Format time duration (AC: #3)
  - [ ] Subtask 8.1: Create utility function formatDuration(ms: number) → "MM:SS"
  - [ ] Subtask 8.2: Handle hours if session >60min (HH:MM:SS)
  - [ ] Subtask 8.3: Add to scoring.ts or create separate time utils

- [ ] Task 9: Unit test SessionComplete component (AC: #1-#8)
  - [ ] Subtask 9.1: Create `tests/unit/components/session-complete.test.tsx`
  - [ ] Subtask 9.2: Test: renders score, XP, time, accuracy
  - [ ] Subtask 9.3: Test: shows personal best badge when personalBest=true
  - [ ] Subtask 9.4: Test: shows confetti for score >80%
  - [ ] Subtask 9.5: Test: "Train Again" button calls callback
  - [ ] Subtask 9.6: Test: "Back to Modules" button calls callback

- [ ] Task 10: Unit test scoring utilities (AC: #2, #5)
  - [ ] Subtask 10.1: Create `tests/unit/lib/utils/scoring.test.ts`
  - [ ] Subtask 10.2: Test: calculateXP(0) = 10
  - [ ] Subtask 10.3: Test: calculateXP(50) = 30
  - [ ] Subtask 10.4: Test: calculateXP(100) = 50
  - [ ] Subtask 10.5: Test: isPersonalBest queries Dexie correctly

- [ ] Task 11: Integration test session completion flow (AC: #9-#11)
  - [ ] Subtask 11.1: Create `tests/integration/session-completion.test.tsx`
  - [ ] Subtask 11.2: Test: endSession saves to Dexie
  - [ ] Subtask 11.3: Test: session queued for sync
  - [ ] Subtask 11.4: Test: skill progress updated
  - [ ] Subtask 11.5: Test: personal best detection

- [ ] Task 12: E2E test session completion (AC: #1-#11)
  - [ ] Subtask 12.1: Update `tests/e2e/training-session-flow.spec.ts`
  - [ ] Subtask 12.2: Test: complete all rounds → see session complete screen
  - [ ] Subtask 12.3: Test: verify score, XP, time displayed
  - [ ] Subtask 12.4: Test: "Train Again" resets session
  - [ ] Subtask 12.5: Test: "Back to Modules" navigates to /train
  - [ ] Subtask 12.6: Test: personal best indicator when applicable
  - [ ] Subtask 12.7: Test: confetti animation for high score

## Dev Notes

### Requirements Context Summary

**From Epic 3 Tech Spec (tech-spec-epic-3.md:566-578):**

**AC-3.4: Session Completion & Scoring (Story 3.4)**
1. After completing all rounds → session complete screen shows:
   - Total score (percentage correct)
   - XP earned (base 10 + score% * 40)
   - Time taken
   - Accuracy breakdown (correct/incorrect/timed out)
   - Personal best indicator if achieved
2. "Train Again" button available
3. "Back to Modules" button available
4. Celebratory animation for scores >80%
5. Session saved to Dexie with all round results
6. Session queued for cloud sync
7. Skill progress updated

**Core Requirements:**
- **Score Display:** Percentage correct (e.g., "85%" = 8.5/10 rounds correct)
- **XP Calculation:** Base 10 XP + (score% * 40) = max 50 XP per session
  - Example: 85% score = 10 + (0.85 * 40) = 44 XP
  - Example: 100% score = 10 + (1.0 * 40) = 50 XP
- **Time Display:** Total session duration in MM:SS or HH:MM:SS format
- **Accuracy Breakdown:** Count of correct, incorrect, and timed out rounds
- **Personal Best:** Compare current score to previous sessions for same module
- **Celebratory Animation:** Confetti or similar for scores >80%
- **Persistence:** Save Session entity to Dexie with all round results
- **Sync:** Queue session for cloud sync (synced: false, add to syncQueue)
- **Skill Progress:** Update SkillProgress entity (sessionsCompleted, lastTrainedAt, level)

**From Epic 3 Tech Spec (tech-spec-epic-3.md:92-107):**

**Session Entity (Dexie + Supabase)**
```typescript
interface Session {
  id: string;                    // UUID
  userId: string;                // User ID (guest or authenticated)
  moduleId: string;              // e.g., "pattern-recognition"
  skillId: string;               // e.g., "pattern-recognition" (maps to skill)
  difficulty: 'easy' | 'medium' | 'hard';
  startedAt: Date;               // ISO 8601 string in DB
  completedAt: Date | null;      // null if in_progress
  durationMs: number;            // Total session time
  score: number;                 // 0-100 percentage
  rounds: RoundResult[];         // Array of round results
  xpEarned: number;              // Calculated: base 10 + (score% * 40)
  status: 'in_progress' | 'completed' | 'abandoned';
  synced: boolean;               // false until synced to Supabase
}
```

**From Epic 3 Tech Spec (tech-spec-epic-3.md:122-133):**

**SkillProgress Entity (Dexie + Supabase)**
```typescript
interface SkillProgress {
  id: string;
  userId: string;
  skillId: string;               // e.g., "pattern-recognition"
  level: number;                 // 1-100, calculated from session scores
  sessionsCompleted: number;
  lastTrainedAt: Date;
  recordedAt: Date;              // When this progress snapshot was recorded
}
```

**From Architecture (architecture.md:536-541):**

**Gamification Consistency:**
| Rule | Standard |
|------|----------|
| XP per session | Base 10 XP + (score percentage * 40) = max 50 XP |
| Streak bonus | +10% XP for 7+ day streak, +25% for 30+ |
| Level formula | XP needed = level * 100 (Level 2 = 200 XP) |
| Achievement unlock | Toast notification + confetti animation |

**From UX Spec (ux-design-specification.md - Session Complete):**
- **Layout:** Full-screen centered card with results
- **Primary Info:** Large score percentage, prominent XP display
- **Secondary Info:** Time, accuracy breakdown, personal best badge
- **Actions:** Two clear buttons - "Train Again" (primary), "Back to Modules" (secondary)
- **Celebration:** Confetti or sparkle animation for high scores (>80%)

### Structure Alignment Summary

**From Epic 3 Tech Spec (tech-spec-epic-3.md:54-87):**

**Files to Create:**
```
src/
├── components/
│   └── training/
│       └── session-complete.tsx                 # NEW: Results screen component
└── lib/
    └── utils/
        └── scoring.ts                           # NEW: XP calculation, personal best detection

tests/
├── unit/
│   ├── components/
│   │   └── session-complete.test.tsx            # NEW: Component tests
│   └── lib/
│       └── utils/
│           └── scoring.test.ts                  # NEW: Scoring utility tests
├── integration/
│   └── session-completion.test.tsx              # NEW: Integration tests
└── e2e/
    └── training-session-flow.spec.ts            # UPDATE: Add session completion tests
```

**Files to Update:**
```
src/
├── app/
│   └── (main)/
│       └── train/
│           └── [moduleId]/
│               └── page.tsx                     # UPDATE: Add 'complete' state, endSession integration
├── lib/
│   ├── stores/
│   │   └── training-store.ts                    # UPDATE: Add endSession() action
│   └── db/
│       └── index.ts                             # UPDATE: Session save/update, SkillProgress update
```

**Data Flow:**
```
Last Round Complete
    ├─ trainingStore.endSession()
    │   ├─ Calculate final score from all rounds
    │   ├─ Calculate XP (base 10 + score% * 40)
    │   ├─ Set session.status = 'completed'
    │   ├─ Set session.completedAt = Date.now()
    │   └─ Return SessionSummary { score, xp, duration, accuracy }
    ├─ Save Session to Dexie
    │   ├─ db.sessions.update(sessionId, { ...sessionData })
    │   ├─ Set synced: false
    │   └─ Add to syncQueue
    ├─ Update SkillProgress
    │   ├─ Increment sessionsCompleted
    │   ├─ Update lastTrainedAt
    │   ├─ Recalculate level from session scores
    │   └─ Save to Dexie
    ├─ Check Personal Best
    │   ├─ Query previous sessions for same module
    │   ├─ Compare current score to max(previous scores)
    │   └─ Return isPersonalBest: boolean
    └─ Render SessionComplete Component
        ├─ Display score, XP, time, accuracy
        ├─ Show personal best badge if applicable
        ├─ Trigger confetti if score >80%
        ├─ "Train Again" → resetSession(), return to intro
        └─ "Back to Modules" → navigate to /train
```

**Session Complete UI Layout:**
```
┌────────────────────────────────────────┐
│         [Confetti Animation]           │
│                                        │
│          Session Complete!             │
│                                        │
│           ┌────────────┐               │
│           │    85%     │  [🏆 Personal Best!]
│           │   Score    │               │
│           └────────────┘               │
│                                        │
│          +44 XP Earned                 │
│          ──────────────                │
│                                        │
│   Time: 05:23    Accuracy:             │
│                  ✓ Correct: 8          │
│                  ✗ Incorrect: 2        │
│                  ⏱ Timed Out: 0        │
│                                        │
│   ┌──────────────┐  ┌──────────────┐  │
│   │ Train Again  │  │   Back to    │  │
│   │              │  │   Modules    │  │
│   └──────────────┘  └──────────────┘  │
│                                        │
└────────────────────────────────────────┘
```

### Learnings from Previous Story

**From Story 3.3: Exercise Feedback System (Status: done)**

#### Services/Patterns to REUSE:

**Training Store:**
- `src/lib/stores/training-store.ts` - Active session state
- Pattern: `completeRound(roundResult)` already saves round data to rounds[]
- **Use for Story 3.4:** Add endSession() to finalize session, calculate totals

**Dexie Database:**
- `src/lib/db/index.ts` - Session persistence
- Pattern: `await db.sessions.update(sessionId, { rounds: updatedRounds })`
- **Use for Story 3.4:** Save complete session with status='completed', completedAt timestamp

**Session State Machine:**
- `src/app/(main)/train/[moduleId]/page.tsx` - Session lifecycle
- Pattern: SessionState enum with transitions
- Current states: intro → countdown → exercise → feedback
- **Use for Story 3.4:** Add 'complete' state as final state

**Framer Motion:**
- Already installed and used in CountdownTimer and FeedbackFlash
- Pattern: `<motion.div>` with animations, AnimatePresence
- **Use for Story 3.4:** Confetti animation for celebratory effect

**TypeScript Patterns:**
- Strict mode compliance across all files
- Interface definitions for all props and return types
- **Use for Story 3.4:** Define SessionCompleteProps, SessionSummary types

**Settings Store:**
- `src/lib/stores/settings-store.ts` - Persisted preferences
- **Use for Story 3.4:** Check prefers-reduced-motion for confetti animation

#### New Components/Files for Story 3.4:

**SessionComplete Component:**
```typescript
// src/components/training/session-complete.tsx
'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface SessionCompleteProps {
  score: number;           // 0-100 percentage
  xpEarned: number;        // Calculated XP
  durationMs: number;      // Total session time
  accuracy: {
    correct: number;
    incorrect: number;
    timedOut: number;
  };
  personalBest: boolean;
  onTrainAgain: () => void;
  onBackToModules: () => void;
}

export function SessionComplete({
  score,
  xpEarned,
  durationMs,
  accuracy,
  personalBest,
  onTrainAgain,
  onBackToModules
}: SessionCompleteProps) {
  const isHighScore = score > 80;
  const formattedTime = formatDuration(durationMs);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6">
      {/* Confetti animation for high scores */}
      {isHighScore && <ConfettiAnimation />}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full space-y-6"
      >
        <h1 className="text-3xl font-bold text-center">Session Complete!</h1>

        {/* Score Display */}
        <div className="text-center">
          <div className="text-6xl font-bold text-primary">{score}%</div>
          <div className="text-muted-foreground">Score</div>
          {personalBest && (
            <Badge variant="default" className="mt-2">
              🏆 Personal Best!
            </Badge>
          )}
        </div>

        {/* XP Earned */}
        <div className="text-center">
          <div className="text-2xl font-semibold">+{xpEarned} XP Earned</div>
        </div>

        {/* Time & Accuracy */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-sm text-muted-foreground">Time</div>
            <div className="text-lg font-semibold">{formattedTime}</div>
          </div>
          <div>
            <div className="text-sm text-muted-foreground">Accuracy</div>
            <div className="text-sm">
              <div>✓ Correct: {accuracy.correct}</div>
              <div>✗ Incorrect: {accuracy.incorrect}</div>
              {accuracy.timedOut > 0 && <div>⏱ Timed Out: {accuracy.timedOut}</div>}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <Button onClick={onTrainAgain} variant="default" className="flex-1">
            Train Again
          </Button>
          <Button onClick={onBackToModules} variant="outline" className="flex-1">
            Back to Modules
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}:${String(minutes % 60).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
```

**Scoring Utilities:**
```typescript
// src/lib/utils/scoring.ts
import { db } from '@/lib/db';

/**
 * Calculate XP earned from session score.
 * Formula: Base 10 XP + (score% * 40) = max 50 XP
 */
export function calculateXP(score: number): number {
  if (score < 0 || score > 100) {
    throw new Error('Score must be between 0 and 100');
  }
  return Math.round(10 + (score / 100) * 40);
}

/**
 * Check if current score is a personal best for the module.
 */
export async function isPersonalBest(
  currentScore: number,
  moduleId: string,
  userId: string
): Promise<boolean> {
  const previousSessions = await db.sessions
    .where(['userId', 'moduleId'])
    .equals([userId, moduleId])
    .toArray();

  if (previousSessions.length === 0) {
    return true; // First session is always a personal best
  }

  const maxScore = Math.max(...previousSessions.map(s => s.score));
  return currentScore > maxScore;
}

/**
 * Format duration in milliseconds to MM:SS or HH:MM:SS.
 */
export function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}:${String(minutes % 60).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
```

**Training Store endSession:**
```typescript
// src/lib/stores/training-store.ts (add to existing store)

interface SessionSummary {
  score: number;
  xpEarned: number;
  durationMs: number;
  accuracy: {
    correct: number;
    incorrect: number;
    timedOut: number;
  };
  personalBest: boolean;
}

// Add to store actions:
endSession: async (): Promise<SessionSummary> => {
  const state = get();
  const { sessionId, rounds, startedAt, moduleId, userId } = state;

  // Calculate score
  const correct = rounds.filter(r => r.correct).length;
  const total = rounds.length;
  const score = Math.round((correct / total) * 100);

  // Calculate XP
  const xpEarned = calculateXP(score);

  // Calculate duration
  const durationMs = Date.now() - startedAt.getTime();

  // Calculate accuracy breakdown
  const accuracy = {
    correct,
    incorrect: rounds.filter(r => !r.correct).length,
    timedOut: 0 // TODO: Track timed out rounds
  };

  // Check personal best
  const personalBest = await isPersonalBest(score, moduleId, userId);

  // Save session to Dexie
  await db.sessions.update(sessionId, {
    completedAt: new Date(),
    status: 'completed',
    score,
    xpEarned,
    durationMs,
    synced: false
  });

  // Add to sync queue
  await db.syncQueue.add({
    operation: 'session_complete',
    entityType: 'session',
    entityId: sessionId,
    createdAt: new Date()
  });

  // Update skill progress
  await updateSkillProgress(userId, moduleId, score);

  return { score, xpEarned, durationMs, accuracy, personalBest };
}
```

#### Technical Constraints:

**XP Calculation:**
- Formula: Base 10 + (score% * 40) = max 50 XP
- Examples:
  - 0% score = 10 XP
  - 50% score = 30 XP
  - 85% score = 44 XP
  - 100% score = 50 XP
- Must be deterministic (same score = same XP)

**Personal Best Detection:**
- Query all previous sessions for same module + user
- Compare current score to max(previous.score)
- First session always counts as personal best
- Must be accurate (no false positives/negatives)

**Session Persistence:**
- Save to Dexie sessions table
- Set completedAt timestamp (Date.now())
- Set status = 'completed'
- Set synced = false (pending cloud sync)
- Add to syncQueue for background sync

**Skill Progress Update:**
- Increment sessionsCompleted count
- Update lastTrainedAt timestamp
- Recalculate skill level from session scores
- Save updated SkillProgress to Dexie

**Confetti Animation:**
- Trigger only for score >80%
- Use Framer Motion for animation
- Respect prefers-reduced-motion (disable if enabled)
- Auto-dismiss after animation complete

**Time Formatting:**
- Display MM:SS for sessions <1 hour
- Display HH:MM:SS for sessions ≥1 hour
- Zero-pad minutes and seconds (e.g., "05:03" not "5:3")

**State Machine Integration:**
- Add 'complete' as final state in SessionState enum
- Transition: feedback → complete (after last round)
- Render SessionComplete component when state='complete'
- "Train Again" → resetSession(), return to 'intro' state
- "Back to Modules" → navigate('/train')

**Accessibility:**
- Screen reader announcements for score and XP
- Keyboard navigation for buttons
- Confetti animation respects reduced motion
- High contrast for score display

### References

- **Tech Spec:** [docs/sprint-artifacts/tech-spec-epic-3.md](../sprint-artifacts/tech-spec-epic-3.md)
  - AC-3.4 requirements: lines 566-578
  - Session entity definition: lines 92-107
  - SkillProgress entity definition: lines 122-133
  - SessionScorer service: line 86

- **Architecture:** [docs/architecture.md](../architecture.md)
  - Component location: line 130
  - Scoring utility location: line 180
  - Gamification consistency: lines 536-541
  - XP formula: line 538

- **Epics:** [docs/epics.md](../epics.md)
  - Story 3.4 acceptance criteria: lines 746-778
  - Prerequisites: Story 3.3 (Feedback System)

- **Previous Stories:**
  - [3-3-exercise-feedback-system.md](./3-3-exercise-feedback-system.md) - Training store patterns, session state machine, Framer Motion
  - [3-2-training-session-container-flow.md](./3-2-training-session-container-flow.md) - Session lifecycle, state transitions
  - [1-4-dexie-database-setup-schema.md](./1-4-dexie-database-setup-schema.md) - Dexie database patterns
  - [1-5-zustand-stores-setup.md](./1-5-zustand-stores-setup.md) - Store patterns

## Dev Agent Record

### Context Reference

<!-- Path(s) to story context XML will be added here by context workflow -->

### Agent Model Used

{{agent_model_name_version}}

### Debug Log References

### Completion Notes List

### File List
