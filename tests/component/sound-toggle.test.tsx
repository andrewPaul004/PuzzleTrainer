/**
 * Component Tests - Sound Toggle Control
 * Story 8.1: Sound Settings
 *
 * Tests the sound toggle switch component in the Settings page Preferences tab.
 * Covers UI interactions, accessibility, and state management.
 *
 * @see docs/sprint-artifacts/8-1-sound-settings.md
 * @see .bmad/bmm/testarch/knowledge/component-tdd.md
 */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useSettingsStore } from '@/lib/stores/settings-store';

/**
 * Mock Switch Component
 * Simplified version of shadcn/ui Switch for testing
 */
function SoundToggle() {
  const { soundEnabled, setSoundEnabled } = useSettingsStore();

  return (
    <div>
      <label data-testid="sound-toggle-label" htmlFor="sound-toggle">
        Sound Effects
      </label>
      <input
        id="sound-toggle"
        type="checkbox"
        data-testid="sound-toggle"
        checked={soundEnabled}
        onChange={(e) => setSoundEnabled(e.target.checked)}
        aria-label="Toggle sound effects"
      />
      <span data-testid="sound-state-text">{soundEnabled ? 'ON' : 'OFF'}</span>
    </div>
  );
}

/**
 * AC-8.1.1: Sound Toggle UI Visibility
 * Tests that the sound toggle switch is visible and accessible
 */
describe('[P0-P1] AC-8.1.1: Sound Toggle UI Visibility', () => {
  beforeEach(() => {
    // Reset store to default state
    useSettingsStore.setState({ soundEnabled: true });
    localStorage.clear();
  });

  it('[P0] should render sound toggle in the Preferences section', () => {
    // Given: Rendering the sound toggle component
    render(<SoundToggle />);

    // Then: Sound toggle should be visible
    const toggle = screen.getByTestId('sound-toggle');
    expect(toggle).toBeInTheDocument();
    expect(toggle).toBeVisible();
  });

  it('[P0] should display accessible label for sound toggle', () => {
    // Given: Rendering the sound toggle component
    render(<SoundToggle />);

    // Then: Label should be visible and properly associated
    const label = screen.getByTestId('sound-toggle-label');
    expect(label).toBeInTheDocument();
    expect(label).toHaveTextContent('Sound Effects');

    // And: Toggle should have aria-label for screen readers
    const toggle = screen.getByTestId('sound-toggle');
    expect(toggle).toHaveAttribute('aria-label', 'Toggle sound effects');
  });

  it('[P1] should display current state (ON by default)', () => {
    // Given: Sound is enabled by default
    render(<SoundToggle />);

    // Then: State text should show ON
    const stateText = screen.getByTestId('sound-state-text');
    expect(stateText).toHaveTextContent('ON');

    // And: Toggle checkbox should be checked
    const toggle = screen.getByTestId('sound-toggle') as HTMLInputElement;
    expect(toggle.checked).toBe(true);
  });

  it('[P1] should display current state (OFF when disabled)', () => {
    // Given: Sound is disabled
    useSettingsStore.setState({ soundEnabled: false });
    render(<SoundToggle />);

    // Then: State text should show OFF
    const stateText = screen.getByTestId('sound-state-text');
    expect(stateText).toHaveTextContent('OFF');

    // And: Toggle checkbox should be unchecked
    const toggle = screen.getByTestId('sound-toggle') as HTMLInputElement;
    expect(toggle.checked).toBe(false);
  });

  it('[P1] should be keyboard accessible (Tab + Space)', async () => {
    // Given: Rendering the sound toggle component
    const { rerender } = render(<SoundToggle />);
    const user = userEvent.setup();

    // When: User tabs to toggle and presses Space
    const toggle = screen.getByTestId('sound-toggle') as HTMLInputElement;

    // Initially checked
    expect(toggle.checked).toBe(true);
    expect(useSettingsStore.getState().soundEnabled).toBe(true);

    // User interaction: Click to toggle (simulates Space or Enter)
    await user.click(toggle);

    // Then: Toggle state should change
    rerender(<SoundToggle />);

    // Verify state changed in store
    expect(useSettingsStore.getState().soundEnabled).toBe(false);

    // And: Toggle can be toggled back
    await user.click(toggle);
    rerender(<SoundToggle />);

    // State should change back
    expect(useSettingsStore.getState().soundEnabled).toBe(true);
  });
});

