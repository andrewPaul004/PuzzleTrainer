# Epic Technical Specification: Additional Training Modules

Date: 2026-01-04
Author: Andrew (via Bob, Scrum Master)
Epic ID: 4
Status: Final

---

## Overview

Epic 4 implements three additional cognitive training modules that expand PuzzleTrainer beyond the Pattern Recognition module delivered in Epic 3. This epic delivers **Color Discrimination** (FR25-28), **Mental Rotation** (FR29-31), and **Visual Search** (FR32-34) modules, completing the four MVP training modules defined in the PRD. Each module targets specific cognitive skills identified in the 21-skill model: color perception for distinguishing subtle hues in puzzle pieces, mental rotation for recognizing pieces at various angles, and visual search efficiency for finding pieces in cluttered fields.

This epic reuses the training framework established in Epic 3 (session container, countdown timer, feedback system, scoring, persistence) and introduces three new exercise generators with domain-specific algorithms. Critically, Epic 4 prep work (completed 2026-01-04) includes research-backed implementations for CIEDE2000 delta-E color distance calculations and SVG-based shape rotation, reducing technical risk and enabling confident estimation.

## Objectives and Scope

**In Scope:**
- **Story 4.1-4.3:** Color Discrimination module with 3 exercise types (gradient sorting, odd color out, hue matching)
- **Story 4.4-4.5:** Mental Rotation module with 2 exercise types (same/different, angle matching)
- **Story 4.6-4.7:** Visual Search module with 2 exercise types (target finding, color hunt)
- CIEDE2000 delta-E color generation algorithm (using culori library, ~24KB)
- SVG-based shape rotation with CSS transforms (zero dependencies)
- Color blindness accessibility validation for color exercises
- Difficulty scaling per module (easy/medium/hard affecting color distance, rotation angles, field density)
- Integration with existing training framework (session flow, feedback, XP calculation, Dexie persistence)
- All 7 stories follow ATDD workflow with unit + E2E test coverage

**Out of Scope (deferred to future epics):**
- Peripheral Vision Training Module (growth feature)
- Competition Simulation Mode (growth feature)
- AI-Adaptive Difficulty (growth feature, per PRD)
- Advanced analytics / "time leak analysis" (Epic 6)
- Exercise performance on slow devices (<120fps rendering) - optimization deferred
- Custom shape creation tool (using FreeSVG.org public domain assets)

## System Architecture Alignment

**Reuses Epic 3 Training Framework:**
- `src/app/(main)/train/[moduleId]/page.tsx` - session page handles all modules via dynamic routing
- `src/components/training/exercise-container.tsx` - full-screen wrapper (reused as-is)
- `src/components/training/countdown-timer.tsx`, `session-timer.tsx`, `feedback-flash.tsx` (reused)
- `src/lib/stores/training-store.ts` - Zustand session state (no changes required)
- `src/lib/db/schema.ts` - Dexie Session and SkillProgress tables (existing)

**New Exercise Generator Pattern:**
- `src/lib/exercises/color-discrimination/generator.ts` - culori-based color generation
- `src/lib/exercises/mental-rotation/generator.ts` - SVG shape selection + rotation logic
- `src/lib/exercises/visual-search/generator.ts` - cluttered field generation
- Each follows Architecture pattern: pure functions, deterministic from seed, difficulty parameter

**New Dependencies:**
- `culori` (~24KB) - CIEDE2000 delta-E calculations for FR25-28
- `color-blind` (~5KB) - Color vision deficiency simulation for accessibility validation
- Total bundle increase: ~29KB (acceptable per Architecture NFR4)

**Integration Points:**
- Training module browser (`src/app/(main)/train/page.tsx`) - add 3 new skill cards
- Constants (`src/lib/constants/skills.ts`) - add module metadata for color-discrimination, mental-rotation, visual-search
- Dexie sync (`src/lib/db/sync.ts`) - no changes, sessions sync automatically

## Detailed Design

### Services and Modules

