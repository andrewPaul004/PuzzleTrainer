# Epic Technical Specification: Epic 8 - Settings & Polish

Date: 2026-02-02
Author: Andrew
Epic ID: 8
Status: Draft

---

## Overview

Epic 8 delivers the final polish and customization layer for PuzzleTrainer, implementing comprehensive user settings (FR49-53) and ensuring production-ready quality across the entire application. This epic transforms PuzzleTrainer from a feature-complete training tool into a polished, accessible, and customizable experience that respects user preferences and accommodates diverse needs including color blindness accessibility.

Building on the complete gamification system from Epic 7, Epic 8 focuses on three key areas:
1. **User Preferences** - Sound controls, difficulty defaults, theme selection, notifications
2. **Accessibility** - Color blindness modes for all users, particularly critical for color discrimination exercises
3. **Production Polish** - Loading states, error handling, empty states, and comprehensive accessibility audit

The epic directly serves the PRD's "Encouraging but not patronizing" UX principle by giving users full control over their training experience while maintaining WCAG 2.1 AA compliance as specified in the architecture.

## Objectives and Scope

### In Scope

**User Preferences (FR49-52):**
- Sound effect toggle with immediate persistence (settingsStore)
- Default difficulty preference selection (Easy/Medium/Hard)
- Theme switching (Dark/Light/System) with WCAG-compliant light mode
- Notification preferences for in-app toasts and future push notifications

**Accessibility (FR53):**
- Color blindness modes: Deuteranopia, Protanopia, Tritanopia
- Color palette adjustments for color discrimination exercises
- Pattern/icon secondary indicators beyond color alone
- Reduced motion respect throughout application

**Production Polish:**
- Skeleton loading states for all data-dependent pages
- Error boundary implementation for all route segments
- Empty state components with friendly illustrations and CTAs
- Comprehensive accessibility audit (Lighthouse score >90)

### Out of Scope

- Push notification backend (future PWA enhancement)
- Additional color blindness modes beyond the three common types
- Custom theme builder (preset themes only)
- Notification scheduling (basic enable/disable only)
- Advanced audio settings (volume control, custom sounds)
- Multi-language support (English only for MVP)

## System Architecture Alignment

### Architecture Components Affected

| Component | Impact | Details |
|-----------|--------|---------|
| `settingsStore` | Extended | New fields: soundEnabled, defaultDifficulty, theme, colorBlindMode, notificationsEnabled |
| `globals.css` | Extended | Light mode color tokens, color blindness CSS filter variables |
| Training Modules | Modified | Color generation adjusts based on colorBlindMode setting |
| Audio System | Controlled | Feedback sounds respect soundEnabled setting |
| Layout Components | Enhanced | Theme provider, skeleton states, error boundaries |
| Accessibility | Comprehensive | WCAG AA audit, keyboard navigation, screen reader support |

### Architectural Constraints

1. **Settings Persistence**: All settings persist via Zustand `persist` middleware to localStorage (established in Story 1.5)
2. **Immediate Effect**: Settings changes apply immediately without page reload
3. **No Backend Required**: All settings are client-side only; no Supabase sync needed
4. **Color Blindness Integration**: Must integrate with existing `culori` and `color-blind` libraries from Epic 4
5. **Theme System**: Use `next-themes` package already installed for theme management

### Consistency with Previous Epics

- Follows settingsStore pattern from Epic 1 (Story 1.5)
- Integrates with audio system from Epic 3 (Story 3.3)
- Extends color blindness validation from Epic 4 (Stories 4.1-4.3)
- Respects celebration animations from Epic 7 with reduced motion support
- Maintains TypeScript strict mode zero-error policy from all epics

## Detailed Design

### Services and Modules

