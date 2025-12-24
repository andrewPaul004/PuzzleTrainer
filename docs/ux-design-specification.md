# PuzzleTrainer UX Design Specification

_Created on 2025-11-24 by Andrew_
_Generated using BMad Method - Create UX Design Workflow v1.0_

---

## Executive Summary

**Project:** PuzzleTrainer - A cognitive training application purpose-built for speed puzzlers who want to systematically improve their competitive performance. Unlike generic brain training apps, PuzzleTrainer targets the specific 21 cognitive skills that directly impact jigsaw puzzle solving speed.

**Target Users:**
- Primary: Active speed puzzlers (Andrew and local speed puzzling community)
- Personas: Aspiring competitors, Serious competitors, Elite champions, Cognitive enthusiasts

**Platform:** Web application (cross-platform web + mobile-responsive) with offline capability

**What Makes This Special:** Built by a speed puzzler FOR speed puzzlers. The 21-skill cognitive model is a unique framework covering visual processing, spatial reasoning, motor skills, executive function, memory, endurance/focus, and performance psychology.

**Core Experience:** Quick, focused cognitive training drills with immediate feedback and gamified progression.

**Desired Emotion:** Users should feel empowered, productive, and motivated - like athletes systematically training for competition.

---

## 1. Design System Foundation

### 1.1 Design System Choice

**Selected: shadcn/ui**

| Aspect | Decision |
|--------|----------|
| Framework | shadcn/ui with Tailwind CSS |
| Rationale | Modern, accessible, highly customizable. Perfect for solo developer workflow. Built-in dark mode support. |
| Components Used | Button, Card, Progress, Input, Toast, Dialog, Tabs, Navigation Menu, Avatar, Badge |
| Customization | Theme colors customized for PuzzleTrainer brand; typography adjusted for readability during exercises |

**Why shadcn/ui:**
- Accessible by default (ARIA labels, keyboard navigation)
- Tailwind-based allows rapid customization
- Copy-paste components give full control
- Active community and documentation
- Works seamlessly with React/Next.js

### 1.2 Typography System

| Element | Font | Size | Weight |
|---------|------|------|--------|
| H1 (Page titles) | Inter | 1.5rem (24px) | 700 |
| H2 (Section titles) | Inter | 1.25rem (20px) | 600 |
| H3 (Card titles) | Inter | 1rem (16px) | 600 |
| Body | Inter | 0.875rem (14px) | 400 |
| Small/Labels | Inter | 0.75rem (12px) | 500 |
| Monospace (timers) | JetBrains Mono | 1.1rem | 500 |

### 1.3 Spacing System

Base unit: 4px (0.25rem)

| Token | Value | Usage |
|-------|-------|-------|
| xs | 4px | Tight gaps |
| sm | 8px | Icon gaps, inline spacing |
| md | 16px | Card padding, section gaps |
| lg | 24px | Major section spacing |
| xl | 32px | Page margins |
| 2xl | 48px | Hero spacing |

---

## 2. Core User Experience

### 2.1 Defining Experience

**The ONE thing:** Quick, focused training drills with immediate, satisfying feedback.

When someone describes PuzzleTrainer to a friend, they'd say: "It's the app where you train your puzzle brain with quick mini-games."

**Core Experience Principles:**

| Principle | Definition | Implementation |
|-----------|------------|----------------|
| **Speed** | Every action feels instant | Sub-100ms response times; skeleton loading; optimistic UI updates |
| **Guidance** | Users always know what to do next | Clear CTAs; recommended training; progress indicators |
| **Flexibility** | Adapt to user preferences | Difficulty settings; session length options; skip assessment |
| **Feedback** | Every action has a response | Immediate correct/incorrect; XP gains visible; streak celebrations |

### 2.2 Novel UX Patterns

**Training Drill Interface:**

The training drill is the novel core interaction - no established pattern exists for this type of cognitive exercise in consumer apps. Design decisions:

| Aspect | Decision | Rationale |
|--------|----------|-----------|
| Layout | Full-screen, distraction-free | Maximum focus on the exercise |
| Timer | Top-right, high visibility | Time pressure is core to training |
| Exercise area | Center, 60-80% of viewport | Content is king |
| Feedback | Immediate color flash (green/red) | Faster than reading text |
| Progress | Subtle bar at bottom | Non-distracting but informative |
| Controls | Minimal - just "Exit" | Reduce cognitive load during drills |

**Interaction Flow:**
1. **Trigger:** Tap "Start Training" or skill card
2. **Preparation:** 3-2-1 countdown (builds anticipation)
3. **Exercise:** Present stimulus, wait for response
4. **Feedback:** Instant visual/audio response (correct = green flash + chime; incorrect = red flash + buzz)
5. **Transition:** Brief pause, then next round
6. **Completion:** Celebration screen with XP earned, stats summary

---

## 3. Visual Foundation

### 3.1 Color System

**Selected Theme: Energetic Purple**

Rationale: Creative, gaming-inspired, and engaging. Purple evokes creativity and achievement - perfect for a gamified training app with XP, badges, and progression systems.

**Primary Palette:**

| Role | Color | Hex | Usage |
|------|-------|-----|-------|
| Primary | Violet 500 | #8b5cf6 | Buttons, links, active states, progress bars |
| Primary Light | Violet 400 | #a78bfa | Hover states, accents |
| Primary Muted | Violet 500/15% | rgba(139,92,246,0.15) | Backgrounds, badges |

**Semantic Colors:**

| Role | Color | Hex | Usage |
|------|-------|-----|-------|
| Success | Emerald 500 | #10b981 | Correct answers, achievements, positive changes |
| Error | Rose 500 | #f43f5e | Incorrect answers, errors, destructive actions |
| Warning | Amber 400 | #fbbf24 | Timer warnings, cautions |
| Info | Violet 400 | #a78bfa | Help text, informational badges |

**Neutral Palette (Dark Mode Default):**

| Role | Color | Hex |
|------|-------|-----|
| Background | Deep Purple | #0c0a1d |
| Card/Surface | Purple Gray | #1a1333 |
| Border | Purple Border | #2e2550 |
| Muted | Muted Purple | #4c4270 |
| Text | Purple White | #f5f3ff |
| Text Muted | Purple Gray | #a5a0c0 |

**Interactive Visualizations:**

- Color Theme Explorer: [ux-color-themes.html](./ux-color-themes.html)

---

## 4. Design Direction

### 4.1 Chosen Design Approach

**Hybrid Approach** combining two complementary directions:

| Context | Direction | Rationale |
|---------|-----------|-----------|
| Dashboard & General UI | Gamified Experience (Dir. 3) | XP/level prominent, daily challenges, achievement-focused, playful energy |
| Training Drills | Focus Mode (Dir. 5) | Distraction-free, full-screen exercises, minimal chrome during active training |

This combination creates a clear separation:
- **Outside training:** Energetic, motivating, progress-focused (see your XP, streaks, achievements)
- **During training:** Calm focus, zero distractions, just you and the exercise

**Key Layout Decisions:**

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Navigation (Desktop) | Top header with profile/stats | Gamified style, XP bar visible |
| Navigation (Mobile) | Bottom tab bar | Thumb-reachable, industry standard |
| Content Layout | Card-based with gradient accents | Engaging, game-like feel |
| Visual Density | Medium | Balance between information and breathing room |
| Information Hierarchy | Achievement-forward | XP, level, streak always visible; skills as interactive cards |
| Training Mode | Full-screen takeover | Strip away all navigation during drills |

**Interactive Mockups:**

- Design Direction Showcase: [ux-design-directions.html](./ux-design-directions.html)

---

## 5. User Journey Flows

### 5.1 Critical User Paths