| Module | Responsibility | Inputs | Outputs | Owner |
|--------|----------------|--------|---------|-------|
| **color-discrimination/generator.ts** | Generate color exercises (gradient sort, odd one out, hue match) with controlled delta-E | `difficulty`, `exerciseType`, `colorBlindMode?` | `ColorExercise` object | Story 4.1-4.3 |
| **color-discrimination/scorer.ts** | Score color discrimination responses | `exercise`, `userAnswer`, `responseTime` | `score`, `correct`, `deltaE?` | Story 4.1-4.3 |
| **mental-rotation/generator.ts** | Generate rotation exercises (same/different, angle match) with SVG shapes | `difficulty`, `exerciseType` | `RotationExercise` object | Story 4.4-4.5 |
| **mental-rotation/scorer.ts** | Score rotation responses | `exercise`, `userAnswer`, `responseTime` | `score`, `correct` | Story 4.4-4.5 |
| **mental-rotation/shapes.ts** | Shape library and SVG path utilities | `difficulty` | Random shape SVG path | Story 4.4 |
| **visual-search/generator.ts** | Generate cluttered field search exercises | `difficulty`, `exerciseType` | `VisualSearchExercise` object | Story 4.6-4.7 |
| **visual-search/scorer.ts** | Score search responses (partial credit for multi-target) | `exercise`, `userSelections`, `responseTime` | `score`, `correct`, `targetsFound` | Story 4.6-4.7 |
| **color-generation.ts** (utility) | CIEDE2000 delta-E color generation using culori | `count`, `minDeltaE`, `maxDeltaE`, `baseColor?` | Array of hex colors | Story 4.1 |

### Data Models and Contracts

```typescript
// Color Discrimination Exercise
interface ColorExercise {
  id: string;
  type: 'gradient-sort' | 'odd-one-out' | 'hue-match';
  difficulty: 'easy' | 'medium' | 'hard';
  colors: string[];              // Hex color array
  correctAnswer: number[] | number;  // Index(es) of correct color(s)
  timeLimit: number;             // Milliseconds
  deltaERange: { min: number; max: number };
}

// Mental Rotation Exercise
interface RotationExercise {
  id: string;
  type: 'same-different' | 'angle-match';
  difficulty: 'easy' | 'medium' | 'hard';
  shapeA: ShapeData;
  shapeB: ShapeData;
  options?: ShapeData[];         // For angle-match type
  correctAnswer: 'same' | 'different' | number;  // Index for angle-match
  rotationAngle: number;         // Degrees
  timeLimit: number;
}

interface ShapeData {
  svgPath: string;
  rotation: number;              // Degrees
  isMirrored: boolean;
}

// Visual Search Exercise
interface VisualSearchExercise {
  id: string;
  type: 'target-finding' | 'color-hunt';
  difficulty: 'easy' | 'medium' | 'hard';
  targets: SearchItem[];         // Items to find
  distractors: SearchItem[];     // Non-target items
  fieldSize: { width: number; height: number };
  correctAnswers: number[];      // Indices of targets
  timeLimit: number;
}

interface SearchItem {
  id: string;
  x: number;                     // Position in field
  y: number;
  color: string;
  shape: string;                 // 'circle' | 'square' | 'triangle'
  size: number;
}

// Difficulty Configuration (per module)
const COLOR_DIFFICULTY = {
  easy: { deltaE: { min: 10, max: 20 }, count: 5, timeLimit: 20000 },
  medium: { deltaE: { min: 5, max: 10 }, count: 6-7, timeLimit: 15000 },
  hard: { deltaE: { min: 2, max: 5 }, count: 8, timeLimit: 10000 }
};

const ROTATION_DIFFICULTY = {
  easy: { angles: [0, 30, 60, 90], shapeComplexity: 'low', timeLimit: 15000 },
  medium: { angles: [90, 120, 150, 180], shapeComplexity: 'medium', timeLimit: 10000 },
  hard: { angles: '0-360 in 15° steps', shapeComplexity: 'high', timeLimit: 7000 }
};

const SEARCH_DIFFICULTY = {
  easy: { itemCount: 10-20, targets: 1, timeLimit: 20000 },
  medium: { itemCount: 30-50, targets: 2, timeLimit: 25000 },
  hard: { itemCount: 60-100, targets: 3, timeLimit: 30000 }
};
```

