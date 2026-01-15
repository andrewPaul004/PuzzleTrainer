# Epic Technical Specification: Gamification System

Date: 2026-01-14
Author: Andrew
Epic ID: 7
Status: Draft

---

## Overview

Epic 7 implements the comprehensive gamification system that transforms PuzzleTrainer from a functional training platform into an engaging, motivational experience. This epic introduces XP and leveling mechanics, achievement badges with milestone celebrations, daily challenges with bonus rewards, and streak celebration systems that reinforce consistent training habits.

The gamification layer builds directly upon the foundation established in Epic 6 (Progress Tracking & Dashboard), leveraging the existing `gamificationStore`, streak tracking infrastructure, and dashboard layout patterns. This epic does not introduce new data models but extends existing ones with gamification-specific fields and introduces new celebration UI patterns including confetti animations, toast notifications with badges, and XP bar animations.

## Objectives and Scope

**Primary Objectives:**
1. Implement XP earn and level progression system with transparent calculation (base 10 XP + score% * 40 + streak bonuses)
2. Create visual XP bar component for header (desktop) and profile (mobile) with animated progress
3. Implement achievement system core with idempotent unlock logic and persistent storage
4. Define 20+ achievement definitions across categories: training, streaks, skills, performance, levels
5. Create achievements gallery page with earned/locked states and progress indicators
6. Implement daily challenge generation system with deterministic randomization and midnight resets
7. Enhance streak celebrations with milestone animations (7, 14, 30, 60, 100 days)

**In Scope:**
- XP calculation and level progression (Story 7.1)
- XP bar UI component with animations (Story 7.2)
- Achievement unlock system with toast + confetti (Story 7.3)
- Comprehensive achievement catalog (Story 7.4)
- Achievements gallery page (Story 7.5)
- Daily challenges with bonus XP (Story 7.6)
- Streak milestone celebrations (Story 7.7)
- Integration with existing dashboard, training flow, and session completion screens

**Out of Scope (Deferred to Future):**
- Leaderboards (requires social/multiplayer features not in MVP)
- Friend lists and user discovery
- Social sharing of achievements
- Adaptive difficulty based on performance trends
- Custom challenge creation
- Seasonal or event-based challenges
- Badge customization or rarity upgrades

**Success Criteria:**
- Users earn XP after every training session with visible progress
- Level-up events trigger celebratory animations
- Achievement unlocks provide meaningful milestones
- Daily challenges encourage consistent engagement
- Streak celebrations reinforce training habits
- All gamification features work offline-first with sync queue

## System Architecture Alignment

**Core Components:**
- **Zustand `gamificationStore`** (existing, extended): Manages XP, level, current streak, longest streak, unlocked achievements
- **Dexie `achievements` table** (existing): Stores earned achievements with unlock timestamps
- **Dexie `sessions` table** (existing): XP calculation reads session scores for bonus calculations
- **Framer Motion**: Powers confetti animations, XP bar fill, level-up fanfare
- **React Context / Hooks**: `useAchievements`, `useDailyChallenge` custom hooks for gamification logic
- **shadcn/ui Components**: Toast, Badge, Dialog for celebration UI

**Architectural Patterns from Epic 6:**
- **Dexie + useLiveQuery reactive pattern**: Achievement unlocks and XP updates propagate reactively
- **Component reusability**: XPBar, AchievementBadge, StreakDisplay (enhanced), DailyChallenge components
- **URL state management**: Not applicable for gamification (stateful, not filterable)
- **Test factories**: Extend with `createAchievement`, `createChallenge` factories for test data generation

**Integration Points:**
- **Session Completion Flow** (Epic 3): XP calculation and achievement checks trigger after session completes
- **Dashboard** (Story 6.1): XP bar displayed in header, daily challenge card shown, recent achievements
- **Profile/Settings** (Epic 2): Achievements gallery accessible from profile section
- **Streak Tracking** (Story 6.5): Streak milestone celebrations enhance existing streak system

**Constraints from Architecture Doc:**
- **Offline-first**: All gamification logic must function without network (Dexie-first, sync later)
- **Deterministic randomization**: Daily challenges use date + userId seed for reproducibility
- **Performance**: XP calculations and achievement checks must complete <50ms to avoid blocking UI
- **Accessibility**: Celebration animations respect `prefers-reduced-motion`

## Detailed Design

### Services and Modules

| Module/Service | Responsibilities | Inputs | Outputs | Owner/Location |
|----------------|-----------------|--------|---------|----------------|
| **XP Calculator** | Calculate XP earned from session performance | Session score, difficulty, streak days | Total XP (number) | `src/lib/utils/xp-calculator.ts` |
| **Level Calculator** | Determine user level from total XP | Total XP accumulated | Current level, XP to next level | `src/lib/utils/level-calculator.ts` |
| **Achievement Checker** | Evaluate if achievements should unlock | User stats, session data, achievements list | Array of newly unlocked achievements | `src/lib/gamification/achievement-checker.ts` |
| **Daily Challenge Generator** | Generate daily challenge based on date + userId | Date, userId, user skill levels | Challenge definition (type, target, reward) | `src/lib/gamification/challenge-generator.ts` |
| **Celebration Orchestrator** | Trigger appropriate celebrations for events | Event type (levelUp, achievement, streak) | Celebration actions (toast, confetti, sound) | `src/lib/gamification/celebration-orchestrator.ts` |
| **gamificationStore** | Manage XP, level, achievements, streak state | Actions: addXP, unlockAchievement, updateStreak | Reactive state updates | `src/lib/stores/gamification-store.ts` |
| **XPBar Component** | Display XP progress visually | Current XP, level, XP to next level | Animated progress bar UI | `src/components/gamification/xp-bar.tsx` |
| **AchievementBadge Component** | Display achievement with earned/locked state | Achievement definition, earned status | Badge UI (icon, name, progress) | `src/components/gamification/achievement-badge.tsx` |
| **DailyChallenge Component** | Display today's challenge with progress | Challenge definition, completion status | Challenge card UI with CTA | `src/components/gamification/daily-challenge.tsx` |
| **ConfettiAnimation Component** | Render confetti celebration effect | Trigger event, intensity level | Framer Motion animation | `src/components/gamification/confetti-animation.tsx` |

### Data Models and Contracts