#### Journey 1: First-Time User Onboarding

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Landing   │───▶│  Sign Up /  │───▶│   Skill     │───▶│  Results &  │
│    Page     │    │   Guest     │    │  Assessment │    │   Plan      │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
                                              │                  │
                                              │                  ▼
                                              │         ┌─────────────┐
                                              └────────▶│   First     │
                                                        │  Training   │
                                                        └─────────────┘
```

**Flow Steps:**

| Step | Screen | User Action | System Response |
|------|--------|-------------|-----------------|
| 1 | Landing | Clicks "Get Started" | Navigate to signup |
| 2 | Signup | Creates account or continues as guest | Account created, redirect to assessment |
| 3 | Assessment Intro | Reads intro, clicks "Start" | Load first assessment exercise |
| 4 | Assessment (5-10 min) | Completes diagnostic exercises | Calculate skill scores |
| 5 | Results | Views skill profile | Display strengths/weaknesses, generate recommendations |
| 6 | First Training | Selects recommended module | Launch training drill |

**Decision Points:**
- Guest vs. Account: "Continue as Guest" available, with prompt to save progress later
- Skip Assessment: "Skip for now" option, but recommended training will be generic

#### Journey 2: Returning User Quick Training

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Login /   │───▶│  Dashboard  │───▶│  Training   │───▶│   Results   │
│   Open App  │    │             │    │   Session   │    │   + XP      │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
```

**Optimized for Speed:**
- One-tap access to "Continue Training" from dashboard
- Last session type pre-selected
- Streak status immediately visible
- Under 3 taps from open to training

#### Journey 3: Training Session Flow

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  Select     │───▶│  Countdown  │───▶│   Exercise  │───▶│  Feedback   │
│  Module     │    │   3-2-1     │    │   Rounds    │    │   Loop      │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
                                              │                  │
                                              ▼                  │
                                      ┌─────────────┐            │
                                      │  Session    │◀───────────┘
                                      │  Complete   │
                                      └─────────────┘