| Module | File Path | Responsibility | Inputs | Outputs |
|--------|-----------|----------------|--------|---------|
| **Settings Store** | `src/lib/stores/settings-store.ts` | Manage all user preferences with persistence | User preference changes | Persisted settings state |
| **Theme Provider** | `src/components/providers/theme-provider.tsx` | Wrap app with next-themes provider | Theme setting | Applied theme class |
| **Audio Manager** | `src/lib/audio/feedback.ts` | Play sounds respecting settings | Sound type, enabled flag | Audio playback or no-op |
| **Color Blindness Utilities** | `src/lib/accessibility/color-blindness.ts` | Transform colors for accessibility | Base colors, mode | Accessible color palette |
| **Skeleton Components** | `src/components/ui/skeleton.tsx` | Shimmer loading states | Dimensions | Loading placeholder |
| **Empty State Component** | `src/components/shared/empty-state.tsx` | Friendly no-data displays | Title, description, CTA | Styled empty state |
| **Error Boundary** | `src/app/(main)/*/error.tsx` | Graceful error handling | Error object | Recovery UI |
| **Accessibility Checker** | `tests/accessibility/` | WCAG compliance validation | Page/component | Accessibility report |

### Data Models and Contracts

**Settings Interface (Extended):**

```typescript
// src/lib/stores/settings-store.ts
interface SettingsState {
  // Sound (FR49)
  soundEnabled: boolean;                           // Default: true

  // Difficulty (FR50)
  defaultDifficulty: 'easy' | 'medium' | 'hard';  // Default: 'medium'

  // Notifications (FR51)
  inAppToastsEnabled: boolean;                     // Default: true
  pushNotificationsEnabled: boolean;               // Default: false

  // Theme (FR52)
  theme: 'dark' | 'light' | 'system';             // Default: 'dark'

  // Accessibility (FR53)
  colorBlindMode: 'none' | 'deuteranopia' | 'protanopia' | 'tritanopia';  // Default: 'none'
  reducedMotion: 'system' | 'on' | 'off';         // Default: 'system'

  // Actions
  setSoundEnabled: (enabled: boolean) => void;
  setDefaultDifficulty: (difficulty: 'easy' | 'medium' | 'hard') => void;
  setInAppToastsEnabled: (enabled: boolean) => void;
  setPushNotificationsEnabled: (enabled: boolean) => void;
  setTheme: (theme: 'dark' | 'light' | 'system') => void;
  setColorBlindMode: (mode: 'none' | 'deuteranopia' | 'protanopia' | 'tritanopia') => void;
  setReducedMotion: (mode: 'system' | 'on' | 'off') => void;
}
```

**Color Blindness Mode Types:**

```typescript
// src/lib/accessibility/color-blindness.ts
type ColorBlindnessMode = 'none' | 'deuteranopia' | 'protanopia' | 'tritanopia';

interface ColorBlindnessConfig {
  mode: ColorBlindnessMode;
  description: string;
  affectedColors: string[];       // Color ranges affected
  minDeltaE: number;              // Minimum perceptual distance required
}

const COLOR_BLINDNESS_CONFIGS: Record<ColorBlindnessMode, ColorBlindnessConfig> = {
  none: { mode: 'none', description: 'Normal vision', affectedColors: [], minDeltaE: 2.5 },
  deuteranopia: { mode: 'deuteranopia', description: 'Red-green (green-weak)', affectedColors: ['red', 'green'], minDeltaE: 5.0 },
  protanopia: { mode: 'protanopia', description: 'Red-green (red-weak)', affectedColors: ['red', 'green'], minDeltaE: 5.0 },
  tritanopia: { mode: 'tritanopia', description: 'Blue-yellow', affectedColors: ['blue', 'yellow'], minDeltaE: 5.0 },
};
```

**Empty State Component Interface:**

```typescript
// src/components/shared/empty-state.tsx
interface EmptyStateProps {
  icon?: React.ReactNode;              // Optional illustration or icon
  title: string;                        // Primary message
  description?: string;                 // Secondary explanation
  action?: {
    label: string;                      // CTA button text
    href?: string;                      // Navigation target
    onClick?: () => void;               // Click handler
  };
}
```

### APIs and Interfaces

**No external APIs required for Epic 8.** All settings are client-side only.

**Internal Interfaces:**

| Interface | Method | Purpose |
|-----------|--------|---------|
| `useSettingsStore` | `setSoundEnabled(boolean)` | Toggle audio feedback |
| `useSettingsStore` | `setDefaultDifficulty(level)` | Set default training difficulty |
| `useSettingsStore` | `setTheme(theme)` | Change color theme |
| `useSettingsStore` | `setColorBlindMode(mode)` | Activate accessibility mode |
| `playFeedback(type)` | Checks `soundEnabled` before playing | Audio respects settings |
| `transformColorForAccessibility(color, mode)` | Returns accessible color | Color blindness support |
| `useReducedMotion()` | Returns boolean based on setting + system | Animation control |

