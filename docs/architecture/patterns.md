# Implementation Patterns

This document captures reusable implementation patterns discovered during development. These patterns have been validated through code reviews and production use.

---

## Table of Contents

1. [State Management Patterns](#state-management-patterns)
2. [Testing Patterns](#testing-patterns)
3. [Component Patterns](#component-patterns)
4. [Data Persistence Patterns](#data-persistence-patterns)

---

## State Management Patterns

### Zustand Persist Hydration Pattern

**Problem:** When using Zustand's `persist` middleware, the store rehydrates asynchronously from localStorage. Components that read persisted values during render may get stale/default values instead of the persisted values.

**Symptom:** Settings don't load correctly, defaults override persisted values, race condition between render and rehydration.

**Root Cause:** Zustand persist middleware rehydration happens asynchronously. Component renders before store is fully rehydrated.

**❌ WRONG - Race Condition:**

```typescript
function DifficultySelector() {
  // This reads the store during render
  const difficulty = useSettingsStore(s => s.defaultDifficulty);

  // This assignment happens BEFORE rehydration completes
  const [localDifficulty, setLocalDifficulty] = useState(difficulty);

  // Result: localDifficulty gets default value, not persisted value
  return <select value={localDifficulty}>...</select>;
}
```

**✅ CORRECT - useEffect Pattern:**

```typescript
function DifficultySelector() {
  // Read the persisted value from store
  const difficulty = useSettingsStore(s => s.defaultDifficulty);

  // Local state for component
  const [localDifficulty, setLocalDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');

  // Sync local state AFTER store rehydrates
  useEffect(() => {
    setLocalDifficulty(difficulty);
  }, [difficulty]); // Re-run when store value changes

  return <select value={localDifficulty}>...</select>;
}
```

**Why This Works:**
1. Component renders initially with default local state ('medium')
2. Store begins async rehydration from localStorage
3. Store finishes rehydration, updates `difficulty` value
4. `useEffect` detects change in `difficulty` dependency
5. `useEffect` runs, updating local state with persisted value
6. Component re-renders with correct persisted value

**When to Use:**
- Any time you sync local component state with a Zustand persist store
- Reading settings that should persist across browser sessions
- Form fields that default to user preferences

**Discovered In:** Story 3.7 (Difficulty Adjustment System)

**References:**
- `src/app/(main)/train/[moduleId]/page.tsx:32-37` - Difficulty selector implementation
- Code Review: Epic 3 Story 3.7 - Hydration race condition fix

---

## Testing Patterns

### Canvas API Testing Strategy

**Problem:** jsdom (Node.js test environment) doesn't fully implement the Canvas API. Tests that use Canvas methods timeout or fail.

**Solution:** Accept E2E-primary testing for visual exercises, skip unit tests for Canvas operations.

**Testing Strategy by Exercise Type:**

| Exercise Type | Unit Tests | Component Tests | E2E Tests | Rationale |
|--------------|------------|----------------|-----------|-----------|
| **Visual (Canvas/Image)** | Skip or minimal | Skip | **Primary** | jsdom Canvas limitations |
| **Logic (Scoring, State)** | **Primary** | Yes | Validation | Pure functions work in Node |
| **Interaction (Timers, Forms)** | Yes | **Primary** | Validation | React components testable |

**Example - Pattern Recognition (Visual Exercise):**

```typescript
// ❌ This will timeout in jsdom
describe('FragmentGenerator', () => {
  it('generates fragment from image', () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d'); // May return null in jsdom
    // Canvas manipulation here will fail or timeout
  });
});

// ✅ Test the logic, skip the Canvas
describe('FragmentGenerator', () => {
  it('calculates fragment bounds correctly', () => {
    const result = calculateFragmentBounds(800, 600, 'medium');
    expect(result.width).toBe(200);
    expect(result.height).toBe(150);
  });

  // Skip Canvas-specific tests
  it.skip('renders fragment to canvas', () => {
    // Skipped - tested in E2E with real browser
  });
});
```

**E2E Test Coverage (Required for Canvas exercises):**

```typescript
// tests/e2e/03-pattern-recognition-fragment.spec.ts
test('fragment matching exercise renders and functions correctly', async ({ page }) => {
  await page.goto('/train/pattern-recognition');
  await page.getByTestId('start-session').click();

  // Wait for canvas to render
  await expect(page.getByTestId('fragment-canvas')).toBeVisible();

  // Verify exercise functionality in real browser
  const targetImage = page.getByTestId('target-fragment');
  await expect(targetImage).toBeVisible();

  // Test interaction
  await page.getByTestId('option-1').click();
  await expect(page.getByTestId('feedback-flash')).toBeVisible();
});
```

**When to Use:**
- Color Discrimination module (color manipulation, delta-E calculations)
- Mental Rotation module (shape rendering, rotation transforms)
- Pattern Recognition module (image fragments, Canvas operations)
- Any exercise using `<canvas>` or image manipulation APIs

**Acceptable Trade-offs:**
- Lower unit test coverage for visual components
- Higher E2E test coverage (slower, but validates real browser behavior)
- Test logic separately from rendering

**Discovered In:** Story 3.5 (Fragment Matching), Story 3.6 (Find the Piece)

**References:**
- `tests/unit/lib/exercises/pattern-recognition/generator.test.ts` - Skipped Canvas tests
- `tests/e2e/03-pattern-recognition.spec.ts` - E2E validation

---

### Data-TestId Naming Convention

**Pattern:** `{component}-{element}-{variant?}`

**Examples:**
- `session-timer-display` - The timer display element in session container
- `start-session-button` - The button that starts a training session
- `feedback-flash-correct` - Feedback flash for correct answer
- `difficulty-selector-easy` - Easy difficulty option

**Rules:**
1. **Add during implementation**, not after E2E tests fail
2. Use kebab-case (lowercase with hyphens)
3. Be specific but not overly verbose
4. Avoid dynamic values (no user IDs, timestamps in test-ids)

**Component Checklist:**
- [ ] Buttons: `{component}-{action}-button`
- [ ] Inputs: `{component}-{field}-input`
- [ ] Displays: `{component}-{data}-display`
- [ ] Containers: `{component}-container`
- [ ] Dialogs: `{component}-dialog`

**Discovered In:** Epic 3 retrospective - missing test-ids caused E2E timeouts in 4 stories

**References:**
- `.github/STORY_CHECKLIST.md` - Pre-submission verification
- `tests/README.md` - E2E testing guide

---

## Component Patterns

### Global Features Require Global Scope

**Problem:** Features that operate across pages (dialogs, providers, crash recovery) fail when placed at page-level.

**Example Failure:**
```typescript
// ❌ WRONG - Page-level provider can't detect sessions from other pages
// src/app/(main)/train/[moduleId]/page.tsx
export default function TrainingPage() {
  return (
    <IncompleteSessionProvider> {/* Only scoped to this page! */}
      <TrainingSession />
    </IncompleteSessionProvider>
  );
}
```

**✅ CORRECT - App-level provider:**
```typescript
// src/app/layout.tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${jetbrainsMono.variable}`}>
        <IncompleteSessionProvider> {/* Global scope! */}
          {children}
        </IncompleteSessionProvider>
      </body>
    </html>
  );
}
```

**When to Use App-Level Scope:**
- Session detection and crash recovery
- Global dialogs (confirmation, alerts)
- Authentication state providers
- Theme providers
- Toast/notification systems
- Analytics or error tracking

**When to Use Page-Level Scope:**
- Page-specific state (form data, filters)
- Page-specific modals (opened by page actions)
- Feature-specific providers

**Architectural Rule:** If a feature needs to operate across multiple routes, it belongs in `app/layout.tsx` or a global provider, not in individual pages.

**Discovered In:** Story 3.8 (Training Session Persistence)

**References:**
- `src/app/layout.tsx:15-25` - IncompleteSessionProvider
- Code Review: Epic 3 Story 3.8 - Component placement blocker

---

## Data Persistence Patterns

### Offline-First Write Pattern

**Pattern:** All writes go to Dexie (local IndexedDB) first, then queue for cloud sync.

**✅ CORRECT Flow:**
```typescript
async function saveTrainingSession(session: Session) {
  // 1. Write to local Dexie first (instant, works offline)
  const savedSession = await db.sessions.add({
    ...session,
    synced: false, // Mark as not yet synced
    createdAt: new Date().toISOString(),
  });

  // 2. Queue for cloud sync
  await db.syncQueue.add({
    operation: 'create',
    table: 'sessions',
    recordId: savedSession,
    payload: session,
    createdAt: new Date().toISOString(),
  });

  // 3. Trigger sync (if online)
  if (navigator.onLine) {
    await triggerSync();
  }

  return savedSession;
}
```

**Benefits:**
- Works offline immediately
- No waiting for network
- User sees instant feedback
- Sync happens in background

**Sync Queue Processing:**
```typescript
async function triggerSync() {
  const user = useUserStore.getState().user;
  if (!user || user.isGuest) return; // Skip sync for guests

  const queuedOperations = await db.syncQueue
    .where('synced').equals(false)
    .toArray();

  for (const op of queuedOperations) {
    try {
      // Sync to Supabase
      await syncToSupabase(op);

      // Mark as synced
      await db.syncQueue.update(op.id, { synced: true });
      await db[op.table].update(op.recordId, { synced: true });
    } catch (error) {
      // Keep in queue, retry later
      console.error('Sync failed:', error);
    }
  }
}
```

**When to Use:**
- Training session saves
- Assessment results
- Progress updates
- Achievement unlocks
- User settings changes

**Discovered In:** Epic 2 (Auth), Epic 3 (Training Framework)

**References:**
- `src/lib/db/sync.ts` - Sync service implementation
- Architecture.md - Offline-First Sync Architecture

---

## Exercise Generator Pattern

**Pattern:** Standardized interface for exercise generation with difficulty scaling.

**Interface:**
```typescript
interface ExerciseGenerator<T extends Exercise> {
  generate(difficulty: DifficultyLevel): T;
  validate(exercise: T): boolean;
  getDifficultyParams(difficulty: DifficultyLevel): DifficultyParams;
}

type DifficultyLevel = 'easy' | 'medium' | 'hard';

interface DifficultyParams {
  timeLimit: number; // milliseconds
  complexity: number; // 1-10 scale
  options: number; // number of answer choices
  [key: string]: any; // Module-specific params
}
```

**Example Implementation:**
```typescript
// src/lib/exercises/pattern-recognition/generator.ts
export class FragmentMatchingGenerator implements ExerciseGenerator<FragmentMatchingExercise> {
  generate(difficulty: DifficultyLevel): FragmentMatchingExercise {
    const params = this.getDifficultyParams(difficulty);

    return {
      type: 'fragment-matching',
      targetFragment: this.generateFragment(params),
      options: this.generateOptions(params.options, params.similarity),
      timeLimit: params.timeLimit,
      correctIndex: Math.floor(Math.random() * params.options),
    };
  }

  validate(exercise: FragmentMatchingExercise): boolean {
    return (
      exercise.options.length > 0 &&
      exercise.correctIndex >= 0 &&
      exercise.correctIndex < exercise.options.length
    );
  }

  getDifficultyParams(difficulty: DifficultyLevel): DifficultyParams & { similarity: number } {
    const params = {
      easy: { timeLimit: 15000, complexity: 3, options: 4, similarity: 0.3 },
      medium: { timeLimit: 10000, complexity: 5, options: 6, similarity: 0.6 },
      hard: { timeLimit: 5000, complexity: 8, options: 8, similarity: 0.8 },
    };
    return params[difficulty];
  }
}
```

**Benefits:**
- Consistent interface across all exercise types
- Difficulty scaling built-in
- Easy to test (deterministic with seed)
- Reusable pattern for Epic 4 modules

**Discovered In:** Story 3.5 (Fragment Matching), reused in Story 3.6 (Find the Piece)

**References:**
- `src/lib/exercises/pattern-recognition/generator.ts`
- `src/lib/exercises/types.ts` - Exercise type definitions

---

## Additional Patterns

_This section will grow as new patterns are discovered and validated._

### Pattern Template

**Problem:** [What problem does this pattern solve?]

**Symptom:** [How do you know you have this problem?]

**Root Cause:** [Why does this problem occur?]

**❌ WRONG:**
```typescript
// Anti-pattern example
```

**✅ CORRECT:**
```typescript
// Correct pattern example
```

**When to Use:** [Scenarios where this pattern applies]

**Discovered In:** [Story number and name]

**References:** [File paths, line numbers, review links]

---

**Last Updated:** 2026-01-04 (Epic 3 Retrospective)
**Pattern Count:** 8 patterns documented
**Next Review:** After Epic 4 completion
