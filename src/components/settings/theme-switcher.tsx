/**
 * ThemeSwitcher Component
 * Story 8.3: Theme Settings
 *
 * Allows users to switch between Dark, Light, and System themes.
 * Uses shadcn/ui Select component with icons and descriptions.
 */

'use client';

import { Sun, Moon, Monitor } from 'lucide-react';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { applyTheme } from '@/lib/utils/theme';

const THEME_OPTIONS = [
  {
    value: 'dark' as const,
    label: 'Dark',
    description: 'Easy on the eyes',
    icon: Moon,
  },
  {
    value: 'light' as const,
    label: 'Light',
    description: 'Bright and clear',
    icon: Sun,
  },
  {
    value: 'system' as const,
    label: 'System',
    description: 'Follows your device',
    icon: Monitor,
  },
] as const;

/**
 * ThemeSwitcher Component
 *
 * Displays a Select dropdown with three theme options:
 * - Dark: Moon icon
 * - Light: Sun icon
 * - System: Monitor icon
 *
 * When a theme is selected:
 * 1. Updates settingsStore.theme (persists to localStorage via Zustand middleware)
 * 2. Applies theme to DOM immediately via applyTheme utility
 *
 * @example
 * ```tsx
 * <ThemeSwitcher />
 * ```
 */
export function ThemeSwitcher() {
  const theme = useSettingsStore((state) => state.theme);
  const setTheme = useSettingsStore((state) => state.setTheme);

  const handleThemeChange = (newTheme: 'dark' | 'light' | 'system') => {
    // Update store (persists to localStorage automatically)
    setTheme(newTheme);

    // Apply theme to DOM immediately
    applyTheme(newTheme);
  };

  // Find current theme option for display
  const currentOption = THEME_OPTIONS.find((opt) => opt.value === theme);
  const CurrentIcon = currentOption?.icon || Moon;

  return (
    <div className="flex items-center justify-between">
      <div className="space-y-0.5">
        <Label htmlFor="theme-selector" data-testid="theme-selector-label">
          Theme
        </Label>
        <p className="text-sm text-muted-foreground">
          Choose your preferred color theme
        </p>
      </div>
      <Select value={theme} onValueChange={handleThemeChange}>
        <SelectTrigger
          id="theme-selector"
          className="w-[160px]"
          data-testid="theme-selector"
          data-value={theme}
          aria-label="Select theme"
        >
          <SelectValue>
            <div className="flex items-center gap-2">
              <CurrentIcon className="h-4 w-4" aria-hidden="true" />
              <span>{currentOption?.label || 'Dark'}</span>
            </div>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {THEME_OPTIONS.map((option) => {
            const Icon = option.icon;
            return (
              <SelectItem
                key={option.value}
                value={option.value}
                data-testid={`theme-option-${option.value}`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  <div className="flex flex-col">
                    <span className="font-medium">{option.label}</span>
                    <span className="text-xs text-muted-foreground">{option.description}</span>
                  </div>
                </div>
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
}