### Workflows and Sequencing

**Settings Change Flow:**

```
User Action → settingsStore Update → localStorage Persist → UI Update
     │                                       │
     │                                       └── Zustand persist middleware
     │
     └── Example: Toggle Sound Off
         1. User clicks sound toggle
         2. setSoundEnabled(false) called
         3. settingsStore.soundEnabled = false
         4. localStorage updated automatically (persist middleware)
         5. Audio manager checks soundEnabled before playback
         6. Next feedback sound is silent
```

**Color Blindness Mode Change Flow:**

```
Settings Page → Select Mode → Store Update → Training Adjustment
      │                            │                 │
      │                            │                 └── Exercise generators query mode
      │                            │                     Color palettes transformed
      │                            │
      │                            └── settingsStore.colorBlindMode = 'deuteranopia'
      │
      └── User selects "Deuteranopia" from dropdown
          1. setColorBlindMode('deuteranopia')
          2. Settings persist to localStorage
          3. Color exercises fetch current mode
          4. Color generation uses larger delta-E (5.0 vs 2.5)
          5. Colors validated through color-blind library simulation
          6. UI elements add pattern indicators where possible
```

**Theme Change Flow (using next-themes):**

```
Settings Page → Theme Selection → next-themes → HTML Class
      │                               │              │
      │                               │              └── <html class="dark"> or class="light"
      │                               │
      │                               └── ThemeProvider handles system preference
      │
      └── User selects "Light Mode"
          1. setTheme('light')
          2. next-themes applies theme
          3. CSS variables switch to light mode values
          4. Entire app re-renders with new colors
          5. localStorage stores preference
```

**Error Boundary Recovery Flow:**

```
Component Error → Error Boundary → Error UI → User Action
      │                │               │           │
      │                │               │           └── "Try again" resets error state
      │                │               │               Component re-renders
      │                │               │
      │                │               └── Friendly error message
      │                │                   "Something went wrong"
      │                │                   Reset button available
      │                │
      │                └── error.tsx catches error
      │                    Logs error for debugging
      │
      └── Unhandled exception in component
          Example: Dexie query fails
          1. Error thrown in component
          2. error.tsx boundary catches
          3. Error logged (console in dev, Vercel in prod)
          4. User sees friendly error UI
          5. User clicks "Try again"
          6. reset() called, component retries
```

## Non-Functional Requirements

### Performance

| Requirement | Target | Implementation |
|-------------|--------|----------------|
| Settings Load | <50ms | Zustand hydration from localStorage is synchronous |
| Theme Switch | <100ms | CSS variable swap, no re-render cascade |
| Skeleton Display | Immediate | Skeleton shown while data loads (no layout shift) |
| Color Transform | <10ms | Pre-computed color palettes where possible |
| Audio Enable Check | <1ms | Simple boolean check before playback |

**Performance Constraints from PRD:**
- NFR1: Training exercises load within 2 seconds (skeleton states help perception)
- NFR2: Exercise interactions respond within 100ms (settings checks must be instant)
- NFR3: App functions smoothly on mobile (lightweight settings overhead)

### Security

| Aspect | Implementation |
|--------|----------------|
| Settings Storage | localStorage only (no sensitive data) |
| No PII | Settings contain preferences, not personal data |
| No Backend | All settings client-side; no network exposure |
| Theme Injection | next-themes uses sanitized class names |
| XSS Prevention | No user-provided content in settings |

**Security Note:** Epic 8 adds no new attack surface. Settings are purely local preferences with no authentication requirements beyond existing Epic 2 implementation.

### Reliability/Availability

| Aspect | Implementation |
|--------|----------------|
| Settings Persistence | Zustand persist middleware handles storage failures gracefully |
| Default Fallbacks | All settings have sensible defaults if storage unavailable |
| Error Recovery | Error boundaries prevent full app crash; localized error UI |
| Offline Support | All settings work offline (localStorage-based) |
| Browser Compatibility | localStorage supported in all target browsers (Chrome, Firefox, Safari, Edge) |

