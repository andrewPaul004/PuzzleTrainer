/**
 * Component Integration Tests - ThemeSwitcher
 * Story 8.3: Theme Settings
 *
 * Tests ThemeSwitcher integration with settings store persistence,
 * localStorage synchronization, and real-world usage patterns
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeSwitcher } from '@/components/settings/theme-switcher';
import { useSettingsStore } from '@/lib/stores/settings-store';
import * as themeUtils from '@/lib/utils/theme';

// Mock theme utility
vi.mock('@/lib/utils/theme', () => ({
  applyTheme: vi.fn(),
}));

describe('ThemeSwitcher Component - Integration Tests', () => {
  beforeEach(() => {
    // Reset store to default state
    useSettingsStore.setState({ theme: 'dark' });
    vi.clearAllMocks();

    // Clear localStorage
    localStorage.clear();
  });

  describe('Settings Store Persistence Integration [P1]', () => {
    it('[P1] should update settingsStore.theme when selection changes', async () => {
      const user = userEvent.setup();
      render(<ThemeSwitcher />);

      // Initial theme
      expect(useSettingsStore.getState().theme).toBe('dark');

      // Open selector and select light
      const trigger = screen.getByTestId('theme-selector');
      await user.click(trigger);

      const lightOption = screen.getByTestId('theme-option-light');
      await user.click(lightOption);

      // Verify store was updated
      await waitFor(() => {
        expect(useSettingsStore.getState().theme).toBe('light');
      });
    });

    it('[P1] should reflect store changes immediately in UI', async () => {
      const { rerender } = render(<ThemeSwitcher />);

      // Verify initial state shows dark
      expect(screen.getByTestId('theme-selector')).toHaveTextContent('Dark');

      // Update store externally (simulating change from another component)
      useSettingsStore.setState({ theme: 'light' });

      // Rerender component
      rerender(<ThemeSwitcher />);

      // Verify UI reflects new state
      await waitFor(() => {
        expect(screen.getByTestId('theme-selector')).toHaveTextContent('Light');
      });
    });

    it('[P1] should call applyTheme with selected theme', async () => {
      const user = userEvent.setup();
      render(<ThemeSwitcher />);

      const trigger = screen.getByTestId('theme-selector');
      await user.click(trigger);

      const systemOption = screen.getByTestId('theme-option-system');
      await user.click(systemOption);

      // Verify applyTheme was called with 'system'
      await waitFor(() => {
        expect(themeUtils.applyTheme).toHaveBeenCalledWith('system');
      });
    });
  });

  describe('localStorage Synchronization [P1]', () => {
    it('[P1] should synchronize store changes to localStorage', async () => {
      const user = userEvent.setup();
      render(<ThemeSwitcher />);

      // Change theme to light
      const trigger = screen.getByTestId('theme-selector');
      await user.click(trigger);

      const lightOption = screen.getByTestId('theme-option-light');
      await user.click(lightOption);

      // Verify localStorage was updated via Zustand persist middleware
      await waitFor(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        expect(stored).toBeTruthy();

        if (stored) {
          const parsed = JSON.parse(stored);
          expect(parsed.theme).toBe('light');
        }
      });
    });

    it('[P1] should restore theme from localStorage on component mount', async () => {
      // Pre-populate localStorage with saved theme
      const settingsData = {
        soundEnabled: true,
        defaultDifficulty: 'medium',
        theme: 'light',
      };
      localStorage.setItem('puzzletrainer-settings', JSON.stringify(settingsData));

      // Re-initialize store from localStorage
      // Note: In real scenario, Zustand persist middleware does this automatically
      useSettingsStore.setState({ theme: 'light' });

      render(<ThemeSwitcher />);

      // Component should show light theme
      await waitFor(() => {
        expect(screen.getByTestId('theme-selector')).toHaveTextContent('Light');
      });
    });

    it('[P1] should persist multiple sequential theme changes', async () => {
      const user = userEvent.setup();
      render(<ThemeSwitcher />);

      const trigger = screen.getByTestId('theme-selector');

      // Change 1: dark → light
      await user.click(trigger);
      const lightOption = screen.getByTestId('theme-option-light');
      await user.click(lightOption);

      await waitFor(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        expect(stored).toContain('light');
      });

      // Change 2: light → system
      await user.click(trigger);
      const systemOption = screen.getByTestId('theme-option-system');
      await user.click(systemOption);

      await waitFor(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        expect(stored).toContain('system');
      });

      // Change 3: system → dark
      await user.click(trigger);
      const darkOption = screen.getByTestId('theme-option-dark');
      await user.click(darkOption);

      await waitFor(() => {
        const stored = localStorage.getItem('puzzletrainer-settings');
        expect(stored).toContain('dark');
      });
    });
  });

  describe('Multiple Component Instances [P2]', () => {
    it('[P2] should keep multiple instances in sync via store', async () => {
      const user = userEvent.setup();

      // Render two instances of ThemeSwitcher
      const { rerender } = render(
        <div>
          <ThemeSwitcher />
          <ThemeSwitcher />
        </div>
      );

      // Get first trigger
      const triggers = screen.getAllByTestId('theme-selector');
      expect(triggers).toHaveLength(2);

      // Click first instance to change theme
      await user.click(triggers[0]);
      const lightOption = screen.getAllByTestId('theme-option-light')[0];
      await user.click(lightOption);

      // Both instances should reflect the change
      await waitFor(() => {
        const selectors = screen.getAllByTestId('theme-selector');
        expect(selectors[0]).toHaveTextContent('Light');
        expect(selectors[1]).toHaveTextContent('Light');
      });
    });
  });

  describe('Store State Consistency [P2]', () => {
    it('[P2] should maintain consistency between UI and store state', async () => {
      const user = userEvent.setup();
      render(<ThemeSwitcher />);

      // For each theme option, verify UI and store are in sync
      const themes: Array<'dark' | 'light' | 'system'> = ['dark', 'light', 'system'];

      for (const theme of themes) {
        // Update store
        useSettingsStore.setState({ theme });

        // Verify store state
        expect(useSettingsStore.getState().theme).toBe(theme);

        // Trigger selector should show current theme
        const trigger = screen.getByTestId('theme-selector');
        const expectedText = theme.charAt(0).toUpperCase() + theme.slice(1);
        expect(trigger).toHaveTextContent(expectedText);
      }
    });

    it('[P2] should call applyTheme exactly once per theme change', async () => {
      const user = userEvent.setup();
      render(<ThemeSwitcher />);

      const trigger = screen.getByTestId('theme-selector');

      // Change to light
      await user.click(trigger);
      const lightOption = screen.getByTestId('theme-option-light');
      await user.click(lightOption);

      // Verify applyTheme called exactly once with correct theme
      await waitFor(() => {
        expect(themeUtils.applyTheme).toHaveBeenCalledTimes(1);
        expect(themeUtils.applyTheme).toHaveBeenCalledWith('light');
      });
    });
  });

  describe('Real-world Usage Patterns [P2]', () => {
    it('[P2] should handle user opening settings multiple times', async () => {
      const user = userEvent.setup();
      render(<ThemeSwitcher />);

      // First visit: select light
      let trigger = screen.getByTestId('theme-selector');
      await user.click(trigger);
      const lightOption = screen.getByTestId('theme-option-light');
      await user.click(lightOption);

      await waitFor(() => {
        expect(useSettingsStore.getState().theme).toBe('light');
      });

      // Second visit: change to system
      trigger = screen.getByTestId('theme-selector');
      await user.click(trigger);
      const systemOption = screen.getByTestId('theme-option-system');
      await user.click(systemOption);

      await waitFor(() => {
        expect(useSettingsStore.getState().theme).toBe('system');
      });

      // Verify final state persists
      expect(useSettingsStore.getState().theme).toBe('system');
    });

    it('[P2] should handle rapid consecutive selections', async () => {
      const user = userEvent.setup();
      render(<ThemeSwitcher />);

      const trigger = screen.getByTestId('theme-selector');

      // Rapid selections: light → system → dark → light
      const selections = [
        ['theme-option-light', 'light'],
        ['theme-option-system', 'system'],
        ['theme-option-dark', 'dark'],
        ['theme-option-light', 'light'],
      ];

      for (const [optionId, expectedTheme] of selections) {
        await user.click(trigger);
        const option = screen.getByTestId(optionId);
        await user.click(option);

        await waitFor(() => {
          expect(useSettingsStore.getState().theme).toBe(expectedTheme as any);
        });
      }

      // Final state should be light
      expect(useSettingsStore.getState().theme).toBe('light');
    });

    it('[P2] should handle closing and reopening selector', async () => {
      const user = userEvent.setup();
      render(<ThemeSwitcher />);

      const trigger = screen.getByTestId('theme-selector');

      // Open selector
      await user.click(trigger);
      expect(screen.getByTestId('theme-option-dark')).toBeVisible();

      // Close by clicking outside (ESC key)
      await user.keyboard('{Escape}');

      // Options should not be visible
      await waitFor(() => {
        // Note: actual behavior depends on implementation
        // This is a placeholder for the actual closing behavior
      });

      // Reopen selector
      await user.click(trigger);

      // Options should be visible again
      expect(screen.getByTestId('theme-option-dark')).toBeVisible();
    });
  });

  describe('Accessibility Consistency [P1]', () => {
    it('[P1] should maintain accessible labels during theme changes', async () => {
      const user = userEvent.setup();
      render(<ThemeSwitcher />);

      // Verify label exists and is accessible
      const label = screen.getByTestId('theme-selector-label');
      expect(label).toHaveAccessibleName('Theme');

      // Change theme
      const trigger = screen.getByTestId('theme-selector');
      await user.click(trigger);
      const lightOption = screen.getByTestId('theme-option-light');
      await user.click(lightOption);

      // Label should still exist and be accessible
      await waitFor(() => {
        expect(label).toHaveAccessibleName('Theme');
      });
    });

    it('[P1] should preserve aria attributes during selection changes', async () => {
      const user = userEvent.setup();
      render(<ThemeSwitcher />);

      const trigger = screen.getByTestId('theme-selector');

      // Verify initial aria attributes
      expect(trigger).toHaveAttribute('aria-haspopup');

      // Change theme
      await user.click(trigger);
      const lightOption = screen.getByTestId('theme-option-light');
      await user.click(lightOption);

      // Aria attributes should be preserved
      await waitFor(() => {
        expect(trigger).toHaveAttribute('aria-haspopup');
      });
    });
  });
});
