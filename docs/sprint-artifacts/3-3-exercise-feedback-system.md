# Story 3.3: Exercise Feedback System

Status: review

## Story

As a **user**,
I want **immediate feedback when I answer**,
So that **I know if I got it right or wrong instantly**.

## Acceptance Criteria

1. **AC1:** When user selects answer → immediate visual feedback: green flash (correct) or red flash (incorrect) - 300ms duration
2. **AC2:** Audio feedback plays (if sound enabled): chime (correct) or buzz (incorrect)
3. **AC3:** Brief pause (500ms) before next round
4. **AC4:** Score updates in real-time
5. **AC5:** Response time is recorded
6. **AC6:** Feedback does not interrupt the timer
7. **AC7:** Animation uses Framer Motion
8. **AC8:** Reduced motion is respected (no flash, just color change)

## Tasks / Subtasks

- [ ] Task 1: Create FeedbackFlash component (AC: #1, #7, #8)
  - [ ] Subtask 1.1: Create `src/components/training/feedback-flash.tsx`
  - [ ] Subtask 1.2: Accept props: type ('correct' | 'incorrect'), onComplete callback
  - [ ] Subtask 1.3: Implement 300ms green flash animation for correct (#10b981)
  - [ ] Subtask 1.4: Implement 300ms red flash animation for incorrect (#f43f5e)
  - [ ] Subtask 1.5: Use Framer Motion for smooth opacity/scale animation
  - [ ] Subtask 1.6: Detect prefers-reduced-motion media query
  - [ ] Subtask 1.7: Fallback to static color change if reduced motion enabled
  - [ ] Subtask 1.8: Auto-trigger onComplete after animation duration
  - [ ] Subtask 1.9: Full-screen overlay with pointer-events-none
  - [ ] Subtask 1.10: Add TypeScript interface: FeedbackFlashProps

- [ ] Task 2: Create audio feedback utilities (AC: #2)
  - [ ] Subtask 2.1: Create `src/lib/audio/feedback.ts`
  - [ ] Subtask 2.2: Function: playCorrectSound() - plays correct.mp3
  - [ ] Subtask 2.3: Function: playIncorrectSound() - plays incorrect.mp3
  - [ ] Subtask 2.4: Load audio files from /public/audio/ directory
  - [ ] Subtask 2.5: Preload audio files for instant playback
  - [ ] Subtask 2.6: Check settingsStore.soundEnabled before playing
  - [ ] Subtask 2.7: Handle audio playback errors gracefully (no crash)
  - [ ] Subtask 2.8: Add volume control (default: 0.7)
  - [ ] Subtask 2.9: Add TypeScript types for audio functions

- [ ] Task 3: Create use-audio hook (AC: #2)
  - [ ] Subtask 3.1: Create `src/hooks/use-audio.ts`
  - [ ] Subtask 3.2: Subscribe to settingsStore.soundEnabled
  - [ ] Subtask 3.3: Return playCorrect and playIncorrect functions
  - [ ] Subtask 3.4: Functions respect soundEnabled setting
  - [ ] Subtask 3.5: Memoize functions with useCallback
  - [ ] Subtask 3.6: Add TypeScript interface: UseAudioReturn

- [ ] Task 4: Add audio files to public directory (AC: #2)
  - [ ] Subtask 4.1: Create `public/audio/` directory
  - [ ] Subtask 4.2: Add correct.mp3 (success chime sound, <50KB)
  - [ ] Subtask 4.3: Add incorrect.mp3 (error buzz sound, <50KB)
  - [ ] Subtask 4.4: Ensure files are optimized for web playback
  - [ ] Subtask 4.5: Test audio files play correctly in browser

- [ ] Task 5: Integrate feedback into training flow (AC: #1, #2, #3, #4, #5)
  - [ ] Subtask 5.1: Update `src/app/(main)/train/[moduleId]/page.tsx`
  - [ ] Subtask 5.2: Add feedback state to session state machine
  - [ ] Subtask 5.3: On user answer: show FeedbackFlash with correct/incorrect type
  - [ ] Subtask 5.4: Trigger audio feedback simultaneously with visual
  - [ ] Subtask 5.5: Record response time (Date.now() - roundStartTime)
  - [ ] Subtask 5.6: Update score in trainingStore immediately
  - [ ] Subtask 5.7: After FeedbackFlash completes: 500ms pause
  - [ ] Subtask 5.8: After pause: advance to next round or session complete
  - [ ] Subtask 5.9: Ensure timer continues during feedback (AC6)
  - [ ] Subtask 5.10: Pass RoundResult to trainingStore.completeRound()

- [ ] Task 6: Update training store for feedback integration (AC: #4, #5)
  - [ ] Subtask 6.1: Update `src/lib/stores/training-store.ts`
  - [ ] Subtask 6.2: Modify completeRound to accept response time
  - [ ] Subtask 6.3: Calculate score increment based on correct/incorrect
  - [ ] Subtask 6.4: Update cumulative session score immediately
  - [ ] Subtask 6.5: Store round result with responseTimeMs
  - [ ] Subtask 6.6: Add TypeScript types for RoundResult if not exist

- [ ] Task 7: Add reduced motion support (AC: #8)
  - [ ] Subtask 7.1: Detect prefers-reduced-motion in FeedbackFlash
  - [ ] Subtask 7.2: If reduced motion: skip scale/opacity animation
  - [ ] Subtask 7.3: If reduced motion: show static background color change only
  - [ ] Subtask 7.4: Maintain same 300ms duration for consistency
  - [ ] Subtask 7.5: Test with browser reduced motion setting enabled

- [ ] Task 8: Unit test FeedbackFlash component (AC: #1, #7, #8)
  - [ ] Subtask 8.1: Create `tests/unit/components/feedback-flash.test.tsx`
  - [ ] Subtask 8.2: Test: renders with correct type (green flash)
  - [ ] Subtask 8.3: Test: renders with incorrect type (red flash)
  - [ ] Subtask 8.4: Test: calls onComplete after 300ms
  - [ ] Subtask 8.5: Test: respects reduced motion (static color)
  - [ ] Subtask 8.6: Test: full-screen overlay with correct styles

- [ ] Task 9: Unit test audio utilities (AC: #2)
  - [ ] Subtask 9.1: Create `tests/unit/lib/audio/feedback.test.ts`
  - [ ] Subtask 9.2: Mock HTMLAudioElement
  - [ ] Subtask 9.3: Test: playCorrectSound plays correct.mp3
  - [ ] Subtask 9.4: Test: playIncorrectSound plays incorrect.mp3
  - [ ] Subtask 9.5: Test: respects soundEnabled setting
  - [ ] Subtask 9.6: Test: handles audio errors gracefully
  - [ ] Subtask 9.7: Test: volume set correctly

- [ ] Task 10: Unit test use-audio hook (AC: #2)
  - [ ] Subtask 10.1: Create `tests/unit/hooks/use-audio.test.ts`
  - [ ] Subtask 10.2: Test: playCorrect calls correct sound when enabled
  - [ ] Subtask 10.3: Test: playCorrect silent when soundEnabled false
  - [ ] Subtask 10.4: Test: playIncorrect calls incorrect sound when enabled
  - [ ] Subtask 10.5: Test: playIncorrect silent when soundEnabled false
  - [ ] Subtask 10.6: Test: functions are memoized (stable references)

- [ ] Task 11: Integration test feedback flow (AC: #1-#6)
  - [ ] Subtask 11.1: Create `tests/integration/feedback-flow.test.tsx`
  - [ ] Subtask 11.2: Test: answer → visual flash → audio play → score update → pause → next round
  - [ ] Subtask 11.3: Test: correct answer updates score correctly
  - [ ] Subtask 11.4: Test: incorrect answer does not increase score
  - [ ] Subtask 11.5: Test: response time recorded accurately
  - [ ] Subtask 11.6: Test: timer continues during feedback

- [ ] Task 12: E2E test feedback system (AC: #1-#8)
  - [ ] Subtask 12.1: Update `tests/e2e/training-session-flow.spec.ts`
  - [ ] Subtask 12.2: Test: answer correctly → green flash appears
  - [ ] Subtask 12.3: Test: answer incorrectly → red flash appears
  - [ ] Subtask 12.4: Test: audio plays when sound enabled (mock audio)
  - [ ] Subtask 12.5: Test: no audio when sound disabled
  - [ ] Subtask 12.6: Test: score increases after correct answer
  - [ ] Subtask 12.7: Test: 500ms pause before next round
  - [ ] Subtask 12.8: Test: reduced motion setting disables animation

## Dev Notes

### Requirements Context Summary

**From Epic 3 Tech Spec (tech-spec-epic-3.md:556-564):**

**AC-3.3: Exercise Feedback System (Story 3.3)**
1. When user selects answer → immediate visual feedback: green flash (correct) or red flash (incorrect) - 300ms duration
2. Audio feedback plays (if sound enabled): chime (correct) or buzz (incorrect)
3. Brief pause (500ms) before next round
4. Score updates in real-time
5. Response time is recorded
6. Feedback does not interrupt the timer
7. Animation uses Framer Motion
8. Reduced motion is respected (no flash, just color change)

**Core Requirements:**
- **Visual Feedback:** 300ms full-screen flash animation
  - Correct: Green (#10b981 - Emerald 500)
  - Incorrect: Red (#f43f5e - Rose 500)
  - Framer Motion for smooth animation
  - Respect prefers-reduced-motion (static color instead of animation)
- **Audio Feedback:** Play sound immediately on answer
  - correct.mp3 for successful answers
  - incorrect.mp3 for errors
  - Check settingsStore.soundEnabled before playing
  - Graceful degradation if audio unavailable
- **Timing:** 300ms feedback flash + 500ms pause = 800ms total before next round
- **Score Update:** Increment cumulative score immediately (real-time)
- **Response Time:** Record milliseconds from exercise display to user answer
- **Timer Continuity:** Session timer keeps running during feedback (AC6)

**From Epic 3 Tech Spec (tech-spec-epic-3.md:54-87):**

**Component Architecture:**
```
src/components/training/feedback-flash.tsx     # 300ms green/red flash
src/lib/audio/feedback.ts                      # Audio playback utilities
src/hooks/use-audio.ts                         # Audio hook respecting settings
public/audio/correct.mp3                       # Success sound
public/audio/incorrect.mp3                     # Error sound
```

**From Epic 3 Tech Spec (tech-spec-epic-3.md:110-119):**

**RoundResult (embedded in Session)**
```typescript
interface RoundResult {
  roundNumber: number;           // 1-10 (or configured max rounds)
  exerciseType: string;          // e.g., "fragment-matching"
  correct: boolean;
  responseTimeMs: number;        // Time from exercise display to response
  timestamp: Date;               // When round completed
  exerciseData?: any;            // Optional: store exercise for review
}
```

**From UX Spec (ux-design-specification.md:99-110):**

**Training Drill Interface:**
- **Feedback:** Immediate color flash (green/red)
- **Timing:** 0.5s for feedback visualization
- **Audio:** Optional sound effects (respect user settings)
- **Accessibility:** Reduced motion support

**From Architecture (architecture.md:524-533):**

**Exercise Consistency:**
| Rule | Standard |
|------|----------|
| Countdown | Always 3-2-1 countdown before exercise starts |
| Round duration | Configurable per module, default 30 seconds |
| Feedback flash | 300ms duration, green (#10b981) or red (#f43f5e) |
| Audio feedback | Play immediately on correct/incorrect, respect settings |
| Session complete | Always show XP earned, score, option to continue |

### Structure Alignment Summary

**From Epic 3 Tech Spec (tech-spec-epic-3.md:54-87):**

**Files to Create:**
```
src/
├── components/
│   └── training/
│       └── feedback-flash.tsx                 # NEW: 300ms flash animation
├── hooks/
│   └── use-audio.ts                           # NEW: Audio feedback hook
└── lib/
    └── audio/
        └── feedback.ts                        # NEW: Audio utilities

public/
└── audio/
    ├── correct.mp3                            # NEW: Success sound
    └── incorrect.mp3                          # NEW: Error sound

tests/
├── unit/
│   ├── components/
│   │   └── feedback-flash.test.tsx            # NEW: Flash component tests
│   ├── hooks/
│   │   └── use-audio.test.ts                  # NEW: Audio hook tests
│   └── lib/
│       └── audio/
│           └── feedback.test.ts               # NEW: Audio utility tests
├── integration/
│   └── feedback-flow.test.tsx                 # NEW: Integration tests
└── e2e/
    └── training-session-flow.spec.ts          # UPDATE: Add feedback tests
```

**Files to Update:**
```
src/
├── app/
│   └── (main)/
│       └── train/
│           └── [moduleId]/
│               └── page.tsx                   # UPDATE: Add feedback state to session flow
└── lib/
    └── stores/
        └── training-store.ts                  # UPDATE: Handle response time, score updates
```

**Data Flow:**
```
User Answers Exercise
    ├─ Record response time (Date.now() - roundStartTime)
    ├─ Determine correct/incorrect
    └─ Trigger Feedback:
        ├─ Visual: FeedbackFlash component (300ms)
        │   ├─ Correct: Green (#10b981) flash animation
        │   ├─ Incorrect: Red (#f43f5e) flash animation
        │   └─ Respect prefers-reduced-motion (static color)
        ├─ Audio: use-audio hook
        │   ├─ Check settingsStore.soundEnabled
        │   ├─ Correct: playCorrect() → correct.mp3
        │   └─ Incorrect: playIncorrect() → incorrect.mp3
        └─ After Feedback (800ms total):
            ├─ Update trainingStore.completeRound(roundResult)
            ├─ Update cumulative score
            ├─ Save to Dexie incrementally
            └─ Advance to next round or session complete
```

**Session Flow with Feedback:**
```
intro → countdown → exercise → [USER ANSWERS] → feedback (300ms flash + audio) → pause (500ms) → next round
                                                    ↓
                                    Timer continues running (AC6)
                                    Score updates immediately (AC4)
                                    Response time recorded (AC5)
```

### Learnings from Previous Story

**From Story 3.2: Training Session Container Flow (Status: done)**

#### Services/Patterns to REUSE:

**Training Store:**
- `src/lib/stores/training-store.ts` - Active session state
- Pattern: `trainingStore.completeRound(roundResult)` to save round data
- **Use for Story 3.3:** Call completeRound after feedback completes with responseTimeMs

**Settings Store:**
- `src/lib/stores/settings-store.ts` - Persisted preferences
- Pattern: `const soundEnabled = useSettingsStore(state => state.soundEnabled)`
- **Use for Story 3.3:** Check soundEnabled before playing audio

**Framer Motion:**
- Already installed and used in CountdownTimer component
- Pattern: `<motion.div initial={} animate={} exit={} transition={} />`
- **Use for Story 3.3:** Animate feedback flash with opacity and scale

**Session State Machine:**
- `src/app/(main)/train/[moduleId]/page.tsx` - Session lifecycle
- Pattern: SessionState enum with transitions (intro → countdown → exercise → complete)
- **Use for Story 3.3:** Add 'feedback' state between exercise and next round

**Timer Hook:**
- `src/hooks/use-timer.ts` - Timer management with state
- Pattern: Timer continues running during feedback (AC6 requirement)
- **Use for Story 3.3:** Do not pause timer during feedback flash

**Dexie Database:**
- `src/lib/db/index.ts` - Session persistence
- Pattern: `await db.sessions.update(sessionId, { rounds: updatedRounds })`
- **Use for Story 3.3:** Save round results with responseTimeMs incrementally

**TypeScript Patterns:**
- Strict mode compliance across all files
- Interface definitions for all props and return types
- **Use for Story 3.3:** Define FeedbackFlashProps, UseAudioReturn, RoundResult types

#### New Patterns for Story 3.3:

**FeedbackFlash Component:**
```typescript
// src/components/training/feedback-flash.tsx
'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useEffect } from 'react';

interface FeedbackFlashProps {
  type: 'correct' | 'incorrect' | null;
  onComplete: () => void;
}

export function FeedbackFlash({ type, onComplete }: FeedbackFlashProps) {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (type) {
      const timer = setTimeout(onComplete, 300); // 300ms flash duration
      return () => clearTimeout(timer);
    }
  }, [type, onComplete]);

  if (!type) return null;

  const color = type === 'correct' ? '#10b981' : '#f43f5e'; // Emerald-500 or Rose-500

  if (prefersReducedMotion) {
    // Static color change for reduced motion
    return (
      <div
        className="fixed inset-0 pointer-events-none z-50"
        style={{ backgroundColor: color, opacity: 0.3 }}
      />
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        key={type}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 0.4, scale: 1 }}
        exit={{ opacity: 0, scale: 1.05 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0 pointer-events-none z-50"
        style={{ backgroundColor: color }}
      />
    </AnimatePresence>
  );
}
```

**Audio Feedback Utilities:**
```typescript
// src/lib/audio/feedback.ts
let correctAudio: HTMLAudioElement | null = null;
let incorrectAudio: HTMLAudioElement | null = null;

// Preload audio files
if (typeof window !== 'undefined') {
  correctAudio = new Audio('/audio/correct.mp3');
  correctAudio.volume = 0.7;
  correctAudio.preload = 'auto';

  incorrectAudio = new Audio('/audio/incorrect.mp3');
  incorrectAudio.volume = 0.7;
  incorrectAudio.preload = 'auto';
}

export function playCorrectSound(): void {
  if (correctAudio) {
    correctAudio.currentTime = 0; // Reset to start
    correctAudio.play().catch((error) => {
      console.warn('Failed to play correct sound:', error);
    });
  }
}

export function playIncorrectSound(): void {
  if (incorrectAudio) {
    incorrectAudio.currentTime = 0; // Reset to start
    incorrectAudio.play().catch((error) => {
      console.warn('Failed to play incorrect sound:', error);
    });
  }
}
```

**use-audio Hook:**
```typescript
// src/hooks/use-audio.ts
import { useCallback } from 'react';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { playCorrectSound, playIncorrectSound } from '@/lib/audio/feedback';

interface UseAudioReturn {
  playCorrect: () => void;
  playIncorrect: () => void;
}

export function useAudio(): UseAudioReturn {
  const soundEnabled = useSettingsStore((state) => state.soundEnabled);

  const playCorrect = useCallback(() => {
    if (soundEnabled) {
      playCorrectSound();
    }
  }, [soundEnabled]);

  const playIncorrect = useCallback(() => {
    if (soundEnabled) {
      playIncorrectSound();
    }
  }, [soundEnabled]);

  return { playCorrect, playIncorrect };
}
```

**Training Page with Feedback Integration:**
```typescript
// src/app/(main)/train/[moduleId]/page.tsx
'use client';

import { useState, useCallback } from 'react';
import { FeedbackFlash } from '@/components/training/feedback-flash';
import { useAudio } from '@/hooks/use-audio';
import { useTrainingStore } from '@/lib/stores/training-store';

type SessionState = 'intro' | 'countdown' | 'exercise' | 'feedback' | 'complete';

export default function TrainingSessionPage({ params }: { params: { moduleId: string } }) {
  const [sessionState, setSessionState] = useState<SessionState>('intro');
  const [feedbackType, setFeedbackType] = useState<'correct' | 'incorrect' | null>(null);
  const [roundStartTime, setRoundStartTime] = useState<number>(0);

  const { playCorrect, playIncorrect } = useAudio();
  const completeRound = useTrainingStore((state) => state.completeRound);
  const currentRound = useTrainingStore((state) => state.currentRound);

  // Called when user answers exercise
  const handleUserAnswer = useCallback((isCorrect: boolean) => {
    const responseTimeMs = Date.now() - roundStartTime;

    // Show feedback
    setFeedbackType(isCorrect ? 'correct' : 'incorrect');
    setSessionState('feedback');

    // Play audio
    if (isCorrect) {
      playCorrect();
    } else {
      playIncorrect();
    }

    // Save round result (async, non-blocking)
    completeRound({
      roundNumber: currentRound,
      exerciseType: 'placeholder', // Will be set by exercise generator
      correct: isCorrect,
      responseTimeMs,
      timestamp: new Date(),
    });
  }, [roundStartTime, currentRound, playCorrect, playIncorrect, completeRound]);

  // Called after feedback flash completes (300ms)
  const handleFeedbackComplete = useCallback(() => {
    setFeedbackType(null);

    // 500ms pause before next round
    setTimeout(() => {
      // Advance to next round or complete
      const totalRounds = useTrainingStore.getState().totalRounds;
      if (currentRound < totalRounds) {
        setSessionState('exercise');
        setRoundStartTime(Date.now());
      } else {
        setSessionState('complete');
      }
    }, 500);
  }, [currentRound]);

  return (
    <>
      {/* Feedback flash overlay */}
      <FeedbackFlash type={feedbackType} onComplete={handleFeedbackComplete} />

      {/* Session content based on state */}
      {sessionState === 'exercise' && (
        <div>
          {/* Exercise UI */}
          <button onClick={() => handleUserAnswer(true)}>Correct Answer</button>
          <button onClick={() => handleUserAnswer(false)}>Incorrect Answer</button>
        </div>
      )}
    </>
  );
}
```

**RoundResult Type:**
```typescript
// src/types/training.ts (or in training-store.ts)
export interface RoundResult {
  roundNumber: number;           // 1-10
  exerciseType: string;          // e.g., "fragment-matching"
  correct: boolean;
  responseTimeMs: number;        // Time from exercise display to response
  timestamp: Date;               // When round completed
  exerciseData?: any;            // Optional: store exercise for review
}
```

#### Technical Constraints:

**Feedback Timing:**
- 300ms visual flash duration (UX spec requirement)
- 500ms pause after flash before next round
- Total: 800ms feedback cycle
- Timer does NOT pause during feedback (AC6)
- Target: <100ms response to show feedback (NFR2)

**Audio Requirements:**
- Preload audio files on page load for instant playback
- Audio files < 50KB each (architecture.md performance requirement)
- Graceful degradation if audio unavailable (no crash)
- Respect settingsStore.soundEnabled (FR49)
- Volume default: 0.7 (not too loud)

**Animation Performance:**
- Use Framer Motion with GPU-accelerated properties (transform, opacity)
- Detect prefers-reduced-motion media query
- Fallback to static color if reduced motion enabled
- Full-screen overlay with pointer-events-none (no interaction blocking)
- Target: 60fps smooth animation

**Score Updates:**
- Increment cumulative score immediately on correct answer
- Do not update score on incorrect answer (remains same)
- Score displayed in real-time (AC4)
- Score persists to Dexie via completeRound action

**Response Time Recording:**
- Record Date.now() when exercise displays (roundStartTime)
- Record Date.now() when user answers
- Calculate difference: responseTimeMs
- Store in RoundResult entity
- Used for performance analysis (future: Epic 6 metrics)

**State Machine Integration:**
- Add 'feedback' state to SessionState enum
- Transition: exercise → feedback → (pause) → next exercise
- Feedback state shows FeedbackFlash overlay
- After feedback: auto-advance to next round (no user action)

**Accessibility:**
- Respect prefers-reduced-motion (static color instead of animation)
- Audio is optional (can be disabled in settings)
- Visual feedback alone is sufficient (redundant encoding)
- Full keyboard navigation support (no mouse required)

### References

- **Tech Spec:** [docs/sprint-artifacts/tech-spec-epic-3.md](../sprint-artifacts/tech-spec-epic-3.md)
  - AC-3.3 requirements: lines 556-564
  - RoundResult definition: lines 110-119
  - Component architecture: lines 54-87
  - Feedback system service: line 84

- **Architecture:** [docs/architecture.md](../architecture.md)
  - Component locations: lines 124-130
  - Exercise consistency: lines 524-533
  - Performance targets: lines 691-718

- **Epics:** [docs/epics.md](../epics.md)
  - Story 3.3 acceptance criteria: lines 712-743
  - Prerequisites: Story 3.2 (Session Container)

- **UX Spec:** [docs/ux-design-specification.md](../ux-design-specification.md)
  - Training drill interface: lines 99-110
  - Feedback timing: line 102

- **Previous Stories:**
  - [3-2-training-session-container-flow.md](./3-2-training-session-container-flow.md) - Session state machine, timer hook, training store
  - [1-5-zustand-stores-setup.md](./1-5-zustand-stores-setup.md) - Settings store patterns
  - [1-2-design-system-theme-configuration.md](./1-2-design-system-theme-configuration.md) - Framer Motion setup, color tokens

## Dev Agent Record

### Context Reference

- docs/sprint-artifacts/3-3-exercise-feedback-system.context.xml

### Agent Model Used

{{agent_model_name_version}}

### Debug Log References

### Completion Notes List

### File List