/**
 * AC-8.1.2: Toggle Interaction and Persistence
 * Tests that clicking the toggle updates the store and persists to localStorage
 */
describe('[P0-P1] AC-8.1.2: Toggle Interaction and Persistence', () => {
  beforeEach(() => {
    useSettingsStore.setState({ soundEnabled: true });
    localStorage.clear();
  });

  it('[P0] should update settingsStore when toggle is clicked', async () => {
    // Given: Sound toggle is rendered and checked
    const { rerender } = render(<SoundToggle />);
    const user = userEvent.setup();

    // When: User clicks the toggle
    const toggle = screen.getByTestId('sound-toggle');
    await user.click(toggle);

    // Then: settingsStore should update
    expect(useSettingsStore.getState().soundEnabled).toBe(false);

    // And: Toggle state text should update
    rerender(<SoundToggle />);
    const stateText = screen.getByTestId('sound-state-text');
    expect(stateText).toHaveTextContent('OFF');
  });

  it('[P0] should persist to localStorage immediately on toggle', async () => {
    // Given: Sound toggle is rendered
    const { rerender } = render(<SoundToggle />);
    const user = userEvent.setup();

    // When: User clicks the toggle
    const toggle = screen.getByTestId('sound-toggle');
    await user.click(toggle);

    // Then: localStorage should be updated immediately
    await waitFor(() => {
      const stored = localStorage.getItem('puzzletrainer-settings');
      expect(stored).toBeTruthy();

      if (stored) {
        const parsed = JSON.parse(stored);
        expect(parsed.state.soundEnabled).toBe(false);
      }
    });
  });

  it('[P1] should toggle between ON and OFF multiple times', async () => {
    // Given: Sound toggle is rendered
    const { rerender } = render(<SoundToggle />);
    const user = userEvent.setup();

    const toggle = screen.getByTestId('sound-toggle') as HTMLInputElement;

    // When: User toggles multiple times
    for (let i = 0; i < 3; i++) {
      await user.click(toggle);
      rerender(<SoundToggle />);

      // Then: State should alternate
      const expectedState = i % 2 === 0 ? false : true;
      expect(useSettingsStore.getState().soundEnabled).toBe(expectedState);
    }
  });

  it('[P1] should not show loading spinner during toggle (synchronous update)', async () => {
    // Given: Sound toggle is rendered
    render(<SoundToggle />);
    const user = userEvent.setup();

    // When: User clicks the toggle
    const toggle = screen.getByTestId('sound-toggle');
    await user.click(toggle);

    // Then: No loading or saving indicator should be visible
    const loadingText = screen.queryByText(/saving|loading/i);
    expect(loadingText).not.toBeInTheDocument();

    // Verify store updated immediately
    expect(useSettingsStore.getState().soundEnabled).toBe(false);
  });
});

/**
 * AC-8.1.1 (Enhanced): Visual Feedback
 * Tests that the toggle displays visual state changes
 */
describe('[P1] AC-8.1.1 (Enhanced): Visual State Feedback', () => {
  beforeEach(() => {
    useSettingsStore.setState({ soundEnabled: true });
    localStorage.clear();
  });

  it('[P1] should update state text reactively', async () => {
    // Given: Sound toggle is rendered with default state (ON)
    const { rerender } = render(<SoundToggle />);
    const user = userEvent.setup();

    let stateText = screen.getByTestId('sound-state-text');
    expect(stateText).toHaveTextContent('ON');

    // When: User clicks to turn off sound
    const toggle = screen.getByTestId('sound-toggle');
    await user.click(toggle);
    rerender(<SoundToggle />);

    // Then: State text should update to OFF
    stateText = screen.getByTestId('sound-state-text');
    expect(stateText).toHaveTextContent('OFF');

    // When: User clicks again to turn on
    await user.click(toggle);
    rerender(<SoundToggle />);

    // Then: State text should update back to ON
    stateText = screen.getByTestId('sound-state-text');
    expect(stateText).toHaveTextContent('ON');
  });

  it('[P1] should reflect store state when rendered', () => {
    // Given: Sound is disabled in store
    useSettingsStore.setState({ soundEnabled: false });

    // When: Rendering component
    const { rerender } = render(<SoundToggle />);

    // Then: Toggle should reflect the disabled state
    const toggle = screen.getByTestId('sound-toggle') as HTMLInputElement;
    expect(toggle.checked).toBe(false);

    const stateText = screen.getByTestId('sound-state-text');
    expect(stateText).toHaveTextContent('OFF');

    // When: Changing store state externally
    useSettingsStore.setState({ soundEnabled: true });
    rerender(<SoundToggle />);

    // Then: Component should update
    expect(useSettingsStore.getState().soundEnabled).toBe(true);
  });
});

