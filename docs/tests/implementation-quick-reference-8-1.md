# Implementation Quick Reference - Story 8.1: Sound Settings

**Quick Start Guide for GREEN Phase Implementation**

---

## Summary

- **Story:** 8.1 Sound Settings
- **Status:** RED phase complete, ready for GREEN phase
- **Tests:** 15 E2E tests written and failing (expected)
- **Implementation:** 3 files to modify, ~30 lines total
- **Estimated Time:** 2-4 hours

---

## Files to Modify

### 1. Settings Page UI

**File:** `src/app/(main)/settings/page.tsx`

**Line 507:** Replace Preferences TabsContent "Coming soon" with:

```tsx
<TabsContent value="preferences" className="mt-4">
  <Card>
    <CardHeader>
      <CardTitle>Sound & Audio</CardTitle>
      <CardDescription>Control audio feedback during training and celebrations</CardDescription>
    </CardHeader>
    <CardContent className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div data-testid="sound-icon">
            {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </div>
          <div>
            <Label htmlFor="sound-toggle" data-testid="sound-toggle-label">
              Sound Effects
            </Label>
            <p className="text-sm text-muted-foreground">
              Play audio feedback during training and celebrations
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span data-testid="sound-state-text" className="text-sm font-medium">
            {soundEnabled ? 'ON' : 'OFF'}
          </span>
          <Switch
            id="sound-toggle"
            data-testid="sound-toggle"
            checked={soundEnabled}
            onCheckedChange={(checked) => setSoundEnabled(checked)}
          />
        </div>
      </div>
    </CardContent>
  </Card>
</TabsContent>
```

**Line 285:** Add data-testid to Preferences TabsTrigger:

```tsx
<TabsTrigger value="preferences" data-testid="preferences-tab">Preferences</TabsTrigger>
```

**Top of file:** Add imports:

```tsx
import { Switch } from '@/components/ui/switch';
import { Volume2, VolumeX } from 'lucide-react';
import { useSettingsStore } from '@/lib/stores/settings-store';
```

**Inside component:** Add store hook:

```tsx
const { soundEnabled, setSoundEnabled } = useSettingsStore();
```

**Install Switch component first:**

```bash
npx shadcn@latest add switch
```

---

### 2. Audio Feedback Functions

**File:** `src/lib/audio/feedback.ts`

**Top of file:** Add import:

```typescript
import { useSettingsStore } from '@/lib/stores/settings-store';
```

**Line 27:** Update `playCorrectSound()`:

```typescript
export function playCorrectSound(): void {
  // Check if sound is enabled in settings
  const soundEnabled = useSettingsStore.getState().soundEnabled;
  if (!soundEnabled) return; // Early exit if sound disabled

  if (correctAudio) {
    try {
      correctAudio.currentTime = 0;
      correctAudio.play().catch((error) => {
        console.warn('Failed to play correct sound:', error);
      });
    } catch (error) {
      console.warn('Failed to play correct sound:', error);
    }
  }
}
```

**Line 44:** Update `playIncorrectSound()`:

```typescript
export function playIncorrectSound(): void {
  // Check if sound is enabled in settings
  const soundEnabled = useSettingsStore.getState().soundEnabled;
  if (!soundEnabled) return; // Early exit if sound disabled

  if (incorrectAudio) {
    try {
      incorrectAudio.currentTime = 0;
      incorrectAudio.play().catch((error) => {
        console.warn('Failed to play incorrect sound:', error);
      });
    } catch (error) {
      console.warn('Failed to play incorrect sound:', error);
    }
  }
}
```

---

### 3. Celebration Functions

**File:** `src/lib/gamification/celebration-orchestrator.ts`

**Top of file:** Add import (if not already present):

```typescript
import { useSettingsStore } from '@/lib/stores/settings-store';
```

**Line 30:** Update `celebrateLevelUp()`:

```typescript
export function celebrateLevelUp(newLevel: number): void {
  // Show toast notification (ALWAYS - visual feedback)
  toast.success(`Level Up! You're now level ${newLevel}`, {
    duration: 5000,
    description: 'Keep training to reach even higher levels!',
  });

  // Check for prefers-reduced-motion
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion) {
    // Trigger confetti (ALWAYS - visual feedback)
    // TODO Story 7.3: Add confetti animation
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Celebration] Would trigger confetti for level ${newLevel}`);
    }
  }

  // Only play audio if sound enabled
  const soundEnabled = useSettingsStore.getState().soundEnabled;
  if (soundEnabled) {
    // TODO Story 7.3: Play success sound
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Celebration] Would play success sound for level ${newLevel}`);
    }
  }

  if (process.env.NODE_ENV === 'development') {
    console.log(`[Celebration] Level-up celebrated: Level ${newLevel}`);
  }
}
```

**Line 74:** Update `celebrateAchievement()` - Add before line 88:

```typescript
// Only play audio if sound enabled
const soundEnabled = useSettingsStore.getState().soundEnabled;
if (soundEnabled) {
  // TODO Story 7.3: Play success sound
  if (process.env.NODE_ENV === 'development') {
    console.log(`[Celebration] Would play success sound for achievement ${achievementId}`);
  }
}
```

**Find celebrateStreakMilestone():** Add same pattern (if function exists)

---

## Run Tests After Implementation

```bash
# Run all Story 8.1 tests
npx playwright test tests/e2e/8-1-sound-settings.spec.ts

# Run critical tests only (P0)
npx playwright test 8-1-sound-settings.spec.ts --grep "@P0"

# Run critical + high priority (P0 + P1)
npx playwright test 8-1-sound-settings.spec.ts --grep "@P0|@P1"

# Debug specific test
npx playwright test 8-1-sound-settings.spec.ts --debug -g "should display sound toggle in Preferences tab"

# Run in headed mode (see browser)
npx playwright test 8-1-sound-settings.spec.ts --headed
```

---

## Expected Results

### Before Implementation (RED)

```
✘ 16 failed tests
```

All tests fail because UI elements don't exist.

### After Implementation (GREEN)

```
✓ 16 passed tests
```

All tests pass because:
- Settings page has sound toggle
- Toggle connected to settingsStore
- Audio functions respect soundEnabled
- Visual feedback independent of audio

---

## Validation Checklist

After implementation, verify:

- [ ] `npm run type-check` passes (zero TypeScript errors)
- [ ] `npm run lint` passes (zero linting errors)
- [ ] All 16 E2E tests pass
- [ ] Manual test: Toggle sound ON → play exercise → hear audio
- [ ] Manual test: Toggle sound OFF → play exercise → no audio, visual feedback intact
- [ ] Manual test: Close browser → reopen → setting persists
- [ ] Manual test: Clear localStorage → sound defaults to ON
- [ ] Keyboard navigation: Tab to toggle, Space to activate

---

## Key Points

1. **Visual feedback ALWAYS displays** (toast, confetti, flash) regardless of soundEnabled
2. **Audio is optional enhancement** - app works fully without sound
3. **Zustand persist handles localStorage** - no manual localStorage code needed
4. **Default is ON** - soundEnabled: true (already set in settings-store.ts)
5. **Early return pattern** - `if (!soundEnabled) return;` at start of audio functions

---

## Documentation

- **ATDD Checklist:** `docs/tests/atdd-checklist-8-1-sound-settings.md`
- **ATDD Summary:** `docs/tests/atdd-summary-8-1-sound-settings.md`
- **Completion Report:** `docs/tests/atdd-completion-report-8-1-sound-settings.md`
- **E2E Tests:** `tests/e2e/8-1-sound-settings.spec.ts`

---

**Generated by TEA Agent (Murat) - BMad ATDD Workflow**
**Status:** Ready for GREEN phase implementation
