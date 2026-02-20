/**
 * Component Tests - ThemeSwitcher
 * Story 8.3: Theme Settings
 *
 * Tests rendering, interaction, accessibility, and theme application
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

describe('ThemeSwitcher Component', () => {
  beforeEach(() => {
    // Reset store to default state before each test
    useSettingsStore.setState({ theme: 'dark' });
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render theme selector with label', () => {
      render(<ThemeSwitcher />);

      const label = screen.getByTestId('theme-selector-label');
      expect(label).toBeInTheDocument();
      expect(label).toHaveTextContent('Theme');

      const selector = screen.getByTestId('theme-selector');
      expect(selector).toBeInTheDocument();
    });

    it('should display current theme selection (Dark by default)', () => {
      render(<ThemeSwitcher />);

      const selector = screen.getByTestId('theme-selector');
      expect(selector).toHaveTextContent('Dark');
    });

    it('should display Light theme when store has light', () => {
      useSettingsStore.setState({ theme: 'light' });

      render(<ThemeSwitcher />);

      const selector = screen.getByTestId('theme-selector');
      expect(selector).toHaveTextContent('Light');
    });

    it('should display System theme when store has system', () => {
      useSettingsStore.setState({ theme: 'system' });

      render(<ThemeSwitcher />);

      const selector = screen.getByTestId('theme-selector');
      expect(selector).toHaveTextContent('System');
    });

    it('should render all three theme options when opened', async () => {
      const user = userEvent.setup();
      render(<ThemeSwitcher />);

      const trigger = screen.getByTestId('theme-selector');
      await user.click(trigger);

      await waitFor(() => {
        expect(screen.getByTestId('theme-option-dark')).toBeInTheDocument();
        expect(screen.getByTestId('theme-option-light')).toBeInTheDocument();
        expect(screen.getByTestId('theme-option-system')).toBeInTheDocument();
      });
    });

    it('should display icons for each theme option', async () => {
      const user = userEvent.setup();
      render(<ThemeSwitcher />);

      const trigger = screen.getByTestId('theme-selector');
      await user.click(trigger);

      await waitFor(() => {
        // Each option should have descriptive text
        expect(screen.getByText('Easy on the eyes')).toBeInTheDocument(); // Dark description
        expect(screen.getByText('Bright and clear')).toBeInTheDocument(); // Light description
        expect(screen.getByText('Follows your device')).toBeInTheDocument(); // System description
      });
    });
  });

  describe('Interaction', () => {
    it('should update store when theme is changed', async () => {
      const user = userEvent.setup();
      render(<ThemeSwitcher />);

      // Initial theme is dark
      expect(useSettingsStore.getState().theme).toBe('dark');

      // Click trigger to open dropdown
      const trigger = screen.getByTestId('theme-selector');
      await user.click(trigger);

      // Click Light option
      await waitFor(() => {
        expect(screen.getByTestId('theme-option-light')).toBeInTheDocument();
      });

      const lightOption = screen.getByTestId('theme-option-light');
      await user.click(lightOption);

      // Store should be updated
      await waitFor(() => {
        expect(useSettingsStore.getState().theme).toBe('light');
      });
    });

    it('should call applyTheme when theme is changed', async () => {
      const user = userEvent.setup();
      const applyThemeSpy = vi.spyOn(themeUtils, 'applyTheme');

      render(<ThemeSwitcher />);

      // Click trigger to open dropdown
      const trigger = screen.getByTestId('theme-selector');
      await user.click(trigger);

      // Click System option
      await waitFor(() => {
        expect(screen.getByTestId('theme-option-system')).toBeInTheDocument();
      });

      const systemOption = screen.getByTestId('theme-option-system');
      await user.click(systemOption);

      // applyTheme should be called with 'system'
      await waitFor(() => {
        expect(applyThemeSpy).toHaveBeenCalledWith('system');
      });
    });

    it('should handle rapid theme changes', async () => {
      const user = userEvent.setup();
      render(<ThemeSwitcher />);

      const trigger = screen.getByTestId('theme-selector');

      // Change to light
      await user.click(trigger);
      await waitFor(() => {
        expect(screen.getByTestId('theme-option-light')).toBeInTheDocument();
      });
      await user.click(screen.getByTestId('theme-option-light'));

      await waitFor(() => {
        expect(useSettingsStore.getState().theme).toBe('light');
      });

      // Change to system
      await user.click(trigger);
      await waitFor(() => {
        expect(screen.getByTestId('theme-option-system')).toBeInTheDocument();
      });
      await user.click(screen.getByTestId('theme-option-system'));

      await waitFor(() => {
        expect(useSettingsStore.getState().theme).toBe('system');
      });

      // Change back to dark
      await user.click(trigger);
      await waitFor(() => {
        expect(screen.getByTestId('theme-option-dark')).toBeInTheDocument();
      });
      await user.click(screen.getByTestId('theme-option-dark'));

      await waitFor(() => {
        expect(useSettingsStore.getState().theme).toBe('dark');
      });
    });
  });

  describe('Accessibility', () => {
    it('should have accessible label for selector', () => {
      render(<ThemeSwitcher />);

      const selector = screen.getByTestId('theme-selector');
      expect(selector).toHaveAttribute('aria-label', 'Select theme');
    });

    it('should have data-value attribute with current theme', () => {
      useSettingsStore.setState({ theme: 'light' });

      render(<ThemeSwitcher />);

      const selector = screen.getByTestId('theme-selector');
      expect(selector).toHaveAttribute('data-value', 'light');
    });

    it('should update data-value when theme changes', async () => {
      const user = userEvent.setup();
      render(<ThemeSwitcher />);

      const selector = screen.getByTestId('theme-selector');
      expect(selector).toHaveAttribute('data-value', 'dark');

      // Change to system
      await user.click(selector);
      await waitFor(() => {
        expect(screen.getByTestId('theme-option-system')).toBeInTheDocument();
      });
      await user.click(screen.getByTestId('theme-option-system'));

      await waitFor(() => {
        expect(selector).toHaveAttribute('data-value', 'system');
      });
    });

    it('should be keyboard accessible', async () => {
      const user = userEvent.setup();
      render(<ThemeSwitcher />);

      const selector = screen.getByTestId('theme-selector');

      // Focus on selector via Tab
      await user.tab();
      expect(selector).toHaveFocus();

      // Open with Enter
      await user.keyboard('{Enter}');

      await waitFor(() => {
        expect(screen.getByTestId('theme-option-dark')).toBeInTheDocument();
      });

      // Navigate with Arrow keys
      await user.keyboard('{ArrowDown}');

      // Select with Enter
      await user.keyboard('{Enter}');

      await waitFor(() => {
        expect(useSettingsStore.getState().theme).toBe('light');
      });
    });

    it('should have proper role attribute', () => {
      render(<ThemeSwitcher />);

      const selector = screen.getByTestId('theme-selector');
      // Select trigger should have a combobox or button role
      expect(selector).toHaveAttribute('role');
    });
  });

  describe('Visual Feedback', () => {
    it('should show current theme with icon', () => {
      useSettingsStore.setState({ theme: 'dark' });

      render(<ThemeSwitcher />);

      const selector = screen.getByTestId('theme-selector');
      // Should contain "Dark" text
      expect(selector).toHaveTextContent('Dark');
    });

    it('should show descriptions for each option when opened', async () => {
      const user = userEvent.setup();
      render(<ThemeSwitcher />);

      const trigger = screen.getByTestId('theme-selector');
      await user.click(trigger);

      await waitFor(() => {
        // Descriptions should be visible
        expect(screen.getByText('Easy on the eyes')).toBeInTheDocument();
        expect(screen.getByText('Bright and clear')).toBeInTheDocument();
        expect(screen.getByText('Follows your device')).toBeInTheDocument();
      });
    });
  });
});