**Extended gamificationStore State:**
```typescript
interface GamificationState {
  // Existing from Epic 6
  currentStreak: number;
  longestStreak: number;
  lastTrainingDate: string; // ISO 8601

  // New in Epic 7
  totalXP: number;
  currentLevel: number;
  unlockedAchievementIds: string[]; // Achievement IDs

  // Actions
  addXP: (amount: number) => void;
  unlockAchievement: (achievementId: string) => void;
  updateStreak: (sessionDate: string) => void;
  getCurrentLevel: () => number;
  getXPToNextLevel: () => number;
}
```

**Achievement Definition Schema:**
```typescript
interface Achievement {
  id: string; // e.g., "first-steps"
  name: string; // "First Steps"
  description: string; // "Complete your first training session"
  category: 'training' | 'streak' | 'skill' | 'performance' | 'level';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  iconUrl: string; // Path to badge icon
  criteria: {
    type: 'session_count' | 'streak_days' | 'skill_level' | 'score_threshold' | 'xp_total';
    target: number; // Threshold to unlock
    skillId?: string; // For skill-specific achievements
  };
  hidden: boolean; // Secret achievements shown as "???" until earned
}
```

**Achievement Entity (Dexie):**
```typescript
interface AchievementEntity {
  id: string; // Primary key
  userId: string; // Foreign key
  achievementId: string; // References Achievement definition
  unlockedAt: string; // ISO 8601 timestamp
  synced: boolean; // For offline sync
}
```

**Daily Challenge Schema:**
```typescript
interface DailyChallenge {
  id: string; // Generated from date + userId hash
  date: string; // YYYY-MM-DD
  userId: string;
  type: 'complete_sessions' | 'score_threshold' | 'train_skill' | 'streak_maintain';
  target: {
    moduleId?: string; // For train_skill challenges
    count?: number; // For complete_sessions
    scorePercent?: number; // For score_threshold
  };
  bonusXP: number; // 25-50 XP
  completed: boolean;
  progress: number; // Current progress toward target
}
```

**XP Calculation Formula:**
```typescript
// Base XP
const baseXP = 10;

// Performance bonus (0-40 XP based on score percentage)
const scorePercentage = (correctAnswers / totalQuestions) * 100;
const performanceBonus = Math.round((scorePercentage / 100) * 40);

// Streak bonus
let streakBonus = 0;
if (currentStreak >= 30) {
  streakBonus = Math.round((baseXP + performanceBonus) * 0.25); // +25%
} else if (currentStreak >= 7) {
  streakBonus = Math.round((baseXP + performanceBonus) * 0.10); // +10%
}

// Total XP
const totalXP = baseXP + performanceBonus + streakBonus;
```

**Level Progression Formula:**
```typescript
// Level = floor(totalXP / 100)
// Example: 450 XP = Level 4
// XP needed for next level = (currentLevel + 1) * 100
const currentLevel = Math.floor(totalXP / 100);
const xpForNextLevel = (currentLevel + 1) * 100;
const xpToNextLevel = xpForNextLevel - totalXP;
```

### APIs and Interfaces

**XP Calculator Interface:**
```typescript
// src/lib/utils/xp-calculator.ts
export function calculateXP(params: {
  score: number; // 0-100 percentage
  currentStreak: number; // Days
}): {
  baseXP: number;
  performanceBonus: number;
  streakBonus: number;
  totalXP: number;
}
```

**Level Calculator Interface:**
```typescript
// src/lib/utils/level-calculator.ts
export function calculateLevel(totalXP: number): {
  currentLevel: number;
  xpForCurrentLevel: number;
  xpForNextLevel: number;
  xpToNextLevel: number;
  progressPercent: number; // 0-100
}
```

**Achievement Checker Interface:**
```typescript
// src/lib/gamification/achievement-checker.ts
export async function checkAchievements(params: {
  userId: string;
  triggerEvent: 'session_complete' | 'streak_update' | 'level_up';
  context: {
    sessionCount?: number;
    currentStreak?: number;
    skillLevels?: Record<string, number>;
    currentLevel?: number;
    latestScore?: number;
  };
}): Promise<Achievement[]> // Returns newly unlocked achievements
```

**Daily Challenge Generator Interface:**
```typescript
// src/lib/gamification/challenge-generator.ts
export function generateDailyChallenge(params: {
  date: string; // YYYY-MM-DD
  userId: string;
  userSkills: Record<string, number>; // skillId -> level
}): DailyChallenge

export async function checkChallengeCompletion(
  challenge: DailyChallenge,
  userId: string
): Promise<{ completed: boolean; progress: number }>
```

**Celebration Orchestrator Interface:**
```typescript
// src/lib/gamification/celebration-orchestrator.ts
export function celebrateLevelUp(newLevel: number): void;
export function celebrateAchievement(achievement: Achievement): void;
export function celebrateStreakMilestone(streakDays: number): void;
```

**Custom Hooks:**
```typescript
// src/hooks/use-achievements.ts
export function useAchievements(): {
  achievements: Achievement[]; // All definitions
  earnedAchievements: AchievementEntity[];
  isUnlocked: (achievementId: string) => boolean;
  getProgress: (achievementId: string) => number; // 0-100
}

// src/hooks/use-daily-challenge.ts
export function useDailyChallenge(): {
  challenge: DailyChallenge | null;
  isComplete: boolean;
  progress: number;
  timeUntilReset: string; // Human-readable
}

// src/hooks/use-xp-animation.ts
export function useXPAnimation(): {
  animateXPGain: (amount: number) => void;
  isAnimating: boolean;
}
```

### Workflows and Sequencing

**Workflow 1: Session Completion → XP Gain → Achievement Check**
```
1. User completes training session
2. SessionCompleteScreen displays score
3. Calculate XP:
   a. Read session score, currentStreak from stores
   b. Call calculateXP(score, streak) → totalXP
   c. Call gamificationStore.addXP(totalXP)
4. Check for level-up:
   a. Calculate new level from updated totalXP
   b. If level increased → celebrateLevelUp(newLevel)
5. Check for achievements:
   a. Call checkAchievements(userId, 'session_complete', context)
   b. For each newly unlocked achievement:
      - Save to Dexie achievements table
      - Call gamificationStore.unlockAchievement(id)
      - Call celebrateAchievement(achievement)
6. Display XP gained, level progress, achievements unlocked
7. Queue all changes for Supabase sync
```

**Workflow 2: Daily Challenge Reset (Midnight)**
```
1. User opens app (any page)
2. App initialization checks current date
3. If date changed since last visit:
   a. Read stored lastChallengeDate from localStorage
   b. If date > lastChallengeDate:
      - Generate new challenge via generateDailyChallenge(today, userId, userSkills)
      - Store challenge in Dexie dailyChallenges table
      - Update lastChallengeDate = today
4. Dashboard loads → displays today's challenge via useDailyChallenge()
```