**Graceful Degradation:**
- If localStorage unavailable: Settings work for session but don't persist
- If color-blind library fails: Fall back to 'none' mode
- If audio fails: Silent failure, no error shown

### Observability

| Signal | Implementation |
|--------|----------------|
| Settings Changes | Console log in development: `[Settings] soundEnabled: true → false` |
| Theme Changes | Log theme transitions for debugging |
| Error Boundaries | Log caught errors with stack trace and component info |
| Accessibility Mode | Log color blindness mode activation |
| Audit Results | Lighthouse accessibility score tracked per release |

**Logging Strategy (from Architecture):**
- Development: All settings changes logged to console
- Production: Errors logged to Vercel; settings changes not logged (privacy)

## Dependencies and Integrations

### External Dependencies (from package.json)

| Package | Version | Usage in Epic 8 |
|---------|---------|-----------------|
| `next-themes` | ^0.4.6 | Theme switching (dark/light/system) |
| `zustand` | ^5.0.9 | Settings persistence with persist middleware |
| `culori` | ^4.0.2 | Delta-E color distance calculations for accessibility |
| `color-blind` | ^0.1.3 | Color blindness simulation and validation |
| `framer-motion` | ^12.23.26 | Animations with reduced motion support |
| `sonner` | ^2.0.7 | Toast notifications (respects notification settings) |
| `lucide-react` | ^0.561.0 | Icons for settings UI and empty states |

### Internal Dependencies (Previous Epics)

| Component | From Epic | Usage in Epic 8 |
|-----------|-----------|-----------------|
| `settingsStore` | Epic 1 (1.5) | Extended with new settings fields |
| Audio System | Epic 3 (3.3) | Sound settings integration |
| Color Exercises | Epic 4 (4.1-4.3) | Color blindness mode integration |
| Celebration System | Epic 7 (7.1, 7.7) | Reduced motion and toast settings |
| All UI Components | Epic 1-7 | Loading states and error boundaries |

### Integration Points

**Story 8.1 (Sound Settings):**
- Integrates with: `src/lib/audio/feedback.ts` (Epic 3)
- Integrates with: `src/lib/gamification/celebration-orchestrator.ts` (Epic 7)

**Story 8.2 (Difficulty Preferences):**
- Integrates with: `src/app/(main)/train/[moduleId]/page.tsx` (Epic 3)
- Integrates with: All exercise generators (Epics 3-4)

**Story 8.3 (Theme Settings):**
- Integrates with: `src/app/layout.tsx` (Root layout)
- Integrates with: `src/app/globals.css` (CSS variables)

**Story 8.4 (Color Blindness Accessibility):**
- Integrates with: `src/lib/exercises/color-discrimination/generator.ts` (Epic 4)
- Integrates with: All semantic UI colors (success/error states)

**Story 8.5 (Notification Preferences):**
- Integrates with: `sonner` toast library
- Integrates with: Achievement unlock toasts (Epic 7)
- Integrates with: Level-up celebrations (Epic 7)

**Stories 8.6-8.8 (Polish):**
- Integrates with: All route segments for loading.tsx and error.tsx
- Integrates with: All data-fetching components for skeletons
- Integrates with: All empty states across the application

## Acceptance Criteria (Authoritative)

### Story 8.1: Sound Settings (FR49)

| AC ID | Acceptance Criteria | Priority |
|-------|---------------------|----------|
| AC-8.1.1 | Sound toggle switch visible in Settings page (Preferences tab) | P0 |
| AC-8.1.2 | Toggle persists immediately to localStorage via settingsStore | P0 |
| AC-8.1.3 | Training exercise sounds (correct/incorrect) respect setting | P0 |
| AC-8.1.4 | Gamification sounds (level-up, achievement) respect setting | P0 |
| AC-8.1.5 | Setting survives browser restart | P1 |
| AC-8.1.6 | Default is ON for new users | P1 |

### Story 8.2: Difficulty Preferences (FR50)