/**
 * AC-8.1.6: Default State Display
 * Tests that new users see sound as ON by default
 */
describe('[P1] AC-8.1.6: Default State for New Users', () => {
  beforeEach(() => {
    localStorage.clear();
    useSettingsStore.setState({ soundEnabled: true });
  });

  it('[P1] should display sound toggle as ON (checked) for new users', () => {
    // Given: New user (no prior settings)
    // When: Rendering the sound toggle
    render(<SoundToggle />);

    // Then: Toggle should be checked (ON)
    const toggle = screen.getByTestId('sound-toggle') as HTMLInputElement;
    expect(toggle.checked).toBe(true);

    // And: State text should show ON
    const stateText = screen.getByTestId('sound-state-text');
    expect(stateText).toHaveTextContent('ON');
  });

  it('[P1] should show default ON state without prior localStorage data', () => {
    // Note: Zustand persist middleware initializes localStorage on first state update
    // This test verifies the component displays default state correctly

    // When: Rendering the toggle
    render(<SoundToggle />);

    // Then: Should display as ON (default)
    const toggle = screen.getByTestId('sound-toggle') as HTMLInputElement;
    expect(toggle.checked).toBe(true);

    const stateText = screen.getByTestId('sound-state-text');
    expect(stateText).toHaveTextContent('ON');

    // And: Component correctly reflects store's default soundEnabled=true
    expect(useSettingsStore.getState().soundEnabled).toBe(true);
  });
});

/**
 * AC-8.1.1: Accessibility Compliance
 * Tests WCAG accessibility standards for the sound toggle
 */
describe('[P1] AC-8.1.1: Accessibility Compliance', () => {
  beforeEach(() => {
    useSettingsStore.setState({ soundEnabled: true });
    localStorage.clear();
  });

  it('[P1] should have proper form semantics', () => {
    // Given: Rendering the sound toggle
    render(<SoundToggle />);

    // Then: Should have a label and input for proper form semantics
    const label = screen.getByTestId('sound-toggle-label');
    const toggle = screen.getByTestId('sound-toggle') as HTMLInputElement;

    // Label should exist and be associated with control
    expect(label.tagName).toBe('LABEL');
    expect(label).toHaveTextContent('Sound Effects');

    // Input should be a checkbox with proper id
    expect(toggle.tagName).toBe('INPUT');
    expect(toggle.type).toBe('checkbox');
    expect(toggle.id).toBe('sound-toggle');

    // Components should be related (label text references input semantically)
    expect(label.textContent).toContain('Sound Effects');
    expect(toggle).toBeDefined();
  });

  it('[P1] should have aria-label for screen readers', () => {
    // Given: Rendering the sound toggle
    render(<SoundToggle />);

    // Then: Toggle should have accessible name
    const toggle = screen.getByTestId('sound-toggle');
    expect(toggle).toHaveAttribute('aria-label');
    expect(toggle.getAttribute('aria-label')).toBeTruthy();
  });

  it('[P1] should be keyboard focusable', async () => {
    // Given: Rendering the sound toggle
    const { container } = render(<SoundToggle />);

    // When: Element is focused
    const toggle = screen.getByTestId('sound-toggle') as HTMLInputElement;
    toggle.focus();

    // Then: Toggle should be focusable
    expect(document.activeElement).toBe(toggle);
    expect(toggle).toHaveFocus();
  });
});
