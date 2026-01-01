# Epic Technical Specification: Training Framework & First Module (Pattern Recognition)

Date: 2025-12-31
Author: Andrew
Epic ID: 3
Status: Draft

---

## Overview

Epic 3 delivers the core training exercise framework that enables all cognitive skill training in PuzzleTrainer. This epic implements the distraction-free, full-screen training session flow (UX spec "Focus Mode" design direction) with immediate feedback, XP-based scoring, and session persistence. The first training module - Pattern Recognition - is fully implemented, providing users with two exercise types: Fragment Matching and Find the Piece, covering FR22-24.

This epic establishes reusable patterns and infrastructure (exercise generators, scoring algorithms, session containers, feedback systems) that subsequent training modules (Color Discrimination, Mental Rotation, Visual Search in Epic 4) will build upon. After this epic, users can browse available modules (FR14), complete timed training sessions (FR15-18), see their scores and XP earned (FR19), adjust difficulty (FR20), and have all session data persisted offline-first with cloud sync (FR21).

## Objectives and Scope

**In Scope:**
- Training module browser showing available modules with progress indicators (Story 3.1)
- Full-screen training session container with 3-2-1 countdown, timer, round counter, exit confirmation (Story 3.2)
- Immediate visual (300ms flash) and audio feedback for correct/incorrect responses (Story 3.3)
- Session completion screen with score, XP calculation (base 10 + score% * 40), time, accuracy breakdown (Story 3.4)
- Pattern Recognition module with Fragment Matching exercise (Story 3.5)
- Pattern Recognition module with Find the Piece exercise (Story 3.6)
- Difficulty selection and adjustment system (Easy/Medium/Hard) affecting time limits and complexity (Story 3.7)
- Incremental session persistence to Dexie, sync queue management, resume incomplete sessions (Story 3.8)
- Exercise generation algorithms producing varied, unambiguous exercises
- Responsive design for mobile and desktop training experiences
- Offline-first session recording with cloud sync when online

**Out of Scope:**
- Additional training modules beyond Pattern Recognition (Epic 4)
- Adaptive difficulty based on performance (Growth feature)
- Assessment system integration (Epic 5)
- Progress tracking dashboard and graphs (Epic 6)
- Gamification features beyond basic XP (achievements, streaks, daily challenges in Epic 7)
- Peripheral vision training or competition simulation modes (Growth features)
- Multiplayer or leaderboard features (Vision features)

## System Architecture Alignment

**Framework & Routing:**
- Next.js 15 App Router route structure: `/train` (module browser), `/train/[moduleId]` (training session)
- Route groups: `(main)` layout provides navigation, training sessions hide nav for full-screen focus mode
- React Server Components for module browser page, Client Components for interactive training

**Data Architecture:**
- **Dexie (IndexedDB):** Primary storage for sessions, skill_progress, sync_queue tables
- **Zustand:** `trainingStore` manages active session state (timer, current round, score, paused)
- **Zustand:** `settingsStore` (persisted) provides soundEnabled, defaultDifficulty preferences
- Offline-first: All writes to Dexie first, queued for Supabase sync when online
- Session entity: id, userId, moduleId, difficulty, startedAt, completedAt, score, rounds[], xpEarned, synced

**Component Architecture (per arch doc):**
- `src/components/training/exercise-container.tsx` - Full-screen wrapper
- `src/components/training/countdown-timer.tsx` - Pre-exercise 3-2-1
- `src/components/training/session-timer.tsx` - Active timer with warning states
- `src/components/training/feedback-flash.tsx` - 300ms green/red flash with Framer Motion
- `src/components/training/session-complete.tsx` - Results + XP screen
- `src/components/assessment/skill-card.tsx` - Module browser cards

**Exercise Generator Pattern:**
- `src/lib/exercises/pattern-recognition/generator.ts` - Produces exercise data
- `src/lib/exercises/pattern-recognition/scorer.ts` - Validates responses, calculates scores
- Generators accept difficulty parameter, return exercise data (not components)
- Scorers accept user response + exercise data, return score + feedback