**Workflow 3: Achievement Unlock Celebration**
```
1. Achievement criteria met (detected by checkAchievements)
2. Create AchievementEntity in Dexie:
   - id: UUID
   - userId: current user
   - achievementId: achievement definition ID
   - unlockedAt: ISO timestamp
   - synced: false
3. Update gamificationStore.unlockedAchievementIds array
4. Trigger celebration:
   a. Show toast notification (bottom-center, 5s duration)
      - Achievement icon + name + description
      - "Achievement Unlocked!" header
   b. Play confetti animation (2s, respects prefers-reduced-motion)
   c. Play success sound (if soundEnabled)
5. Queue sync operation for Supabase
```

**Workflow 4: Streak Milestone Celebration**
```
1. User completes session → streak increments (Story 6.5 logic)
2. Check if streak is milestone (7, 14, 30, 60, 100 days)
3. If milestone reached:
   a. Call celebrateStreakMilestone(streakDays)
   b. Show enhanced celebration:
      - Toast: "🔥 {days}-Day Streak! You're on fire!"
      - Confetti intensity scales with milestone (30 days = more particles)
      - Flame icon intensity increases (🔥 → 🔥🔥 → 🔥🔥🔥)
      - Optional: Unlock streak achievement ("Week Warrior", "Monthly Dedication")
4. Update StreakDisplay component styling for milestone level
```

**Workflow 5: Daily Challenge Completion**
```
1. User completes session that satisfies challenge criteria
2. Session completion flow triggers checkChallengeCompletion():
   a. Read today's challenge from Dexie
   b. Check if session satisfies criteria:
      - Type: complete_sessions → increment progress
      - Type: train_skill → check if moduleId matches
      - Type: score_threshold → check if score >= target
   c. If criteria fully met:
      - Mark challenge.completed = true
      - Award challenge.bonusXP via gamificationStore.addXP()
      - Show toast: "Daily Challenge Complete! +{bonusXP} Bonus XP"
3. Dashboard's DailyChallenge component reflects completion status
```

**Sequence Diagram: XP Gain & Level-Up Flow**
```
User → SessionCompleteScreen: Session ends
SessionCompleteScreen → xpCalculator: calculateXP(score, streak)
xpCalculator → SessionCompleteScreen: { totalXP: 45, breakdown }
SessionCompleteScreen → gamificationStore: addXP(45)
gamificationStore → levelCalculator: calculateLevel(newTotalXP)
levelCalculator → gamificationStore: { currentLevel: 5, xpToNextLevel: 55 }
gamificationStore: [level increased from 4 to 5]
gamificationStore → celebrationOrchestrator: celebrateLevelUp(5)
celebrationOrchestrator → UI: Toast + Confetti
SessionCompleteScreen → achievementChecker: checkAchievements(userId, 'session_complete', {...})
achievementChecker → Dexie: Query user stats, check criteria
achievementChecker → SessionCompleteScreen: [Achievement: "Rising Star"]
SessionCompleteScreen → gamificationStore: unlockAchievement("rising-star")
gamificationStore → celebrationOrchestrator: celebrateAchievement({...})
celebrationOrchestrator → UI: Toast + Confetti
SessionCompleteScreen → User: Display XP gained, level-up, achievement unlocked
```

## Non-Functional Requirements

### Performance

**XP Calculation Performance:**
- **Target:** XP calculation completes in <10ms
- **Rationale:** Session completion screen should feel instant; XP calculation is synchronous pure function
- **Implementation:** Use memoization for level calculations; cache XP-to-level lookup table
- **Measurement:** Unit test performance with `performance.now()` assertions

**Achievement Check Performance:**
- **Target:** Achievement checks complete in <50ms
- **Rationale:** Achievement checks run after every session; must not block UI
- **Implementation:** Index Dexie queries on userId and unlockedAt; limit criteria checks to changed stats only
- **Measurement:** Integration test with 100 achievements catalog, verify <50ms execution

**Animation Performance:**
- **Target:** 60 FPS for all animations (16.67ms per frame)
- **Rationale:** Confetti, XP bar, level-up animations must be smooth for satisfying UX
- **Implementation:** Use Framer Motion GPU-accelerated transforms; throttle confetti particle count on low-end devices
- **Measurement:** Chrome DevTools Performance profiling; verify no dropped frames

**Daily Challenge Generation:**
- **Target:** Challenge generation completes in <5ms
- **Rationale:** Deterministic algorithm runs on app load; must not delay app initialization
- **Implementation:** Use seeded random number generator (seedrandom library); precompute challenge templates
- **Measurement:** Unit test with 1000 generation cycles, verify avg <5ms

**Memory Footprint:**
- **Target:** Gamification system adds <2MB to bundle size
- **Rationale:** Preserve fast load times (NFR1 from PRD: 2s initial load)
- **Implementation:** Code-split achievements gallery page; lazy-load confetti animation library
- **Measurement:** Webpack bundle analyzer report

### Security

**Achievement Unlock Validation:**
- **Threat:** Client-side manipulation of achievement unlock criteria
- **Mitigation:**
  - Server-side re-validation on sync to Supabase (Row Level Security policies check criteria)
  - Client-side checks are UX optimization; server is source of truth
  - Achievement unlock timestamps validated server-side (unlockedAt must be <= now)
- **Implementation:** Supabase Edge Function validates achievement criteria on sync

**XP Tampering Prevention:**
- **Threat:** Local XP manipulation via browser DevTools
- **Mitigation:**
  - Zustand persist middleware encrypts state (optional, low priority for MVP)
  - Server recalculates XP from session history on sync; client XP is advisory
  - Leaderboards (future) use server-calculated XP only
- **Implementation:** Supabase function recalculates totalXP from sum of session XP on sync

**Daily Challenge Seed Predictability:**
- **Threat:** Users predict future challenges by reverse-engineering seed
- **Impact:** Low (challenges are not competitive in MVP; no leaderboards)
- **Mitigation:** Use HMAC of (date + userId + serverSecret) as seed; secret stored in env variables
- **Implementation:** Deterministic on client for offline, validated on server for integrity

**Local Storage Security:**
- **Threat:** Achievement data stored in IndexedDB is accessible via browser DevTools
- **Impact:** Low (gamification is personal, not competitive in MVP)
- **Mitigation:** Encryption not required for MVP; data is user-specific, no PII
- **Implementation:** None required for MVP; defer to Growth phase if leaderboards added