| AC ID | Acceptance Criteria | Priority |
|-------|---------------------|----------|
| AC-8.2.1 | Difficulty selector (Easy/Medium/Hard) visible in Settings | P0 |
| AC-8.2.2 | Selection persists to settingsStore | P0 |
| AC-8.2.3 | New training sessions start with default difficulty | P0 |
| AC-8.2.4 | User can override per-session on module intro screen | P1 |
| AC-8.2.5 | Current default shown on training module intro | P1 |
| AC-8.2.6 | Default is "Medium" for new users | P1 |

### Story 8.3: Theme Settings (FR52)

| AC ID | Acceptance Criteria | Priority |
|-------|---------------------|----------|
| AC-8.3.1 | Theme selector (Dark/Light/System) visible in Settings | P0 |
| AC-8.3.2 | Theme changes apply immediately without reload | P0 |
| AC-8.3.3 | System option follows OS preference | P0 |
| AC-8.3.4 | Light mode maintains WCAG AA contrast (4.5:1 text) | P0 |
| AC-8.3.5 | Theme persists across sessions | P1 |
| AC-8.3.6 | Dark is default per UX spec | P1 |

### Story 8.4: Color Blindness Accessibility (FR53)

| AC ID | Acceptance Criteria | Priority |
|-------|---------------------|----------|
| AC-8.4.1 | Color blindness selector (None/Deuteranopia/Protanopia/Tritanopia) in Settings (Accessibility tab) | P0 |
| AC-8.4.2 | Setting persists to settingsStore | P0 |
| AC-8.4.3 | Color discrimination exercises adjust color palettes when mode active | P0 |
| AC-8.4.4 | Minimum delta-E increased to 5.0 for accessibility modes | P0 |
| AC-8.4.5 | UI semantic colors add pattern/icon indicators beyond color alone | P1 |
| AC-8.4.6 | Clear visual feedback that accessibility mode is active | P1 |

### Story 8.5: Notification Preferences (FR51)

| AC ID | Acceptance Criteria | Priority |
|-------|---------------------|----------|
| AC-8.5.1 | In-app toast toggle visible in Settings | P0 |
| AC-8.5.2 | Toasts respect inAppToastsEnabled setting | P0 |
| AC-8.5.3 | Push notification toggle visible (for future use) | P1 |
| AC-8.5.4 | Push toggle requests browser permission when enabled | P1 |
| AC-8.5.5 | Default: in-app ON, push OFF | P1 |
| AC-8.5.6 | Setting persists across sessions | P1 |

### Story 8.6: Loading States & Skeletons

| AC ID | Acceptance Criteria | Priority |
|-------|---------------------|----------|
| AC-8.6.1 | Skeleton loaders appear matching final layout on all data-dependent pages | P0 |
| AC-8.6.2 | No layout shift when content loads (CLS = 0) | P0 |
| AC-8.6.3 | Button loading state shows spinner during async actions | P1 |
| AC-8.6.4 | loading.tsx exists for: dashboard, train, progress, achievements, settings | P1 |
| AC-8.6.5 | Loading states never persist beyond 10s without error fallback | P1 |

### Story 8.7: Error Handling & Empty States

| AC ID | Acceptance Criteria | Priority |
|-------|---------------------|----------|
| AC-8.7.1 | error.tsx exists for all main route segments | P0 |
| AC-8.7.2 | Error messages are human-readable (not technical) | P0 |
| AC-8.7.3 | "Try again" button available on error screens | P0 |
| AC-8.7.4 | Empty states show friendly message with CTA | P1 |
| AC-8.7.5 | Network errors distinguished from other errors | P1 |
| AC-8.7.6 | Errors logged for debugging (console dev, Vercel prod) | P1 |

### Story 8.8: Final Polish & Accessibility Audit

| AC ID | Acceptance Criteria | Priority |
|-------|---------------------|----------|
| AC-8.8.1 | Lighthouse accessibility score > 90 | P0 |
| AC-8.8.2 | All interactive elements keyboard accessible | P0 |
| AC-8.8.3 | Focus indicators visible (2px ring per UX spec) | P0 |
| AC-8.8.4 | Screen reader labels on all icons/buttons | P0 |
| AC-8.8.5 | Reduced motion respected (prefers-reduced-motion) | P1 |
| AC-8.8.6 | Tab order is logical throughout app | P1 |
| AC-8.8.7 | Contrast ratios meet 4.5:1 for text | P1 |
| AC-8.8.8 | Manual keyboard testing passes all critical flows | P1 |