### APIs and Interfaces

**Exercise Generator API (consistent across all modules):**

```typescript
// Generator signature (all modules follow this pattern)
function generateExercise(
  difficulty: 'easy' | 'medium' | 'hard',
  type?: string,  // Module-specific exercise type
  seed?: number   // Optional seed for deterministic generation
): Exercise;

// Scorer signature
function scoreResponse(
  exercise: Exercise,
  userAnswer: any,  // Type varies by exercise
  responseTime: number
): {
  correct: boolean;
  score: number;      // 0-100
  partialCredit?: number;
  feedback?: string;
};
```

**Module-Specific Generators:**

```typescript
// Color Discrimination (Story 4.1-4.3)
export function generateColorExercise(
  difficulty: 'easy' | 'medium' | 'hard',
  type: 'gradient-sort' | 'odd-one-out' | 'hue-match',
  colorBlindMode?: 'deuteranopia' | 'protanopia' | 'tritanopia'
): ColorExercise;

// Mental Rotation (Story 4.4-4.5)
export function generateRotationExercise(
  difficulty: 'easy' | 'medium' | 'hard',
  type: 'same-different' | 'angle-match'
): RotationExercise;

// Visual Search (Story 4.6-4.7)
export function generateSearchExercise(
  difficulty: 'easy' | 'medium' | 'hard',
  type: 'target-finding' | 'color-hunt'
): VisualSearchExercise;
```

**Color Generation Utility (Story 4.1):**

```typescript
// Primary color generation function
export function generateColorsWithDeltaE(
  count: number,
  minDeltaE: number,
  maxDeltaE: number,
  baseColor?: string  // Default: primary theme color
): string[];

// Accessibility validation
export function validateColorBlindAccessibility(
  colors: string[],
  mode: 'deuteranopia' | 'protanopia' | 'tritanopia'
): { valid: boolean; minDeltaE: number };
```

**No new API routes** - all exercise generation happens client-side for offline support.

### Workflows and Sequencing

**Training Session Sequence (reuses Epic 3 flow):**

```
1. User selects module from /train page
   → Navigates to /train/[moduleId] (e.g., /train/color-discrimination)

2. Module intro screen displays
   → Shows module description, difficulty selector, "Start Training" CTA

3. User clicks "Start Training"
   → Zustand trainingStore initialized with: moduleId, difficulty, rounds=10
   → 3-2-1 countdown animation plays

4. FOR each round (1 to 10):
   a. Generator creates exercise based on difficulty and module type
   b. Exercise rendered in full-screen exercise-container
   c. Timer starts (timeLimit from difficulty config)
   d. User interacts (tap color, click shape, etc.)
   e. Scorer evaluates answer
   f. Feedback flash plays (green/red + audio)
   g. Round result saved to trainingStore.rounds[]
   h. 0.5s pause, then next round

5. Session complete
   → Calculate total score, XP (base 10 + score% * 40)
   → Save Session to Dexie with all round results
   → Queue for Supabase sync
   → Navigate to session-complete screen
   → Show XP earned, score, accuracy breakdown, "Train Again" / "Back to Modules" options
```

**Color Discrimination Specific Flow (Story 4.1-4.3):**

```
Gradient Sort:
1. Generate N colors with controlled delta-E
2. Shuffle colors randomly
3. Display as draggable swatches (or tap-to-select on mobile)
4. User arranges from light→dark (or hue order)
5. Score: 100% if perfect order, partial credit for close matches

Odd Color Out:
1. Generate base color
2. Generate 1 variant with target delta-E
3. Create grid of N tiles (11 base + 1 variant)
4. Shuffle positions
5. User taps the odd color
6. Score: correct/incorrect (no partial credit)

Hue Matching:
1. Generate target color
2. Generate 4-6 options with varying delta-E
3. One option matches exactly
4. User selects matching color
5. Score: correct/incorrect
```

**Mental Rotation Specific Flow (Story 4.4-4.5):**