### Reliability/Availability

**Offline-First Guarantees:**
- **Requirement:** All gamification features work offline; sync when online
- **Implementation:**
  - XP calculations run entirely client-side (no API calls)
  - Achievement checks use local Dexie queries
  - Daily challenges generate client-side with deterministic seed
  - Sync queue stores all gamification changes for batch upload
- **Failure Handling:** If sync fails, retry with exponential backoff; user sees "Syncing..." indicator

**Achievement Idempotency:**
- **Requirement:** Achievements never unlock twice, even with race conditions
- **Implementation:**
  - Check if achievement exists in unlockedAchievementIds array before unlock
  - Dexie transaction ensures atomic insert (duplicate key error caught gracefully)
  - Server-side upsert with ON CONFLICT DO NOTHING
- **Edge Case:** User completes multiple sessions rapidly; achievement check runs concurrently → first check wins, others no-op

**Level-Up Edge Cases:**
- **Requirement:** Handle rapid level progression (e.g., completing 10 sessions at once)
- **Implementation:**
  - Level calculation is pure function of totalXP; no race conditions
  - Level-up celebration triggers once per level (track lastCelebratedLevel in store)
  - If user levels up by 2+ levels, celebrate each level sequentially with delay

**Daily Challenge Consistency:**
- **Requirement:** Challenge remains consistent across multiple app loads in same day
- **Implementation:**
  - Store challenge in Dexie with date as key
  - On app load, check if stored challenge.date == today; if not, generate new
  - Timezone-aware date comparison using user's local timezone (date-fns-tz)

**Streak Recovery:**
- **Requirement:** If streak breaks, user can see when/why; no silent resets
- **Implementation:**
  - Store lastTrainingDate in gamificationStore (already implemented in Story 6.5)
  - On app load, calculate days since lastTrainingDate
  - If gap > 1 day, show empathetic message: "Your streak ended at {longestStreak} days. Start fresh today!"

### Observability

**XP Calculation Logging:**
- **Events to Log:**
  - XP earned: `{ userId, sessionId, baseXP, performanceBonus, streakBonus, totalXP, timestamp }`
  - Level up: `{ userId, newLevel, totalXP, timestamp }`
- **Purpose:** Debug XP calculation issues; analyze earning patterns
- **Implementation:** Console.log in development; Sentry breadcrumbs in production

**Achievement Unlock Logging:**
- **Events to Log:**
  - Achievement unlocked: `{ userId, achievementId, achievementName, triggerEvent, timestamp }`
  - Achievement check: `{ userId, triggerEvent, achievementsChecked, newlyUnlocked, durationMs }`
- **Purpose:** Monitor achievement unlock rates; identify broken criteria
- **Implementation:** Sentry events for unlocks; performance metrics for check duration

**Daily Challenge Metrics:**
- **Events to Log:**
  - Challenge generated: `{ userId, date, challengeType, target, bonusXP }`
  - Challenge completed: `{ userId, challengeId, completedAt, timeTaken }`
- **Purpose:** Understand challenge completion rates; adjust difficulty
- **Implementation:** Analytics events (PostHog or similar) for aggregate metrics

**Animation Performance Monitoring:**
- **Metrics to Track:**
  - Confetti FPS drops (if < 30 FPS, consider reducing particle count)
  - XP bar animation lag (time from addXP call to visual update)
- **Purpose:** Identify low-end devices with performance issues
- **Implementation:** Performance.mark() API with percentile reporting

**Error Tracking:**
- **Errors to Catch:**
  - Achievement criteria evaluation errors (malformed criteria definitions)
  - Daily challenge generation failures (invalid seed, missing user data)
  - Sync failures (network errors, server rejections)
- **Purpose:** Rapid bug identification and resolution
- **Implementation:** Sentry error boundaries around gamification components; error details include context (userId, event type, criteria)

## Dependencies and Integrations

**Existing Dependencies (No New Installs Required):**

| Dependency | Version | Purpose in Epic 7 | Notes |
|-----------|---------|-------------------|-------|
| **zustand** | ^5.0.9 | gamificationStore state management | Extend existing store with XP, level, achievements |
| **dexie** | ^4.2.1 | Achievement persistence, challenge storage | Use existing achievements table; add dailyChallenges table |
| **dexie-react-hooks** | ^4.2.0 | useLiveQuery for reactive achievement gallery | Already used in Epic 6 for dashboard |
| **framer-motion** | ^12.23.26 | Confetti animations, XP bar animations, level-up fanfare | GPU-accelerated transforms for 60 FPS |
| **sonner** | ^2.0.7 | Toast notifications for achievement unlocks | Position: bottom-center, 5s duration |
| **date-fns** | ^4.1.0 | Daily challenge date calculations, midnight resets | YYYY-MM-DD formatting |
| **date-fns-tz** | ^3.2.0 | Timezone-aware challenge reset logic | User's local timezone for consistency |
| **lucide-react** | ^0.561.0 | Achievement icons, trophy icons, flame icons | Consistent icon style |
| **@radix-ui/react-progress** | ^1.1.8 | XP bar progress component | Accessible, animated |
| **@radix-ui/react-dialog** | ^1.1.15 | Achievement detail modal | Keyboard navigation, focus trap |
| **@radix-ui/react-tabs** | ^1.1.13 | Achievements gallery category tabs | Training, Streaks, Skills, Performance, Levels |
| **react** | ^19.2.3 | React 19 with React Compiler for automatic memoization | Optimize re-renders for animations |

**Optional New Dependencies (If Needed):**

| Dependency | Version | Purpose | Installation Command | Justification |
|-----------|---------|---------|---------------------|---------------|
| **seedrandom** | ^3.0.5 | Deterministic random for daily challenges | `npm install seedrandom @types/seedrandom` | Ensures consistent challenge generation across devices |
| **canvas-confetti** | ^1.9.3 | Alternative confetti library (lighter than Framer Motion particles) | `npm install canvas-confetti` | Fallback if Framer Motion confetti performance is insufficient |

**Integration Points with Existing Systems:**

**1. Session Completion Flow (Epic 3, Story 3.4)**
- **Location:** `src/components/training/session-complete.tsx`
- **Integration:** After displaying session score, call XP calculation and achievement checks
- **Changes Required:**
  - Import `calculateXP`, `checkAchievements`, `gamificationStore`
  - Add XP display section after score display
  - Trigger celebration animations for level-ups and achievements
  - No breaking changes to existing session completion logic

