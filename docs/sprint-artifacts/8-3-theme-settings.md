# Story 8.3: Theme Settings

Status: ready-for-dev

## Story

As a **user**,
I want **to choose between dark mode, light mode, and system-preference theme**,
So that **I can use the app comfortably in different lighting conditions and match my device preferences**.

## Acceptance Criteria

1. **AC-8.3.1:** Theme selector (Dark/Light/System) visible in Settings page (Preferences tab)
   - Given I navigate to `/settings`
   - When I view the Preferences tab
   - Then I see a "Theme" selector with three options: Dark, Light, System
   - And the current selection is highlighted
   - And the selector is accessible via keyboard (Tab + Arrow keys + Enter)

2. **AC-8.3.2:** Theme changes apply immediately across the entire app
   - Given I select a theme from the dropdown
   - When the selection changes
   - Then all UI colors update immediately (no page reload required)
   - And the theme change is visible across all app pages
   - And transitions are smooth (< 200ms per UX spec)

3. **AC-8.3.3:** Theme selection persists to localStorage via settingsStore
   - Given I select a theme
   - When the selection changes
   - Then the setting saves to `settingsStore.theme` immediately
   - And the setting persists to localStorage automatically (Zustand persist middleware)
   - And reloading the page restores my theme choice

4. **AC-8.3.4:** System preference option follows OS dark/light mode
   - Given I select "System" theme
   - When my OS is in dark mode
   - Then the app displays in dark theme
   - And when I change OS to light mode
   - Then the app switches to light theme automatically
   - And the app listens to system preference changes in real-time

5. **AC-8.3.5:** Dark mode is the default per UX spec
   - Given I am a new user with no prior settings
   - When I first load the app
   - Then the theme is automatically set to "Dark"
   - And dark mode colors are applied
   - And no flash of light theme occurs (prevents FOUT)

6. **AC-8.3.6:** Light theme maintains WCAG AA contrast requirements
   - Given I select Light theme
   - When the theme loads
   - Then all text maintains 4.5:1 contrast ratio minimum
   - And UI components maintain 3:1 contrast ratio minimum
   - And the theme passes WCAG AA accessibility standards

## Tasks / Subtasks