## Traceability Mapping

| AC ID | PRD FR | Spec Section | Component(s) | Test Approach |
|-------|--------|--------------|--------------|---------------|
| AC-8.1.1 | FR49 | Settings Store | `settings-store.ts`, Settings page | Unit: store actions, Component: toggle rendering |
| AC-8.1.2 | FR49 | Settings Store | `settings-store.ts` | Unit: persist middleware, Integration: localStorage |
| AC-8.1.3 | FR49 | Audio System | `feedback.ts` | Integration: audio + settings, E2E: training flow |
| AC-8.1.4 | FR49 | Audio System | `celebration-orchestrator.ts` | Integration: gamification + settings |
| AC-8.1.5 | FR49 | Settings Store | localStorage | E2E: restart browser, verify setting |
| AC-8.1.6 | FR49 | Settings Store | `settings-store.ts` | Unit: default value assertion |
| AC-8.2.1 | FR50 | Settings Store | Settings page | Component: difficulty selector |
| AC-8.2.2 | FR50 | Settings Store | `settings-store.ts` | Unit: persist, Integration: localStorage |
| AC-8.2.3 | FR50 | Training Flow | `train/[moduleId]/page.tsx` | E2E: start session with default |
| AC-8.2.4 | FR50 | Training Flow | Module intro component | E2E: override difficulty |
| AC-8.2.5 | FR50 | Training Flow | Module intro component | Component: displays default |
| AC-8.2.6 | FR50 | Settings Store | `settings-store.ts` | Unit: default value assertion |
| AC-8.3.1 | FR52 | Theme System | Settings page, ThemeProvider | Component: theme selector |
| AC-8.3.2 | FR52 | Theme System | `next-themes` | E2E: immediate theme change |
| AC-8.3.3 | FR52 | Theme System | `next-themes` | E2E: match system preference |
| AC-8.3.4 | FR52 | Color System | `globals.css` | Audit: Lighthouse, axe-core |
| AC-8.3.5 | FR52 | Theme System | localStorage | E2E: restart, verify theme |
| AC-8.3.6 | FR52 | Theme System | ThemeProvider | Unit: default theme |
| AC-8.4.1 | FR53 | Accessibility | Settings page | Component: selector rendering |
| AC-8.4.2 | FR53 | Settings Store | `settings-store.ts` | Unit: persist, Integration: localStorage |
| AC-8.4.3 | FR53 | Color Exercises | Color discrimination generators | Integration: mode affects colors |
| AC-8.4.4 | FR53 | Color Exercises | `color-blindness.ts` | Unit: delta-E thresholds |
| AC-8.4.5 | FR53 | UI Components | Semantic colors | Manual: visual inspection |
| AC-8.4.6 | FR53 | UI Components | Badge/indicator | Component: mode indicator |
| AC-8.5.1 | FR51 | Settings Store | Settings page | Component: toggle rendering |
| AC-8.5.2 | FR51 | Notification System | Toast wrapper | Integration: toast + settings |
| AC-8.5.3 | FR51 | Settings Store | Settings page | Component: push toggle |
| AC-8.5.4 | FR51 | Browser API | Permission request | E2E: permission flow |
| AC-8.5.5 | FR51 | Settings Store | `settings-store.ts` | Unit: default values |
| AC-8.5.6 | FR51 | Settings Store | localStorage | E2E: restart, verify |
| AC-8.6.1 | NFR | Loading States | `loading.tsx` files | Visual: skeleton matches layout |
| AC-8.6.2 | NFR | Loading States | All pages | Audit: CLS metric |
| AC-8.6.3 | NFR | Loading States | Button component | Component: loading prop |
| AC-8.6.4 | NFR | Loading States | Route segments | File existence check |
| AC-8.6.5 | NFR | Loading States | Timeout handler | E2E: 10s timeout shows error |
| AC-8.7.1 | NFR | Error Handling | `error.tsx` files | File existence check |
| AC-8.7.2 | NFR | Error Handling | Error components | Manual: error message review |
| AC-8.7.3 | NFR | Error Handling | Error components | Component: reset button |
| AC-8.7.4 | NFR | Empty States | `empty-state.tsx` | Component: CTA rendering |
| AC-8.7.5 | NFR | Error Handling | Network detection | E2E: offline mode |
| AC-8.7.6 | NFR | Observability | Logger utility | Unit: logging calls |
| AC-8.8.1 | NFR5-8 | Accessibility | Full app | Audit: Lighthouse |
| AC-8.8.2 | NFR6 | Accessibility | All interactive | Manual: keyboard nav |
| AC-8.8.3 | NFR | Accessibility | Focus styles | Visual: focus rings |
| AC-8.8.4 | NFR | Accessibility | Icons/buttons | Audit: axe-core labels |
| AC-8.8.5 | NFR | Accessibility | Animations | E2E: reduced motion |
| AC-8.8.6 | NFR6 | Accessibility | Tab order | Manual: tab sequence |
| AC-8.8.7 | NFR7 | Accessibility | Text colors | Audit: contrast checker |
| AC-8.8.8 | NFR6 | Accessibility | Critical flows | Manual: keyboard-only testing |

