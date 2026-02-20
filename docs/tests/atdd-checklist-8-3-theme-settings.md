# ATDD Checklist - Story 8.3: Theme Settings

**Story:** As a user, I want to choose between dark mode, light mode, and system-preference theme, so that I can use the app comfortably in different lighting conditions and match my device preferences.

**Status:** RED Phase (Tests Written, Implementation Pending)

**Generated:** 2026-02-19 by TEA Agent

---

## Acceptance Criteria Coverage

| AC ID | Description | Priority | Test Count | Status |
|-------|-------------|----------|------------|--------|
| AC-8.3.1 | Theme selector visible in Settings page | P0 | 4 | Written |
| AC-8.3.2 | Theme changes apply immediately | P0 | 4 | Written |
| AC-8.3.3 | Theme selection persists to localStorage | P0 | 4 | Written |
| AC-8.3.4 | System preference follows OS mode | P1 | 4 | Written |
| AC-8.3.5 | Dark mode is default | P0 | 3 | Written |
| AC-8.3.6 | Light theme maintains WCAG AA contrast | P1 | 3 | Written |
| - | Browser restart persistence | P0/P1 | 2 | Written |

**Total: 24 E2E tests**

---

## Test File Location

```
tests/e2e/8-3-theme-settings.spec.ts
```

---

## Priority Distribution

| Priority | Count | Description |
|----------|-------|-------------|
| P0 | 10 | Critical: Must pass before deploy |
| P1 | 11 | High: Core functionality |
| P2 | 3 | Medium: Enhanced UX features |

---

## Test Scenarios by Acceptance Criterion

### AC-8.3.1: Theme Selector UI Visibility

| Test Name | Priority | Given | When | Then |
|-----------|----------|-------|------|------|
| should display theme selector with three options in Preferences tab | P0 | User navigates to /settings | Views Preferences tab | Theme selector with Dark/Light/System options visible |
| should highlight current theme selection | P1 | Theme selector visible | User views selector | Current selection is highlighted |
| should be keyboard accessible | P1 | Theme selector exists | Tab + Arrow keys + Enter | Selection can be made via keyboard |
| should display icons for theme options | P1 | User opens selector | Dropdown visible | Icons shown for each option |

### AC-8.3.2: Theme Changes Apply Immediately

| Test Name | Priority | Given | When | Then |
|-----------|----------|-------|------|------|
| should apply theme immediately when selection changes | P0 | Default dark theme | Select Light theme | UI colors update immediately |
| should NOT require page reload for theme change | P0 | Theme changed | User observes page | No page reload occurred |
| should apply theme across all app pages | P1 | Theme changed to Light | Navigate to other pages | Theme remains Light everywhere |
| should have smooth theme transition | P2 | Theme being changed | Transition occurs | Transition is smooth (< 200ms) |

### AC-8.3.3: Theme Selection Persists to localStorage

| Test Name | Priority | Given | When | Then |
|-----------|----------|-------|------|------|
| should persist theme selection to localStorage immediately | P0 | User selects theme | Selection changes | localStorage updates immediately |
| should update settingsStore.theme when selection changes | P0 | Theme selector visible | Multiple theme changes | Store state updates each time |
| should persist theme across page reload | P0 | Theme set to Light | Page reloaded | Theme remains Light |
| should persist across page navigation | P1 | Theme set to Light | Navigate away and back | Theme selector shows Light |

### AC-8.3.4: System Preference Option Follows OS Mode

| Test Name | Priority | Given | When | Then |
|-----------|----------|-------|------|------|
| should follow OS dark mode when System is selected | P1 | OS in dark mode | Select System theme | App displays dark theme |
| should follow OS light mode when System is selected | P1 | OS in light mode | Select System theme | App displays light theme |
| should update in real-time when OS preference changes | P1 | System theme selected | OS preference changes | App theme updates automatically |
| should respect OS preference after page reload | P2 | System theme, OS light | Page reloaded | Light theme applied |

### AC-8.3.5: Dark Mode is Default

| Test Name | Priority | Given | When | Then |
|-----------|----------|-------|------|------|
| should default to Dark theme for new users | P0 | No localStorage settings | First app load | Theme is Dark |
| should prevent flash of unstyled theme (FOUT) | P0 | New user | First page load | Dark applied before paint |
| should apply dark mode colors on first load | P1 | New user | App loads | Background/text match dark theme |

### AC-8.3.6: Light Theme WCAG AA Contrast

| Test Name | Priority | Given | When | Then |
|-----------|----------|-------|------|------|
| should maintain WCAG AA text contrast in light theme | P1 | Light theme selected | View app | Text has 4.5:1 contrast min |
| should maintain WCAG AA component contrast in light theme | P1 | Light theme selected | View UI components | Components have 3:1 contrast min |
| should pass accessibility color contrast check | P2 | Light theme selected | Audit runs | No color contrast violations |

### Browser Restart Persistence

| Test Name | Priority | Given | When | Then |
|-----------|----------|-------|------|------|
| should survive browser restart with Light theme | P0 | Theme set to Light | Browser restart | Theme remains Light |
| should survive browser restart with System theme | P1 | Theme set to System | Browser restart | System still follows OS |