```
Same or Different:
1. Select random puzzle piece SVG (complexity based on difficulty)
2. Rotation angle selected from difficulty angles
3. If "same": rotate shapeA → shapeB (same path)
   If "different": mirror shapeA (scaleX(-1)) → shapeB
4. Render both shapes side-by-side
5. User selects "Same" or "Different"
6. Score: correct/incorrect

Angle Matching:
1. Generate target shape at specific angle
2. Generate 4-6 options (same shape at different angles + mirrors)
3. User selects matching shape (accounting for rotation only, not mirror)
4. Score: correct/incorrect
```

**Visual Search Specific Flow (Story 4.6-4.7):**

```
Target Finding:
1. Generate cluttered field (itemCount based on difficulty)
2. Place N targets (based on difficulty)
3. Fill remaining space with similar distractors
4. Show target example at top
5. User taps all target items
6. Score: targets found / total targets (partial credit)
7. Penalty for false positives (optional)

Color Hunt:
1. Generate field of colored shapes
2. Specify target color (e.g., "Find all red items")
3. User taps all matching colors
4. Score: accuracy (correct taps / total taps) + completeness (found / total)
```

## Non-Functional Requirements

### Performance

| Requirement | Target | Measurement | Mitigation |
|-------------|--------|-------------|------------|
| **NFR2:** Exercise interactions respond within 100ms | <100ms | Manual testing + Lighthouse | Preload next exercise while current displays; use RequestAnimationFrame for smooth updates |
| **NFR3:** Smooth rendering on mobile devices | 60fps | Chrome DevTools Performance | SVG transforms are GPU-accelerated; limit visual search to <100 items on low-end devices |
| **NFR4:** Optimized image/asset loading | Fast, no quality loss | Bundle analyzer | culori (~24KB) acceptable; SVG shapes inline or preloaded; no external image dependencies |
| Color generation | <50ms per exercise | Performance.now() timing | CIEDE2000 algorithm efficient for <10 colors; cache results if needed |
| Shape rotation rendering | 60fps on mobile | Visual inspection + profiling | SVG `will-change: transform` hint; CSS transforms hardware-accelerated |
| Visual search field (100 items) | 60fps | Performance profiling | Use CSS transforms for positioning; consider virtual scrolling for hard difficulty |

### Security

| Aspect | Implementation | Rationale |
|--------|----------------|-----------|
| No new attack surface | All generation client-side, no new API routes | Reduces XSS/injection risk |
| Input validation | User selections validated against exercise answers | Prevent cheating via DOM manipulation (not security-critical, just data integrity) |
| No PII in exercises | Colors, shapes, search items are procedurally generated | No user data exposure |
| Dependencies audit | culori, color-blind libraries vetted | Check npm audit before installing |
| CSP compliance | SVG inline via React (not dangerouslySetInnerHTML) | Prevent XSS via SVG injection |

**Note:** Epic 4 introduces no new security concerns beyond Epic 1-3 baseline.

### Reliability/Availability

| Aspect | Implementation | Validation |
|--------|----------------|------------|
| **NFR14:** Offline sync | Sessions save to Dexie first, sync when online | Test airplane mode during session |
| **NFR15:** Connection interruption handling | No network calls during exercises, sync is async | Disconnect mid-session, verify data saved |
| **NFR16:** No training progress lost | Round results saved incrementally to Dexie | Kill browser mid-session, verify partial data |
| Deterministic generation | Exercise generators use Math.random() consistently | Same seed → same exercise (for debugging) |
| Fallback for missing shapes | Default to simple shapes if SVG load fails | Test with missing shape files |
| Color generation retry | If delta-E generation fails after 1000 attempts, use fallback colors | Rare edge case, log warning |

### Observability

| Signal | Implementation | Usage |
|--------|----------------|-------|
| Exercise generation timing | `console.time('generateColorExercise')` in dev mode | Identify slow generation algorithms |
| Round completion events | Log to console: roundNumber, correct, responseTime, deltaE (if color) | Debug session flow |
| Color accessibility warnings | Warn if color-blind validation fails | Proactive accessibility monitoring |
| Bundle size tracking | Use @next/bundle-analyzer after adding culori | Ensure <30KB added to bundle |
| User performance metrics | Average responseTime, accuracy per module (stored in Session) | Future analytics in Epic 6 |

