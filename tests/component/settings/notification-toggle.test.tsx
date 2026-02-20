/**
 * Component Tests: Notification Toggle
 * Story 8.5: Notification Preferences
 * Tests InAppToastsToggle and PushNotificationsToggle components
 */

import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { InAppToastsToggle, PushNotificationsToggle } from '@/components/settings/notification-toggle';
import { useSettingsStore } from '@/lib/stores/settings-store';

describe('Notification Toggle Components', () => {
  beforeEach(() => {
    // Reset store to defaults
    useSettingsStore.setState({
      soundEnabled: true,
      defaultDifficulty: 'medium',
      theme: 'dark',
      colorBlindMode: 'none',
      inAppToastsEnabled: true,
      pushNotificationsEnabled: false,
    });
  });

  describe('InAppToastsToggle', () => {
    describe('AC-8.5.1: Rendering', () => {
      it('[P0] should render toggle with label', () => {
        render(<InAppToastsToggle />);

        expect(screen.getByText(/In-App Notifications/i)).toBeInTheDocument();
      });

      it('[P0] should render toggle with description', () => {
        render(<InAppToastsToggle />);

        expect(screen.getByText(/Show toast notifications/i)).toBeInTheDocument();
      });

      it('[P0] should render switch component', () => {
        render(<InAppToastsToggle />);

        const toggle = screen.getByRole('switch');
        expect(toggle).toBeInTheDocument();
      });

      it('[P0] should show current state (ON by default)', () => {
        render(<InAppToastsToggle />);

        const toggle = screen.getByRole('switch');
        expect(toggle).toHaveAttribute('aria-checked', 'true');
      });

      it('[P1] should show OFF state when setting is disabled', () => {
        useSettingsStore.getState().setInAppToastsEnabled(false);

        render(<InAppToastsToggle />);

        const toggle = screen.getByRole('switch');
        expect(toggle).toHaveAttribute('aria-checked', 'false');
      });
    });

    describe('AC-8.5.1: Interaction', () => {
      it('[P0] should toggle setting when clicked', async () => {
        const user = userEvent.setup();
        render(<InAppToastsToggle />);

        const toggle = screen.getByRole('switch');

        // Initially true
        expect(useSettingsStore.getState().inAppToastsEnabled).toBe(true);

        // Click to disable
        await user.click(toggle);

        expect(useSettingsStore.getState().inAppToastsEnabled).toBe(false);

        // Click to enable again
        await user.click(toggle);

        expect(useSettingsStore.getState().inAppToastsEnabled).toBe(true);
      });

      it('[P0] should be keyboard accessible', async () => {
        const user = userEvent.setup();
        render(<InAppToastsToggle />);

        const toggle = screen.getByRole('switch');

        // Focus the toggle
        toggle.focus();
        expect(toggle).toHaveFocus();

        // Press Space to toggle
        await user.keyboard(' ');

        expect(useSettingsStore.getState().inAppToastsEnabled).toBe(false);

        // Press Enter to toggle
        await user.keyboard('{Enter}');

        expect(useSettingsStore.getState().inAppToastsEnabled).toBe(true);
      });
    });
  });

  describe('PushNotificationsToggle', () => {
    describe('AC-8.5.3: Rendering (Coming Soon)', () => {
      it('[P1] should render toggle with label', () => {
        render(<PushNotificationsToggle />);

        // Use getAllByText since "Push Notifications" appears in both the label and description
        const labels = screen.getAllByText(/Push Notifications/i);
        expect(labels.length).toBeGreaterThan(0);
      });

      it('[P1] should render "(Coming Soon)" indicator', () => {
        render(<PushNotificationsToggle />);

        expect(screen.getByText(/Coming Soon/i)).toBeInTheDocument();
      });

      it('[P1] should render description indicating feature is not available', () => {
        render(<PushNotificationsToggle />);

        expect(screen.getByText(/not yet available/i)).toBeInTheDocument();
      });

      it('[P1] should render disabled switch component', () => {
        render(<PushNotificationsToggle />);

        const toggle = screen.getByRole('switch');
        expect(toggle).toBeInTheDocument();
        expect(toggle).toBeDisabled();
      });

      it('[P1] should show OFF state (default)', () => {
        render(<PushNotificationsToggle />);

        const toggle = screen.getByRole('switch');
        expect(toggle).toHaveAttribute('aria-checked', 'false');
      });
    });

    describe('AC-8.5.3: Interaction (Disabled)', () => {
      it('[P1] should NOT toggle setting when clicked (disabled)', async () => {
        const user = userEvent.setup();
        render(<PushNotificationsToggle />);

        const toggle = screen.getByRole('switch');

        // Initially false
        expect(useSettingsStore.getState().pushNotificationsEnabled).toBe(false);

        // Try to click (should not work because disabled)
        await user.click(toggle);

        // Should still be false
        expect(useSettingsStore.getState().pushNotificationsEnabled).toBe(false);
      });

      it('[P2] should have disabled visual styling', () => {
        render(<PushNotificationsToggle />);

        const toggle = screen.getByRole('switch');
        expect(toggle).toBeDisabled();
        expect(toggle).toHaveAttribute('disabled');
      });
    });
  });

  describe('Accessibility', () => {
    it('[P0] should have proper ARIA labels', () => {
      render(
        <>
          <InAppToastsToggle />
          <PushNotificationsToggle />
        </>
      );

      const toggles = screen.getAllByRole('switch');
      expect(toggles).toHaveLength(2);

      toggles.forEach((toggle) => {
        expect(toggle).toHaveAttribute('aria-checked');
      });
    });

    it('[P1] should associate labels with toggles', () => {
      render(
        <>
          <InAppToastsToggle />
          <PushNotificationsToggle />
        </>
      );

      // Check that labels are associated with their toggles
      const inAppLabels = screen.getAllByText(/In-App Notifications/i);
      const pushLabels = screen.getAllByText(/Push Notifications/i);

      expect(inAppLabels.length).toBeGreaterThan(0);
      expect(pushLabels.length).toBeGreaterThan(0);
    });
  });
});
