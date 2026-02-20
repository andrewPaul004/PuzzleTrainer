/**
 * Component Tests: ColorBlindSelector
 * Story 8.4: Color Blindness Accessibility
 * Tests color blindness mode selector component
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ColorBlindSelector } from '@/components/settings/color-blind-selector';
import { useSettingsStore } from '@/lib/stores/settings-store';

describe('ColorBlindSelector Component', () => {
  beforeEach(() => {
    // Reset store to default state before each test
    useSettingsStore.setState({ colorBlindMode: 'none' });
  });

  describe('Rendering', () => {
    it('should render the color vision accessibility section', () => {
      render(<ColorBlindSelector />);

      expect(screen.getByText(/Color Vision Accessibility/i)).toBeInTheDocument();
      expect(screen.getByText(/Adjust colors for color blindness/i)).toBeInTheDocument();
    });

    it('should render all four mode options', () => {
      render(<ColorBlindSelector />);

      // Click to open the select dropdown
      const trigger = screen.getByRole('combobox');
      userEvent.click(trigger);

      // Check all four options exist
      expect(screen.getByText('None')).toBeInTheDocument();
      expect(screen.getByText('Deuteranopia')).toBeInTheDocument();
      expect(screen.getByText('Protanopia')).toBeInTheDocument();
      expect(screen.getByText('Tritanopia')).toBeInTheDocument();
    });

    it('should display descriptions for each mode', async () => {
      render(<ColorBlindSelector />);

      const trigger = screen.getByRole('combobox');
      await userEvent.click(trigger);

      // Check descriptions
      expect(screen.getByText(/Normal vision/i)).toBeInTheDocument();
      expect(screen.getByText(/green-weak/i)).toBeInTheDocument();
      expect(screen.getByText(/red-weak/i)).toBeInTheDocument();
      expect(screen.getByText(/Blue-yellow/i)).toBeInTheDocument();
    });

    it('should render Eye icon when mode is none', () => {
      render(<ColorBlindSelector />);

      // EyeOff icon should be present for 'none' mode
      const icon = screen.getByTestId('color-blind-icon');
      expect(icon).toBeInTheDocument();
    });

    it('should render Eye icon when mode is active', () => {
      useSettingsStore.setState({ colorBlindMode: 'deuteranopia' });
      render(<ColorBlindSelector />);

      const icon = screen.getByTestId('color-blind-icon');
      expect(icon).toBeInTheDocument();
    });
  });

  describe('Mode Selection', () => {
    it('should display current mode from store', () => {
      useSettingsStore.setState({ colorBlindMode: 'deuteranopia' });
      render(<ColorBlindSelector />);

      const trigger = screen.getByRole('combobox');
      expect(trigger).toHaveTextContent('Deuteranopia');
    });

    it('should call setColorBlindMode when selecting a mode', async () => {
      const user = userEvent.setup();
      render(<ColorBlindSelector />);

      const trigger = screen.getByRole('combobox');
      await user.click(trigger);

      const deutOption = screen.getByText('Deuteranopia');
      await user.click(deutOption);

      // Check store was updated
      expect(useSettingsStore.getState().colorBlindMode).toBe('deuteranopia');
    });

    it('should update display when mode changes', async () => {
      const user = userEvent.setup();
      render(<ColorBlindSelector />);

      // Initially 'None'
      let trigger = screen.getByRole('combobox');
      expect(trigger).toHaveTextContent('None');

      // Change to Tritanopia
      await user.click(trigger);
      const tritOption = screen.getByText('Tritanopia');
      await user.click(tritOption);

      // Should now display Tritanopia
      trigger = screen.getByRole('combobox');
      expect(trigger).toHaveTextContent('Tritanopia');
    });
  });

  describe('Active Mode Badge', () => {
    it('should not show badge when mode is none', () => {
      useSettingsStore.setState({ colorBlindMode: 'none' });
      render(<ColorBlindSelector />);

      expect(screen.queryByText(/Mode Active/i)).not.toBeInTheDocument();
    });

    it('should show badge when mode is deuteranopia', () => {
      useSettingsStore.setState({ colorBlindMode: 'deuteranopia' });
      render(<ColorBlindSelector />);

      expect(screen.getByText(/Deuteranopia Mode Active/i)).toBeInTheDocument();
    });

    it('should show badge when mode is protanopia', () => {
      useSettingsStore.setState({ colorBlindMode: 'protanopia' });
      render(<ColorBlindSelector />);

      expect(screen.getByText(/Protanopia Mode Active/i)).toBeInTheDocument();
    });

    it('should show badge when mode is tritanopia', () => {
      useSettingsStore.setState({ colorBlindMode: 'tritanopia' });
      render(<ColorBlindSelector />);

      expect(screen.getByText(/Tritanopia Mode Active/i)).toBeInTheDocument();
    });

    it('should update badge when mode changes', async () => {
      const user = userEvent.setup();
      useSettingsStore.setState({ colorBlindMode: 'none' });
      render(<ColorBlindSelector />);

      // Initially no badge
      expect(screen.queryByText(/Mode Active/i)).not.toBeInTheDocument();

      // Change to Deuteranopia
      const trigger = screen.getByRole('combobox');
      await user.click(trigger);
      const deutOption = screen.getByText('Deuteranopia');
      await user.click(deutOption);

      // Badge should now appear
      expect(screen.getByText(/Deuteranopia Mode Active/i)).toBeInTheDocument();
    });
  });

  describe('Keyboard Accessibility', () => {
    it('should be keyboard accessible via Tab', () => {
      render(<ColorBlindSelector />);

      const trigger = screen.getByRole('combobox');

      // Should be focusable
      trigger.focus();
      expect(trigger).toHaveFocus();
    });

    it('should open dropdown with Enter key', async () => {
      const user = userEvent.setup();
      render(<ColorBlindSelector />);

      const trigger = screen.getByRole('combobox');
      trigger.focus();

      await user.keyboard('{Enter}');

      // Dropdown should be open (options visible)
      expect(screen.getByText('Deuteranopia')).toBeVisible();
    });

    it('should navigate options with Arrow keys', async () => {
      const user = userEvent.setup();
      render(<ColorBlindSelector />);

      const trigger = screen.getByRole('combobox');
      await user.click(trigger);

      // Use Arrow Down to navigate
      await user.keyboard('{ArrowDown}');
      await user.keyboard('{Enter}');

      // Should have selected the next option after None (Deuteranopia)
      expect(useSettingsStore.getState().colorBlindMode).toBe('deuteranopia');
    });
  });

  describe('Data Attributes', () => {
    it('should have test-id for E2E testing', () => {
      render(<ColorBlindSelector />);

      expect(screen.getByTestId('color-blind-selector')).toBeInTheDocument();
    });

    it('should have test-id on trigger button', () => {
      render(<ColorBlindSelector />);

      expect(screen.getByTestId('color-blind-selector-trigger')).toBeInTheDocument();
    });
  });
});