**2. Dashboard (Epic 6, Story 6.1)**
- **Location:** `src/app/(main)/dashboard/page.tsx`
- **Integration:** Display XP bar in header, daily challenge card in main content
- **Changes Required:**
  - Add `<XPBar />` component to header (desktop) or profile section (mobile)
  - Add `<DailyChallenge />` card below quick stats
  - Add "Recent Achievements" section (3 most recent)
  - Leverage existing useLiveQuery pattern for reactive updates

**3. Streak Tracking (Epic 6, Story 6.5)**
- **Location:** `src/lib/utils/streak-calculator.ts`, `src/components/gamification/streak-display.tsx`
- **Integration:** Enhance existing streak logic with milestone celebrations
- **Changes Required:**
  - Extend `streak-calculator.ts` with `checkStreakMilestone(streakDays)` function
  - Enhance `StreakDisplay` component with visual intensity scaling
  - Call `celebrateStreakMilestone()` when milestone detected
  - Backward compatible with existing streak system

**4. Profile/Settings (Epic 2, Story 2.7)**
- **Location:** `src/app/(main)/settings/page.tsx`
- **Integration:** Add "Achievements" tab, link to achievements gallery
- **Changes Required:**
  - Add tab navigation item: "Achievements"
  - Link to `/achievements` page
  - Display total achievements earned / total available
  - Minimal changes to existing settings page structure

**5. Navigation**
- **Location:** `src/components/layout/header.tsx`, `src/components/layout/mobile-nav.tsx`
- **Integration:** Display XP bar in desktop header, ensure achievements page is accessible
- **Changes Required:**
  - Desktop header: Add XP bar between navigation and user avatar
  - Mobile: XP bar in profile section (accessible via bottom nav "Profile" tab)
  - No additional nav items required (achievements accessible via profile)

**External Service Integrations:**

**Supabase (Existing, Extended)**
- **Tables to Extend:**
  - `achievements` table: Add RLS policies for user-specific access
  - New table: `daily_challenges` with columns: id, user_id, date, type, target, bonus_xp, completed, progress
- **Edge Functions:**
  - New function: `validate-achievement-unlock` (validates criteria on sync)
  - New function: `recalculate-xp` (server recalculates XP from session history for integrity)
- **RLS Policies:**
  - Users can only read/write their own achievements and challenges
  - Server functions bypass RLS for validation

**Analytics (Future, Not MVP)**
- **PostHog or similar:** Track achievement unlock rates, challenge completion rates, XP earning patterns
- **Implementation:** Deferred to Growth phase; log events to console for now

**No Breaking Changes:**
- All integrations are additive; no existing functionality is modified
- Gamification features are optional enhancements; app functions fully without them
- Offline-first architecture preserved; all features work without network

## Acceptance Criteria (Authoritative)

**Epic-Level Acceptance Criteria:**

**AC-E7.1: XP System Functional**
- **Given** a user completes a training session with 80% score and 10-day streak
- **When** XP is calculated
- **Then** user receives: 10 (base) + 32 (performance bonus) + 4 (streak bonus) = 46 XP
- **And** XP is added to totalXP in gamificationStore
- **And** level is recalculated and updated if threshold crossed

**AC-E7.2: Level Progression Accurate**
- **Given** a user has 450 total XP
- **When** level is calculated
- **Then** user is Level 4 (floor(450/100) = 4)
- **And** XP to next level is 50 (500 - 450)
- **And** progress bar shows 50% (50/100)

**AC-E7.3: Level-Up Celebration Triggers**
- **Given** a user at 490 XP completes a session earning 15 XP (total = 505 XP)
- **When** level threshold crossed (490→505 crosses 500)
- **Then** level-up celebration triggers: toast notification, confetti animation, level badge update
- **And** celebration respects `prefers-reduced-motion` (no animation if enabled)

**AC-E7.4: XP Bar Display Functional**
- **Given** a user views the dashboard or header
- **When** XP bar component loads
- **Then** XP bar displays: current level badge, progress bar (current XP / next level XP), XP numbers
- **And** XP bar animates when XP increases (Framer Motion spring animation)
- **And** milestone levels (5, 10, 25, 50, 100) have special badge styling

**AC-E7.5: Achievement Unlock System Functional**
- **Given** a user completes their first training session
- **When** achievement check runs
- **Then** "First Steps" achievement unlocks
- **And** AchievementEntity saved to Dexie with userId, achievementId, unlockedAt timestamp
- **And** achievement added to gamificationStore.unlockedAchievementIds array
- **And** celebration triggers: toast + confetti + sound (if enabled)

**AC-E7.6: Achievement Idempotency Enforced**
- **Given** "First Steps" achievement already unlocked
- **When** achievement check runs again after second session
- **Then** "First Steps" does NOT unlock again (no duplicate toast, no duplicate Dexie entry)
- **And** checkAchievements returns empty array (no newly unlocked achievements)

**AC-E7.7: Achievement Catalog Comprehensive**
- **Given** the achievement system is implemented
- **When** achievement definitions are reviewed
- **Then** at least 20 achievements exist across categories:
  - **Training:** First Steps (1 session), Dedicated Trainer (10), Training Veteran (50), Training Master (100)
  - **Streaks:** Week Warrior (7 days), Monthly Dedication (30), Unstoppable (100)
  - **Skills:** Pattern Pro (level 25), Color Connoisseur (level 25), Rotation Ruler (level 25), Search Specialist (level 25), Well-Rounded (level 10 all skills)
  - **Performance:** Perfect Session (100% score), Speed Demon (<1s avg response), Consistency King (5 sessions 80%+)
  - **Levels:** Rising Star (level 5), Intermediate (10), Advanced (25), Expert (50), Master (100)
- **And** each achievement has: id, name, description, category, rarity, iconUrl, criteria, hidden flag

**AC-E7.8: Achievements Gallery Page Functional**
- **Given** a user navigates to `/achievements`
- **When** the page loads
- **Then** achievements displayed in category tabs (Training, Streaks, Skills, Performance, Levels)
- **And** earned achievements show: full color icon, name, description, earned date
- **And** locked achievements show: grayed-out icon, name, criteria hint ("Complete 10 sessions"), progress bar if trackable
- **And** secret achievements show as "???" until earned
- **And** filter options: "All", "Earned", "Locked"
- **And** total earned count displayed (e.g., "12/20 Achievements")