- [ ] Task 1: Extend settingsStore with theme field (AC: #1, #3, #5)
  - [ ] Subtask 1.1: Open `src/lib/stores/settings-store.ts`
  - [ ] Subtask 1.2: Add `theme: 'dark' | 'light' | 'system'` field to SettingsState interface
  - [ ] Subtask 1.3: Set default value: `theme: 'dark'` (dark mode default per UX spec)
  - [ ] Subtask 1.4: Add action: `setTheme: (theme: 'dark' | 'light' | 'system') => void`
  - [ ] Subtask 1.5: Verify persist middleware includes theme field
  - [ ] Subtask 1.6: Test: localStorage updates when theme changes

- [ ] Task 2: Define light mode color tokens in globals.css (AC: #2, #6)
  - [ ] Subtask 2.1: Open `src/app/globals.css`
  - [ ] Subtask 2.2: Define light mode CSS variables in `:root` or `[data-theme="light"]`
  - [ ] Subtask 2.3: Ensure WCAG AA contrast: text 4.5:1, UI components 3:1
  - [ ] Subtask 2.4: Map semantic colors (bg, card, border, text, muted) to light variants
  - [ ] Subtask 2.5: Test: Light theme renders with correct colors
  - [ ] Subtask 2.6: Verify: No dark mode color tokens leak into light mode

- [ ] Task 3: Create theme switcher component (AC: #1)
  - [ ] Subtask 3.1: Create `src/components/settings/theme-switcher.tsx`
  - [ ] Subtask 3.2: Import shadcn/ui Select component (already exists)
  - [ ] Subtask 3.3: Define theme options array with icons (Sun/Moon/Monitor from lucide-react)
  - [ ] Subtask 3.4: Create Select with value binding to settingsStore.theme
  - [ ] Subtask 3.5: Add change handler that calls setTheme + applies theme to DOM
  - [ ] Subtask 3.6: Test: Switcher renders all three options with descriptions

- [ ] Task 4: Implement theme application logic (AC: #2, #4)
  - [ ] Subtask 4.1: Create utility function `applyTheme(theme: 'dark' | 'light' | 'system')`
  - [ ] Subtask 4.2: Logic: If 'system', detect OS preference via `matchMedia('(prefers-color-scheme: dark)')`
  - [ ] Subtask 4.3: Logic: Apply theme by setting `class="dark"` on `<html>` element (Tailwind dark mode)
  - [ ] Subtask 4.4: Add event listener for OS preference changes (MediaQueryList.addEventListener)
  - [ ] Subtask 4.5: Cleanup listener on unmount to prevent memory leaks
  - [ ] Subtask 4.6: Test: Theme applies to DOM correctly

- [ ] Task 5: Integrate theme switcher into Settings page (AC: #1)
  - [ ] Subtask 5.1: Open `src/app/(main)/settings/page.tsx`
  - [ ] Subtask 5.2: In Preferences tab content, add "Theme" section
  - [ ] Subtask 5.3: Import and render ThemeSwitcher component
  - [ ] Subtask 5.4: Position below Difficulty selector
  - [ ] Subtask 5.5: Test: Navigate to settings → Preferences tab → see theme switcher

- [ ] Task 6: Initialize theme on app load (AC: #5)
  - [ ] Subtask 6.1: Open `src/app/layout.tsx` (root layout)
  - [ ] Subtask 6.2: Add inline script in <head> to prevent FOUT (flash of unstyled theme)
  - [ ] Subtask 6.3: Script reads theme from localStorage, applies to <html> before paint
  - [ ] Subtask 6.4: Script handles 'system' option by detecting OS preference
  - [ ] Subtask 6.5: Fallback to 'dark' if no setting found (default)
  - [ ] Subtask 6.6: Test: No flash of wrong theme on page load

- [ ] Task 7: Handle system preference changes in real-time (AC: #4)
  - [ ] Subtask 7.1: Create `src/hooks/use-theme.ts` custom hook
  - [ ] Subtask 7.2: Hook subscribes to settingsStore.theme
  - [ ] Subtask 7.3: Hook adds MediaQueryList listener when theme is 'system'
  - [ ] Subtask 7.4: Hook calls applyTheme when OS preference changes
  - [ ] Subtask 7.5: Hook cleans up listener on unmount or theme change
  - [ ] Subtask 7.6: Test: Changing OS theme updates app theme when 'system' selected

- [ ] Task 8: Visual feedback for theme options (AC: #1)
  - [ ] Subtask 8.1: Add theme icons to switcher options (Sun/Moon/Monitor from lucide-react)
  - [ ] Subtask 8.2: Add descriptions for each option (e.g., "Dark: Easy on the eyes")
  - [ ] Subtask 8.3: Show current theme indicator (e.g., checkmark or highlight)
  - [ ] Subtask 8.4: Test: Switcher shows visual distinction via icons and descriptions

- [ ] Task 9: Unit tests for settingsStore theme field (AC: #3, #5)
  - [ ] Subtask 9.1: Open `tests/unit/stores/settings-store.test.ts`
  - [ ] Subtask 9.2: Test: Default theme is 'dark' for new users
  - [ ] Subtask 9.3: Test: setTheme('light') updates store state
  - [ ] Subtask 9.4: Test: setTheme('system') updates store state
  - [ ] Subtask 9.5: Test: Persist middleware saves theme to localStorage
  - [ ] Subtask 9.6: Test: Rehydrate from localStorage restores theme value
  - [ ] Subtask 9.7: Run tests with `npm run test`

- [ ] Task 10: Unit tests for theme application logic (AC: #2, #4)
  - [ ] Subtask 10.1: Create `tests/unit/lib/utils/theme.test.ts`
  - [ ] Subtask 10.2: Mock `window.matchMedia` for testing
  - [ ] Subtask 10.3: Test: applyTheme('dark') sets class="dark" on <html>
  - [ ] Subtask 10.4: Test: applyTheme('light') removes class="dark" from <html>
  - [ ] Subtask 10.5: Test: applyTheme('system') with OS dark mode → class="dark"
  - [ ] Subtask 10.6: Test: applyTheme('system') with OS light mode → no class="dark"
  - [ ] Subtask 10.7: Run tests with `npm run test`

- [ ] Task 11: Component tests for ThemeSwitcher (AC: #1)
  - [ ] Subtask 11.1: Create `tests/component/settings/theme-switcher.test.tsx`
  - [ ] Subtask 11.2: Test: Component renders all three theme options
  - [ ] Subtask 11.3: Test: Selecting an option calls setTheme
  - [ ] Subtask 11.4: Test: Current theme is highlighted/selected
  - [ ] Subtask 11.5: Test: Switcher is keyboard accessible (Tab + Arrow keys + Enter)
  - [ ] Subtask 11.6: Test: Icons and descriptions render correctly
  - [ ] Subtask 11.7: Run tests with `npm run test`

- [ ] Task 12: E2E tests for theme settings flow (AC: all)
  - [ ] Subtask 12.1: Create `tests/e2e/8-3-theme-settings.spec.ts`
  - [ ] Subtask 12.2: Test [@P0]: Navigate to settings → select theme → verify DOM class change
  - [ ] Subtask 12.3: Test [@P0]: Reload page → theme persists
  - [ ] Subtask 12.4: Test [@P0]: Change theme → all pages reflect new theme
  - [ ] Subtask 12.5: Test [@P1]: Select 'System' → app follows OS preference
  - [ ] Subtask 12.6: Test [@P1]: Simulate OS preference change → app updates in real-time
  - [ ] Subtask 12.7: Test [@P1]: New user → default is Dark → no FOUT
  - [ ] Subtask 12.8: Test [@P2]: Light theme → verify WCAG AA contrast (manual or automated)
  - [ ] Subtask 12.9: Run tests with `npx playwright test tests/e2e/8-3-theme-settings.spec.ts`

- [ ] Task 13: Accessibility audit for light theme (AC: #6)
  - [ ] Subtask 13.1: Enable light theme in app
  - [ ] Subtask 13.2: Run Lighthouse accessibility audit
  - [ ] Subtask 13.3: Check text contrast ratios (4.5:1 minimum)
  - [ ] Subtask 13.4: Check UI component contrast ratios (3:1 minimum)
  - [ ] Subtask 13.5: Use axe DevTools to scan for accessibility issues
  - [ ] Subtask 13.6: Fix any contrast issues found
  - [ ] Subtask 13.7: Document: Light theme passes WCAG AA

- [ ] Task 14: Manual testing checklist (AC: all)
  - [ ] Subtask 14.1: Test on desktop: Settings → Preferences → Theme switcher works
  - [ ] Subtask 14.2: Test on mobile: Theme switcher accessible and functional
  - [ ] Subtask 14.3: Test theme persistence: Reload page → theme restores
  - [ ] Subtask 14.4: Test system preference: OS dark/light → app follows
  - [ ] Subtask 14.5: Test real-time: Change OS preference → app updates without reload
  - [ ] Subtask 14.6: Test FOUT prevention: Hard refresh → no flash of wrong theme
  - [ ] Subtask 14.7: Test all pages: Dashboard, Train, Progress, Settings → theme applies

## Dev Notes

### Requirements Context Summary

**From Epic 8 Tech Spec (docs/sprint-artifacts/tech-spec-epic-8.md):**

Story 8.3 implements FR52 (Users can choose color theme: light/dark mode) as part of the Settings & Polish epic. This story extends the settingsStore established in Story 1.5 and leverages the dark mode default configuration from Story 1.2.

**Key Requirements:**
- **Setting Field**: `theme: 'dark' | 'light' | 'system'` in settingsStore (default: 'dark')
- **Persistence**: Immediate save via Zustand persist middleware to localStorage
- **Scope**: Applies theme globally across all app pages
- **System Preference**: 'System' option follows OS dark/light mode via `matchMedia` API
- **FOUT Prevention**: Inline script in root layout applies theme before first paint
- **Accessibility**: Light theme maintains WCAG AA contrast ratios (text 4.5:1, UI 3:1)
- **Integration Points**:
  - `src/lib/stores/settings-store.ts` - Add theme field
  - `src/app/globals.css` - Define light mode color tokens
  - `src/app/layout.tsx` - Add FOUT prevention script
  - `src/components/settings/theme-switcher.tsx` - New theme selector component

**From UX Design Specification (docs/ux-design-specification.md):**

- **Default Mode**: Dark mode (per UX spec section 1.2)
- **Dark Mode Colors**: Already defined in globals.css from Story 1.2
  - Background: `#0c0a1d` (Deep Purple)
  - Card: `#1a1333` (Purple Gray)
  - Text: `#f5f3ff` (Purple White)
- **Light Mode Colors**: Need to be defined to match design system
  - Must maintain WCAG AA contrast requirements
  - Should use same semantic color names for consistency
- **System Preference Detection**: Use `matchMedia('(prefers-color-scheme: dark)')` API
- **Transition Speed**: 200ms per UX spec (`--transition-normal`)

**From Architecture (docs/architecture.md):**

- **Dark Mode Implementation**: Applied via class on `<html>` element (Tailwind dark mode strategy)
- **Pattern from architecture.md lines 232-237**:
  ```typescript
  // Tailwind dark mode: class-based strategy
  // tailwind.config.ts: darkMode: 'class'
  // Apply: document.documentElement.classList.add('dark')
  // Remove: document.documentElement.classList.remove('dark')
  ```
- **FOUT Prevention**: Inline script in `<head>` before React hydration (architecture.md pattern)
- **MediaQueryList API**: Listen to OS preference changes via `window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', handler)`

**From Epics.md (Story 8.3 description, lines 1973-1998):**

```markdown
Story 8.3: Theme Settings

As a user,
I want to choose between dark and light themes,
So that I can use the app comfortably in different lighting.

Acceptance Criteria:
- Theme changes immediately
- System option follows OS preference
- All colors adjust appropriately
- Theme persists across sessions
- Dark is default per UX spec
- Light theme maintains WCAG contrast requirements
```

**From Tech Spec (AC-8.3.1 to AC-8.3.6):**

| AC ID | Acceptance Criteria | Priority |
|-------|---------------------|----------|
| AC-8.3.1 | Theme selector (Dark/Light/System) visible in Settings | P0 |
| AC-8.3.2 | Theme changes apply immediately | P0 |
| AC-8.3.3 | Theme selection persists to settingsStore | P0 |
| AC-8.3.4 | System preference option follows OS dark/light mode | P1 |
| AC-8.3.5 | Dark mode is the default | P0 |
| AC-8.3.6 | Light theme maintains WCAG AA contrast | P1 |

**Data Model from Tech Spec:**

```typescript
// src/lib/stores/settings-store.ts
interface SettingsState {
  // Theme (FR52)
  theme: 'dark' | 'light' | 'system';  // Default: 'dark'

  // Actions
  setTheme: (theme: 'dark' | 'light' | 'system') => void;

  // Other settings from Stories 8.1, 8.2, etc.
  // soundEnabled, defaultDifficulty, colorBlindMode, etc.
}
```

**Implementation Strategy:**

1. **Settings Store Extension** (Task 1): Add `theme` field to settingsStore, following pattern from Stories 8.1 and 8.2
2. **Light Mode Color Tokens** (Task 2): Define light mode CSS variables in globals.css, ensure WCAG AA compliance
3. **Theme Switcher Component** (Task 3): Create reusable ThemeSwitcher with shadcn/ui Select, icons, descriptions
4. **Theme Application Logic** (Task 4): Utility function to apply theme to DOM, handle 'system' preference detection
5. **Settings Page Integration** (Task 5): Add ThemeSwitcher to Preferences tab below Difficulty selector
6. **FOUT Prevention** (Task 6): Inline script in root layout to apply theme before first paint
7. **Real-time System Preference** (Task 7): Custom hook to listen for OS preference changes and update theme
8. **Testing** (Tasks 9-12): Unit, component, E2E tests following ATDD pattern from previous stories
9. **Accessibility Audit** (Task 13): Verify light theme meets WCAG AA contrast requirements

### Project Structure Notes

**Files Modified (Existing):**
```
src/lib/stores/
└── settings-store.ts              # Add theme field + action (extends from 8.1, 8.2)

src/app/
├── globals.css                    # Add light mode color tokens
└── layout.tsx                     # Add FOUT prevention script

src/app/(main)/settings/
└── page.tsx                       # Add theme switcher to Preferences tab
```

**Files Created (New):**
```
src/components/settings/
└── theme-switcher.tsx             # Reusable theme selector component

src/lib/utils/
└── theme.ts                       # Theme application utility functions

src/hooks/
└── use-theme.ts                   # Custom hook for theme + system preference

tests/unit/stores/
└── settings-store.test.ts         # Extend with theme tests (exists from 8.1)

tests/unit/lib/utils/
└── theme.test.ts                  # Unit tests for theme utility

tests/component/settings/
└── theme-switcher.test.tsx        # Component tests for theme switcher

tests/e2e/
└── 8-3-theme-settings.spec.ts     # E2E tests for theme flow
```

**shadcn/ui Components to Use:**
- `Select` - Already installed, used for theme dropdown
- `Label` - Already installed, used for accessible label

**Alignment with Existing Structure:**
- Extends settingsStore from Stories 1.5, 8.1, 8.2
- Uses Settings page structure from Stories 2.7, 8.1, 8.2
- Leverages dark mode tokens already defined in Story 1.2
- Follows Tailwind dark mode class-based strategy from architecture

### Learnings from Previous Story

**From Story 8.2: Difficulty Preferences (Status: done)**

**Settings Store Extension Pattern:**
Story 8.2 followed the established pattern from Story 8.1 for extending settingsStore:
- **Location**: Add field to SettingsState interface in `settings-store.ts`
- **Default Value**: Set in initial state object (defaultDifficulty: 'medium')
- **Action**: Add setter function (setDefaultDifficulty)
- **Persistence**: Zustand persist middleware automatically includes new fields
- **Pattern from settings-store.ts (Story 8.2)**:
  ```typescript
  interface SettingsState {
    defaultDifficulty: 'easy' | 'medium' | 'hard';  // New field added in 8.2
    setDefaultDifficulty: (difficulty: 'easy' | 'medium' | 'hard') => void;
    // ... other fields from 8.1
  }

  export const useSettingsStore = create<SettingsState>()(
    persist(
      (set) => ({
        defaultDifficulty: 'medium',  // Default value
        setDefaultDifficulty: (difficulty) => set({ defaultDifficulty: difficulty }),
        // ... other actions
      }),
      {
        name: 'puzzletrainer-settings',  // localStorage key
        storage: createJSONStorage(() => localStorage),
      }
    )
  );
  ```

**Settings Page Integration Pattern:**
Story 8.2 added the Difficulty selector to the Preferences tab, continuing the pattern from Story 8.1:
- **File**: `src/app/(main)/settings/page.tsx`
- **Structure**: Tabs component with Preferences tab containing multiple settings
- **Pattern**: Section heading → Component with label/description
- **From settings/page.tsx (Story 8.2)**:
  ```typescript
  <TabsContent value="preferences">
    {/* Sound & Audio Section (Story 8.1) */}
    <div className="space-y-4">
      {/* Sound toggle from Story 8.1 */}
    </div>

    {/* Training Preferences Section (Story 8.2) */}
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold">Training Preferences</h3>
        <p className="text-sm text-muted-foreground">
          Customize your training experience
        </p>
      </div>
      <DifficultySelector />
    </div>

    {/* Theme Section (Story 8.3 - NEW) */}
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold">Appearance</h3>
        <p className="text-sm text-muted-foreground">
          Customize the visual theme
        </p>
      </div>
      <ThemeSwitcher />
    </div>
  </TabsContent>
  ```

**Key Implementation Insights from Story 8.2:**
1. **Phase Approach Works Well**: Story 8.2 shipped foundation first (settings UI + persistence), deferred training integration when dependencies ready
2. **Reusable Components**: DifficultySelector is standalone component, follows same pattern for ThemeSwitcher
3. **Icons for Visual Distinction**: Story 8.2 used Turtle/Target/Zap icons from lucide-react; Story 8.3 will use Sun/Moon/Monitor
4. **Component Structure**: Label + Description + Select with icons and descriptions built into single component
5. **Testing Strategy**: 24 unit tests + 8 component tests + comprehensive E2E suite (646 lines)

**Files to Reuse (Created in Previous Stories):**
- `src/lib/stores/settings-store.ts` (Story 1.5, extended in 8.1, 8.2) - Add theme field
- `src/app/(main)/settings/page.tsx` (Story 2.7, extended in 8.1, 8.2) - Add theme switcher
- `src/app/globals.css` (Story 1.2) - Already has dark mode tokens, add light mode tokens
- `src/app/layout.tsx` (Story 1.2) - Already has dark mode default logic, enhance for theme switcher
- `tests/unit/stores/settings-store.test.ts` (Stories 8.1, 8.2) - Extend with theme tests

**New Patterns for Story 8.3:**
1. **FOUT Prevention**: Inline script in root layout to apply theme before React hydration (new pattern)
2. **System Preference Detection**: `matchMedia` API to detect and listen for OS theme changes (new pattern)
3. **Real-time Theme Updates**: MediaQueryList event listener for OS preference changes (new pattern)
4. **Light Mode Token Definition**: Define light mode color tokens in globals.css (new pattern)
5. **DOM Class Manipulation**: Apply theme via `class="dark"` on `<html>` element (Tailwind dark mode)

**Technical Debt Avoided:**
- Story 8.2 avoided false task completions by clearly marking deferred tasks with justification
- Story 8.2 maintained TypeScript strict mode zero-error discipline
- Story 8.3 will follow same discipline: no false completions, TypeScript strict mode, comprehensive tests

**Testing Strategy for Story 8.3:**
- Unit tests: Store actions, default values, persistence, theme application logic
- Component tests: ThemeSwitcher rendering, interaction, accessibility
- E2E tests: Full flow with persistence, system preference detection, FOUT prevention
- Accessibility audit: Light theme WCAG AA compliance

**Performance Considerations:**
- Theme change: O(1) - Simple DOM class manipulation
- localStorage persist: Asynchronous, non-blocking (Zustand middleware handles)
- MediaQueryList listener: Efficient browser API, minimal overhead
- FOUT prevention: Inline script runs synchronously before first paint (< 5ms)

**This Story's Application:**
Story 8.3 follows the same pattern as Stories 8.1 and 8.2:
1. Add `theme` field to settingsStore (default: 'dark')
2. Create ThemeSwitcher component (reusable, with icons and descriptions)
3. Integrate switcher into Settings page Preferences tab
4. Apply theme to DOM via Tailwind dark mode class
5. Handle 'system' preference with `matchMedia` API
6. Prevent FOUT with inline script in root layout
7. Verify WCAG AA compliance for light theme
8. Comprehensive testing (unit + component + E2E)

**Integration Points:**
- **settingsStore**: Add theme field, setTheme action (extend existing from 8.1, 8.2)
- **globals.css**: Add light mode color tokens (extend existing from 1.2)
- **layout.tsx**: Add FOUT prevention script (enhance existing from 1.2)
- **Settings page**: Add theme switcher to Preferences tab (extend existing from 8.1, 8.2)
- **Theme application**: Utility function to apply theme to DOM, handle 'system' preference

### References

**Epics:**
- [Source: docs/epics.md:1973-1998] - Story 8.3 Theme Settings description

**Tech Spec:**
- [Source: docs/sprint-artifacts/tech-spec-epic-8.md] - Acceptance criteria, data model

**Architecture:**
- [Source: docs/architecture.md:232-237] - Tailwind dark mode class-based strategy
- [Source: docs/architecture.md] - FOUT prevention pattern, MediaQueryList API

**UX Design Specification:**
- [Source: docs/ux-design-specification.md:139-150] - Dark mode color palette
- [Source: docs/ux-design-specification.md:458-494] - Design tokens for dark and light themes

**Previous Stories:**
- [Source: docs/sprint-artifacts/8-2-difficulty-preferences.md] - Settings store extension pattern, Settings page integration
- [Source: docs/sprint-artifacts/8-1-sound-settings.md] - Settings store setup, Zustand persist middleware
- [Source: docs/sprint-artifacts/1-2-design-system-theme-configuration.md] - Dark mode default, color tokens
- [Source: docs/sprint-artifacts/1-5-zustand-stores-setup.md] - Settings store setup

## Dev Agent Record

### Context Reference

<!-- Path(s) to story context XML will be added here by context workflow -->

### Agent Model Used

{{agent_model_name_version}}

### Debug Log References

### Completion Notes List

### File List

## Change Log

**2026-02-19 - Story Created**
- Initial story draft generated by create-story workflow
- Status: drafted (was backlog)
- Learnings from Story 8.2 (Difficulty Preferences) incorporated
- Ready for story-context workflow to generate technical context XML
