# PuzzleTrainer - Epic Breakdown

**Author:** Andrew
**Date:** 2025-11-28
**Project Level:** Personal Project / Community Tool
**Target Scale:** MVP with 53 FRs across 4 training modules

---

## Overview

This document provides the complete epic and story breakdown for PuzzleTrainer, decomposing the requirements from the [PRD](./prd.md) into implementable stories. Each story is sized for single dev agent completion and includes full context from UX Design and Architecture documents.

**Epic Structure:**
- **Epic 1:** Foundation & Infrastructure (Project setup, core systems)
- **Epic 2:** User Authentication & Account Management (FR1-6)
- **Epic 3:** Training Framework & First Module (FR14-24)
- **Epic 4:** Additional Training Modules (FR25-34)
- **Epic 5:** Skill Assessment System (FR7-13)
- **Epic 6:** Progress Tracking & Dashboard (FR35-40)
- **Epic 7:** Gamification System (FR41-48)
- **Epic 8:** Settings & Polish (FR49-53)

---

## Functional Requirements Inventory

### User Account & Data (FR1-6)
- FR1: Users can create an account with email or continue as guest
- FR2: Users can log in and maintain sessions across devices
- FR3: Users can reset their password via email
- FR4: Users can view and edit their profile settings
- FR5: Guest users can convert to full accounts without losing progress
- FR6: All user progress and training data persists across sessions

### Skill Assessment (FR7-13)
- FR7: Users can take a comprehensive skill assessment quiz
- FR8: Assessment covers all major cognitive skill categories
- FR9: System calculates skill scores and identifies top weaknesses
- FR10: Users can view detailed assessment results with skill breakdown
- FR11: System generates personalized training recommendations
- FR12: Users can retake assessment to measure improvement
- FR13: System tracks assessment history and shows progress

### Training Modules - General (FR14-21)
- FR14: Users can browse available training modules by skill category
- FR15: Users can start a training session for any unlocked module
- FR16: Each training module provides clear instructions before exercises
- FR17: Training exercises present timed challenges appropriate to skill
- FR18: System provides immediate feedback (correct/incorrect)
- FR19: System calculates and displays session score upon completion
- FR20: Users can adjust difficulty level within training modules
- FR21: System tracks performance metrics for each training session

### Pattern Recognition Module (FR22-24)
- FR22: Users can practice identifying image fragments in larger images
- FR23: Users can practice "find the piece" exercises with cluttered fields
- FR24: Difficulty scales via fragment size, noise level, time pressure

### Color Discrimination Module (FR25-28)
- FR25: Users can practice gradient sorting exercises
- FR26: Users can practice "odd color out" detection challenges
- FR27: Users can practice subtle hue matching tasks
- FR28: Difficulty scales via color distance (delta-E) and number of options

### Mental Rotation Module (FR29-31)
- FR29: Users can practice identifying rotated piece pairs (same/different)
- FR30: Users can practice matching pieces at various rotation angles
- FR31: Difficulty scales via rotation degrees and shape complexity

### Visual Search Module (FR32-34)
- FR32: Users can practice timed target-finding in cluttered fields
- FR33: Users can practice color target hunts
- FR34: Difficulty scales via target count, distractor density, field size

### Progress Tracking (FR35-40)
- FR35: Users can view a dashboard showing overall skill levels
- FR36: Users can view trend graphs for each skill category over time
- FR37: Users can view complete session history with scores and dates
- FR38: Users can see current training streak and streak history
- FR39: System displays improvement metrics (% gains, personal bests)
- FR40: Users can export their progress data

### Gamification (FR41-48)
- FR41: System tracks daily training streaks
- FR42: Users receive visual feedback for maintaining streaks
- FR43: Users earn XP for completing training sessions
- FR44: Users level up based on accumulated XP
- FR45: Users earn achievement badges for specific milestones
- FR46: Users can view all available and earned achievements
- FR47: System presents daily challenges with bonus rewards
- FR48: Users can view current level and progress toward next level

### Settings & Preferences (FR49-53)
- FR49: Users can toggle sound effects on/off
- FR50: Users can adjust default difficulty preferences
- FR51: Users can enable/disable notifications
- FR52: Users can choose color theme (light/dark mode)
- FR53: Users can enable accessibility features (color blindness modes)

---

## FR Coverage Map

| Epic | FRs Covered | User Value Delivered |
|------|-------------|---------------------|
| Epic 1: Foundation | Infrastructure for all FRs | Project runs, deploys, has CI/CD |
| Epic 2: Authentication | FR1-6 | Users can sign up, log in, maintain progress |
| Epic 3: Training Framework | FR14-24 | Users can train Pattern Recognition skill |
| Epic 4: Training Modules | FR25-34 | Users can train Color, Rotation, Visual Search |
| Epic 5: Assessment | FR7-13 | Users can assess skills and get recommendations |
| Epic 6: Progress | FR35-40 | Users can track improvement over time |
| Epic 7: Gamification | FR41-48 | Users earn XP, levels, achievements, streaks |
| Epic 8: Settings | FR49-53 | Users can customize their experience |

---

## Epic 1: Foundation & Infrastructure

**Goal:** Establish the technical foundation that enables all subsequent development. After this epic, we have a deployable Next.js 15 application with core infrastructure, design system, and offline-first data layer.

**User Value:** While not directly user-facing, this epic ensures the app is fast, works offline, and provides the polished UX defined in the design spec.

**FRs Covered:** Infrastructure supporting all FRs; specifically enables NFR1-4 (performance), NFR13-16 (offline), NFR17-19 (browser support)

---

### Story 1.1: Project Initialization & Core Dependencies

As a **developer**,
I want **the Next.js 15 project initialized with all core dependencies**,
So that **I have a working foundation to build features on**.

**Acceptance Criteria:**

**Given** a fresh development environment
**When** I run the project initialization commands
**Then** I have a Next.js 15 project with:
- TypeScript strict mode enabled
- Tailwind CSS 4 configured
- ESLint configured
- src/ directory structure
- @ import alias working
- shadcn/ui initialized
- All core dependencies installed (Supabase, Dexie, Zustand, Framer Motion, Serwist)
- Vitest and Playwright configured
- Project runs with `npm run dev`

**And** the folder structure matches the architecture document specification

**Prerequisites:** None (first story)

**Technical Notes:**
- Execute the initialization commands from Architecture doc "Project Initialization" section
- Verify all dependencies install without conflicts
- Create `.env.example` with required environment variables
- Set up basic `tsconfig.json` with path aliases
- Configure `tailwind.config.ts` with UX design tokens (Energetic Purple theme)

---

### Story 1.2: Design System & Theme Configuration

As a **developer**,
I want **the complete design system configured with UX-specified tokens**,
So that **all UI components have consistent styling from the start**.

**Acceptance Criteria:**

**Given** the initialized Next.js project
**When** I configure the design system
**Then** I have:
- CSS variables defined in `globals.css` matching UX spec section 9.3:
  - `--color-primary: #8b5cf6` (Violet 500)
  - `--color-success: #10b981` (Emerald 500)
  - `--color-error: #f43f5e` (Rose 500)
  - All neutral palette colors for dark mode
  - Gradient definitions for gamified elements
- Typography configured: Inter for UI, JetBrains Mono for timers
- Spacing tokens (xs through 2xl)
- Border radius tokens
- Transition tokens (fast: 150ms, normal: 200ms)
- Dark mode as default with system preference detection
- shadcn/ui theme customized to match

**And** a test page demonstrates all color tokens and typography

**Prerequisites:** Story 1.1

**Technical Notes:**
- Use `next/font` for font loading (Inter, JetBrains Mono)
- Configure shadcn/ui `components.json` with custom theme
- Create a `/dev/design-system` page (dev only) showing all tokens
- Ensure WCAG AA contrast ratios (4.5:1 for text)

---

### Story 1.3: Core Layout Components

As a **user**,
I want **consistent navigation and layout across the app**,
So that **I always know where I am and can easily navigate**.

**Acceptance Criteria:**

**Given** I am on any page of the application
**When** the page loads
**Then** I see:
- **Desktop (1024px+):** Top header with logo, navigation links, XP bar placeholder, user avatar placeholder
- **Mobile (<1024px):** Bottom tab navigation with 4 items (Home, Train, Progress, Profile)
- Smooth transitions between pages
- Active navigation state clearly indicated (primary color highlight)

**And** the layout adapts responsively between breakpoints (mobile: 0px, tablet: 768px, desktop: 1024px, large: 1280px)

**And** content area has max-width container (1200px) centered on large screens

**Prerequisites:** Story 1.2

**Technical Notes:**
- Create `src/components/layout/header.tsx` - Desktop header
- Create `src/components/layout/mobile-nav.tsx` - Bottom tab bar
- Create `src/app/(main)/layout.tsx` - Main app layout with responsive nav
- Create `src/app/(auth)/layout.tsx` - Auth layout (no nav)
- Use Framer Motion for page transitions
- Navigation items: Dashboard, Train, Progress, Profile
- Touch targets minimum 44x44px on mobile