**No telemetry to external services** - all logging is local console or stored in user's Dexie database.

## Dependencies and Integrations

**New Dependencies:**

| Dependency | Version | Bundle Size | Purpose | Installation |
|------------|---------|-------------|---------|--------------|
| **culori** | ^3.3.0 (latest) | ~24KB | CIEDE2000 delta-E calculations for color discrimination | `npm install culori` |
| **color-blind** | ^0.1.2 | ~5KB | Color vision deficiency simulation for accessibility validation | `npm install color-blind` |

**Total New Bundle:** ~29KB (acceptable per Architecture NFR4)

**Existing Dependencies (reused):**

| Dependency | Current Version | Usage in Epic 4 |
|------------|----------------|-----------------|
| **React** | ^19.2.3 | All exercise components |
| **Next.js** | ^16.0.10 | Dynamic routing for /train/[moduleId] |
| **Framer Motion** | ^12.23.26 | Feedback animations (green/red flash) |
| **Zustand** | ^5.0.9 | trainingStore for session state |
| **Dexie** | ^4.2.1 | Session persistence |
| **Tailwind CSS** | ^4.1.18 | Exercise component styling |
| **shadcn/ui** | - | Button, Card components |

**Integration Points:**

| System | Integration Type | Details |
|--------|------------------|---------|
| **Epic 3 Training Framework** | Code reuse | exercise-container, timers, feedback components reused as-is |
| **Dexie Session Storage** | Data persistence | Session entities identical structure, no schema changes |
| **Supabase Sync** | Async sync | Sync queue handles all sessions identically |
| **UX Design System** | Styling | Color swatches use theme colors, shapes use `currentColor` for theme compatibility |
| **Settings Store** | Configuration | `defaultDifficulty`, `colorBlindMode` consumed by generators |

**External Assets:**

| Asset | Source | License | Usage |
|-------|--------|---------|-------|
| Puzzle piece SVGs | FreeSVG.org | Public domain | Mental rotation exercises (Story 4.4-4.5) |
| Color palettes | Generated | N/A | Procedurally generated via culori |

**No new API routes** - all functionality client-side for offline support.

## Acceptance Criteria (Authoritative)

### Color Discrimination Module (FR25-28)

**AC-CD-1:** Users can practice gradient sorting exercises
- Given I select Color Discrimination module
- When I start a Gradient Sorting exercise
- Then I see 5-8 color swatches in random order
- And I can drag/tap to arrange them from light to dark
- And the exercise is scored with partial credit for close matches

**AC-CD-2:** Users can practice "odd color out" detection challenges
- Given I select Color Discrimination module
- When I start an Odd Color Out exercise
- Then I see a grid of 9-16 colored tiles
- And one tile is a slightly different color (controlled delta-E)
- And I can tap the odd one out within the time limit

**AC-CD-3:** Users can practice subtle hue matching tasks
- Given I select Color Discrimination module
- When I start a Hue Matching exercise
- Then I see a target color swatch
- And 4-6 color options below
- And I can select the matching color

**AC-CD-4:** Difficulty scales via color distance (delta-E) and number of options
- Given I select difficulty level (easy/medium/hard)
- Then Easy uses delta-E 10-20 with 5 swatches
- And Medium uses delta-E 5-10 with 6-7 swatches
- And Hard uses delta-E 2-5 with 8 swatches
- And time limits adjust accordingly (20s/15s/10s)

**AC-CD-5:** Color exercises respect color blindness mode settings
- Given I have color blindness mode enabled in settings
- When exercises generate colors
- Then colors are validated for minimum delta-E ≥ 3.5 after simulation
- And exercises remain distinguishable for deuteranopia/protanopia/tritanopia users

### Mental Rotation Module (FR29-31)

**AC-MR-1:** Users can practice identifying rotated piece pairs (same/different)
- Given I select Mental Rotation module
- When I start a Same/Different exercise
- Then I see two puzzle piece shapes side-by-side
- And one is rotated relative to the other
- And I can select "Same" or "Different"
- And shapes are either identical (rotated) or mirrored