## Risks, Assumptions, Open Questions

### Risks

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| **R1: Light mode contrast failures** | Medium | High | Define light mode tokens early (Story 8.3); run Lighthouse before merge |
| **R2: Color blindness mode breaks existing exercises** | Medium | High | Comprehensive testing with color-blind simulation library; maintain fallback to 'none' |
| **R3: Browser localStorage quota exceeded** | Low | Medium | Settings are small (~1KB); graceful degradation if storage fails |
| **R4: next-themes hydration mismatch** | Medium | Medium | Use suppressHydrationWarning; follow next-themes SSR guidance |
| **R5: Accessibility audit reveals many issues** | Medium | High | Start audit early (Story 8.8 has dependencies on all previous); timebox fixes |
| **R6: Push notification permission UX confusion** | Low | Low | Clear explanation before permission request; graceful handling of denial |

### Assumptions

| ID | Assumption | Validation |
|----|------------|------------|
| **A1** | next-themes integrates cleanly with existing layout | Already installed, used for initial dark mode |
| **A2** | color-blind library performance is acceptable | Already validated in Epic 4 |
| **A3** | Zustand persist middleware handles all settings | Already working in Epic 1 settingsStore |
| **A4** | Lighthouse accessibility score currently >80 | Run baseline audit before Epic 8 |
| **A5** | Skeleton components from shadcn/ui are sufficient | Use as-is; customize only if needed |
| **A6** | Toast library (sonner) respects notification settings | May need wrapper function |

### Open Questions

| ID | Question | Decision Owner | Status |
|----|----------|----------------|--------|
| **Q1** | Should push notifications be enabled in MVP or deferred? | Andrew | **Resolved**: Deferred - add toggle for future, no backend yet |
| **Q2** | What illustrations to use for empty states? | Elena (UX) | Pending - use lucide icons initially |
| **Q3** | Should color blindness mode apply to ALL colors or just exercises? | Andrew + Elena | Pending - Start with exercises only, expand if requested |
| **Q4** | Reduced motion: honor system preference only or add explicit toggle? | Andrew | **Resolved**: Add explicit toggle (system/on/off) |
| **Q5** | Should settings sync to cloud (Supabase) or stay local-only? | Alice (Architect) | **Resolved**: Local-only for MVP; simpler, no privacy concerns |
| **Q6** | Light mode: full redesign or simple color inversion? | Elena (UX) | Pending - Define light mode tokens; maintain same layout |

## Test Strategy Summary

### Test Levels

| Level | Framework | Coverage Focus |
|-------|-----------|----------------|
| **Unit** | Vitest | Settings store actions, color blindness utilities, empty state rendering |
| **Component** | Vitest + Testing Library | Settings toggles, theme selector, skeleton components, error boundaries |
| **Integration** | Vitest | Settings + audio integration, settings + exercise generators |
| **E2E** | Playwright | Full settings flow, theme persistence, accessibility audit |
| **Manual** | Lighthouse, axe-core, VoiceOver | WCAG compliance, keyboard navigation, screen reader |

### Test Coverage by Story