---

### Story 1.4: Dexie Database Setup & Schema

As a **developer**,
I want **the local IndexedDB database configured with all required tables**,
So that **the app can store data offline and sync later**.

**Acceptance Criteria:**

**Given** the application loads
**When** Dexie initializes
**Then** IndexedDB has the following tables:
- `users` - Local user profile cache
- `assessments` - Assessment results and history
- `sessions` - Training session records
- `progress` - Skill progress over time
- `achievements` - Earned achievements
- `syncQueue` - Pending sync operations

**And** each table has appropriate indexes for querying
**And** the database version is properly managed for future migrations
**And** `useLiveQuery` hooks work for reactive data

**Prerequisites:** Story 1.1

**Technical Notes:**
- Create `src/lib/db/index.ts` - Dexie instance
- Create `src/lib/db/schema.ts` - Table definitions per Architecture doc
- Create `src/lib/db/hooks.ts` - Custom hooks wrapping useLiveQuery
- Define TypeScript interfaces for all entities
- Use UUID for id fields (crypto.randomUUID())
- Include `synced: boolean` field on syncable tables

---

### Story 1.5: Zustand Stores Setup

As a **developer**,
I want **global state management configured with Zustand**,
So that **UI state and persisted preferences are managed consistently**.

**Acceptance Criteria:**

**Given** the application runs
**When** stores are accessed
**Then** I have working stores for:
- `userStore` - Current user state, auth status
- `trainingStore` - Active training session (timer, score, round, paused)
- `settingsStore` - Persisted to localStorage (sound, theme, difficulty, colorBlindMode)
- `gamificationStore` - XP, level, streak (syncs with Dexie)

**And** settingsStore persists across browser sessions
**And** stores have proper TypeScript types
**And** stores can be accessed from any component without providers

**Prerequisites:** Story 1.1

**Technical Notes:**
- Create `src/lib/stores/user-store.ts`
- Create `src/lib/stores/training-store.ts`
- Create `src/lib/stores/settings-store.ts` with persist middleware
- Create `src/lib/stores/gamification-store.ts`
- Use Zustand's `persist` middleware with `createJSONStorage(() => localStorage)`
- Follow naming convention: `useXxxStore`

---

### Story 1.6: PWA Configuration & Service Worker

As a **user**,
I want **the app to work offline and be installable**,
So that **I can train even without internet connection**.

**Acceptance Criteria:**

**Given** I have visited the app while online
**When** I go offline
**Then** I can still:
- Access previously loaded pages
- See an offline indicator
- Navigate using cached assets
- View a friendly offline fallback page for uncached routes

**And** the app is installable as a PWA (shows install prompt on supported browsers)
**And** the app has proper manifest with icons (192x192, 512x512)
**And** the service worker caches static assets and app shell

**Prerequisites:** Story 1.3

**Technical Notes:**
- Configure Serwist in `next.config.ts`
- Create `public/manifest.json` with app metadata
- Create PWA icons in `public/icons/`
- Create `src/app/~offline/page.tsx` - Offline fallback
- Create `src/hooks/use-online-status.ts` - Network status hook
- Cache strategy: Static assets (CacheFirst), API (NetworkFirst)

---

### Story 1.7: CI/CD Pipeline Setup

As a **developer**,
I want **automated testing and deployment on every push**,
So that **code quality is maintained and deployments are reliable**.

**Acceptance Criteria:**

**Given** code is pushed to the repository
**When** GitHub Actions runs
**Then** the pipeline:
- Runs `npm run lint` (ESLint)
- Runs `npm run type-check` (TypeScript)
- Runs `npm run test` (Vitest unit tests)
- Runs `npm run test:e2e` (Playwright E2E tests)
- On `main` branch: Deploys to Vercel production
- On PR: Deploys to Vercel preview, comments URL on PR

**And** build fails if any check fails
**And** Vercel deployment includes environment variables

**Prerequisites:** Story 1.1

**Technical Notes:**
- Create `.github/workflows/ci.yml` - Lint, type-check, test
- Create `.github/workflows/deploy.yml` - Vercel deployment
- Configure Vercel project and link to GitHub
- Set up Vercel environment variables for Supabase
- Add basic passing tests so pipeline succeeds initially

---

## Epic 2: User Authentication & Account Management

**Goal:** Enable users to create accounts, log in, and maintain their identity across devices. Guest mode allows immediate use with seamless upgrade path.

**User Value:** Users can sign up, log in, and their progress follows them across devices. Guest users can try the app without commitment and upgrade later.

**FRs Covered:** FR1, FR2, FR3, FR4, FR5, FR6

---

### Story 2.1: Supabase Project Setup & Configuration

As a **developer**,
I want **Supabase configured with auth and database schemas**,
So that **authentication and cloud sync are ready to use**.

**Acceptance Criteria:**

**Given** a Supabase project is created
**When** I configure the project
**Then** I have:
- Supabase project with PostgreSQL database
- Auth enabled with email/password provider
- Database tables created matching Dexie schema:
  - `profiles` (user profiles)
  - `assessments`
  - `sessions`
  - `skill_progress`
  - `achievements`
- Row Level Security (RLS) policies: users can only access own data
- Environment variables set in `.env.local`

**And** Supabase client helpers are created for browser and server contexts

**Prerequisites:** Story 1.1

**Technical Notes:**
- Create Supabase project at supabase.com
- Create `src/lib/supabase/client.ts` - Browser client
- Create `src/lib/supabase/server.ts` - Server client
- Create `src/lib/supabase/middleware.ts` - Auth middleware helper
- Create `src/lib/supabase/types.ts` - Generated types
- Use `@supabase/ssr` for Next.js integration
- Create SQL migration files for schema

---

### Story 2.2: Sign Up Flow

As a **new user**,
I want **to create an account with my email**,
So that **my progress is saved and synced across devices**.

**Acceptance Criteria:**

**Given** I am on the signup page (`/signup`)
**When** I enter a valid email and password and click "Sign Up"
**Then**:
- Account is created in Supabase Auth
- User profile is created in database
- Local Dexie user record is created
- I am redirected to assessment intro (or dashboard if skipping)
- I see a welcome toast notification

**And** if email already exists, I see inline error "Email already registered"
**And** password requirements are enforced: 8+ characters, shown with visual feedback
**And** form validates on blur and on submit
**And** loading spinner shows during submission

**Prerequisites:** Story 2.1, Story 1.3

**Technical Notes:**
- Create `src/app/(auth)/signup/page.tsx`
- Use shadcn/ui Input, Button, Toast components
- Password visibility toggle
- Link to login page for existing users
- "Continue as Guest" option prominently displayed
- Use Supabase `signUp` method
- Create user profile on successful signup

---

### Story 2.3: Login Flow

As a **returning user**,
I want **to log in to my account**,
So that **I can access my training history and progress**.

**Acceptance Criteria:**

**Given** I am on the login page (`/login`)
**When** I enter valid credentials and click "Log In"
**Then**:
- I am authenticated with Supabase
- Session is established (JWT in httpOnly cookie)
- Local Dexie is synced with cloud data
- I am redirected to dashboard
- I see "Welcome back" toast

**And** if credentials are invalid, I see "Invalid email or password" error
**And** loading spinner shows during submission
**And** "Remember me" checkbox extends session duration
**And** link to password reset is available

**Prerequisites:** Story 2.2

**Technical Notes:**
- Create `src/app/(auth)/login/page.tsx`
- Use Supabase `signInWithPassword`
- Trigger sync after successful login
- Store session in cookies via Supabase SSR
- Create `src/middleware.ts` for auth protection

---

### Story 2.4: Password Reset Flow

As a **user who forgot my password**,
I want **to reset my password via email**,
So that **I can regain access to my account**.

**Acceptance Criteria:**

**Given** I am on the login page
**When** I click "Forgot Password" and enter my email
**Then**:
- Password reset email is sent via Supabase
- I see confirmation message "Check your email for reset link"
- Email contains link to `/reset-password?token=xxx`

**And** when I click the reset link and enter a new password
**Then**:
- Password is updated in Supabase
- I am logged in automatically
- I am redirected to dashboard
- I see "Password updated successfully" toast

**Prerequisites:** Story 2.3

**Technical Notes:**
- Create forgot password form on login page
- Create `src/app/(auth)/reset-password/page.tsx`
- Use Supabase `resetPasswordForEmail` and `updateUser`
- Handle token expiration gracefully

---

### Story 2.5: Guest Mode

As a **new user**,
I want **to try the app without creating an account**,
So that **I can evaluate it before committing**.

**Acceptance Criteria:**

**Given** I am on the signup or landing page
**When** I click "Continue as Guest"
**Then**:
- Anonymous session is created locally
- All features work (training, progress tracking, gamification)
- Data is stored in local Dexie only (not synced to cloud)
- I see a persistent banner: "Guest mode - Sign up to save your progress"
- Guest indicator shown in profile area