```

**Session States:**
- **Pre-session:** Module info, difficulty selection, estimated time
- **Active:** Timer, exercise area, round counter, score
- **Round complete:** Brief feedback (0.5s), auto-advance
- **Session complete:** Total score, XP earned, streak update, next action options

---

## 6. Component Library

### 6.1 Component Strategy

**From shadcn/ui (use as-is or light customization):**

| Component | Usage | Customization |
|-----------|-------|---------------|
| Button | All CTAs | Custom colors for primary/secondary/destructive |
| Card | Skill cards, stat displays | Custom padding, hover states |
| Progress | Skill progress, session progress | Custom colors, height |
| Input | Forms, settings | Focus ring color |
| Toast | Success/error feedback | Position bottom-center on mobile |
| Dialog | Confirmations, modals | Consistent header styling |
| Tabs | Navigation, filters | Active indicator color |
| Avatar | User profile | Consistent sizing (32px, 40px, 48px) |
| Badge | Levels, status | Semantic color variants |

**Custom Components Needed:**

| Component | Purpose | States |
|-----------|---------|--------|
| SkillCard | Display skill with progress | Default, hover, selected, locked |
| ExerciseTile | Clickable tiles in training | Default, hover, correct, incorrect, disabled |
| StatsCard | Display single metric | Default (with optional trend indicator) |
| StreakDisplay | Show current streak | Active, broken, new record |
| AchievementBadge | Display earned/locked achievements | Earned, locked, new |
| CountdownTimer | Pre-exercise countdown | Counting, paused |
| SessionTimer | Active session timer | Normal, warning (<30s), critical (<10s) |

**SkillCard Anatomy:**
```
┌─────────────────────────────────────┐
│ [Icon]  Skill Name         [Level] │
│         Short description          │
│ [━━━━━━━━━━━━━━━━░░░░░░] 72%       │
└─────────────────────────────────────┘
```

**ExerciseTile States:**
- Default: Neutral background, visible content
- Hover: Subtle highlight, cursor pointer
- Correct: Green flash (0.3s), then reset
- Incorrect: Red flash (0.3s), shake animation
- Disabled: Grayed out, no interaction

---

## 7. UX Pattern Decisions

### 7.1 Consistency Rules

**Button Hierarchy:**

| Type | Style | Usage |
|------|-------|-------|
| Primary | Solid blue, white text | Main CTA (Start Training, Continue, Submit) |
| Secondary | Outline, blue border/text | Secondary actions (View Stats, Settings) |
| Ghost | No border, blue text | Tertiary actions (Skip, Cancel) |
| Destructive | Solid red | Delete, Reset progress |
| Disabled | Gray, reduced opacity | Unavailable actions |

**Feedback Patterns:**

| Type | Pattern | Duration |
|------|---------|----------|
| Success (action) | Toast notification, bottom-center | 3s auto-dismiss |
| Success (exercise) | Green flash + chime | 0.3s |
| Error (action) | Inline error text below field | Persistent until fixed |
| Error (exercise) | Red flash + buzz | 0.3s |
| Loading (content) | Skeleton screens | Until loaded |
| Loading (action) | Button spinner | Until complete |

**Form Patterns:**

| Aspect | Decision |
|--------|----------|
| Label position | Above input |
| Required indicator | Asterisk (*) after label |
| Validation timing | On blur + on submit |
| Error display | Inline, below input, red text |
| Help text | Gray text below input |

**Empty State Patterns:**

| Context | Content |
|---------|---------|
| No training history | Illustration + "Start your first session" CTA |
| No achievements | "Complete training to earn badges" |
| No assessment results | "Take the assessment to see your skills" |

**Confirmation Patterns:**

| Action | Confirmation |
|--------|--------------|
| Delete account | Modal with text confirmation |
| Reset progress | Modal with warning |
| Exit mid-session | "Are you sure?" with option to save partial |
| Logout | No confirmation (instant) |

**Navigation Patterns:**

| Pattern | Implementation |
|---------|----------------|
| Active state | Highlighted background + primary color text/icon |
| Breadcrumbs | Not used (flat navigation) |
| Back button | "← Exit" or "← Back" in header during drills |
| Deep linking | Support direct links to /train/:skill, /progress |

---

## 8. Responsive Design & Accessibility

### 8.1 Responsive Strategy

**Breakpoints:**

| Name | Min Width | Layout Changes |
|------|-----------|----------------|
| Mobile | 0px | Single column, bottom nav, stacked cards |
| Tablet | 768px | 2-column grid, collapsible sidebar |
| Desktop | 1024px | Full sidebar (240px), 4-column stats |
| Large | 1280px | Max-width container (1200px), centered |

**Component Adaptations:**

| Component | Mobile | Tablet | Desktop |
|-----------|--------|--------|---------|
| Navigation | Bottom tab bar (4 items) | Collapsed sidebar (icons) | Full sidebar (icons + labels) |
| Skill cards | Full width, stacked | 2-column grid | 2-4 column grid |
| Stats | 2x2 grid | 4-column | 4-column |
| Training area | Full screen | Full screen | Centered, max 600px |
| Modals | Full screen sheet | Centered, 480px max | Centered, 480px max |

**Touch Targets:**
- Minimum 44x44px for all interactive elements
- 48px for primary actions on mobile

### 8.2 Accessibility Strategy

**Compliance Target:** WCAG 2.1 Level AA

**Key Requirements:**

| Requirement | Implementation |
|-------------|----------------|
| Color contrast | 4.5:1 for text, 3:1 for UI components |
| Keyboard navigation | All interactive elements focusable, logical tab order |
| Focus indicators | Visible focus ring (2px blue outline) |
| Screen reader | ARIA labels on icons, status updates announced |
| Motion | Respect prefers-reduced-motion |
| Color independence | Don't rely on color alone (icons + color for correct/incorrect) |

**Color Blindness Considerations:**

For color discrimination exercises:
- Offer "Color Blindness Mode" in settings
- Adjust exercise colors to be distinguishable
- Use patterns/shapes as secondary indicators

**Testing Strategy:**

| Method | Tool |
|--------|------|
| Automated | Lighthouse, axe DevTools |
| Keyboard | Manual testing, tab through all flows |
| Screen reader | VoiceOver (macOS/iOS), NVDA (Windows) |

---

## 9. Implementation Guidance

### 9.1 Completion Summary

**What was decided through this UX design process:**

| Area | Decision |
|------|----------|
| Design System | shadcn/ui with Tailwind CSS |
| Color Theme | Energetic Purple (#8b5cf6 primary) |
| Design Direction | Gamified Experience (Dir. 3) + Focus Mode Training (Dir. 5) |
| Typography | Inter for UI, JetBrains Mono for timers |
| Navigation | Desktop: Top header with XP/stats / Mobile: Bottom tabs |
| Core Interaction | Distraction-free training drills with immediate feedback |
| Gamification | XP, levels, streaks, achievements, daily challenges (prominently displayed) |
| Accessibility | WCAG AA compliance, color blindness mode |

### 9.2 Priority Implementation Order

1. **Training Drill Interface** - The core experience
2. **Dashboard** - Home base for returning users
3. **Skill Assessment** - Onboarding differentiator
4. **Progress Tracking** - Retention driver
5. **Gamification System** - Engagement layer
6. **Settings & Profile** - Polish

### 9.3 Design Tokens for Development

```css
/* Colors - Energetic Purple Theme */
--color-primary: #8b5cf6;
--color-primary-light: #a78bfa;
--color-primary-muted: rgba(139, 92, 246, 0.15);
--color-success: #10b981;
--color-error: #f43f5e;
--color-warning: #fbbf24;
--color-bg: #0c0a1d;
--color-card: #1a1333;
--color-border: #2e2550;
--color-muted: #4c4270;
--color-text: #f5f3ff;
--color-text-muted: #a5a0c0;

