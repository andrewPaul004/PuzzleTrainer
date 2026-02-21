# Accessibility Testing Guide

**Story 8.8: Final Polish & Accessibility Audit**

This guide provides comprehensive instructions for testing accessibility features in PuzzleTrainer, ensuring WCAG 2.1 AA compliance.

---

## Table of Contents

1. [Automated Testing](#automated-testing)
2. [Manual Testing](#manual-testing)
3. [Tools](#tools)
4. [WCAG AA Checklist](#wcag-aa-checklist)
5. [Common Issues & Fixes](#common-issues--fixes)

---

## Automated Testing

### Lighthouse CI

PuzzleTrainer uses Lighthouse CI for automated accessibility audits in the CI/CD pipeline.

**Run Lighthouse locally:**

```bash
npm run lighthouse
```

This command:
1. Builds the production app
2. Starts the server
3. Runs Lighthouse on all main pages
4. Fails if accessibility score < 90 on any page

**Pages tested:**
- `/` (Landing Page)
- `/dashboard`
- `/train`
- `/progress`
- `/achievements`
- `/settings`
- `/assessment`

**Configuration:** `.lighthouserc.json`

### axe-core Playwright Tests

Automated accessibility tests using axe-core run with every E2E test suite.

**Run accessibility E2E tests:**

```bash
npx playwright test tests/e2e/8-8-accessibility.spec.ts
```

**What's tested:**
- WCAG 2.1 AA compliance violations
- Keyboard navigation
- Focus indicators
- Screen reader labels
- Reduced motion support
- Tab order logic

**Test helper:** `tests/support/accessibility.ts`

```typescript
import { checkAccessibility } from '../support/accessibility';

// Run axe scan
const results = await checkAccessibility(page);
expect(results.violations).toHaveLength(0);
```

### Unit & Component Tests

**Run accessibility component tests:**

```bash
npm run test -- tests/component/accessibility
```

**Coverage:**
- Skip link functionality
- Focus management
- Keyboard navigation (Button/Link Enter/Space support)

---

## Manual Testing

### Keyboard Navigation Testing

**Critical: All user flows must be completable using keyboard only (no mouse).**

#### Keyboard Testing Checklist

**Keys to use:**
- `Tab` - Move focus forward
- `Shift+Tab` - Move focus backward
- `Enter` - Activate links/buttons
- `Space` - Activate buttons/checkboxes
- `Escape` - Close modals/dialogs
- `Arrow keys` - Navigate within components (select, tabs)

**Flows to test:**

1. **Authentication Flow (Keyboard Only)**
   - [ ] Tab to "Sign Up" link → Enter to navigate
   - [ ] Tab through form inputs
   - [ ] Fill form using keyboard only
   - [ ] Tab to "Sign Up" button → Space/Enter to submit

2. **Training Session (Keyboard Only)**
   - [ ] Navigate to /train using Tab + Enter
   - [ ] Tab to module card → Enter to start
   - [ ] Tab through difficulty selection → Enter to select
   - [ ] Tab to "Start" button → Enter to begin
   - [ ] Complete rounds using keyboard (Tab + Enter/Space)
   - [ ] Tab to "Exit" → Enter to exit session

3. **Assessment Flow (Keyboard Only)**
   - [ ] Navigate to /assessment
   - [ ] Tab to "Start Assessment" → Enter
   - [ ] Complete exercises using keyboard
   - [ ] Navigate through results

4. **Settings (Keyboard Only)**
   - [ ] Navigate to /settings
   - [ ] Tab through all settings
   - [ ] Toggle switches using Space
   - [ ] Change selections using Arrow keys + Enter

5. **Achievements (Keyboard Only)**
   - [ ] Navigate to /achievements
   - [ ] Tab through achievement badges
   - [ ] Enter to open detail modal
   - [ ] Escape to close modal
   - [ ] Verify focus returns to trigger element

**Tab Order Expectations:**
1. Skip link (appears on first Tab)
2. Header navigation (desktop: top nav, mobile: skip to main)
3. Main content area
4. Footer/mobile navigation

**Common issues:**
- Keyboard trap (cannot escape a component)
- Illogical tab order (jumps unexpectedly)
- Missing focus indicators
- Cannot activate with Enter/Space

### Screen Reader Testing

**Tools:**
- **Windows:** NVDA (free) - [Download](https://www.nvaccess.org/)
- **Mac:** VoiceOver (built-in) - Cmd+F5 to enable
- **Testing mode:** Browse mode + Forms mode

**Screen Reader Checklist:**

1. **Page Structure**
   - [ ] Page title is announced
   - [ ] Headings are announced with level (h1, h2, h3)
   - [ ] Landmarks are announced (nav, main, footer)

2. **Interactive Elements**
   - [ ] All buttons have descriptive labels
   - [ ] Icon-only buttons announce purpose (not just "button")
   - [ ] Links announce destination
   - [ ] Form inputs have associated labels

3. **Dynamic Content**
   - [ ] Toast notifications are announced
   - [ ] Achievement unlocks are announced
   - [ ] Loading states are announced
   - [ ] Error messages are announced

4. **Images**
   - [ ] Meaningful images have alt text
   - [ ] Decorative images have alt="" or role="presentation"

**Testing with NVDA (Windows):**

```
1. Start NVDA: Ctrl+Alt+N
2. Navigate by headings: H
3. Navigate by landmarks: D
4. Navigate by buttons: B
5. Navigate by links: K
6. Navigate by forms: F
7. Read all: Insert+Down Arrow
8. Stop reading: Ctrl
9. Exit NVDA: Insert+Q
```

**Testing with VoiceOver (Mac):**

```
1. Enable: Cmd+F5
2. Navigate: Ctrl+Option+Right Arrow
3. Activate: Ctrl+Option+Space
4. Read all: Ctrl+Option+A
5. Headings menu: Ctrl+Option+U
6. Exit: Cmd+F5
```

### Reduced Motion Testing

**Enable reduced motion:**
- **Windows:** Settings → Accessibility → Visual effects → Animation effects OFF
- **Mac:** System Preferences → Accessibility → Display → Reduce motion
- **Browser DevTools:** Chrome → Rendering → Emulate CSS prefers-reduced-motion

**What to check:**
- [ ] Animations are disabled or minimal (<200ms)
- [ ] Framer Motion animations respect `useReducedMotion()`
- [ ] Celebration confetti is disabled or static
- [ ] Countdown animations are instant or very brief
- [ ] Page transitions are instant
- [ ] No spinning/pulsing elements
- [ ] Toast notifications appear without animation

**Code example:**

```typescript
import { useReducedMotion } from '@/hooks/use-reduced-motion';

function MyComponent() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      animate={shouldReduceMotion ? {} : { opacity: [0, 1] }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.3 }}
    >
      Content
    </motion.div>
  );
}
```

### Focus Indicator Testing

**UX Spec requirement:** 2px focus ring with 3:1 contrast ratio

**How to test:**
1. Tab through all interactive elements
2. Verify visible focus indicator on each
3. Check contrast using DevTools

**Chrome DevTools:**
1. Inspect focused element
2. Styles tab → Computed → Filter: "outline" or "box-shadow"
3. Verify outline-width ≥ 2px
4. Click color swatch → Contrast ratio displayed

**What to check:**
- [ ] All buttons have visible focus ring
- [ ] All links have visible focus ring
- [ ] All form inputs have visible focus ring
- [ ] Focus ring meets 3:1 contrast ratio
- [ ] Focus ring is consistent across themes (dark/light)
- [ ] Custom components (skill cards, exercise tiles) have focus rings

**Common fixes:**
- Add `focus-visible:ring-2` to Tailwind classes
- Ensure `--ring` CSS variable has sufficient contrast

### Color Contrast Testing

**WCAG AA requirements:**
- Normal text (<18pt): 4.5:1 contrast ratio
- Large text (≥18pt or 14pt bold): 3:1 contrast ratio
- UI components (buttons, borders): 3:1 contrast ratio

**Chrome DevTools contrast checker:**
1. Inspect text element
2. Styles tab → Color swatch
3. Click swatch → Contrast ratio displayed
4. ✓ = Passes AA, ✗ = Fails

**Firefox Accessibility Inspector:**
1. F12 → Accessibility tab
2. Check for Contrast section
3. Shows which elements fail

**Manual testing:**
- [ ] Body text meets 4.5:1 in dark mode
- [ ] Body text meets 4.5:1 in light mode
- [ ] Muted text (text-muted-foreground) meets 4.5:1
- [ ] Link colors meet 4.5:1 in all themes
- [ ] Button text meets 4.5:1
- [ ] Focus indicators meet 3:1 against background

**Test in all themes:**
- [ ] Dark mode (default)
- [ ] Light mode
- [ ] Color blindness modes (Deuteranopia, Protanopia, Tritanopia)

---

## Tools

### Browser Extensions

1. **axe DevTools** (Chrome, Firefox, Edge)
   - Install: [Chrome Web Store](https://chrome.google.com/webstore)
   - Usage: F12 → axe DevTools tab → Scan All My Page
   - Finds: WCAG violations, missing labels, contrast issues

2. **WAVE** (Chrome, Firefox)
   - Install: [WAVE Extension](https://wave.webaim.org/extension/)
   - Usage: Click extension icon
   - Visual indicators for accessibility issues

3. **Lighthouse** (Chrome built-in)
   - Usage: F12 → Lighthouse tab → Generate report
   - Select: Accessibility category
   - Target: Desktop or Mobile

### Command-Line Tools

1. **Lighthouse CI** (installed in this project)
   ```bash
   npm run lighthouse
   ```

2. **axe-core Playwright** (installed in this project)
   ```bash
   npx playwright test tests/e2e/8-8-accessibility.spec.ts
   ```

### Screen Readers

1. **NVDA** (Windows, Free)
   - Download: https://www.nvaccess.org/
   - Best for: Windows testing

2. **VoiceOver** (Mac/iOS, Built-in)
   - Enable: Cmd+F5
   - Best for: Mac/iOS testing

3. **JAWS** (Windows, Paid)
   - Download: https://www.freedomscientific.com/products/software/jaws/
   - Best for: Professional testing (industry standard)

---

## WCAG AA Checklist

### Perceivable

- [ ] **1.1.1** All images have alt text or role="presentation"
- [ ] **1.3.1** Heading hierarchy is logical (h1 → h2 → h3, no skips)
- [ ] **1.3.2** Meaningful sequence (tab order is logical)
- [ ] **1.4.3** Color contrast meets 4.5:1 for text, 3:1 for UI
- [ ] **1.4.5** Images of text avoided (use real text)

### Operable

- [ ] **2.1.1** All functionality available via keyboard
- [ ] **2.1.2** No keyboard traps (can always escape)
- [ ] **2.4.1** Skip links provided ("Skip to main content")
- [ ] **2.4.3** Tab order is logical (top-to-bottom, left-to-right)
- [ ] **2.4.4** Link purpose is clear (descriptive link text)
- [ ] **2.4.6** Headings and labels are descriptive
- [ ] **2.4.7** Focus indicator is visible (2px ring, 3:1 contrast)

### Understandable

- [ ] **3.1.1** Page language is specified (lang="en")
- [ ] **3.2.1** Focus doesn't cause unexpected changes
- [ ] **3.2.2** Input doesn't cause unexpected changes
- [ ] **3.3.1** Error messages are clear and specific
- [ ] **3.3.2** Labels provided for all form inputs

### Robust

- [ ] **4.1.2** Name, role, value available for all UI components
- [ ] **4.1.3** Status messages are announced to screen readers

---

## Common Issues & Fixes

### Issue: Icon-only button without label

**Problem:**
```tsx
<Button>
  <Icon name="close" />
</Button>
```

**Fix:**
```tsx
<Button aria-label="Close dialog">
  <Icon name="close" />
</Button>
```

### Issue: Missing form label

**Problem:**
```tsx
<input type="text" placeholder="Enter name" />
```

**Fix:**
```tsx
<label htmlFor="name">Name</label>
<input id="name" type="text" />
```

### Issue: Low color contrast

**Problem:**
```css
.text-gray-400 { color: #9ca3af; } /* Contrast ratio: 2.8:1 ❌ */
```

**Fix:**
```css
.text-gray-300 { color: #d1d5db; } /* Contrast ratio: 4.7:1 ✓ */
```

### Issue: Missing skip link

**Fix:**
```tsx
// src/app/layout.tsx
import { SkipLink } from '@/components/shared/skip-link';

<body>
  <SkipLink />
  {children}
</body>
```

### Issue: Keyboard trap in modal

**Problem:** Cannot Tab out of modal

**Fix:** Use Dialog component from shadcn/ui (has built-in focus trap)

```tsx
<Dialog>
  <DialogTrigger>Open</DialogTrigger>
  <DialogContent>
    {/* Focus is trapped here */}
    {/* Escape key closes */}
  </DialogContent>
</Dialog>
```

### Issue: Animations not respecting reduced motion

**Problem:**
```tsx
<motion.div animate={{ opacity: [0, 1] }} />
```

**Fix:**
```tsx
import { useReducedMotion } from '@/hooks/use-reduced-motion';

function MyComponent() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      animate={shouldReduceMotion ? {} : { opacity: [0, 1] }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.3 }}
    />
  );
}
```

### Issue: Focus not returning to trigger element

**Problem:** Modal closes, focus lost

**Fix:** shadcn/ui Dialog handles this automatically

```tsx
<Dialog>
  <DialogTrigger asChild>
    <Button>Open</Button> {/* Focus returns here on close */}
  </DialogTrigger>
  <DialogContent>...</DialogContent>
</Dialog>
```

---

## Next Steps

### For New Features

Before merging any new feature, ensure:

1. **Automated tests pass:**
   - `npm run lighthouse` → All pages > 90 score
   - `npm run test:e2e` → Accessibility tests pass

2. **Manual testing complete:**
   - Keyboard navigation works
   - Screen reader testing performed
   - Focus indicators visible
   - Reduced motion respected

3. **PR checklist:**
   - [ ] Lighthouse CI passes in GitHub Actions
   - [ ] axe-core tests pass
   - [ ] Keyboard tested all critical flows
   - [ ] Focus indicators visible
   - [ ] Contrast ratios meet WCAG AA

### Continuous Monitoring

- Run Lighthouse CI on every PR
- Monitor accessibility score trends
- Fix violations before merge
- Document any intentional exceptions

### Resources

- **WCAG 2.1 Quick Reference:** https://www.w3.org/WAI/WCAG21/quickref/?versions=2.1&levels=aa
- **ARIA Authoring Practices:** https://www.w3.org/WAI/ARIA/apg/
- **Lighthouse CI Docs:** https://github.com/GoogleChrome/lighthouse-ci
- **axe-core Rules:** https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md

---

**Last Updated:** 2026-02-21
**Story:** 8.8 Final Polish & Accessibility Audit
**Maintainer:** Andrew