**AC-E7.9: Achievement Progress Tracking**
- **Given** a user with 7 training sessions completed (target: 10 for "Dedicated Trainer")
- **When** achievements gallery displays
- **Then** "Dedicated Trainer" achievement shows progress: "7/10 sessions" with 70% progress bar
- **And** progress updates reactively as user completes more sessions (useLiveQuery)

**AC-E7.10: Daily Challenge Generation Deterministic**
- **Given** today's date is 2026-01-15 and userId is "user-123"
- **When** daily challenge is generated
- **Then** same challenge generated every time app loads that day (deterministic seed)
- **And** challenge includes: type, target, bonusXP (25-50 XP range)
- **And** challenge stored in Dexie dailyChallenges table with date key

**AC-E7.11: Daily Challenge Types Implemented**
- **Given** daily challenge system is functional
- **When** challenges are generated over multiple days
- **Then** challenge types include:
  - `complete_sessions`: "Complete 3 training sessions today" (+30 XP)
  - `score_threshold`: "Score 80% or higher on a session" (+25 XP)
  - `train_skill`: "Complete a Pattern Recognition session" (+35 XP)
  - `streak_maintain`: "Maintain your training streak" (+40 XP)
- **And** challenge difficulty scales with user's skill levels (beginner users get easier challenges)

**AC-E7.12: Daily Challenge Completion Detection**
- **Given** today's challenge is "Complete 3 training sessions"
- **When** user completes their 3rd session today
- **Then** challenge marked as completed in Dexie
- **And** bonus XP awarded via gamificationStore.addXP()
- **And** toast notification: "Daily Challenge Complete! +30 Bonus XP"
- **And** dashboard's DailyChallenge component shows "Completed" status with checkmark

