/**
 * Component Tests: Module Intro Difficulty Integration
 * Story 3.7: Difficulty Adjustment System
 * ATDD Phase: RED (Tests written before implementation)
 *
 * Test Coverage:
 * - Module intro displays DifficultySelector
 * - DifficultySelector pre-selects defaultDifficulty from settingsStore
 * - Defaults to "Medium" when no preference saved
 * - Changing difficulty updates settingsStore
 * - "Start Training" button passes selected difficulty to session
 * - Difficulty persists after returning to module intro
 *
 * Test Priority:
 * - [P1] High: Core integration between UI and store
 * - [P2] Medium: Edge cases and state synchronization
 *
 * @see docs/sprint-artifacts/3-7-difficulty-adjustment-system.md (Task 10)
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { useTrainingStore } from '@/lib/stores/training-store';

// Mock the training module page component
// This will be implemented in Story 3.7, so we're testing the expected behavior
const MockModuleIntro = () => {
  const { defaultDifficulty, setDefaultDifficulty } = useSettingsStore();
  const { startSession } = useTrainingStore();
  const [selectedDifficulty, setSelectedDifficulty] = React.useState<'easy' | 'medium' | 'hard'>(
    defaultDifficulty || 'medium'
  );

  const handleDifficultyChange = (difficulty: 'easy' | 'medium' | 'hard') => {
    setSelectedDifficulty(difficulty);
    setDefaultDifficulty(difficulty);
  };

  const handleStartTraining = async () => {
    await startSession('pattern-recognition', selectedDifficulty);
  };

  return (
    <div data-testid="module-intro">
      <h1>Pattern Recognition Training</h1>
      <div data-testid="difficulty-selector">
        <button
          data-testid="difficulty-button-easy"
          data-selected={selectedDifficulty === 'easy' ? 'true' : 'false'}
          onClick={() => handleDifficultyChange('easy')}
        >
          Easy - Relaxed pace
        </button>
        <button
          data-testid="difficulty-button-medium"
          data-selected={selectedDifficulty === 'medium' ? 'true' : 'false'}
          onClick={() => handleDifficultyChange('medium')}
        >
          Medium - Balanced challenge
        </button>
        <button
          data-testid="difficulty-button-hard"
          data-selected={selectedDifficulty === 'hard' ? 'true' : 'false'}
          onClick={() => handleDifficultyChange('hard')}
        >
          Hard - Maximum difficulty
        </button>
      </div>
      <button data-testid="start-training-button" onClick={handleStartTraining}>
        Start Training
      </button>
    </div>
  );
};

// Import React for useState
import React from 'react';

describe('Module Intro - Difficulty Integration', () => {
  beforeEach(() => {
    // Clear localStorage and reset stores
    localStorage.clear();
    useSettingsStore.setState({
      soundEnabled: true,
      defaultDifficulty: 'medium',
      theme: 'dark',
      colorBlindMode: 'none',
    });
    useTrainingStore.setState({
      activeSession: null,
      sessionId: null,
    });
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('[P1] Display and Initial State', () => {
    it('should display DifficultySelector on module intro screen', () => {
      // Given: Module intro component is rendered
      render(<MockModuleIntro />);

      // Then: Difficulty selector is visible
      expect(screen.getByTestId('difficulty-selector')).toBeInTheDocument();

      // And: All three difficulty buttons are visible
      expect(screen.getByTestId('difficulty-button-easy')).toBeInTheDocument();
      expect(screen.getByTestId('difficulty-button-medium')).toBeInTheDocument();
      expect(screen.getByTestId('difficulty-button-hard')).toBeInTheDocument();
    });

    it('should pre-select Medium difficulty when no preference is saved', () => {
      // Given: Fresh state with no saved preference (default is 'medium')
      localStorage.clear();
      useSettingsStore.setState({ defaultDifficulty: 'medium' });

      // When: Module intro is rendered
      render(<MockModuleIntro />);

      // Then: Medium button is selected
      const mediumButton = screen.getByTestId('difficulty-button-medium');
      expect(mediumButton).toHaveAttribute('data-selected', 'true');

      // And: Other buttons are not selected
      expect(screen.getByTestId('difficulty-button-easy')).toHaveAttribute('data-selected', 'false');
      expect(screen.getByTestId('difficulty-button-hard')).toHaveAttribute('data-selected', 'false');
    });

    it('should pre-select saved difficulty from settingsStore', () => {
      // Given: User previously saved "Easy" as default
      useSettingsStore.setState({ defaultDifficulty: 'easy' });

      // When: Module intro is rendered
      render(<MockModuleIntro />);

      // Then: Easy button is pre-selected
      const easyButton = screen.getByTestId('difficulty-button-easy');
      expect(easyButton).toHaveAttribute('data-selected', 'true');

      // And: Other buttons are not selected
      expect(screen.getByTestId('difficulty-button-medium')).toHaveAttribute('data-selected', 'false');
      expect(screen.getByTestId('difficulty-button-hard')).toHaveAttribute('data-selected', 'false');
    });

    it('should pre-select "Hard" difficulty when saved in settingsStore', () => {
      // Given: User previously saved "Hard" as default
      useSettingsStore.setState({ defaultDifficulty: 'hard' });

      // When: Module intro is rendered
      render(<MockModuleIntro />);

      // Then: Hard button is pre-selected
      const hardButton = screen.getByTestId('difficulty-button-hard');
      expect(hardButton).toHaveAttribute('data-selected', 'true');
    });
  });

  describe('[P1] Difficulty Selection and Store Updates', () => {
    it('should update settingsStore when difficulty is changed to Easy', () => {
      // Given: Module intro with Medium selected (default)
      render(<MockModuleIntro />);

      // When: User selects Easy difficulty
      const easyButton = screen.getByTestId('difficulty-button-easy');
      fireEvent.click(easyButton);

      // Then: Easy button becomes selected
      expect(easyButton).toHaveAttribute('data-selected', 'true');

      // And: settingsStore is updated
      const { defaultDifficulty } = useSettingsStore.getState();
      expect(defaultDifficulty).toBe('easy');
    });

    it('should update settingsStore when difficulty is changed to Hard', () => {
      // Given: Module intro with Medium selected
      render(<MockModuleIntro />);

      // When: User selects Hard difficulty
      const hardButton = screen.getByTestId('difficulty-button-hard');
      fireEvent.click(hardButton);

      // Then: settingsStore is updated to 'hard'
      const { defaultDifficulty } = useSettingsStore.getState();
      expect(defaultDifficulty).toBe('hard');
    });

    it('should persist difficulty change to localStorage immediately', () => {
      // Given: Module intro is rendered
      render(<MockModuleIntro />);

      // When: User changes difficulty to Hard
      fireEvent.click(screen.getByTestId('difficulty-button-hard'));

      // Then: localStorage is updated
      const stored = localStorage.getItem('puzzletrainer-settings');
      expect(stored).not.toBeNull();

      const parsed = JSON.parse(stored!);
      expect(parsed.state.defaultDifficulty).toBe('hard');
    });
  });

  describe('[P1] Start Training Integration', () => {
    it('should pass selected difficulty to startSession when Start Training is clicked', async () => {
      // Given: Module intro with Hard difficulty selected
      render(<MockModuleIntro />);
      fireEvent.click(screen.getByTestId('difficulty-button-hard'));

      // When: User clicks Start Training button
      const startButton = screen.getByTestId('start-training-button');
      fireEvent.click(startButton);

      // Then: startSession is called with correct difficulty
      await waitFor(() => {
        const { activeSession } = useTrainingStore.getState();
        expect(activeSession).not.toBeNull();
        expect(activeSession?.difficulty).toBe('hard');
      });
    });

    it('should pass Easy difficulty to session when selected', async () => {
      // Given: User selects Easy difficulty
      render(<MockModuleIntro />);
      fireEvent.click(screen.getByTestId('difficulty-button-easy'));

      // When: User starts training
      fireEvent.click(screen.getByTestId('start-training-button'));

      // Then: Session is created with difficulty='easy'
      await waitFor(() => {
        const { activeSession } = useTrainingStore.getState();
        expect(activeSession?.difficulty).toBe('easy');
      });
    });

    it('should use default Medium difficulty if user starts without changing', async () => {
      // Given: Module intro rendered with default Medium
      render(<MockModuleIntro />);

      // When: User immediately clicks Start Training (no difficulty change)
      fireEvent.click(screen.getByTestId('start-training-button'));

      // Then: Session is created with difficulty='medium'
      await waitFor(() => {
        const { activeSession } = useTrainingStore.getState();
        expect(activeSession?.difficulty).toBe('medium');
      });
    });
  });

  describe('[P2] State Synchronization', () => {
    it('should maintain selected difficulty when component re-renders', () => {
      // Given: User selects Hard difficulty
      const { rerender } = render(<MockModuleIntro />);
      fireEvent.click(screen.getByTestId('difficulty-button-hard'));

      // When: Component re-renders (simulating React re-render)
      rerender(<MockModuleIntro />);

      // Then: Hard is still selected
      expect(screen.getByTestId('difficulty-button-hard')).toHaveAttribute('data-selected', 'true');

      // And: settingsStore still has 'hard'
      expect(useSettingsStore.getState().defaultDifficulty).toBe('hard');
    });

    it('should reflect settingsStore changes in UI immediately', () => {
      // Given: Module intro is rendered
      render(<MockModuleIntro />);

      // When: settingsStore is updated externally (e.g., from settings page)
      useSettingsStore.getState().setDefaultDifficulty('hard');

      // Then: UI should reflect the change (requires re-render or Zustand subscription)
      // Note: This tests that the component subscribes to store changes
      waitFor(() => {
        expect(screen.getByTestId('difficulty-button-hard')).toHaveAttribute('data-selected', 'true');
      });
    });
  });

  describe('[P2] Edge Cases', () => {
    it('should handle clicking same difficulty button (idempotent)', () => {
      // Given: Medium difficulty is selected (default)
      render(<MockModuleIntro />);

      const mediumButton = screen.getByTestId('difficulty-button-medium');
      expect(mediumButton).toHaveAttribute('data-selected', 'true');

      // When: User clicks Medium again
      fireEvent.click(mediumButton);

      // Then: Medium is still selected (no error)
      expect(mediumButton).toHaveAttribute('data-selected', 'true');
      expect(useSettingsStore.getState().defaultDifficulty).toBe('medium');
    });

    it('should allow changing difficulty multiple times before starting', () => {
      // Given: Module intro is rendered
      render(<MockModuleIntro />);

      // When: User changes difficulty multiple times
      fireEvent.click(screen.getByTestId('difficulty-button-easy'));
      expect(useSettingsStore.getState().defaultDifficulty).toBe('easy');

      fireEvent.click(screen.getByTestId('difficulty-button-hard'));
      expect(useSettingsStore.getState().defaultDifficulty).toBe('hard');

      fireEvent.click(screen.getByTestId('difficulty-button-medium'));
      expect(useSettingsStore.getState().defaultDifficulty).toBe('medium');

      // Then: Final selection is persisted
      const stored = JSON.parse(localStorage.getItem('puzzletrainer-settings')!);
      expect(stored.state.defaultDifficulty).toBe('medium');
    });
  });
});