**And** guest data persists across browser sessions (localStorage/IndexedDB)

**Prerequisites:** Story 2.2, Story 1.4

**Technical Notes:**
- Generate local guest user ID (UUID)
- Store in localStorage as `guestUserId`
- All Dexie operations use this ID
- No Supabase calls in guest mode
- Guest banner component with upgrade CTA

---

### Story 2.6: Guest to Account Conversion

As a **guest user**,
I want **to convert to a full account without losing my progress**,
So that **I can sync my data and access it on other devices**.

**Acceptance Criteria:**

**Given** I am using the app as a guest
**When** I click "Sign Up" or the upgrade banner
**Then**:
- I see the signup form
- After creating account, all my local data is migrated:
  - Sessions transferred to new user ID
  - Progress maintained
  - Achievements preserved
  - XP and level kept
- Data syncs to Supabase cloud
- Guest banner disappears
- I see "Account created! Your progress has been saved." toast

**Prerequisites:** Story 2.5, Story 2.2

**Technical Notes:**
- Update all local Dexie records with new Supabase user ID
- Queue all records for sync
- Trigger full sync to cloud
- Delete `guestUserId` from localStorage
- Handle edge case: email already exists (offer login instead)

---

### Story 2.7: User Profile & Settings Page

As a **user**,
I want **to view and edit my profile settings**,
So that **I can manage my account and preferences**.

**Acceptance Criteria:**

**Given** I am logged in
**When** I navigate to `/settings` (Profile tab in nav)
**Then** I see:
- My email address (read-only)
- Display name (editable)
- Account created date
- "Change Password" button
- "Delete Account" button (with confirmation)
- "Export My Data" button
- "Log Out" button

**And** changes save immediately with success feedback
**And** profile updates sync to Supabase

**Prerequisites:** Story 2.3, Story 1.3

**Technical Notes:**
- Create `src/app/(main)/settings/page.tsx`
- Use Tabs for settings sections (Profile, Preferences, Accessibility)
- Confirmation dialog for destructive actions
- Data export as JSON download (FR40)
- Account deletion removes all data from Supabase and local

---

### Story 2.8: Session Persistence & Auth State

As a **user**,
I want **to stay logged in across browser sessions**,
So that **I don't have to log in every time I open the app**.

**Acceptance Criteria:**

**Given** I have logged in previously
**When** I return to the app
**Then**:
- I am still logged in (session persisted)
- My user data loads from local cache immediately
- Background sync checks for cloud updates
- If session expired, I am redirected to login with message

**And** logging out clears session and local auth state
**And** protected routes redirect to login if not authenticated

**Prerequisites:** Story 2.3

**Technical Notes:**
- Supabase handles session in cookies
- Create `src/middleware.ts` to protect routes
- Create auth state provider or use Zustand userStore
- Implement session refresh logic
- Clear Dexie user-specific data on logout (keep guest data option)

---

## Epic 3: Training Framework & First Module (Pattern Recognition)

**Goal:** Build the core training exercise framework and implement the first training module. After this epic, users can complete actual training sessions with the Pattern Recognition module.

**User Value:** Users can train their pattern recognition skills with timed exercises, receive immediate feedback, and see their session scores.

**FRs Covered:** FR14, FR15, FR16, FR17, FR18, FR19, FR20, FR21, FR22, FR23, FR24

---

### Story 3.1: Training Module Browser

As a **user**,
I want **to browse available training modules by skill category**,
So that **I can choose what to train**.

**Acceptance Criteria:**

**Given** I navigate to `/train`
**When** the page loads
**Then** I see:
- Grid of skill cards (SkillCard component)
- Each card shows: skill icon, name, description, progress bar, current level
- Cards grouped by category (Visual Processing, Spatial Reasoning, etc.)
- Available modules are clickable, locked modules show lock icon
- "Recommended" badge on modules matching user's weak skills (if assessment done)

**And** clicking a card navigates to `/train/[moduleId]`
**And** layout is responsive: 1 column mobile, 2 tablet, 3-4 desktop

**Prerequisites:** Story 1.3, Story 1.4

**Technical Notes:**
- Create `src/app/(main)/train/page.tsx`
- Create `src/components/assessment/skill-card.tsx`
- Create `src/lib/constants/skills.ts` - 21-skill model definitions
- MVP modules: pattern-recognition, color-discrimination, mental-rotation, visual-search
- Other skills show as "Coming Soon" (locked)
- Fetch progress from Dexie via useLiveQuery

---

### Story 3.2: Training Session Container & Flow

As a **user**,
I want **a distraction-free training session experience**,
So that **I can focus completely on the exercises**.

**Acceptance Criteria:**

**Given** I click on a training module
**When** the training session starts
**Then**:
- Full-screen training mode activates (navigation hidden)
- I see module intro with instructions and difficulty selector (easy/medium/hard)
- "Start Training" button begins session
- 3-2-1 countdown animation plays (per UX spec)
- Exercises present one at a time
- Session timer visible in top-right (UX spec: high visibility)
- Round counter shows progress (e.g., "Round 5 of 10")
- "Exit" button (top-left) exits with confirmation

**And** 10 rounds per session by default
**And** each round has individual time limit based on difficulty

**Prerequisites:** Story 3.1, Story 1.2

**Technical Notes:**
- Create `src/app/(main)/train/[moduleId]/page.tsx`
- Create `src/components/training/exercise-container.tsx`
- Create `src/components/training/countdown-timer.tsx`
- Create `src/components/training/session-timer.tsx`
- Create `src/hooks/use-timer.ts`
- Use Zustand trainingStore for session state
- Framer Motion for countdown animation
- Session timer states: normal, warning (<30s), critical (<10s) per UX spec

---

### Story 3.3: Exercise Feedback System

As a **user**,
I want **immediate feedback when I answer**,
So that **I know if I got it right or wrong instantly**.

**Acceptance Criteria:**

**Given** I am in an active training round
**When** I select an answer
**Then**:
- Immediate visual feedback: green flash (correct) or red flash (incorrect) - 300ms per UX spec
- Audio feedback plays (if sound enabled): chime (correct) or buzz (incorrect)
- Brief pause (500ms) before next round
- Score updates in real-time
- Response time is recorded

**And** feedback does not interrupt the timer
**And** animation uses Framer Motion
**And** reduced motion is respected (no flash, just color change)

**Prerequisites:** Story 3.2

**Technical Notes:**
- Create `src/components/training/feedback-flash.tsx`
- Create `src/lib/audio/feedback.ts` - Audio playback utilities
- Create `src/hooks/use-audio.ts`
- Place audio files in `public/audio/` (correct.mp3, incorrect.mp3)
- Check `settingsStore.soundEnabled` before playing
- Use `prefers-reduced-motion` media query

---

### Story 3.4: Session Completion & Scoring

As a **user**,
I want **to see my results after completing a training session**,
So that **I know how well I did and feel motivated to continue**.

**Acceptance Criteria:**

**Given** I complete all rounds in a training session
**When** the session ends
**Then** I see session complete screen with:
- Total score (percentage correct)
- XP earned (calculated per Architecture: base 10 + score% * 40)
- Time taken
- Accuracy breakdown (correct/incorrect/timed out)
- Personal best indicator if achieved
- "Train Again" button
- "Back to Modules" button
- Celebratory animation for good scores (>80%)

**And** session is saved to Dexie with all round results
**And** session is queued for cloud sync
**And** skill progress is updated

**Prerequisites:** Story 3.3, Story 1.4

**Technical Notes:**
- Create `src/components/training/session-complete.tsx`
- Create `src/lib/utils/scoring.ts` - XP calculation
- Save Session entity to Dexie
- Update SkillProgress entity
- Queue sync operation
- Confetti animation with Framer Motion for celebrations

---

### Story 3.5: Pattern Recognition - Fragment Matching Exercise

As a **user**,
I want **to practice identifying image fragments in larger images**,
So that **I improve my ability to recognize partial puzzle pieces**.

**Acceptance Criteria:**

**Given** I am in a Pattern Recognition training session
**When** a Fragment Matching exercise loads
**Then**:
- I see a target image fragment displayed prominently
- Below, I see 4-6 larger image sections
- One section contains the exact fragment
- I tap/click the section I think contains the fragment
- Timer counts down for this round (5-15s based on difficulty)

**And** fragment sizes vary by difficulty:
- Easy: Large fragments, high contrast
- Medium: Medium fragments, moderate similarity
- Hard: Small fragments, similar textures
**And** images are procedurally varied (not repetitive)

**Prerequisites:** Story 3.2, Story 3.3

**Technical Notes:**
- Create `src/lib/exercises/pattern-recognition/generator.ts`
- Create `src/lib/exercises/pattern-recognition/scorer.ts`
- Use canvas for image manipulation
- Generate fragments from base images
- Store base images in `public/images/exercises/`
- Ensure fragments are unambiguous (only one correct answer)