**AC-MR-2:** Users can practice matching pieces at various rotation angles
- Given I select Mental Rotation module
- When I start an Angle Matching exercise
- Then I see a target shape at a specific angle
- And 4-6 shape options below at different angles
- And I can select the matching shape (same shape, any rotation)

**AC-MR-3:** Difficulty scales via rotation degrees and shape complexity
- Given I select difficulty level (easy/medium/hard)
- Then Easy uses 0-90° rotations with simple shapes (5-8 vertices), 15s time limit
- And Medium uses 90-180° rotations with moderate complexity (8-12 vertices), 10s time limit
- And Hard uses 0-360° rotations with intricate shapes (12-20 vertices), 7s time limit

### Visual Search Module (FR32-34)

**AC-VS-1:** Users can practice timed target-finding in cluttered fields
- Given I select Visual Search module
- When I start a Target Finding exercise
- Then I see a cluttered field with many items
- And 1-3 target items are hidden among distractors
- And I see the target type at the top
- And I can tap each target I find

**AC-VS-2:** Users can practice color target hunts
- Given I select Visual Search module
- When I start a Color Hunt exercise
- Then I see a field of colored shapes
- And I'm instructed to "Find all [color] items"
- And I can tap all matching colored items

**AC-VS-3:** Difficulty scales via target count, distractor density, and field size
- Given I select difficulty level (easy/medium/hard)
- Then Easy has 10-20 items, 1 target, 20s time limit
- And Medium has 30-50 items, 2 targets, 25s time limit
- And Hard has 60-100 items, 3 targets, 30s time limit
- And field scrolls if larger than viewport

**AC-VS-4:** Visual search scoring includes partial credit
- Given I complete a visual search exercise
- When I found some but not all targets
- Then I receive partial credit: (targets found / total targets) * 100
- And false positives may apply a penalty (configurable)

## Traceability Mapping

| AC | FR | Spec Section | Component/API | Test Idea |
|----|----|--------------| --------------|-----------|
| AC-CD-1 | FR25 | Data Models (ColorExercise), Services (color-discrimination/generator.ts) | generateColorExercise('gradient-sort') | Unit: generator creates valid gradient exercise; E2E: user completes gradient sort |
| AC-CD-2 | FR26 | Data Models, Workflows (Odd Color Out) | generateColorExercise('odd-one-out') | Unit: generates 1 variant with controlled delta-E; E2E: user finds odd color |
| AC-CD-3 | FR27 | Data Models, Workflows (Hue Matching) | generateColorExercise('hue-match') | Unit: one option matches exactly; E2E: user selects correct hue |
| AC-CD-4 | FR28 | Data Models (COLOR_DIFFICULTY), Detailed Design | Difficulty configs | Unit: deltaE ranges match specification; E2E: hard difficulty visibly harder |
| AC-CD-5 | FR53 (accessibility) | Dependencies (color-blind), APIs (validateColorBlindAccessibility) | validateColorBlindAccessibility() | Unit: validates minimum delta-E after simulation; Integration: settings store integration |
| AC-MR-1 | FR29 | Data Models (RotationExercise), Workflows (Same/Different) | generateRotationExercise('same-different') | Unit: 50/50 distribution same vs different; E2E: user answers same/different |
| AC-MR-2 | FR30 | Data Models, Workflows (Angle Matching) | generateRotationExercise('angle-match') | Unit: options include correct shape + distractors; E2E: user selects matching angle |
| AC-MR-3 | FR31 | Data Models (ROTATION_DIFFICULTY) | Difficulty configs | Unit: rotation angles match difficulty; E2E: hard difficulty more challenging |
| AC-VS-1 | FR32 | Data Models (VisualSearchExercise), Workflows (Target Finding) | generateSearchExercise('target-finding') | Unit: generates field with targets + distractors; E2E: user finds all targets |
| AC-VS-2 | FR33 | Workflows (Color Hunt) | generateSearchExercise('color-hunt') | Unit: generates field with color-based targets; E2E: user finds all matching colors |
| AC-VS-3 | FR34 | Data Models (SEARCH_DIFFICULTY) | Difficulty configs | Unit: item counts match difficulty; E2E: hard difficulty has 60-100 items |
| AC-VS-4 | - (scoring rule) | Services (visual-search/scorer.ts) | scoreResponse() | Unit: partial credit calculation correct; E2E: session shows partial score |

