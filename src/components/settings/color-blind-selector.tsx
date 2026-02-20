/**
 * ColorBlindSelector Component
 * Story 8.4: Color Blindness Accessibility
 *
 * Allows users to select color blindness accessibility mode.
 * Uses shadcn/ui Select component with icons and descriptions.
 */

'use client';

import { Eye, EyeOff } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { COLOR_BLINDNESS_CONFIGS, ColorBlindnessMode } from '@/lib/accessibility/color-blindness';

const MODE_OPTIONS = [
  {
    value: 'none' as ColorBlindnessMode,
    label: 'None',
    description: 'Normal vision',
  },
  {
    value: 'deuteranopia' as ColorBlindnessMode,
    label: 'Deuteranopia',
    description: 'Red-green (green-weak)',
  },
  {
    value: 'protanopia' as ColorBlindnessMode,
    label: 'Protanopia',
    description: 'Red-green (red-weak)',
  },
  {
    value: 'tritanopia' as ColorBlindnessMode,
    label: 'Tritanopia',
    description: 'Blue-yellow',
  },
] as const;

/**
 * ColorBlindSelector Component
 *
 * Displays a Select dropdown with four color blindness mode options:
 * - None: Normal vision
 * - Deuteranopia: Red-green (green-weak)
 * - Protanopia: Red-green (red-weak)
 * - Tritanopia: Blue-yellow
 *
 * When a mode is selected:
 * 1. Updates settingsStore.colorBlindMode (persists to localStorage via Zustand middleware)
 * 2. Color discrimination exercises automatically adjust based on this setting
 * 3. Minimum delta-E increases from 2.5 to 5.0 for accessibility modes
 *
 * Shows an "Active" badge when mode is not 'none'.
 *
 * @example
 * ```tsx
 * <ColorBlindSelector />
 * ```
 */
export function ColorBlindSelector() {
  const colorBlindMode = useSettingsStore((state) => state.colorBlindMode);
  const setColorBlindMode = useSettingsStore((state) => state.setColorBlindMode);

  const handleModeChange = (newMode: ColorBlindnessMode) => {
    // Update store (persists to localStorage automatically)
    setColorBlindMode(newMode);
  };

  // Find current mode option for display
  const currentOption = MODE_OPTIONS.find((opt) => opt.value === colorBlindMode);

  // Icon based on mode
  const Icon = colorBlindMode === 'none' ? EyeOff : Eye;

  // Show badge when mode is active (not 'none')
  const showBadge = colorBlindMode !== 'none';

  return (
    <div className="space-y-4" data-testid="color-vision-section">
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="color-blind-selector" data-testid="color-blind-selector-label">
            Color Vision Accessibility
          </Label>
          <p className="text-sm text-muted-foreground">
            Adjust colors for color blindness (affects color discrimination exercises)
          </p>
        </div>
        <Select value={colorBlindMode} onValueChange={handleModeChange}>
          <SelectTrigger
            id="color-blind-selector"
            className="w-[180px]"
            data-testid="color-blind-selector-trigger"
            aria-label="Select color blindness mode"
          >
            <SelectValue>
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4" aria-hidden="true" data-testid="color-blind-icon" />
                <span>{currentOption?.label || 'None'}</span>
              </div>
            </SelectValue>
          </SelectTrigger>
          <SelectContent data-testid="color-blind-selector">
            {MODE_OPTIONS.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                data-testid={`color-blind-option-${option.value}`}
              >
                <div className="flex flex-col">
                  <span className="font-medium">{option.label}</span>
                  <span className="text-xs text-muted-foreground">{option.description}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Active Mode Badge */}
      {showBadge && (
        <Badge
          variant="secondary"
          className="text-xs"
          data-testid="active-color-blind-mode-badge"
        >
          {currentOption?.label} Mode Active
        </Badge>
      )}
    </div>
  );
}