---

## Required Test IDs (for Implementation)

The following `data-testid` attributes must be added during implementation:

### Theme Selector Component

```typescript
// src/components/settings/theme-switcher.tsx
<Select data-testid="theme-selector" data-value={currentTheme}>
  <SelectTrigger>
    <SelectValue />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="dark">Dark</SelectItem>   // role="option"
    <SelectItem value="light">Light</SelectItem> // role="option"
    <SelectItem value="system">System</SelectItem> // role="option"
  </SelectContent>
</Select>
<Label data-testid="theme-selector-label">Theme</Label>
```

### Existing Test IDs (from Stories 8.1, 8.2)

These already exist and will be reused:
- `preferences-tab` - Preferences tab button
- `settings-container` - Main settings container

---

## Implementation Requirements

Based on the tests, implementation must:

1. **Theme Selector Component** (`src/components/settings/theme-switcher.tsx`)
   - Render Select with three options: Dark, Light, System
   - Include icons for each option (Moon, Sun, Monitor)
   - Support keyboard navigation (Tab + Arrow keys + Enter)
   - Display current selection with `data-value` attribute

2. **Settings Store Extension** (`src/lib/stores/settings-store.ts`)
   - Add `theme` field (already exists: `'dark' | 'light' | 'system'`)
   - Add `setTheme` action (already exists)
   - Default value: `'dark'`

3. **Theme Application Logic** (`src/lib/utils/theme.ts` or `src/hooks/use-theme.ts`)
   - Apply theme by toggling `dark` class on `<html>` element
   - Handle 'system' option with `matchMedia('(prefers-color-scheme: dark)')`
   - Listen for OS preference changes in real-time

4. **FOUT Prevention** (`src/app/layout.tsx`)
   - Inline script in `<head>` to apply theme before first paint
   - Script reads theme from localStorage, applies to `<html>`
   - Fallback to 'dark' if no setting found

5. **Light Mode Color Tokens** (`src/app/globals.css`)
   - Define light mode CSS variables
   - Ensure WCAG AA contrast: text 4.5:1, UI 3:1
   - Map semantic colors for light theme

6. **Settings Page Integration** (`src/app/(main)/settings/page.tsx`)
   - Add ThemeSwitcher to Preferences tab
   - Position in "Appearance" section

---

## Running Tests

```bash
# Run all Story 8.3 tests
npx playwright test tests/e2e/8-3-theme-settings.spec.ts

# Run P0 tests only (critical path)
npx playwright test 8-3-theme-settings.spec.ts --grep "@P0"

# Run specific AC tests
npx playwright test 8-3-theme-settings.spec.ts -g "AC-8.3.1"
npx playwright test 8-3-theme-settings.spec.ts -g "AC-8.3.2"
npx playwright test 8-3-theme-settings.spec.ts -g "AC-8.3.3"
npx playwright test 8-3-theme-settings.spec.ts -g "AC-8.3.4"
npx playwright test 8-3-theme-settings.spec.ts -g "AC-8.3.5"
npx playwright test 8-3-theme-settings.spec.ts -g "AC-8.3.6"

# Run in headed mode (see browser)
npx playwright test 8-3-theme-settings.spec.ts --headed

# Debug specific test
npx playwright test 8-3-theme-settings.spec.ts --debug -g "should display theme selector"

# List all tests
npx playwright test tests/e2e/8-3-theme-settings.spec.ts --list
```

---

## ATDD Workflow Status

### RED Phase (Current)
- [x] E2E tests written for all 6 acceptance criteria
- [x] Tests use auth fixture pattern from Stories 8.1, 8.2
- [x] Tests follow Given-When-Then structure
- [x] Tests include required `data-testid` attributes
- [x] Tests cover P0, P1, P2 priorities
- [x] Tests will FAIL (theme-selector not implemented)

### GREEN Phase (Next)
- [ ] Implement ThemeSwitcher component
- [ ] Add light mode color tokens to globals.css
- [ ] Add FOUT prevention script to layout.tsx
- [ ] Integrate ThemeSwitcher into Settings page
- [ ] Create use-theme hook for system preference detection
- [ ] Run tests until all pass

### REFACTOR Phase (After GREEN)
- [ ] Optimize theme transition performance
- [ ] Add unit tests for theme utility functions
- [ ] Add component tests for ThemeSwitcher
- [ ] Update tests/README.md with Story 8.3 stats

---

## Dependencies

- **Story 1.5:** Zustand settings store setup (complete)
- **Story 1.2:** Dark mode default, color tokens (complete)
- **Story 8.1:** Sound settings pattern (complete)
- **Story 8.2:** Difficulty selector pattern (complete)

---

## Notes

- Tests use `page.emulateMedia({ colorScheme: 'dark' | 'light' })` to simulate OS preference
- FOUT prevention test validates dark class exists before React hydration
- WCAG AA tests verify contrast through color brightness comparison
- Browser restart persistence uses Playwright context management

---

**Generated by TEA Agent (Test Architect)**
**BMad ATDD Workflow - RED Phase Complete**