## Risks, Assumptions, Open Questions

### Risks

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| **R1:** culori bundle size exceeds 24KB estimate | Low | Medium | Pre-install and verify with bundle analyzer before Story 4.1; tree-shake unused functions |
| **R2:** CIEDE2000 generation too slow (>50ms) for hard difficulty | Low | Medium | Benchmark in research spike (Story 4.1); cache generated colors if needed |
| **R3:** SVG shapes not rendering correctly on older mobile browsers | Medium | Low | Test on target browsers (iOS Safari 15+, Chrome Mobile 90+); fallback to simple shapes |
| **R4:** Visual search field with 100 items causes janky scrolling on low-end devices | Medium | Medium | Use CSS `will-change`, virtual scrolling if needed; consider reducing hard difficulty to 75 items |
| **R5:** Color blindness validation fails too frequently, blocking exercises | Low | High | Increase lightness variation as fallback; warn user but allow play; gather data in Epic 6 |
| **R6:** Gradient sort UI unclear on mobile (drag vs tap) | Medium | Medium | User testing in Story 4.1; provide clear visual affordances; consider tap-to-swap on mobile |
| **R7:** FreeSVG.org shapes require manual download/categorization | Low | Low | Pre-work completed in Epic 4 prep; Story 4.4 includes 1-2h spike for asset organization |

### Assumptions

| ID | Assumption | Validation Strategy |
|----|------------|---------------------|
| **A1** | Users can distinguish delta-E 2-5 colors (hard difficulty) | User testing in beta; may adjust thresholds based on feedback |
| **A2** | Mental rotation exercises use pre-computed answers (not runtime shape matching) | Validated in research; simpler approach confirmed feasible |
| **A3** | 10 rounds per session is sufficient for all modules | Reused from Epic 3; no changes needed |
| **A4** | Visual search field can scroll without breaking UX | Mobile-first design; validate in E2E tests |
| **A5** | Color blindness mode is optional, not all users will enable it | Accessibility enhancement, not blocker; PR D default off |
| **A6** | Puzzle piece SVGs from FreeSVG.org are sufficient quality | Research confirmed; fallback to generated shapes if needed |
| **A7** | No backend changes needed for Epic 4 (offline-first) | Architecture confirmed; all logic client-side |

### Open Questions

| ID | Question | Decision Owner | Target Resolution |
|----|----------|----------------|-------------------|
| **Q1** | Should gradient sort use drag-and-drop or tap-to-select on mobile? | Andrew (UX validation in Story 4.1) | Story 4.1 spike |
| **Q2** | Should visual search apply false positive penalties? | Andrew (balance vs frustration) | Story 4.6 implementation |
| **Q3** | Should we allow users to skip color blindness validation if generation fails? | Andrew (accessibility vs UX) | Story 4.1 implementation |
| **Q4** | Should mental rotation show target shape statically or allow rotation preview? | Andrew (difficulty consideration) | Story 4.4 design decision |
| **Q5** | Maximum visual search field size for hard difficulty (75 vs 100 items)? | Dev (performance testing in Story 4.6) | Story 4.6 spike |

**No blocking open questions** - all can be resolved during story implementation.

## Test Strategy Summary

**ATDD Workflow (per Epic 3 pattern):**

All 7 stories follow the same test-driven approach:
1. **RED:** Write failing tests first (unit + E2E)
2. **GREEN:** Implement to pass tests
3. **REFACTOR:** Optimize while keeping tests green

### Unit Tests (Vitest)

**Priority: P1 (High) - ATDD acceptance tests**