---

### Story 3.6: Pattern Recognition - Find the Piece Exercise

As a **user**,
I want **to practice finding specific pieces in cluttered visual fields**,
So that **I improve my visual search efficiency**.

**Acceptance Criteria:**

**Given** I am in a Pattern Recognition training session
**When** a Find the Piece exercise loads
**Then**:
- I see a target piece shape/image at the top
- Below, I see a cluttered field with many pieces
- One piece in the field matches the target exactly
- I tap/click the matching piece
- Timer counts down (5-20s based on difficulty)

**And** distractor pieces are visually similar but not identical
**And** difficulty affects:
- Easy: Few distractors, high visual difference
- Medium: More distractors, moderate similarity
- Hard: Many distractors, subtle differences
**And** field size adapts to screen size

**Prerequisites:** Story 3.5

**Technical Notes:**
- Extend pattern-recognition generator
- Generate distractor pieces with controlled similarity
- Randomize positions each round
- Touch targets minimum 44x44px
- Highlight selected piece before confirming

---

### Story 3.7: Difficulty Adjustment System

As a **user**,
I want **to adjust the difficulty of training exercises**,
So that **I can train at a level appropriate for my skill**.

**Acceptance Criteria:**

**Given** I am on the module intro screen
**When** I select a difficulty level (Easy/Medium/Hard)
**Then**:
- Exercises adjust parameters accordingly
- Time limits change (Easy: generous, Hard: tight)
- Visual complexity changes
- Distractor similarity changes

**And** my default difficulty preference is saved (settingsStore)
**And** difficulty is shown during session
**And** I can change difficulty between sessions

**Prerequisites:** Story 3.2, Story 1.5

**Technical Notes:**
- Create difficulty configuration object per module
- Pass difficulty to exercise generators
- Store `defaultDifficulty` in settingsStore
- Show difficulty badge on session timer
- Consider adaptive difficulty for future (Growth feature)

---

### Story 3.8: Training Session Persistence

As a **user**,
I want **my training sessions saved reliably**,
So that **I never lose progress due to technical issues**.

**Acceptance Criteria:**

**Given** I am in an active training session
**When** I complete a round
**Then** the round result is saved to Dexie immediately

**And** if I exit mid-session, partial progress is saved
**And** if the browser crashes, I can resume or see partial session
**And** if offline, sessions queue for sync when back online
**And** session history is available in progress section

**Prerequisites:** Story 3.4, Story 1.4

**Technical Notes:**
- Save round results incrementally (not just at session end)
- Add `status: 'in_progress' | 'completed' | 'abandoned'` to Session
- On app load, check for incomplete sessions
- Offer to resume or discard incomplete sessions
- Ensure Dexie writes are atomic

---

## Epic 4: Additional Training Modules

**Goal:** Implement the remaining three MVP training modules, each targeting different cognitive skills. After this epic, users have four complete training options.

**User Value:** Users can train Color Discrimination, Mental Rotation, and Visual Search skills, providing variety and comprehensive cognitive training.

**FRs Covered:** FR25, FR26, FR27, FR28, FR29, FR30, FR31, FR32, FR33, FR34

---

### Story 4.1: Color Discrimination - Gradient Sorting

As a **user**,
I want **to practice sorting colors by gradient**,
So that **I improve my ability to distinguish subtle color differences**.

**⚠️ RESEARCH SPIKE REQUIRED (1-2 hours):**
Before implementation, complete the following research tasks:
1. **Install Dependencies:**
   - `npm install culori color-blind`
   - culori: ~24KB bundle, provides CIEDE2000 delta-E calculations
2. **Review Research Document:**
   - See `docs/epic-4-prep/color-algorithm-research.md` for full implementation guide
   - Understand CIEDE2000 algorithm and difficulty thresholds
3. **Prototype Color Generation:**
   - Test `generateColorsWithDeltaE()` function from research doc
   - Validate delta-E ranges: Easy (10-20), Medium (5-10), Hard (2-5)
   - Test color blindness validation with `color-blind` library
4. **Acceptance Criteria:**
   - Can generate 5-8 colors with controlled delta-E distance
   - Colors work in deuteranopia, protanopia, tritanopia modes (min delta-E ≥ 3.5 after simulation)
   - Implementation path documented in story markdown

**Acceptance Criteria:**

**Given** I select the Color Discrimination module
**When** a Gradient Sorting exercise loads
**Then**:
- I see 5-8 color swatches in random order
- I must drag/tap to sort them from light to dark (or by hue)
- Sorted correctly = success
- Timer counts down (10-30s based on difficulty)

**And** difficulty affects:
- Easy: 5 swatches, high color distance (delta-E > 10)
- Medium: 6-7 swatches, moderate distance (delta-E 5-10)
- Hard: 8 swatches, subtle distance (delta-E 2-5)
**And** swatches are touch-friendly (48px minimum)

**Prerequisites:** Story 3.2, Story 3.3

**Technical Notes:**
- Create `src/lib/exercises/color-discrimination/generator.ts`
- Create `src/lib/exercises/color-discrimination/scorer.ts`
- Use `culori` library for CIEDE2000 delta-E calculations (see research doc)
- Generate colors in LAB space with controlled perceptual distance
- Use drag-and-drop or tap-to-select-then-place interaction
- Validate color blindness accessibility with `color-blind` simulation
- Consider color blindness modes (settingsStore.colorBlindMode)

---

### Story 4.2: Color Discrimination - Odd Color Out

As a **user**,
I want **to practice finding the odd color in a group**,
So that **I improve my ability to spot color differences quickly**.

**Acceptance Criteria:**

**Given** I am in a Color Discrimination training session
**When** an Odd Color Out exercise loads
**Then**:
- I see a grid of 9-16 color tiles
- One tile is a slightly different color
- I tap the odd one out
- Timer counts down (3-10s based on difficulty)

**And** difficulty affects:
- Easy: 9 tiles, obvious difference
- Medium: 12 tiles, moderate difference
- Hard: 16 tiles, subtle difference (delta-E < 3)
**And** grid is responsive to screen size

**Prerequisites:** Story 4.1

**Technical Notes:**
- Extend color-discrimination generator
- Generate base color + variant with controlled delta-E
- Randomize odd tile position
- Fast-paced rounds (more rounds per session)
- Track response time for performance analysis

---

### Story 4.3: Color Discrimination - Hue Matching

As a **user**,
I want **to practice matching subtle hues**,
So that **I improve my color perception accuracy**.

**Acceptance Criteria:**

**Given** I am in a Color Discrimination training session
**When** a Hue Matching exercise loads
**Then**:
- I see a target color swatch at the top
- Below, I see 4-6 color options
- One option matches the target exactly (or closest)
- I tap the matching color
- Timer counts down (5-15s based on difficulty)

**And** distractors are similar hues but not exact
**And** difficulty affects similarity of distractors

**Prerequisites:** Story 4.2

**Technical Notes:**
- Generate target color and distractors with controlled hue variance
- Ensure one option is definitively correct
- Consider lighting variations for advanced difficulty
- Support color blindness mode adjustments

---

### Story 4.4: Mental Rotation - Same or Different

As a **user**,
I want **to practice identifying if two rotated shapes are the same**,
So that **I improve my mental rotation speed**.