**AC-E7.13: Daily Challenge Reset at Midnight**
- **Given** yesterday's challenge is completed
- **When** user opens app after midnight (new day)
- **Then** new challenge generated for today
- **And** lastChallengeDate updated in localStorage
- **And** dashboard displays new challenge (yesterday's challenge archived in history)

**AC-E7.14: Streak Milestone Celebrations Enhanced**
- **Given** a user completes a session reaching 7-day streak
- **When** streak milestone detected
- **Then** enhanced celebration triggers:
  - Toast: "🔥 7-Day Streak! You're on fire!"
  - Confetti animation with increased intensity
  - StreakDisplay component updates flame icon intensity (🔥 → 🔥🔥)
  - Optional: "Week Warrior" achievement unlocks
- **And** milestones celebrated at: 7, 14, 30, 60, 100 days

**AC-E7.15: Streak Milestone Scaling**
- **Given** streak milestones at different levels
- **When** celebrations trigger
- **Then** celebration intensity scales:
  - 7 days: Single flame 🔥, standard confetti (50 particles)
  - 30 days: Double flame 🔥🔥, intense confetti (100 particles)
  - 100 days: Triple flame 🔥🔥🔥, epic confetti (200 particles), longer duration (3s)

**AC-E7.16: Gamification Features Work Offline**
- **Given** user is offline (no network connection)
- **When** user completes training session
- **Then** XP calculation, level-up, achievement checks, daily challenge completion ALL function correctly
- **And** all changes stored in Dexie
- **And** changes queued for Supabase sync when online
- **And** user sees "Syncing..." indicator when back online

**AC-E7.17: XP Calculation Performance**
- **Given** XP calculation runs after session completion
- **When** measured with performance.now()
- **Then** calculation completes in <10ms
- **And** no UI blocking or lag

**AC-E7.18: Achievement Check Performance**
- **Given** achievement check runs with 20+ achievements in catalog
- **When** measured with performance.now()
- **Then** check completes in <50ms
- **And** Dexie queries use indexes (userId, achievementId)

**AC-E7.19: Animation Performance**
- **Given** confetti animation plays for level-up
- **When** Chrome DevTools Performance profiler records
- **Then** animation maintains 60 FPS (16.67ms per frame)
- **And** no dropped frames or jank
- **And** GPU-accelerated transforms used (Framer Motion)

**AC-E7.20: Accessibility Compliance**
- **Given** user has `prefers-reduced-motion` enabled
- **When** celebration animations trigger
- **Then** confetti animation is suppressed (no particles)
- **And** level-up/achievement toasts still appear (just no motion)
- **And** XP bar uses smooth color transition instead of spring animation

## Traceability Mapping

| Acceptance Criteria | PRD Functional Requirements | Spec Section | Components/APIs | Test Approach |
|---------------------|----------------------------|--------------|----------------|---------------|
| **AC-E7.1, AC-E7.2, AC-E7.3** | FR43 (Earn XP), FR44 (Level up) | Data Models (XP Calculation Formula, Level Progression Formula) | `xp-calculator.ts`, `level-calculator.ts`, `gamificationStore` | Unit tests: XP calculation formulas, level thresholds. Integration: Session completion flow triggers XP gain. |
| **AC-E7.4** | FR48 (View level and progress) | Services and Modules (XPBar Component), Workflows (Session Completion) | `xp-bar.tsx`, `gamificationStore` | Component tests: XPBar rendering, animation. E2E: Header/profile displays XP bar. |
| **AC-E7.5, AC-E7.6** | FR45 (Earn achievement badges) | Services and Modules (Achievement Checker), Workflows (Achievement Unlock Celebration) | `achievement-checker.ts`, `gamificationStore`, `celebration-orchestrator.ts` | Unit tests: checkAchievements logic, idempotency. Integration: Achievement unlock flow. E2E: Toast + confetti appear. |
| **AC-E7.7, AC-E7.8, AC-E7.9** | FR46 (View achievements gallery) | Data Models (Achievement Definition Schema), Services (AchievementBadge Component) | `achievements.ts` (definitions), `achievement-badge.tsx`, `/achievements` page | Unit tests: Achievement definitions valid. Component tests: Badge states (earned/locked). E2E: Gallery navigation, filters. |
| **AC-E7.10, AC-E7.11, AC-E7.12, AC-E7.13** | FR47 (Daily challenges with rewards) | Services and Modules (Daily Challenge Generator), Workflows (Daily Challenge Reset, Completion) | `challenge-generator.ts`, `useDailyChallenge` hook, `daily-challenge.tsx` | Unit tests: Challenge generation determinism, seed consistency. Integration: Completion detection. E2E: Midnight reset (simulate date change). |
| **AC-E7.14, AC-E7.15** | FR41 (Track streaks), FR42 (Visual feedback for streaks) | Workflows (Streak Milestone Celebration), Services (StreakDisplay Component) | `streak-calculator.ts` (enhanced), `celebration-orchestrator.ts`, `streak-display.tsx` | Unit tests: Milestone detection. Component tests: Flame icon scaling. E2E: Streak celebration triggers. |
| **AC-E7.16** | NFR13-16 (Offline-first, PWA) | System Architecture Alignment (Offline-First Guarantees) | Dexie tables, syncQueue | Integration tests: Offline mode simulation. E2E: Network disconnection during session. |
| **AC-E7.17, AC-E7.18, AC-E7.19** | NFR1-4 (Performance: 2s load, 100ms interactions) | Non-Functional Requirements (Performance) | `xp-calculator.ts`, `achievement-checker.ts`, Framer Motion animations | Performance tests: `performance.now()` assertions. Profiling: Chrome DevTools. |
| **AC-E7.20** | NFR5-12 (Accessibility: WCAG AA) | Non-Functional Requirements (Accessibility) | All animation components | Accessibility tests: `prefers-reduced-motion` detection. Manual: Keyboard navigation, screen reader. |

## Risks, Assumptions, Open Questions

**RISKS:**

**R1: Confetti Animation Performance on Low-End Devices**
- **Description:** Framer Motion confetti with 50-200 particles may drop frames on low-end mobile devices
- **Probability:** Medium
- **Impact:** High (poor UX, reduced motivation)
- **Mitigation:**
  - Throttle particle count based on device performance (detect via frame rate monitoring)
  - Fallback to lighter `canvas-confetti` library if needed
  - Provide settings option to disable animations entirely
- **Owner:** Story 7.3 (Achievement System Core)

**R2: Achievement Criteria Complexity Causes Bugs**
- **Description:** Complex achievement criteria (e.g., "5 consecutive sessions with 80%+ score") may have edge cases in evaluation logic
- **Probability:** Medium
- **Impact:** Medium (achievements unlock incorrectly or not at all)
- **Mitigation:**
  - Comprehensive unit tests for each achievement's criteria evaluation
  - Start with simpler criteria in MVP (session count, streak days); defer complex criteria to Growth
  - Manual testing with adversarial scenarios (rapid session completion, offline/online transitions)
- **Owner:** Story 7.4 (Achievement Definitions)

**R3: Daily Challenge Seed Predictability**
- **Description:** Users may reverse-engineer daily challenge algorithm and predict future challenges
- **Probability:** Low
- **Impact:** Low (challenges are non-competitive in MVP; no leaderboards)
- **Mitigation:**
  - Use HMAC with server secret as seed (requires backend implementation)
  - For MVP: Accept risk; challenges are personal goals, not competitive
  - Defer server-side validation to Growth phase when leaderboards added
- **Owner:** Story 7.6 (Daily Challenges)

**R4: XP Inflation Over Time**
- **Description:** Users accumulate XP rapidly; level progression may feel too fast or too slow
- **Probability:** Medium
- **Impact:** Medium (reduces long-term engagement if progression is imbalanced)
- **Mitigation:**
  - Tune XP formula based on user testing (adjust base XP, performance bonus weights)
  - Consider diminishing returns at higher levels (e.g., level 50+ requires exponential XP)
  - Monitor XP earning rates via analytics; adjust in future releases
- **Owner:** Story 7.1 (XP & Level System Core)

**ASSUMPTIONS:**

**A1: Framer Motion Performance is Adequate**
- **Assumption:** Framer Motion's GPU-accelerated transforms will maintain 60 FPS for confetti animations on target devices (modern smartphones from 2020+)
- **Validation:** Performance profiling during Story 7.3; have fallback plan (canvas-confetti library)
- **Impact if False:** Need to implement alternative confetti solution mid-epic

**A2: Achievement Icons Available**
- **Assumption:** lucide-react icon library provides sufficient trophy, badge, star icons for 20+ achievements
- **Validation:** Icon audit during Story 7.4; identify missing icons early
- **Impact if False:** Need to source/create custom SVG icons (time delay)

**A3: Users Understand Gamification Mechanics Without Tutorial**
- **Assumption:** XP, levels, achievements, daily challenges are familiar concepts from gaming; no onboarding tutorial required
- **Validation:** User testing during Epic 7 implementation; watch for confusion
- **Impact if False:** Need to add tooltips, onboarding hints, or help section

**A4: Streak System Already Functional**
- **Assumption:** Epic 6 Story 6.5 delivered fully functional streak tracking; Epic 7 only needs to enhance celebrations
- **Validation:** Verify streak-calculator.ts and gamificationStore.updateStreak() work correctly before starting Story 7.7
- **Impact if False:** Need to fix/complete streak system before enhancing it

**A5: Daily Challenge Reset Timing Acceptable**
- **Assumption:** Midnight reset (user's local timezone) is acceptable; users won't be confused if they play past midnight
- **Validation:** User feedback during testing; monitor support requests
- **Impact if False:** Consider 4am reset time (common in games to avoid midnight confusion)

**OPEN QUESTIONS:**

**Q1: Should Level Progression Be Linear or Exponential?**
- **Current Design:** Linear (level N requires N*100 XP total)
- **Alternative:** Exponential (level N requires N² * 50 XP total, e.g., level 10 = 5000 XP)
- **Trade-offs:** Linear is predictable but may feel grindy at high levels; exponential rewards early progress but slows long-term
- **Decision Needed By:** Story 7.1 implementation
- **Decision Maker:** Andrew (Product Owner) + Alice (Architect)

**Q2: Should Achievements Have Rarity-Based Rewards?**
- **Current Design:** All achievements provide intrinsic satisfaction (no XP bonuses)
- **Alternative:** Rare/Epic/Legendary achievements provide bonus XP (e.g., +50 XP for epic achievement)
- **Trade-offs:** Bonus XP adds motivation but complicates XP balance; risk of XP inflation
- **Decision Needed By:** Story 7.4 implementation
- **Decision Maker:** Andrew (Product Owner)

**Q3: How Many Achievements Should Be "Secret" (Hidden Until Earned)?**
- **Current Design:** Undefined; could be 0-5 secret achievements
- **Alternative:** 20% of achievements are secret for surprise factor
- **Trade-offs:** Secrets add delight but reduce goal clarity; users may miss achievements
- **Decision Needed By:** Story 7.4 (Achievement Definitions)
- **Decision Maker:** Elena (UX Designer) + Andrew (Product Owner)

**Q4: Should Daily Challenges Vary by Difficulty?**
- **Current Design:** Challenges scale to user's skill level (e.g., beginners get "Complete 1 session", advanced get "Complete 3 sessions")
- **Alternative:** Fixed difficulty for all users (simpler implementation, less personalization)
- **Trade-offs:** Adaptive difficulty increases engagement but requires user profiling logic
- **Decision Needed By:** Story 7.6 implementation
- **Decision Maker:** Andrew (Product Owner) + Charlie (Dev)

**Q5: Should Confetti Animation Be Customizable?**
- **Current Design:** Standard confetti for all celebrations; intensity scales with event importance
- **Alternative:** User settings option to choose confetti style (classic, fireworks, minimal, off)
- **Trade-offs:** Customization adds personalization but increases implementation scope
- **Decision Needed By:** Story 7.3 (Achievement System Core)
- **Decision Maker:** Elena (UX Designer)

**Q6: How to Handle Achievement Unlocks During Offline Mode?**
- **Current Design:** Achievements unlock client-side; sync to server later with validation
- **Alternative:** Queue achievement unlocks for server validation before showing celebration
- **Trade-offs:** Client-side unlock provides instant feedback; server validation prevents tampering but adds latency
- **Decision Needed By:** Story 7.3 implementation
- **Decision Maker:** Alice (Architect)

## Test Strategy Summary

**Test Pyramid for Epic 7:**

**Unit Tests (60% of test effort)**
- **Scope:** Pure functions, calculation logic, business rules
- **Coverage Target:** 100% for all utility functions
- **Key Areas:**
  - `xp-calculator.ts`: Test all formula branches (base XP, performance bonus, streak bonus combinations)
  - `level-calculator.ts`: Test level thresholds, XP-to-next-level calculations, edge cases (XP = 0, XP = 10000)
  - `achievement-checker.ts`: Test each achievement's criteria evaluation (session count, streaks, skill levels, scores)
  - `challenge-generator.ts`: Test deterministic seed generation, challenge type distribution, difficulty scaling
- **Tools:** Vitest, @faker-js/faker for test data
- **Examples:**
  - Test: XP calculation with 80% score and 10-day streak → expect 10 + 32 + 4 = 46 XP
  - Test: Level calculation with 450 XP → expect level 4, 50 XP to next level
  - Test: Achievement "First Steps" unlocks after 1 session, not after 0 sessions

**Component Tests (25% of test effort)**
- **Scope:** React component rendering, interactions, state changes
- **Coverage Target:** 90% for all gamification components
- **Key Areas:**
  - `xp-bar.tsx`: Render with various XP values, test animation trigger on XP increase
  - `achievement-badge.tsx`: Render earned vs locked states, hidden achievement rendering ("???")
  - `daily-challenge.tsx`: Render challenge types, progress bars, completion states
  - `confetti-animation.tsx`: Verify animation triggers, respects `prefers-reduced-motion`
- **Tools:** Vitest + @testing-library/react, @testing-library/user-event
- **Examples:**
  - Test: XPBar displays "Level 4" badge and "50 / 100 XP" text
  - Test: AchievementBadge shows gray icon and "Complete 10 sessions (7/10)" for locked achievement
  - Test: DailyChallenge card shows "Completed ✓" checkmark when challenge.completed = true

**Integration Tests (10% of test effort)**
- **Scope:** Multi-component interactions, store updates, Dexie queries
- **Coverage Target:** Critical paths covered
- **Key Areas:**
  - Session completion → XP gain → level-up → achievement unlock flow (full workflow)
  - Daily challenge generation → completion detection → bonus XP award
  - Achievement unlock → Dexie insert → store update → celebration trigger
- **Tools:** Vitest + fake-indexeddb, Zustand test utilities
- **Examples:**
  - Test: Complete session with 100% score → XP increases by 50 → level increases from 4 to 5 → celebration triggered
  - Test: Complete 10th session → "Dedicated Trainer" achievement unlocked → Dexie entry created → toast shown
  - Test: Complete 3 sessions in one day → daily challenge marked completed → bonus XP added

**End-to-End Tests (5% of test effort)**
- **Scope:** Full user journeys through browser automation
- **Coverage Target:** Critical paths only (P0 and P1 scenarios)
- **Key Areas:**
  - User completes session → sees XP gained toast → XP bar animates → level-up celebration if applicable
  - User navigates to /achievements → sees earned and locked achievements → filters work correctly
  - User completes daily challenge → sees "Challenge Complete!" toast → dashboard updates
- **Tools:** Playwright
- **Priority Tags:**
  - `@P0` (Critical): XP gain after session, achievement unlock flow
  - `@P1` (High): Achievements gallery navigation, daily challenge completion
  - `@P2` (Medium): Celebration animations, milestone celebrations
- **Examples:**
  - E2E Test (P0): Complete session → Verify XP bar updated in header → Verify session complete screen shows "+46 XP"
  - E2E Test (P1): Navigate to /achievements → Verify "First Steps" shows as earned with date → Verify "Training Veteran" shows as locked with "7/50 sessions"

**Test Factories and Fixtures:**
- Extend existing factories from Epic 6:
  - `createAchievement(overrides)`: Generate Achievement definition with defaults
  - `createAchievementEntity(overrides)`: Generate unlocked achievement for Dexie
  - `createDailyChallenge(overrides)`: Generate challenge with deterministic seed
  - `createSession(overrides)`: Already exists from Epic 3; reuse for XP calculation tests

**Test Data Strategy:**
- **Deterministic Test Data:** Use fixed seeds for challenge generation tests (ensures reproducibility)
- **Edge Case Coverage:**
  - XP calculation: 0% score, 100% score, exactly 50% score
  - Level progression: At level boundary (e.g., 500 XP), just below (499 XP), just above (501 XP)
  - Achievements: Already unlocked vs newly unlocked vs criteria not met
  - Streaks: 1 day, 7 days (milestone), 6 days (just before milestone), 100 days (max milestone)
- **Performance Test Data:** Generate 100 achievements, 1000 sessions for performance benchmarking

**Regression Prevention:**
- **Epic 6 Integration:** Run full Epic 6 test suite after gamification integration to ensure no breaking changes
- **TypeScript Strict Mode:** Zero errors maintained (non-negotiable)
- **CI/CD:** All tests run on every commit; build fails if any test fails

**Manual Testing Checklist:**
- Confetti animation smoothness on mobile devices (visual inspection)
- Toast notification positioning and readability
- XP bar animation feels satisfying (subjective UX evaluation)
- Daily challenge reset at midnight (manual date change simulation)
- Accessibility: Keyboard navigation through achievements gallery, screen reader announcements for unlocks