| Story | Unit Tests | Component Tests | E2E Tests | Manual Tests |
|-------|------------|-----------------|-----------|--------------|
| 8.1 Sound Settings | Store actions, default values | Toggle component | Training with sound on/off | - |
| 8.2 Difficulty Preferences | Store actions, defaults | Selector component | Session starts with default | - |
| 8.3 Theme Settings | Theme defaults | Theme selector | Theme persistence, system follow | Contrast check |
| 8.4 Color Blindness | Delta-E thresholds, transforms | Mode selector | Exercise with mode active | Visual inspection |
| 8.5 Notification Preferences | Store actions, defaults | Toggle components | Permission flow | - |
| 8.6 Loading States | - | Skeleton rendering | CLS measurement | - |
| 8.7 Error Handling | Logger utility | Error boundary, empty state | Error recovery flow | Message review |
| 8.8 Accessibility Audit | - | Focus management | Full keyboard flow | Lighthouse, axe, VoiceOver |

### ATDD Acceptance Workflow

Following the established TDD red-green-refactor discipline from Epics 1-7:

1. **RED Phase**: Write failing tests for each AC before implementation
2. **GREEN Phase**: Implement minimal code to pass tests
3. **REFACTOR Phase**: Improve code quality while keeping tests green

### Critical Test Paths

**P0 Tests (Must Pass):**
- Settings persist to localStorage
- Training respects sound setting
- Theme changes apply immediately
- Color blindness mode adjusts exercise colors
- Error boundaries catch and display errors
- Lighthouse accessibility score >90

**P1 Tests (Should Pass):**
- Settings survive browser restart
- Push notification permission request
- Loading skeletons match layout
- Empty states display CTAs
- Reduced motion respected

### Accessibility Testing Strategy

| Tool | Purpose | When |
|------|---------|------|
| Lighthouse | Automated accessibility audit | CI/CD, pre-merge |
| axe DevTools | Component-level issues | Development, code review |
| Keyboard Testing | Tab order, focus management | Manual, Story 8.8 |
| VoiceOver/NVDA | Screen reader compatibility | Manual, Story 8.8 |
| Color Contrast Checker | WCAG contrast compliance | Light mode development |

### Test Automation from Epic 7 Retrospective

Per Epic 7 Action Item #1, this epic will include:
- **End-to-end integration tests** for settings → feature flows
- Integration tests that verify complete flows, not just function correctness
- Example: Setting sound OFF → training → verify no audio played

### Test Files to Create

```
tests/
├── unit/
│   ├── stores/
│   │   └── settings-store.test.ts          # Story 8.1-8.5
│   └── accessibility/
│       └── color-blindness.test.ts         # Story 8.4
├── component/
│   ├── settings/
│   │   ├── sound-toggle.test.tsx           # Story 8.1
│   │   ├── difficulty-selector.test.tsx    # Story 8.2
│   │   ├── theme-selector.test.tsx         # Story 8.3
│   │   ├── color-blind-selector.test.tsx   # Story 8.4
│   │   └── notification-toggle.test.tsx    # Story 8.5
│   ├── shared/
│   │   ├── empty-state.test.tsx            # Story 8.7
│   │   └── skeleton.test.tsx               # Story 8.6
│   └── error-boundary.test.tsx             # Story 8.7
├── integration/
│   ├── settings-audio.test.ts              # Story 8.1
│   ├── settings-training.test.ts           # Story 8.2
│   └── settings-color-exercises.test.ts    # Story 8.4
├── e2e/
│   ├── settings.spec.ts                    # Stories 8.1-8.5
│   ├── theme.spec.ts                       # Story 8.3
│   ├── accessibility.spec.ts               # Story 8.8
│   └── error-handling.spec.ts              # Story 8.7
└── accessibility/
    ├── lighthouse.config.js                # Story 8.8
    └── wcag-audit.ts                       # Story 8.8
```

---

## Document Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-02-02 | Andrew | Initial epic tech context generation |

---

**Generated by:** BMad Method Epic Tech Context Workflow v6.0
**Epic Status:** Ready for Story 8.1 drafting
**Next Step:** Run `create-story` workflow to begin implementing Story 8.1 (Sound Settings)