| Test Suite | Coverage | Key Tests |
|------------|----------|-----------|
| **color-generation.test.ts** | generateColorsWithDeltaE(), validateColorBlindAccessibility() | Delta-E ranges, count validation, color-blind simulation |
| **color-discrimination/generator.test.ts** | generateColorExercise() for all 3 types | Gradient sort, odd one out, hue match generation |
| **color-discrimination/scorer.test.ts** | scoreResponse() for color exercises | Correct/incorrect scoring, partial credit |
| **mental-rotation/generator.test.ts** | generateRotationExercise() for 2 types | Same/different, angle matching, mirroring logic |
| **mental-rotation/scorer.test.ts** | scoreResponse() for rotation exercises | Correct shape identification |
| **mental-rotation/shapes.test.ts** | getRandomShape(), mirrorShape() | Shape selection by difficulty |
| **visual-search/generator.test.ts** | generateSearchExercise() for 2 types | Target finding, color hunt, field generation |
| **visual-search/scorer.test.ts** | scoreResponse() with partial credit | Targets found calculation, false positive penalties |

**Total Estimated Unit Tests:** ~60-80 test cases across all modules

### Integration Tests

**Priority: P2 (Medium)**

| Test Suite | Coverage |
|------------|----------|
| **training-store-integration.test.ts** | Color/rotation/search exercises integrate with Zustand trainingStore |
| **settings-integration.test.ts** | colorBlindMode setting affects color generation |
| **dexie-integration.test.ts** | Sessions with color/rotation/search round data persist correctly |

**Estimated Integration Tests:** ~10-15 test cases

### E2E Tests (Playwright)

**Priority: P1 (High) - User acceptance flows**

| Test File | Scenarios | Priority |
|-----------|-----------|----------|
| **04-color-discrimination.spec.ts** | Complete color session (gradient/odd/hue), difficulty scaling, color-blind mode | @P1 |
| **05-mental-rotation.spec.ts** | Complete rotation session (same-different/angle-match), difficulty scaling | @P1 |
| **06-visual-search.spec.ts** | Complete search session (target-finding/color-hunt), partial credit | @P1 |
| **07-module-integration.spec.ts** | Navigate between all 4 modules, session persistence | @P1 |

**Estimated E2E Tests:** ~20-30 test scenarios

### Performance Tests

**Manual validation during implementation:**

- Color generation <50ms (console.time in dev mode)
- SVG rendering 60fps on mobile (Chrome DevTools Performance)
- Visual search scrolling smooth at 100 items (visual inspection)
- Bundle size increase <30KB (bundle analyzer)

### Accessibility Tests

**Manual + automated:**

- Lighthouse accessibility score ≥ 90
- Keyboard navigation works for all exercises
- Color blindness mode validation (manual testing with simulations)
- WCAG AA contrast ratios maintained

### Test Coverage Goals

| Coverage Type | Target |
|---------------|--------|
| Exercise generators | 100% (pure functions, critical logic) |
| Scorers | 100% (correct/incorrect logic) |
| React components | 80% (focus on interaction logic) |
| E2E user flows | 100% of acceptance criteria |

### Test Execution Strategy

**During Story Implementation:**
```bash
# TDD cycle for each story
npm run test:watch -- path/to/test.ts  # Watch mode during development
npm run test                            # Full unit test suite before commit
npm run test:e2e                       # E2E tests after feature complete
```

**Before Story Completion:**
```bash
npm run type-check  # TypeScript strict mode (pre-commit hook)
npm run lint        # ESLint
npm run build       # Production build must succeed
npx playwright test --grep "@P0|@P1"  # Critical + High priority E2E
```

### Known Testing Patterns (from Epic 3)

**From docs/architecture/patterns.md:**

1. **Data-TestId Convention:** `{component}-{element}` (e.g., `color-swatch-1`, `rotation-answer-same`)
2. **Network-First Wait:** Avoid `page.waitForTimeout()`, use `waitForResponse()` or `waitForSelector()`
3. **Zustand Hydration Pattern:** useEffect to handle persisted store hydration
4. **Canvas/SVG Testing:** Skip visual comparison in unit tests, validate via E2E interaction

### Pre-Submission Checklist

**Reference: `.github/STORY_CHECKLIST.md`**

Epic 4 uses the pre-submission checklist created during Epic 4 prep to prevent recurring issues:
- TypeScript errors (pre-commit hook enforces)
- Missing data-testid attributes
- File existence validation
- Build and test execution

**Expected to prevent 4 of the 13 blockers experienced in Epic 3.**