/* Gradient Accents (for gamified elements) */
--gradient-primary: linear-gradient(135deg, #8b5cf6, #3b82f6);
--gradient-xp-bar: linear-gradient(90deg, #8b5cf6, #3b82f6);
--gradient-achievement: linear-gradient(135deg, #8b5cf6, #ec4899);

/* Spacing */
--space-xs: 0.25rem;
--space-sm: 0.5rem;
--space-md: 1rem;
--space-lg: 1.5rem;
--space-xl: 2rem;

/* Border Radius */
--radius-sm: 4px;
--radius-md: 8px;
--radius-lg: 12px;
--radius-full: 9999px;

/* Transitions */
--transition-fast: 150ms ease;
--transition-normal: 200ms ease;
```

---

## Appendix

### Related Documents

- Product Requirements: `docs/prd.md`
- Product Brief: `docs/product-brief-PuzzleTrainer-2025-11-24.md`
- Brainstorming: `docs/brainstorming-session-results-2025-11-24.md`

### Core Interactive Deliverables

This UX Design Specification was created through visual collaboration:

- **Color Theme Visualizer**: [ux-color-themes.html](./ux-color-themes.html)
  - Interactive HTML showing all 4 color theme options explored
  - Live UI component examples in each theme
  - Side-by-side comparison and semantic color usage

- **Design Direction Mockups**: [ux-design-directions.html](./ux-design-directions.html)
  - Interactive HTML with 6 complete design approaches
  - Full-screen mockups of key screens
  - Design philosophy and rationale for each direction

### Version History

| Date | Version | Changes | Author |
| ---------- | ------- | ------------------------------- | ------ |
| 2025-11-24 | 1.0 | Initial UX Design Specification | Andrew |

---

_This UX Design Specification was created through collaborative design facilitation. All decisions were made with user input and are documented with rationale._