**Constraints:**
- NFR2: <100ms interaction response (local-first data, optimistic UI)
- NFR3: Smooth mobile performance (Framer Motion with will-change, reduced motion support)
- NFR13-16: Offline capability (Dexie for local storage, service worker for assets)
- UX spec: Energetic Purple theme (#8b5cf6), dark mode default, Focus Mode during training

## Detailed Design

### Services and Modules

| Module/Service | Responsibility | Inputs | Outputs | Owner |
|----------------|----------------|--------|---------|-------|
| **TrainingModuleBrowser** | Display available training modules, show progress, handle navigation | userId, skill definitions, progress data from Dexie | Rendered module cards with progress | `src/app/(main)/train/page.tsx` |
| **TrainingSessionContainer** | Manage session lifecycle, orchestrate rounds, handle timer, exit flow | moduleId, difficulty, user settings | Session state, navigation to results | `src/app/(main)/train/[moduleId]/page.tsx` |
| **ExerciseGenerator (Pattern Recognition)** | Generate varied, unambiguous exercises for Fragment Matching and Find the Piece | difficulty, round number | Exercise data (images, correct answer, options) | `src/lib/exercises/pattern-recognition/generator.ts` |
| **ExerciseScorer (Pattern Recognition)** | Validate user responses, calculate round scores | exercise data, user response, response time | score, correct/incorrect, feedback | `src/lib/exercises/pattern-recognition/scorer.ts` |
| **FeedbackSystem** | Display immediate visual/audio feedback | correct/incorrect, sound settings | Flash animation, audio playback | `src/components/training/feedback-flash.tsx`, `src/hooks/use-audio.ts` |
| **SessionScorer** | Calculate session score and XP from all rounds | rounds[], difficulty | session score (0-100), XP earned | `src/lib/utils/scoring.ts` |
| **SessionPersistenceService** | Save rounds incrementally, manage sync queue, handle resume | session data, sync status | Dexie writes, sync operations | `src/lib/db/` hooks and sync logic |
| **TimerManager** | Manage countdown and session timers with state changes | session config, round duration | timer state, warnings, completion events | `src/hooks/use-timer.ts` |

### Data Models and Contracts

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

**Training Store (Zustand - ephemeral session state)**
```typescript
interface TrainingState {
  sessionId: string | null;
  moduleId: string | null;
  difficulty: 'easy' | 'medium' | 'hard';
  currentRound: number;
  totalRounds: number;
  score: number;                 // Current cumulative score
  rounds: RoundResult[];
  timerSeconds: number;
  isPaused: boolean;
  startSession: (moduleId: string, difficulty: string) => void;
  completeRound: (result: RoundResult) => void;
  endSession: () => void;
  resetSession: () => void;
}
```

**Exercise Data Contracts**

**Fragment Matching Exercise:**
```typescript
interface FragmentMatchingExercise {
  type: 'fragment-matching';
  targetFragment: {
    imageUrl: string;            // Fragment image
    width: number;
    height: number;
  };
  options: Array<{
    id: string;
    imageUrl: string;            // Larger image containing fragment
    isCorrect: boolean;
  }>;
  difficulty: 'easy' | 'medium' | 'hard';
  timeLimit: number;             // seconds
}
```

**Find the Piece Exercise:**
```typescript
interface FindThePieceExercise {
  type: 'find-the-piece';
  targetPiece: {
    imageUrl: string;
    shapeId: string;
  };
  field: {
    pieces: Array<{
      id: string;
      imageUrl: string;
      x: number;                 // Position in field
      y: number;
      isTarget: boolean;
    }>;
  };
  difficulty: 'easy' | 'medium' | 'hard';
  timeLimit: number;
}
```

### APIs and Interfaces

**Exercise Generator Interface**
```typescript
// src/lib/exercises/types.ts
interface ExerciseGenerator<T> {
  generate(difficulty: Difficulty, roundNumber: number): T;
  validateExercise(exercise: T): boolean;  // Ensure exercise is solvable
}

// Pattern Recognition implementation
class PatternRecognitionGenerator implements ExerciseGenerator<FragmentMatchingExercise | FindThePieceExercise> {
  generate(difficulty: Difficulty, roundNumber: number): Exercise {
    const type = roundNumber % 2 === 0 ? 'fragment-matching' : 'find-the-piece';
    return type === 'fragment-matching'
      ? this.generateFragmentMatching(difficulty)
      : this.generateFindThePiece(difficulty);
  }

  private generateFragmentMatching(difficulty: Difficulty): FragmentMatchingExercise;
  private generateFindThePiece(difficulty: Difficulty): FindThePieceExercise;
  validateExercise(exercise: Exercise): boolean;
}
```

**Exercise Scorer Interface**
```typescript
interface ExerciseScorer<T> {
  score(exercise: T, userResponse: any, responseTimeMs: number): ScoringResult;
}

interface ScoringResult {
  correct: boolean;
  points: number;              // 0-100 for this round
  feedback?: string;
  timeBonusApplied?: boolean;
}
```

**Dexie Database API**
```typescript
// src/lib/db/index.ts
class PuzzleTrainerDB extends Dexie {
  sessions!: Table<Session>;
  progress!: Table<SkillProgress>;
  syncQueue!: Table<SyncOperation>;

  async saveSession(session: Session): Promise<string>;
  async updateSession(id: string, updates: Partial<Session>): Promise<void>;
  async getSession(id: string): Promise<Session | undefined>;
  async getUserSessions(userId: string): Promise<Session[]>;
  async getSkillProgress(userId: string, skillId: string): Promise<SkillProgress | undefined>;
  async updateSkillProgress(userId: string, skillId: string, updates: Partial<SkillProgress>): Promise<void>;
}
```

**Zustand Store Actions**
```typescript
// Training Store
interface TrainingActions {
  startSession: (moduleId: string, difficulty: Difficulty) => void;
  completeRound: (result: RoundResult) => Promise<void>;  // Saves to Dexie
  pauseSession: () => void;
  resumeSession: () => void;
  endSession: () => Promise<SessionSummary>;
  resetSession: () => void;
}
```

**No REST APIs** (client-side only)
- All training session logic runs client-side
- Data persists to Dexie (IndexedDB)
- Sync to Supabase happens via background sync service (Epic 2)

### Workflows and Sequencing

**Training Session Flow (Happy Path)**

```
User                  Browser UI              TrainingStore          ExerciseGenerator    Dexie
│                         │                        │                       │               │
│ Click Module Card       │                        │                       │               │
├────────────────────────>│                        │                       │               │
│                         │ Display Module Intro   │                       │               │
│                         │ (instructions, diff)   │                       │               │
│ Select Difficulty       │                        │                       │               │
│ Click "Start"           │                        │                       │               │
├────────────────────────>│                        │                       │               │
│                         │ startSession()         │                       │               │
│                         ├───────────────────────>│                       │               │
│                         │                        │ Create Session entity │               │
│                         │                        ├──────────────────────────────────────>│
│                         │                        │<──────────────────────────────────────┤
│                         │                        │ sessionId               │               │
│                         │<───────────────────────┤                       │               │
│ See 3-2-1 Countdown     │                        │                       │               │
│<────────────────────────┤                        │                       │               │
│ (3 seconds)             │                        │                       │               │
│                         │ generate(diff, round=1)│                       │               │
│                         │                        ├──────────────────────>│               │
│                         │                        │<──────────────────────┤               │
│                         │                        │ exerciseData          │               │
│ See Exercise Display    │                        │                       │               │
│<────────────────────────┤                        │                       │               │
│ Session Timer Starts    │                        │                       │               │
│                         │ (user interacts)       │                       │               │
│ User Selects Answer     │                        │                       │               │
├────────────────────────>│                        │                       │               │
│                         │ score(exercise, resp)  │                       │               │
│                         │ → { correct, points }  │                       │               │
│ See Feedback Flash      │                        │                       │               │
│ (300ms green/red)       │                        │                       │               │
│ Hear Audio (if enabled) │                        │                       │               │
│<────────────────────────┤                        │                       │               │
│                         │ completeRound(result)  │                       │               │
│                         ├───────────────────────>│                       │               │
│                         │                        │ Update session rounds │               │
│                         │                        ├──────────────────────────────────────>│
│                         │                        │ (incremental save)    │               │
│                         │ Round 2...             │                       │               │
│                         │ (repeat 10x)           │                       │               │
│                         │                        │                       │               │
│ After Round 10          │                        │                       │               │
│                         │ endSession()           │                       │               │
│                         ├───────────────────────>│                       │               │
│                         │                        │ Calculate score, XP   │               │
│                         │                        │ Update session status │               │
│                         │                        ├──────────────────────────────────────>│
│                         │                        │ Queue for sync        │               │
│                         │                        │ Update SkillProgress  │               │
│ See Session Complete    │                        │                       │               │
│ (Score, XP, Stats)      │                        │                       │               │
│<────────────────────────┤                        │                       │               │
│ Click "Train Again" or  │                        │                       │               │
│ "Back to Modules"       │                        │                       │               │
```

**Exit Mid-Session Flow**

```
User                  Browser UI              TrainingStore          Dexie
│                         │                        │                   │
│ During Session          │                        │                   │
│ Click "Exit"            │                        │                   │
├────────────────────────>│                        │                   │
│                         │ Show Confirmation      │                   │
│                         │ "Save progress?"       │                   │
│ Confirm Exit            │                        │                   │
├────────────────────────>│                        │                   │
│                         │ pauseSession()         │                   │
│                         ├───────────────────────>│                   │
│                         │                        │ Set status:       │
│                         │                        │ 'abandoned'       │
│                         │                        ├──────────────────>│
│                         │                        │ (partial save)    │
│ Navigate away           │                        │                   │
```

**Resume Incomplete Session Flow**

```
User                  Browser UI              TrainingStore          Dexie
│                         │                        │                   │
│ Open App                │                        │                   │
├────────────────────────>│                        │                   │
│                         │ Load incomplete sessions│                  │
│                         │                        ├──────────────────>│
│                         │                        │<──────────────────┤
│                         │                        │ [Session ID, ...]  │
│ See "Resume Session?"   │                        │                   │
│<────────────────────────┤                        │                   │
│ Click "Resume"          │                        │                   │
├────────────────────────>│                        │                   │
│                         │ Load session state     │                   │
│                         │ Continue from current  │                   │
│                         │ round                  │                   │
```

## Non-Functional Requirements

### Performance

**NFR1: Training exercises must load within 2 seconds on standard broadband**
- Implementation: Exercise generators produce lightweight data objects (no large assets)
- Base exercise images preloaded during module intro screen
- Next.js Image optimization for all visual assets
- Target: Module intro → exercise display < 2s

**NFR2: Exercise interactions must respond within 100ms**
- Implementation: Local-first data (Zustand state, no network calls during rounds)
- Optimistic UI updates (feedback shows immediately, save happens async)
- Debounced Dexie writes for round completion
- RequestAnimationFrame for smooth timer updates at 60fps
- Target: Click → feedback flash < 100ms

**NFR3: App must function smoothly on mobile devices (no lag during timed exercises)**
- Implementation: Framer Motion animations with GPU acceleration (transform, opacity only)
- CSS `will-change` on exercise tiles for performance
- Reduced motion support via `prefers-reduced-motion` media query
- Touch targets minimum 44x44px (UX spec)
- Throttled timer updates (every 100ms, not every frame)
- Target: Consistent 60fps on iPhone 12 / Pixel 5 equivalent

**NFR4: Image assets must be optimized for fast loading without quality loss**
- Implementation: Next.js `<Image>` component with automatic WebP conversion
- Lazy loading for off-screen exercise options
- Blur placeholders during load
- Base images sized at 2x for retina, scaled down via CSS
- Target: Exercise images < 100KB each

### Security

**Data Isolation:**
- Session data filtered by userId (from Supabase auth or guest ID)
- Dexie queries always include userId filter
- No cross-user data leakage possible (client-side only, no shared state)

**Input Validation:**
- Exercise generators validate difficulty parameter (enum: easy/medium/hard)
- Round numbers validated (1-10 range)
- User responses sanitized before storage (prevent XSS in session history)

**Client-Side Only (No Server Attacks):**
- No authentication required for training (works offline)
- No sensitive data in training sessions (just scores and timings)
- Sync to Supabase uses existing auth from Epic 2 (Row Level Security applies)

**Content Security:**
- Exercise images served from public/ directory (safe, static assets)
- No user-generated content in this epic
- No external image URLs (all assets bundled)

### Reliability/Availability

**NFR13-16: Offline Capability**
- Implementation: All training logic runs client-side (no network dependency)
- Dexie writes happen synchronously (session data never lost)
- Service worker (from Epic 1) caches static assets and app shell
- Graceful degradation: Training works offline, sync happens when online
- Target: 100% feature availability offline (except initial asset load)

**Session Persistence:**
- Incremental saves: Round results written to Dexie immediately after completion
- Browser crash recovery: On app load, check for sessions with status='in_progress'
- Offer resume or discard for incomplete sessions
- No session data lost due to technical issues (NFR16)

**Error Boundaries:**
- React error boundary at training session route level
- Catch rendering errors, show friendly message with "Try Again" option
- Log errors to console (future: error reporting service)

**Degradation Scenarios:**
- IndexedDB unavailable: Show warning, training disabled (very rare)
- Timer issues: Fall back to manual round advancement
- Audio unavailable: Visual feedback only (no impact on core functionality)

### Observability

**Logging:**
- Client-side console logs for development (debug level)
- Production: Only warnings and errors logged
- Log format: `{ level, message, timestamp, context }`
- Logged events:
  - Session start/complete (with moduleId, difficulty)
  - Exercise generation errors
  - Dexie write failures
  - Sync queue operations

**Metrics (Future - Epic 6):**
- Session completion rate (completed / started)
- Average session duration per module
- Average score per module/difficulty
- Round response times (for performance analysis)

**User Feedback:**
- Toast notifications for errors visible to user
- Session summary shows all relevant metrics
- Error states have actionable messages ("Retry", "Report Issue")

**Development Tools:**
- React DevTools for component inspection
- Zustand DevTools for state debugging
- Dexie.js browser inspector for database queries

## Dependencies and Integrations

**Project Dependencies (from package.json)**

| Dependency | Version | Purpose | Notes |
|------------|---------|---------|-------|
| next | ^15.0.0 | Framework | App Router, React Server Components |
| react | ^18.3.0 | UI library | Client components for interactive training |
| typescript | ^5.0.0 | Type safety | Strict mode enabled |
| tailwindcss | ^4.0.0 | Styling | Custom theme with UX tokens |
| framer-motion | ^11.0.0 | Animations | Feedback flash, countdown, transitions |
| dexie | ^4.0.0 | IndexedDB | Session persistence, offline storage |
| dexie-react-hooks | ^1.1.0 | React integration | `useLiveQuery` for reactive data |
| zustand | ^5.0.0 | State management | Training session state, settings |
| date-fns | ^3.0.0 | Date utilities | Timezone-aware date handling |
| @supabase/supabase-js | ^2.0.0 | Backend client | Sync service (used in Epic 2) |

**Dev Dependencies:**
| Dependency | Version | Purpose |
|------------|---------|---------|
| vitest | ^2.0.0 | Unit testing |
| @playwright/test | ^1.0.0 | E2E testing |
| eslint | ^8.0.0 | Linting |

**Internal Dependencies (from Epic 1):**
- Dexie database schema (Story 1.4): `sessions`, `progress` tables
- Zustand stores (Story 1.5): `trainingStore`, `settingsStore`, `gamificationStore`
- Layout components (Story 1.3): Header, mobile nav (hidden during training)
- Design system (Story 1.2): Color tokens, typography, spacing

**Internal Dependencies (from Epic 2):**
- User authentication: `userStore` provides userId (guest or authenticated)
- Sync service: Background sync of completed sessions to Supabase

**External Integrations:**
- None (all client-side, no third-party APIs)

**Asset Dependencies:**
- Base exercise images: Stored in `public/images/exercises/pattern-recognition/`
- Audio files: `public/audio/correct.mp3`, `public/audio/incorrect.mp3`
- Fonts: Inter (UI), JetBrains Mono (timers) - loaded via `next/font`

**Browser APIs:**
- IndexedDB (via Dexie)
- Web Audio API (for sound feedback)
- RequestAnimationFrame (for timer)
- LocalStorage (for settings persistence via Zustand)
- Service Worker (for offline, from Epic 1)

## Acceptance Criteria (Authoritative)

These acceptance criteria are extracted from Epic 3 stories in epics.md and serve as the definitive requirements for implementation and testing.

**AC-3.1: Training Module Browser (Story 3.1)**
1. User navigates to `/train` and sees grid of skill cards
2. Each card shows: skill icon, name, description, progress bar, current level
3. Cards are grouped by category (Visual Processing, Spatial Reasoning, etc.)
4. Available modules are clickable; locked modules show lock icon
5. "Recommended" badge appears on modules matching weak skills (if assessment done)
6. Clicking a card navigates to `/train/[moduleId]`
7. Layout is responsive: 1 column mobile, 2 tablet, 3-4 desktop

**AC-3.2: Training Session Container & Flow (Story 3.2)**
1. User clicks training module → full-screen mode activates (navigation hidden)
2. Module intro displays with instructions and difficulty selector (easy/medium/hard)
3. "Start Training" button begins session
4. 3-2-1 countdown animation plays (per UX spec)
5. Exercises present one at a time
6. Session timer visible in top-right (high visibility)
7. Round counter shows progress (e.g., "Round 5 of 10")
8. "Exit" button (top-left) exits with confirmation
9. 10 rounds per session by default
10. Each round has individual time limit based on difficulty

**AC-3.3: Exercise Feedback System (Story 3.3)**
1. When user selects answer → immediate visual feedback: green flash (correct) or red flash (incorrect) - 300ms duration
2. Audio feedback plays (if sound enabled): chime (correct) or buzz (incorrect)
3. Brief pause (500ms) before next round
4. Score updates in real-time
5. Response time is recorded
6. Feedback does not interrupt the timer
7. Animation uses Framer Motion
8. Reduced motion is respected (no flash, just color change)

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

**AC-3.5: Pattern Recognition - Fragment Matching (Story 3.5)**
1. User in Pattern Recognition session sees Fragment Matching exercise:
   - Target image fragment displayed prominently
   - 4-6 larger image sections below
   - One section contains exact fragment
2. User taps/clicks section containing fragment
3. Timer counts down for round (5-15s based on difficulty)
4. Difficulty affects fragment sizes:
   - Easy: Large fragments, high contrast
   - Medium: Medium fragments, moderate similarity
   - Hard: Small fragments, similar textures
5. Images are procedurally varied (not repetitive)

**AC-3.6: Pattern Recognition - Find the Piece (Story 3.6)**
1. User in Pattern Recognition session sees Find the Piece exercise:
   - Target piece shape/image at top
   - Cluttered field with many pieces below
   - One piece matches target exactly
2. User taps/clicks matching piece
3. Timer counts down (5-20s based on difficulty)
4. Distractor pieces are visually similar but not identical
5. Difficulty affects:
   - Easy: Few distractors, high visual difference
   - Medium: More distractors, moderate similarity
   - Hard: Many distractors, subtle differences
6. Field size adapts to screen size

**AC-3.7: Difficulty Adjustment System (Story 3.7)**
1. On module intro screen, user selects difficulty (Easy/Medium/Hard)
2. Exercises adjust parameters:
   - Time limits change (Easy: generous, Hard: tight)
   - Visual complexity changes
   - Distractor similarity changes
3. Default difficulty preference saved in settingsStore
4. Difficulty shown during session
5. User can change difficulty between sessions

**AC-3.8: Training Session Persistence (Story 3.8)**
1. When user completes a round → round result saved to Dexie immediately
2. If user exits mid-session → partial progress saved
3. If browser crashes → user can resume or see partial session on app load
4. If offline → sessions queue for sync when back online
5. Session history available in progress section
6. Session entity includes status: 'in_progress' | 'completed' | 'abandoned'

## Traceability Mapping

| AC | Spec Section(s) | Component(s) / API(s) | Test Idea |
|----|-----------------|----------------------|-----------|
| AC-3.1.1-7 | Services: TrainingModuleBrowser | `src/app/(main)/train/page.tsx`, `SkillCard` | E2E: Navigate to /train, verify all cards render, click card navigates |
| AC-3.2.1-10 | Services: TrainingSessionContainer, Workflows | `src/app/(main)/train/[moduleId]/page.tsx`, `ExerciseContainer`, `CountdownTimer` | E2E: Start session, verify countdown, timer, rounds progress |
| AC-3.3.1-8 | Services: FeedbackSystem, NFR2 | `FeedbackFlash`, `use-audio` hook | Unit: Test feedback timing, E2E: Verify flash/audio on answer |
| AC-3.4.1-7 | Services: SessionScorer, Data: Session entity | `SessionComplete`, `scoring.ts`, Dexie save | Unit: Test XP calculation, E2E: Complete session, verify results |
| AC-3.5.1-5 | Services: ExerciseGenerator (Pattern), Data: FragmentMatchingExercise | `pattern-recognition/generator.ts`, `pattern-recognition/scorer.ts` | Unit: Generate exercise, validate structure, E2E: Complete fragment matching round |
| AC-3.6.1-6 | Services: ExerciseGenerator (Pattern), Data: FindThePieceExercise | `pattern-recognition/generator.ts`, `pattern-recognition/scorer.ts` | Unit: Generate exercise, validate targets, E2E: Complete find the piece round |
| AC-3.7.1-5 | Services: TrainingSessionContainer, Data: settingsStore | Difficulty selection UI, exercise generators | Unit: Test difficulty param, E2E: Change difficulty, verify exercise changes |
| AC-3.8.1-6 | Services: SessionPersistenceService, Data: Session.status | Dexie save/update, sync queue | Unit: Test incremental save, Integration: Browser crash recovery |

**FR → AC → Implementation Mapping:**

| FR | Description | AC | Implementation |
|----|-------------|-----|----------------|
| FR14 | Browse training modules by category | AC-3.1 | `/train` page with SkillCard components |
| FR15 | Start training session | AC-3.2 | Session container with module intro |
| FR16 | Clear instructions before exercises | AC-3.2.2 | Module intro screen |
| FR17 | Timed challenges appropriate to skill | AC-3.2.10, AC-3.5.3, AC-3.6.3 | Exercise generators with time limits |
| FR18 | Immediate feedback (correct/incorrect) | AC-3.3 | FeedbackFlash component, audio hooks |
| FR19 | Display session score upon completion | AC-3.4.1 | SessionComplete component, scoring logic |
| FR20 | Adjust difficulty level | AC-3.7 | Difficulty selector, settingsStore |
| FR21 | Track performance metrics | AC-3.8 | Dexie session storage with rounds[] |
| FR22 | Pattern recognition - fragment matching | AC-3.5 | Fragment matching exercise type |
| FR23 | Pattern recognition - find the piece | AC-3.6 | Find the piece exercise type |
| FR24 | Pattern recognition difficulty scaling | AC-3.5.4, AC-3.6.5, AC-3.7 | Difficulty parameter in generators |

## Risks, Assumptions, Open Questions

**Risks:**

| Risk | Severity | Mitigation |
|------|----------|------------|
| **Exercise generation produces unsolvable/ambiguous exercises** | High | Implement `validateExercise()` method in generators; manual QA testing of generated exercises; seed-based generation for reproducibility |
| **Image assets too large, slow loading on mobile** | Medium | Use Next.js Image optimization; limit base images to <200KB; lazy load off-screen images; test on 3G network |
| **Timer drift/inaccuracy affects scoring fairness** | Medium | Use RequestAnimationFrame for precise timing; test timer accuracy over long sessions; allow manual time entry as fallback |
| **IndexedDB quota exceeded on low-storage devices** | Low | Monitor storage usage; implement cleanup of old sessions; warn user if quota low; essential data <5MB |
| **Framer Motion animations cause performance issues on low-end devices** | Medium | Use GPU-accelerated properties only (transform, opacity); respect `prefers-reduced-motion`; test on low-end devices |
| **Audio files don't play on some browsers/devices** | Low | Graceful degradation (visual feedback only); test on Safari iOS, Chrome Android; small file sizes (<50KB) |

**Assumptions:**

| Assumption | Validation Needed |
|------------|-------------------|
| Users have stable internet for initial asset load (then offline works) | Monitor analytics for offline usage patterns |
| 10 rounds per session is optimal length (5-10 minutes) | User feedback in Epic 6; may adjust based on retention data |
| Fragment matching and find the piece exercises are engaging and effective | User testing; compare assessment scores before/after training |
| XP formula (base 10 + score% * 40) feels rewarding | Iterate based on user feedback in Epic 7 gamification |
| Pattern recognition transfers to actual puzzle solving | Validate via user interviews and improvement metrics |
| Browser IndexedDB support is universal enough | Check caniuse.com; >95% support for target browsers |

**Open Questions:**

| Question | Owner | Resolution Needed By |
|----------|-------|---------------------|
| What base images should we use for pattern recognition exercises? (puzzle images? abstract textures?) | Andrew | Story 3.5 implementation |
| Should we randomize exercise type order, or alternate predictably? | Dev | Story 3.2 implementation |
| How many base images needed to avoid repetition in 10-round sessions? | Dev | Story 3.5 implementation (suggest: 20-30 base images) |
| Should session timer pause during feedback flash? | Andrew/UX | Story 3.3 (suggest: no, keep pressure) |
| What happens if user abandons many sessions? Should we prompt to resume or auto-cleanup? | Dev | Story 3.8 (suggest: prompt once, then auto-cleanup after 7 days) |
| Should we preload next exercise during current round to reduce latency? | Dev | Story 3.2 (suggest: yes, generate during feedback pause) |

## Test Strategy Summary

**Test Levels:**

**1. Unit Tests (Vitest)**
- **Exercise Generators:** Validate exercise data structure, difficulty parameters, randomization
  - `pattern-recognition/generator.test.ts`: Test fragment matching and find the piece generation
  - Verify exercise has exactly one correct answer
  - Verify difficulty affects parameters as specified
- **Exercise Scorers:** Validate scoring logic, response validation
  - `pattern-recognition/scorer.test.ts`: Test correct/incorrect detection, time bonus
- **XP Calculation:** Validate scoring formula
  - `lib/utils/scoring.test.ts`: Test base XP + percentage bonus, streak bonus (from Epic 7)
- **Timer Hook:** Validate countdown, state changes
  - `hooks/use-timer.test.ts`: Test timer accuracy, pause/resume, warnings
- **Zustand Stores:** Validate state mutations
  - `stores/training-store.test.ts`: Test session lifecycle, round completion

**2. Component Tests (Vitest + React Testing Library)**
- **SkillCard:** Render states (default, hover, selected, locked)
- **ExerciseContainer:** Full-screen mode, timer display, round counter
- **FeedbackFlash:** Animation timing, color changes, reduced motion
- **SessionComplete:** XP display, score accuracy, celebration animations

**3. Integration Tests (Playwright)**
- **Dexie Persistence:** Session save/load, incremental round saves
  - Create session, save rounds, verify Dexie contains data
  - Simulate browser crash, reload, verify resume option
- **Exercise Flow:** Generate → display → respond → score → save cycle
- **Sync Queue:** Verify completed sessions added to sync queue

**4. E2E Tests (Playwright) - Priority P1 (High)**
- **AC-3.1 Module Browser:**
  - Navigate to `/train`, verify skill cards render
  - Click card, verify navigation to `/train/pattern-recognition`
- **AC-3.2 Session Flow:**
  - Start session, verify countdown, complete 10 rounds, see results
  - Exit mid-session, verify confirmation, partial save
- **AC-3.3 Feedback:**
  - Answer correctly, verify green flash and chime
  - Answer incorrectly, verify red flash and buzz
  - Disable sound, verify no audio
- **AC-3.4 Session Complete:**
  - Complete session, verify score calculation, XP earned
  - Check Dexie for saved session
- **AC-3.5 Fragment Matching:**
  - Complete one round of fragment matching
  - Verify correct answer detection
- **AC-3.6 Find the Piece:**
  - Complete one round of find the piece
  - Verify target piece identification
- **AC-3.7 Difficulty:**
  - Change difficulty, verify exercise time limits change
  - Verify default difficulty persists
- **AC-3.8 Persistence:**
  - Complete session offline, go online, verify sync queued
  - Start session, refresh browser mid-session, verify resume option

**Coverage Targets:**
- Unit tests: 80%+ coverage for generators, scorers, utilities
- E2E tests: 100% AC coverage (all 41 acceptance criteria tested)
- Critical path: Module browse → start session → complete rounds → see results (must pass)

**Test Data:**
- Base exercise images: 10 sample images for test environment
- Mock difficulty configurations
- Seed-based random generation for reproducible tests

**Performance Tests:**
- Lighthouse: Target score >90 for Performance, Accessibility
- Response time: Verify <100ms feedback (NFR2)
- Animation smoothness: 60fps on reference device

**Accessibility Tests:**
- Keyboard navigation: Tab through module browser, exercise selection
- Screen reader: ARIA labels on all interactive elements
- Reduced motion: Verify animations disabled when `prefers-reduced-motion`