**⚠️ RESEARCH SPIKE REQUIRED (1-2 hours):**
Before implementation, complete the following research tasks:
1. **Acquire Shape Assets:**
   - Download 10-15 puzzle piece SVGs from [FreeSVG.org puzzle templates](https://freesvg.org/puzzle-template)
   - Public domain, no attribution required
   - Organize into `public/shapes/easy/`, `public/shapes/medium/`, `public/shapes/hard/`
2. **Review Research Document:**
   - See `docs/epic-4-prep/mental-rotation-research.md` for full implementation guide
   - Understand SVG vs Canvas decision (SVG chosen)
   - Review rotation angle patterns by difficulty
3. **Categorize Shapes by Complexity:**
   - Easy: 5-8 vertices, simple outline
   - Medium: 8-12 vertices, moderate complexity
   - Hard: 12-20 vertices, intricate puzzle pieces
4. **Prototype SVG Rotation:**
   - Test CSS transforms: `transform: rotate(${angle}deg) scaleX(-1)`
   - Validate mirroring produces visually distinct shapes
   - Test rendering at multiple screen sizes
5. **Acceptance Criteria:**
   - 10+ puzzle piece SVGs categorized by difficulty
   - SVG rotation demo working
   - Pre-computed answer approach documented (not runtime shape matching)

**Acceptance Criteria:**

**Given** I select the Mental Rotation module
**When** a Same/Different exercise loads
**Then**:
- I see two shapes side by side
- One shape is rotated relative to the other
- Shapes are either identical (just rotated) or different (mirrored/altered)
- I tap "Same" or "Different"
- Timer counts down (5-20s based on difficulty)

**And** difficulty affects:
- Easy: Simple shapes, small rotation (0-90°)
- Medium: Complex shapes, medium rotation (90-180°)
- Hard: Intricate shapes, any rotation (0-360°), mirroring
**And** shapes are puzzle-piece-like for relevance

**Prerequisites:** Story 3.2, Story 3.3

**Technical Notes:**
- Create `src/lib/exercises/mental-rotation/generator.ts`
- Create `src/lib/exercises/mental-rotation/scorer.ts`
- Use SVG shapes from `public/shapes/` with CSS transforms (see research doc)
- Pre-compute correct answers at generation time (not runtime matching)
- Apply rotation: `style={{ transform: 'rotate(${angle}deg)' }}`
- Apply mirroring: `style={{ transform: 'scaleX(-1)' }}`
- Ensure 50/50 same vs different distribution
- Rotation angles: Easy (0-90°), Medium (90-180°), Hard (0-360° in 15° steps)

---

### Story 4.5: Mental Rotation - Angle Matching

As a **user**,
I want **to practice matching pieces at various rotation angles**,
So that **I can quickly identify pieces regardless of orientation**.

**Acceptance Criteria:**

**Given** I am in a Mental Rotation training session
**When** an Angle Matching exercise loads
**Then**:
- I see a target shape at a specific angle
- Below, I see 4-6 shapes at different angles
- One shape matches the target (same shape, may be at any angle)
- I tap the matching shape
- Timer counts down

**And** some options may be mirror images (incorrect)
**And** difficulty affects number of options and shape complexity

**Prerequisites:** Story 4.4

**Technical Notes:**
- Extend mental-rotation generator
- Generate same shape at multiple angles
- Include mirror-image distractors
- Track which rotations are most challenging

---

### Story 4.6: Visual Search - Target Finding

As a **user**,
I want **to practice finding targets in cluttered visual fields**,
So that **I improve my visual search speed and accuracy**.

**⚠️ RESEARCH SPIKE REQUIRED (1-2 hours):**
Before implementation, complete the following research tasks:
1. **Field Generation Algorithm:**
   - Research approaches for generating cluttered visual fields
   - Determine: random scatter vs grid-based vs clustered placement
   - Consider: minimum spacing between items, overlap prevention, viewport constraints
2. **Target vs Distractor Similarity:**
   - Define how to create "similar but not identical" distractors
   - Research perceptual similarity metrics (shape, color, size)
   - Plan difficulty scaling: Easy (high dissimilarity), Medium (moderate), Hard (subtle differences)
3. **Performance Considerations:**
   - Prototype field with 50-100 items (hard difficulty)
   - Test rendering performance on mobile devices
   - Determine: SVG vs Canvas vs HTML elements for items
   - Consider virtual scrolling for large fields
4. **Acceptance Criteria:**
   - Can generate field with 10-100 items based on difficulty
   - Distractors are visually similar to targets but distinguishable
   - Field renders smoothly on mobile and desktop
   - Implementation approach documented in story markdown

**Acceptance Criteria:**

**Given** I select the Visual Search module
**When** a Target Finding exercise loads
**Then**:
- I see a cluttered field of many items
- 1-3 target items are hidden among distractors
- Target type is shown at top (e.g., "Find the red circles")
- I tap each target I find
- Timer counts down (10-30s based on difficulty)
- Success = finding all targets

**And** difficulty affects:
- Easy: Few distractors (10-20 items), obvious targets, 1 target
- Medium: More distractors (30-50 items), similar items, 2 targets
- Hard: Many distractors (60-100 items), subtle differences, 3 targets
**And** field scrolls if larger than viewport

**Prerequisites:** Story 3.2, Story 3.3

**Technical Notes:**
- Create `src/lib/exercises/visual-search/generator.ts`
- Create `src/lib/exercises/visual-search/scorer.ts`
- Generate field with controlled density (items per viewport area)
- Track which targets found, which missed, false positives
- Partial credit for finding some targets
- Minimum touch target size: 44x44px
- Consider virtual scrolling for performance (hard difficulty)

---

### Story 4.7: Visual Search - Color Hunt

As a **user**,
I want **to practice finding specific colored items quickly**,
So that **I improve my ability to spot puzzle pieces by color**.

**Acceptance Criteria:**

**Given** I am in a Visual Search training session
**When** a Color Hunt exercise loads
**Then**:
- I see a field of colored shapes
- Target: "Find all [specific color] items"
- I tap all matching colored items
- Timer counts down
- Success = finding all targets without false positives

**And** false positives (tapping wrong colors) are penalized
**And** similar colors serve as distractors

**Prerequisites:** Story 4.6

**Technical Notes:**
- Extend visual-search generator
- Generate items with color-based targeting
- Track false positives separately
- Scoring accounts for accuracy + speed

---

## Epic 5: Skill Assessment System

**Goal:** Implement the diagnostic skill assessment that identifies user weaknesses and generates training recommendations. After this epic, new users can assess their skills and receive personalized training plans.

**User Value:** Users discover their cognitive strengths and weaknesses, getting a personalized training plan rather than guessing what to work on.

**FRs Covered:** FR7, FR8, FR9, FR10, FR11, FR12, FR13

---

### Story 5.1: Assessment Hub & Introduction

As a **new user**,
I want **to understand what the skill assessment is and how it works**,
So that **I can decide to take it and know what to expect**.

**Acceptance Criteria:**

**Given** I navigate to `/assessment`
**When** the page loads
**Then** I see:
- Introduction explaining the assessment purpose
- List of skill categories that will be tested
- Estimated time (5-10 minutes)
- "Start Assessment" button
- "Skip for Now" option (with note about generic recommendations)
- If previously taken: "Retake Assessment" with last assessment date

**And** assessment progress is shown if partially complete

**Prerequisites:** Story 1.3

**Technical Notes:**
- Create `src/app/(main)/assessment/page.tsx`
- Show skill categories from constants/skills.ts
- Check Dexie for existing assessments
- Track last assessment date for comparison

---

### Story 5.2: Assessment Exercise Flow

As a **user**,
I want **to complete a series of diagnostic exercises**,
So that **my skill levels across categories can be measured**.

**Acceptance Criteria:**

**Given** I start the assessment
**When** working through exercises
**Then**:
- I complete 2-3 exercises per skill category
- Each exercise is a simplified version of training exercises
- Progress bar shows overall assessment completion
- No score shown during assessment (reduce pressure)
- "Exit" option saves partial progress

**And** exercises cover: Pattern Recognition, Color Discrimination, Mental Rotation, Visual Search
**And** assessment uses medium difficulty as baseline

**Prerequisites:** Story 5.1, Epic 3 (exercises exist)

**Technical Notes:**
- Create `src/app/(main)/assessment/[skillId]/page.tsx`
- Reuse exercise generators from training modules
- Store results per skill in assessment record
- Calculate performance metrics (accuracy, speed)

---

### Story 5.3: Skill Scoring Algorithm

As a **system**,
I want **to calculate skill scores from assessment performance**,
So that **users get accurate feedback on their abilities**.

**Acceptance Criteria:**

**Given** a user completes assessment exercises for a skill
**When** scores are calculated
**Then**:
- Skill score is 0-100 based on accuracy and speed
- Accuracy weighted 70%, speed weighted 30%
- Score normalized against expected performance
- Consistency bonus for stable performance across exercises

**And** scoring is deterministic (same inputs = same output)
**And** scores are stored per skill in Assessment record

**Prerequisites:** Story 5.2

**Technical Notes:**
- Create scoring algorithm in `src/lib/utils/scoring.ts`
- Define expected performance baselines per difficulty
- Speed scoring: faster than baseline = bonus, slower = penalty
- Cap scores at 100, floor at 0
- Log calculation for debugging

---

### Story 5.4: Weakness Identification

As a **system**,
I want **to identify the user's top weaknesses from assessment results**,
So that **personalized recommendations can be generated**.

**Acceptance Criteria:**

**Given** assessment is complete with all skill scores
**When** weaknesses are identified
**Then**:
- Top 3-5 lowest scoring skills are flagged as "weaknesses"
- Skills are ranked from weakest to strongest
- Relative weakness calculated (how far below average)
- Results stored in Assessment entity

**And** tie-breaking uses consistency (less consistent = weaker)

**Prerequisites:** Story 5.3

**Technical Notes:**
- Sort skills by score ascending
- Take bottom 3-5 or all below 50th percentile
- Store `weakestSkills: string[]` array in Assessment
- Consider variance in identifying "inconsistent" skills

---

### Story 5.5: Assessment Results Display

As a **user**,
I want **to see detailed results from my skill assessment**,
So that **I understand my cognitive strengths and weaknesses**.

**Acceptance Criteria:**

**Given** I complete the assessment
**When** results are displayed (`/assessment/results`)
**Then** I see:
- Overall cognitive profile visualization (radar chart or bar chart)
- Each skill with score and visual indicator (strong/average/weak)
- Top 3-5 weakest skills highlighted as "Focus Areas"
- Comparison to previous assessment if exists (improvement arrows)
- "View Recommended Training" CTA

**And** chart uses UX color system (primary for strong, warning for weak)
**And** results are saved to Dexie and synced

**Prerequisites:** Story 5.4

**Technical Notes:**
- Create `src/app/(main)/assessment/results/page.tsx`
- Create `src/components/assessment/results-chart.tsx`
- Use Chart.js or Recharts for visualization
- Save Assessment to Dexie
- Queue sync operation

---

### Story 5.6: Training Recommendations Engine

As a **user**,
I want **personalized training recommendations based on my assessment**,
So that **I know exactly what to work on**.

**Acceptance Criteria:**

**Given** assessment results are available
**When** recommendations are generated
**Then**:
- Recommended modules match weakest skills
- Priority order: weakest skill first
- Each recommendation shows: module name, skill targeted, why recommended
- "Start Training" button per recommendation
- Recommendations stored in Assessment entity

**And** recommendations update if assessment is retaken
**And** recommendations shown on dashboard and train page

**Prerequisites:** Story 5.5

**Technical Notes:**
- Map skills to training modules
- Generate recommendation reasons ("Your visual search scored 42%")
- Store `recommendations: string[]` (module IDs) in Assessment
- Show "Recommended" badge on skill cards in train page

---

### Story 5.7: Assessment History & Progress

As a **user**,
I want **to see my assessment history over time**,
So that **I can track how my skills have improved**.

**Acceptance Criteria:**

**Given** I have taken multiple assessments
**When** I view assessment history
**Then** I see:
- List of past assessments with dates
- Score comparison between assessments
- Trend visualization (skills improving/declining)
- Most improved skills highlighted
- "Retake Assessment" button

**And** history accessible from results page and progress section

**Prerequisites:** Story 5.5

**Technical Notes:**
- Query assessments from Dexie sorted by date
- Calculate deltas between consecutive assessments
- Trend chart showing skill scores over time
- Limit display to last 10 assessments

---

## Epic 6: Progress Tracking & Dashboard

**Goal:** Implement the dashboard and progress tracking features that show users their improvement over time. After this epic, users have a home base showing their training stats and trends.

**User Value:** Users can see their overall progress, track improvement trends, maintain motivation through visible results, and export their data.

**FRs Covered:** FR35, FR36, FR37, FR38, FR39, FR40

---

### Story 6.1: Dashboard Layout & Overview

As a **user**,
I want **a dashboard showing my overall training status**,
So that **I can quickly see my progress and decide what to do next**.

**Acceptance Criteria:**

**Given** I am logged in
**When** I navigate to dashboard (`/dashboard`)
**Then** I see:
- Greeting with my name and current level
- XP bar showing progress to next level
- Current streak display (flame icon + days)
- Quick stats: sessions this week, total XP, time trained
- "Continue Training" CTA (last module or recommended)
- Daily challenge card (if available)
- Recent activity summary

**And** layout matches UX spec "Gamified Experience" direction
**And** stats load from local Dexie (fast) with sync indicator

**Prerequisites:** Story 1.3, Story 3.4, Story 1.5

**Technical Notes:**
- Create `src/app/(main)/dashboard/page.tsx`
- Create `src/components/shared/stats-card.tsx`
- Create `src/components/gamification/xp-bar.tsx`
- Create `src/components/gamification/streak-display.tsx`
- Aggregate stats from Dexie sessions table
- useLiveQuery for reactive updates

---

### Story 6.2: Skill Progress Cards

As a **user**,
I want **to see my progress level for each skill**,
So that **I know where I'm strong and where I need work**.

**Acceptance Criteria:**

**Given** I am on the dashboard or progress page
**When** viewing skill progress
**Then** I see cards for each trained skill showing:
- Skill name and icon
- Current level (1-100)
- Progress bar to next level
- Sessions completed
- Last trained date
- Trend indicator (improving/stable/declining)

**And** skills are sorted by: recommended first, then by most recently trained
**And** untrained skills show "Not started" state

**Prerequisites:** Story 6.1, Story 1.4

**Technical Notes:**
- Query SkillProgress from Dexie
- Calculate level from cumulative session scores
- Trend: compare last 5 sessions to previous 5
- Use skill metadata from constants/skills.ts

---

### Story 6.3: Trend Graphs

As a **user**,
I want **to see graphs of my progress over time**,
So that **I can visualize my improvement**.

**Acceptance Criteria:**

**Given** I navigate to `/progress`
**When** viewing my progress
**Then** I see:
- Overall XP growth chart (line graph over time)
- Per-skill progress charts (selectable)
- Time range selector (week/month/all time)
- Data points for each training session
- Trend line showing direction

**And** graphs are interactive (hover for details)
**And** empty states for skills with no data

**Prerequisites:** Story 6.2

**Technical Notes:**
- Create `src/app/(main)/progress/page.tsx`
- Create `src/components/shared/trend-graph.tsx`
- Use Recharts or Chart.js for graphs
- Aggregate session data by day/week
- Optimize queries for large datasets

---

### Story 6.4: Session History

As a **user**,
I want **to view my complete training session history**,
So that **I can review my past performance**.

**Acceptance Criteria:**

**Given** I am on the progress page
**When** I view session history
**Then** I see:
- List of all sessions, newest first
- Each session shows: date, module, score, duration, XP earned
- Filter by module/skill
- Filter by date range
- Pagination or infinite scroll for large histories

**And** clicking a session shows detailed breakdown
**And** empty state if no sessions yet

**Prerequisites:** Story 6.3

**Technical Notes:**
- Query sessions from Dexie with filters
- Paginate client-side (50 per page)
- Session detail modal with round-by-round results
- Export session data option

---

### Story 6.5: Streak Tracking System

As a **user**,
I want **my training streaks tracked accurately**,
So that **I'm motivated to train consistently**.

**Acceptance Criteria:**

**Given** I complete a training session
**When** streak is calculated
**Then**:
- Current streak increments if I trained yesterday or today
- Streak resets to 1 if more than 1 day gap
- Longest streak is recorded
- Streak milestone achievements triggered (7 days, 30 days, etc.)
- Streak is displayed on dashboard

**And** streak uses user's local timezone
**And** streak persists across sessions (Dexie + sync)

**Prerequisites:** Story 6.1, Story 1.4

**Technical Notes:**
- Store `lastTrainingDate` in gamificationStore
- Calculate streak on session completion
- Store in Dexie for persistence
- Use date-fns for timezone-aware date comparison
- Handle edge case: multiple sessions same day

---

### Story 6.6: Improvement Metrics

As a **user**,
I want **to see specific improvement metrics**,
So that **I can quantify my progress**.

**Acceptance Criteria:**

**Given** I have training history
**When** viewing progress page
**Then** I see:
- Percentage improvement per skill (compared to first session)
- Personal bests per module
- Average score trend (improving/stable/declining)
- Response time improvements
- Total training time

**And** metrics update after each session
**And** celebration for new personal bests

**Prerequisites:** Story 6.3

**Technical Notes:**
- Calculate improvement from session history
- Store personal bests per module
- Compare rolling averages for trends
- Trigger toast/animation for new personal bests

---

### Story 6.7: Data Export

As a **user**,
I want **to export all my training data**,
So that **I have a backup and can analyze it myself**.

**Acceptance Criteria:**

**Given** I am in settings
**When** I click "Export My Data"
**Then**:
- JSON file downloads containing all my data:
  - Profile information
  - All assessments
  - All training sessions
  - All progress records
  - All achievements
  - Settings preferences
- File is named `puzzletrainer-export-{date}.json`
- Confirmation message shown

**And** export works offline (from local Dexie)
**And** format is human-readable

**Prerequisites:** Story 2.7

**Technical Notes:**
- Query all user data from Dexie
- Structure as JSON with clear schema
- Use FileSaver or download attribute
- Include export timestamp and version

---

## Epic 7: Gamification System

**Goal:** Implement the complete gamification layer including XP, levels, achievements, and daily challenges. After this epic, users have engaging progression mechanics that encourage continued training.

**User Value:** Users feel motivated and rewarded for training through visible progression, achievement unlocks, and daily challenges.

**FRs Covered:** FR41, FR42, FR43, FR44, FR45, FR46, FR47, FR48

---

### Story 7.1: XP & Level System Core

As a **user**,
I want **to earn XP and level up from training**,
So that **I have a sense of progression**.

**Acceptance Criteria:**

**Given** I complete a training session
**When** XP is calculated
**Then**:
- Base 10 XP awarded
- Performance bonus: score% * 40 (max 40 bonus XP)
- Streak bonus: +10% for 7+ day streak, +25% for 30+ day streak
- Total XP added to my account
- Level calculated: XP needed = level * 100 (Level 2 = 200 XP total)
- Level up animation if threshold crossed

**And** XP and level displayed in header (XP bar)
**And** stored in gamificationStore and Dexie

**Prerequisites:** Story 3.4, Story 1.5

**Technical Notes:**
- Create XP calculation in `src/lib/utils/scoring.ts`
- Define level thresholds in `src/lib/constants/levels.ts`
- Update gamificationStore after each session
- Sync to Dexie for persistence
- Level up triggers toast + animation

---

### Story 7.2: XP Bar Component

As a **user**,
I want **to see my XP progress toward the next level**,
So that **I know how close I am to leveling up**.

**Acceptance Criteria:**

**Given** I am in the app
**When** viewing the header (desktop) or profile (mobile)
**Then** I see:
- Current level badge
- XP progress bar (current XP / XP needed for next level)
- XP numbers displayed (e.g., "450 / 500 XP")
- Gradient fill per UX spec
- Animate when XP increases

**And** bar updates in real-time after sessions
**And** level badge has celebratory style at milestones (5, 10, 25, 50, 100)

**Prerequisites:** Story 7.1, Story 1.3

**Technical Notes:**
- Create `src/components/gamification/xp-bar.tsx`
- Use Framer Motion for progress animation
- Gradient: `--gradient-xp-bar` from UX spec
- Subscribe to gamificationStore

---

### Story 7.3: Achievement System Core

As a **user**,
I want **to earn achievement badges for milestones**,
So that **I have goals to work toward beyond levels**.

**Acceptance Criteria:**

**Given** I perform various actions
**When** achievement criteria are met
**Then**:
- Achievement is unlocked
- Toast notification appears with badge
- Confetti animation plays
- Achievement stored in Dexie
- Achievement visible in achievements gallery

**And** achievements are idempotent (can't earn twice)
**And** achievements sync to cloud

**Prerequisites:** Story 7.1, Story 1.4

**Technical Notes:**
- Define achievements in `src/lib/constants/achievements.ts`
- Create achievement check logic
- Store earned achievements in Dexie
- Check achievements after: session complete, streak update, level up

---

### Story 7.4: Achievement Definitions

As a **user**,
I want **a variety of meaningful achievements to earn**,
So that **I have diverse goals to pursue**.

**Acceptance Criteria:**

**Given** the achievement system exists
**When** achievements are defined
**Then** the following achievements exist:

**Training Achievements:**
- First Steps: Complete your first training session
- Dedicated Trainer: Complete 10 training sessions
- Training Veteran: Complete 50 training sessions
- Training Master: Complete 100 training sessions

**Streak Achievements:**
- Week Warrior: Maintain a 7-day streak
- Monthly Dedication: Maintain a 30-day streak
- Unstoppable: Maintain a 100-day streak

**Skill Achievements:**
- Pattern Pro: Reach level 25 in Pattern Recognition
- Color Connoisseur: Reach level 25 in Color Discrimination
- Rotation Ruler: Reach level 25 in Mental Rotation
- Search Specialist: Reach level 25 in Visual Search
- Well-Rounded: Reach level 10 in all four skills

**Performance Achievements:**
- Perfect Session: Score 100% on a training session
- Speed Demon: Complete a session with average response time under 1 second
- Consistency King: Complete 5 sessions in a row with 80%+ score

**Level Achievements:**
- Rising Star: Reach level 5
- Intermediate: Reach level 10
- Advanced: Reach level 25
- Expert: Reach level 50
- Master: Reach level 100

**Prerequisites:** Story 7.3

**Technical Notes:**
- Each achievement has: id, name, description, icon, criteria
- Categories for filtering in gallery
- Rarity levels for special styling (common, rare, epic, legendary)
- Some achievements hidden until earned (surprise)

---

### Story 7.5: Achievements Gallery

As a **user**,
I want **to view all achievements I've earned and can earn**,
So that **I know what to work toward**.

**Acceptance Criteria:**

**Given** I navigate to `/achievements`
**When** the page loads
**Then** I see:
- All achievements organized by category
- Earned achievements: full color with earned date
- Locked achievements: grayed out with criteria hint
- Progress toward in-progress achievements (e.g., "7/10 sessions")
- Filter by category or earned/locked
- Total earned count

**And** clicking an achievement shows full description
**And** secret achievements show as "???" until earned

**Prerequisites:** Story 7.4

**Technical Notes:**
- Create `src/app/(main)/achievements/page.tsx`
- Create `src/components/gamification/achievement-badge.tsx`
- Query earned achievements from Dexie
- Calculate progress for trackable achievements
- Skeleton loading for achievement images

---

### Story 7.6: Daily Challenges

As a **user**,
I want **daily challenges with bonus rewards**,
So that **I have specific goals each day**.

**Acceptance Criteria:**

**Given** it's a new day
**When** I view the dashboard or challenges section
**Then** I see:
- Today's daily challenge (e.g., "Complete 3 Pattern Recognition sessions")
- Progress toward challenge completion
- Bonus XP reward shown (25-50 XP)
- Time remaining until challenge resets
- "Start Challenge" CTA that navigates to relevant module

**And** completing challenge awards bonus XP + toast
**And** new challenge generates at midnight user's timezone
**And** challenges vary in type and difficulty

**Prerequisites:** Story 7.1, Story 6.1

**Technical Notes:**
- Create `src/components/gamification/daily-challenge.tsx`
- Generate deterministic challenge based on date + user ID
- Challenge types: complete X sessions, score above Y%, train specific skill
- Store challenge completion in Dexie
- Reset check on app load / date change

---

### Story 7.7: Streak Celebrations

As a **user**,
I want **visual celebration when I maintain my streak**,
So that **I feel rewarded for consistency**.

**Acceptance Criteria:**

**Given** I complete a training session
**When** my streak is maintained or increased
**Then**:
- Streak counter animates up
- Flame icon intensifies at milestones (7, 14, 30, 60, 100 days)
- Special celebration at milestones (confetti, special message)
- Streak bonus XP shown separately

**And** streak break is handled gracefully (empathetic message, restart encouraged)
**And** streak freeze available as future feature

**Prerequisites:** Story 6.5, Story 7.2

**Technical Notes:**
- Animate streak counter with Framer Motion
- Flame icon variants for streak levels
- Trigger achievement checks at streak milestones
- Store milestone celebrations to not repeat

---

## Epic 8: Settings & Polish

**Goal:** Implement user settings, accessibility features, and final polish. After this epic, users have full control over their experience and the app meets accessibility standards.

**User Value:** Users can customize sound, theme, difficulty, and accessibility settings to match their preferences.

**FRs Covered:** FR49, FR50, FR51, FR52, FR53

---

### Story 8.1: Sound Settings

As a **user**,
I want **to control sound effects**,
So that **I can train in quiet environments**.

**Acceptance Criteria:**

**Given** I am in settings
**When** I toggle "Sound Effects"
**Then**:
- Setting persists immediately (settingsStore)
- Training exercises respect the setting
- Correct/incorrect sounds suppressed when off
- UI feedback sounds suppressed when off

**And** setting survives browser restart (localStorage)
**And** default is ON for new users

**Prerequisites:** Story 2.7, Story 3.3

**Technical Notes:**
- Use settingsStore.soundEnabled
- Check setting in use-audio hook before playing
- Toggle component with visual on/off state

---

### Story 8.2: Difficulty Preferences

As a **user**,
I want **to set my default training difficulty**,
So that **I don't have to select it every time**.

**Acceptance Criteria:**

**Given** I am in settings
**When** I select default difficulty (Easy/Medium/Hard)
**Then**:
- Setting persists immediately
- New training sessions start with this difficulty
- Can still override per-session
- Current setting shown on training module intro

**Prerequisites:** Story 2.7, Story 3.7

**Technical Notes:**
- Use settingsStore.defaultDifficulty
- Training session reads this as initial value
- Three-button toggle or dropdown selector

---

### Story 8.3: Theme Settings

As a **user**,
I want **to choose between dark and light themes**,
So that **I can use the app comfortably in different lighting**.

**Acceptance Criteria:**

**Given** I am in settings
**When** I select theme (Dark/Light/System)
**Then**:
- Theme changes immediately
- System option follows OS preference
- All colors adjust appropriately
- Theme persists across sessions

**And** Dark is default per UX spec
**And** Light theme maintains WCAG contrast requirements

**Prerequisites:** Story 2.7, Story 1.2

**Technical Notes:**
- Use settingsStore.theme
- Apply via class on html element (Tailwind dark mode)
- Listen to system preference with matchMedia
- Define light mode color tokens in globals.css

---

### Story 8.4: Color Blindness Accessibility

As a **user with color vision deficiency**,
I want **color blindness modes**,
So that **I can use the color discrimination module effectively**.

**Acceptance Criteria:**

**Given** I am in settings (Accessibility tab)
**When** I select color blindness mode (None/Deuteranopia/Protanopia/Tritanopia)
**Then**:
- Setting persists immediately
- Color discrimination exercises adjust color palettes
- UI semantic colors use patterns/icons in addition to color
- Setting affects both training and general UI

**And** exercise still functions correctly with adjusted colors
**And** clear feedback that mode is active

**Prerequisites:** Story 2.7, Story 4.1

**Technical Notes:**
- Use settingsStore.colorBlindMode
- Adjust color generation in color-discrimination module
- Add icons/patterns to success/error states
- Test with color blindness simulation tools

---

### Story 8.5: Notification Preferences

As a **user**,
I want **to control notifications**,
So that **I'm not bothered when I don't want to be**.

**Acceptance Criteria:**

**Given** I am in settings
**When** I toggle notification preferences
**Then** I can control:
- Push notifications (if enabled in browser): streak reminders, daily challenge
- In-app toasts: achievement unlocks, level ups
- Settings persist

**And** push notifications require browser permission
**And** respectful defaults (in-app on, push off)

**Prerequisites:** Story 2.7, Story 7.3

**Technical Notes:**
- Use settingsStore for preferences
- Request push permission only when user opts in
- In-app toasts respect setting
- Future: service worker push notifications

---

### Story 8.6: Loading States & Skeletons

As a **user**,
I want **smooth loading experiences throughout the app**,
So that **the app feels fast and responsive**.

**Acceptance Criteria:**

**Given** content is loading
**When** I navigate to a page
**Then**:
- Skeleton loaders appear matching final layout
- No layout shift when content loads
- Loading indicators on buttons during actions
- Optimistic updates where appropriate

**And** skeletons match the UX-specified skeleton pattern
**And** loading states never persist beyond 10 seconds (show error)

**Prerequisites:** All previous stories

**Technical Notes:**
- Create loading.tsx for each route segment
- Use shadcn Skeleton component
- Button loading state with spinner
- Error boundaries with retry options

---

### Story 8.7: Error Handling & Empty States

As a **user**,
I want **helpful error messages and empty states**,
So that **I know what to do when things go wrong or there's no data**.

**Acceptance Criteria:**

**Given** an error occurs or no data exists
**When** I see error/empty states
**Then**:
- Error messages are human-readable
- Suggested actions provided (retry, contact support)
- Empty states have friendly illustrations
- Empty states have CTAs (e.g., "Start your first session")

**And** errors are logged for debugging
**And** network errors distinguished from other errors

**Prerequisites:** All previous stories

**Technical Notes:**
- Create `src/components/shared/empty-state.tsx`
- Create error.tsx for each route segment
- Use toast for transient errors
- Log errors with context for debugging

---

### Story 8.8: Final Polish & Accessibility Audit

As a **user**,
I want **the app to be fully accessible and polished**,
So that **everyone can use it comfortably**.

**Acceptance Criteria:**

**Given** the app is feature-complete
**When** accessibility is audited
**Then**:
- WCAG 2.1 AA compliance achieved
- All interactive elements keyboard accessible
- Focus indicators visible (2px ring per UX spec)
- Screen reader labels on all icons/buttons
- Reduced motion respected
- Tab order is logical
- Contrast ratios meet 4.5:1 for text

**And** Lighthouse accessibility score > 90
**And** Manual keyboard testing passes all flows

**Prerequisites:** All previous stories

**Technical Notes:**
- Run Lighthouse audit
- Run axe DevTools
- Manual keyboard testing
- VoiceOver/NVDA testing
- Fix any issues found
- Document accessibility features

---

## FR Coverage Matrix

| FR | Description | Epic | Story |
|----|-------------|------|-------|
| FR1 | Create account with email or guest | Epic 2 | 2.2, 2.5 |
| FR2 | Log in and maintain sessions | Epic 2 | 2.3, 2.8 |
| FR3 | Reset password via email | Epic 2 | 2.4 |
| FR4 | View and edit profile settings | Epic 2 | 2.7 |
| FR5 | Guest to account conversion | Epic 2 | 2.6 |
| FR6 | Progress persists across sessions | Epic 2 | 2.8, Epic 1: 1.4, 1.6 |
| FR7 | Take skill assessment quiz | Epic 5 | 5.1, 5.2 |
| FR8 | Assessment covers all skill categories | Epic 5 | 5.2 |
| FR9 | Calculate skill scores and identify weaknesses | Epic 5 | 5.3, 5.4 |
| FR10 | View detailed assessment results | Epic 5 | 5.5 |
| FR11 | Generate training recommendations | Epic 5 | 5.6 |
| FR12 | Retake assessment for improvement | Epic 5 | 5.1, 5.7 |
| FR13 | Track assessment history | Epic 5 | 5.7 |
| FR14 | Browse training modules by category | Epic 3 | 3.1 |
| FR15 | Start training session for any module | Epic 3 | 3.2 |
| FR16 | Clear instructions before exercises | Epic 3 | 3.2 |
| FR17 | Timed challenges appropriate to skill | Epic 3 | 3.2, 3.5, 3.6 |
| FR18 | Immediate feedback (correct/incorrect) | Epic 3 | 3.3 |
| FR19 | Display session score upon completion | Epic 3 | 3.4 |
| FR20 | Adjust difficulty level | Epic 3 | 3.7 |
| FR21 | Track performance metrics | Epic 3 | 3.8 |
| FR22 | Pattern recognition - fragment matching | Epic 3 | 3.5 |
| FR23 | Pattern recognition - find the piece | Epic 3 | 3.6 |
| FR24 | Pattern recognition difficulty scaling | Epic 3 | 3.7 |
| FR25 | Color discrimination - gradient sorting | Epic 4 | 4.1 |
| FR26 | Color discrimination - odd color out | Epic 4 | 4.2 |
| FR27 | Color discrimination - hue matching | Epic 4 | 4.3 |
| FR28 | Color discrimination difficulty scaling | Epic 4 | 4.1-4.3 |
| FR29 | Mental rotation - same/different | Epic 4 | 4.4 |
| FR30 | Mental rotation - angle matching | Epic 4 | 4.5 |
| FR31 | Mental rotation difficulty scaling | Epic 4 | 4.4, 4.5 |
| FR32 | Visual search - target finding | Epic 4 | 4.6 |
| FR33 | Visual search - color hunt | Epic 4 | 4.7 |
| FR34 | Visual search difficulty scaling | Epic 4 | 4.6, 4.7 |
| FR35 | Dashboard showing skill levels | Epic 6 | 6.1, 6.2 |
| FR36 | Trend graphs per skill | Epic 6 | 6.3 |
| FR37 | Session history with scores/dates | Epic 6 | 6.4 |
| FR38 | Streak display and history | Epic 6 | 6.5 |
| FR39 | Improvement metrics | Epic 6 | 6.6 |
| FR40 | Export progress data | Epic 6 | 6.7 |
| FR41 | Track daily training streaks | Epic 6 | 6.5 |
| FR42 | Visual feedback for streaks | Epic 7 | 7.7 |
| FR43 | Earn XP for training sessions | Epic 7 | 7.1 |
| FR44 | Level up based on XP | Epic 7 | 7.1 |
| FR45 | Earn achievement badges | Epic 7 | 7.3, 7.4 |
| FR46 | View achievements gallery | Epic 7 | 7.5 |
| FR47 | Daily challenges with rewards | Epic 7 | 7.6 |
| FR48 | View level and progress to next | Epic 7 | 7.2 |
| FR49 | Toggle sound effects | Epic 8 | 8.1 |
| FR50 | Adjust difficulty preferences | Epic 8 | 8.2 |
| FR51 | Enable/disable notifications | Epic 8 | 8.5 |
| FR52 | Choose color theme | Epic 8 | 8.3 |
| FR53 | Enable color blindness modes | Epic 8 | 8.4 |

---

## Summary

**Total Epics:** 8
**Total Stories:** 49

| Epic | Stories | FRs Covered |
|------|---------|-------------|
| Epic 1: Foundation | 7 | NFRs, infrastructure |
| Epic 2: Authentication | 8 | FR1-6 |
| Epic 3: Training Framework | 8 | FR14-24 |
| Epic 4: Additional Modules | 7 | FR25-34 |
| Epic 5: Assessment | 7 | FR7-13 |
| Epic 6: Progress Tracking | 7 | FR35-40, FR41 |
| Epic 7: Gamification | 7 | FR41-48 |
| Epic 8: Settings & Polish | 8 | FR49-53 |

**All 53 functional requirements are covered.**

**Implementation Order Rationale:**
1. Foundation first - everything depends on it
2. Auth next - users need identity before training
3. Training framework + first module - core user value
4. Additional modules - expand training options
5. Assessment - can use training exercises, provides recommendations
6. Progress tracking - requires session data to exist
7. Gamification - enhances existing features
8. Settings & polish - final refinement

---

_For implementation: Use the `create-story` workflow to generate individual story implementation plans from this epic breakdown._

_This document incorporates context from: PRD, UX Design Specification, and Architecture Document._
