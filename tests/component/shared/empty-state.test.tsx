/**
 * EmptyState Component Tests
 * Story 8.7: Error Handling & Empty States (AC-8.7.4)
 *
 * Tests for empty state component shown when no data is available.
 * These tests are in RED phase - component doesn't exist yet.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EmptyState } from '@/components/shared/empty-state';
import { Box } from 'lucide-react';

describe('EmptyState Component', () => {
  describe('Rendering (AC-8.7.4)', () => {
    it('renders empty state component', () => {
      render(<EmptyState title="No data yet" />);

      expect(screen.getByTestId('empty-state')).toBeInTheDocument();
    });

    it('renders title', () => {
      render(<EmptyState title="No training sessions yet" />);

      expect(screen.getByTestId('empty-state-title')).toHaveTextContent(
        'No training sessions yet'
      );
    });

    it('renders description when provided', () => {
      render(
        <EmptyState
          title="No data"
          description="Start your first training session to see your progress"
        />
      );

      expect(screen.getByTestId('empty-state-description')).toHaveTextContent(
        'Start your first training session to see your progress'
      );
    });

    it('does not render description when not provided', () => {
      render(<EmptyState title="No data" />);

      expect(screen.queryByTestId('empty-state-description')).not.toBeInTheDocument();
    });

    it('renders default icon when no icon prop provided', () => {
      render(<EmptyState title="No data" />);

      const emptyState = screen.getByTestId('empty-state');
      const icon = emptyState.querySelector('svg');
      expect(icon).toBeInTheDocument();
    });

    it('renders custom icon when icon prop provided', () => {
      const CustomIcon = () => <Box data-testid="custom-icon" />;

      render(<EmptyState title="No data" icon={<CustomIcon />} />);

      expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
    });

    it('uses Card component for layout', () => {
      render(<EmptyState title="No data" />);

      const emptyState = screen.getByTestId('empty-state');
      // Card is inside the container with border class
      const card = emptyState.querySelector('[class*="border"]');
      expect(card).toBeInTheDocument();
    });
  });

  describe('Call-to-Action Button (AC-8.7.4)', () => {
    it('renders CTA button when action prop provided with href', () => {
      render(
        <EmptyState
          title="No data"
          action={{ label: 'Start Training', href: '/train' }}
        />
      );

      const ctaButton = screen.getByTestId('empty-state-cta');
      expect(ctaButton).toBeInTheDocument();
      expect(ctaButton).toHaveTextContent('Start Training');
    });

    it('renders CTA button when action prop provided with onClick', () => {
      const onClick = vi.fn();

      render(
        <EmptyState title="No data" action={{ label: 'Take Action', onClick }} />
      );

      const ctaButton = screen.getByTestId('empty-state-cta');
      expect(ctaButton).toBeInTheDocument();
      expect(ctaButton).toHaveTextContent('Take Action');
    });

    it('does not render CTA button when action prop not provided', () => {
      render(<EmptyState title="No data" />);

      expect(screen.queryByTestId('empty-state-cta')).not.toBeInTheDocument();
    });

    it('CTA button with href renders as Link component', () => {
      render(
        <EmptyState
          title="No data"
          action={{ label: 'Start Training', href: '/train' }}
        />
      );

      const ctaButton = screen.getByTestId('empty-state-cta');
      // Link should have href attribute or be an anchor tag
      expect(ctaButton).toHaveAttribute('href', '/train');
    });

    it('CTA button with onClick calls onClick handler', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();

      render(
        <EmptyState title="No data" action={{ label: 'Click Me', onClick }} />
      );

      const ctaButton = screen.getByTestId('empty-state-cta');
      await user.click(ctaButton);

      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('CTA button with onClick is a button element', () => {
      const onClick = vi.fn();

      render(
        <EmptyState title="No data" action={{ label: 'Click Me', onClick }} />
      );

      const ctaButton = screen.getByTestId('empty-state-cta');
      expect(ctaButton.tagName).toBe('BUTTON');
    });

    it('CTA button is keyboard accessible with href', async () => {
      const user = userEvent.setup();

      render(
        <EmptyState
          title="No data"
          action={{ label: 'Start Training', href: '/train' }}
        />
      );

      const ctaButton = screen.getByTestId('empty-state-cta');

      // Tab to button
      await user.tab();
      expect(ctaButton).toHaveFocus();

      // Should be navigable via Enter key (Link behavior)
      await user.keyboard('{Enter}');
    });

    it('CTA button is keyboard accessible with onClick', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();

      render(
        <EmptyState title="No data" action={{ label: 'Click Me', onClick }} />
      );

      const ctaButton = screen.getByTestId('empty-state-cta');

      // Tab to button
      await user.tab();
      expect(ctaButton).toHaveFocus();

      // Press Enter
      await user.keyboard('{Enter}');
      expect(onClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('Visual Layout', () => {
    it('applies centered layout', () => {
      render(<EmptyState title="No data" />);

      const emptyState = screen.getByTestId('empty-state');
      // Container uses flex centering
      expect(emptyState).toHaveClass('flex', 'items-center', 'justify-center');
    });

    it('has max-width constraint for readability', () => {
      render(<EmptyState title="No data" />);

      const emptyState = screen.getByTestId('empty-state');
      // max-w is on the Card inside the container
      const card = emptyState.querySelector('[class*="max-w"]');
      expect(card).toBeInTheDocument();
    });

    it('has padding for content spacing', () => {
      render(<EmptyState title="No data" />);

      const emptyState = screen.getByTestId('empty-state');
      expect(emptyState.className).toMatch(/p-\d+/);
    });

    it('has vertical spacing between elements', () => {
      render(
        <EmptyState
          title="No data"
          description="Description text"
          action={{ label: 'Action', href: '/action' }}
        />
      );

      const emptyState = screen.getByTestId('empty-state');
      // space-y is on the CardContent inside the container
      const content = emptyState.querySelector('[class*="space-y"]');
      expect(content).toBeInTheDocument();
    });

    it('title has appropriate text size', () => {
      render(<EmptyState title="No data" />);

      const title = screen.getByTestId('empty-state-title');
      // text-xl or larger for prominence
      expect(title.className).toMatch(/text-(xl|2xl)/);
    });

    it('title has semibold font weight', () => {
      render(<EmptyState title="No data" />);

      const title = screen.getByTestId('empty-state-title');
      expect(title.className).toContain('font-semibold');
    });

    it('description has muted text color', () => {
      render(<EmptyState title="No data" description="Description text" />);

      const description = screen.getByTestId('empty-state-description');
      expect(description.className).toContain('text-muted-foreground');
    });

    it('icon is displayed above title', () => {
      render(<EmptyState title="No data" />);

      const iconContainer = screen.getByTestId('empty-state-icon');
      const title = screen.getByTestId('empty-state-title');

      // Both elements should exist
      expect(iconContainer).toBeInTheDocument();
      expect(title).toBeInTheDocument();

      // Icon container should come before title in DOM order
      const iconPosition = iconContainer.compareDocumentPosition(title);
      // If title comes after icon, this flag will be set
      expect(iconPosition & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('icon has aria-hidden attribute', () => {
      render(<EmptyState title="No data" />);

      const emptyState = screen.getByTestId('empty-state');
      const icon = emptyState.querySelector('svg');
      expect(icon).toHaveAttribute('aria-hidden', 'true');
    });

    it('title has appropriate heading level', () => {
      render(<EmptyState title="No data" />);

      const title = screen.getByTestId('empty-state-title');
      // Should be a heading element (h1-h6)
      expect(title.tagName).toMatch(/H[1-6]/);
    });

    it('CTA button has accessible label', () => {
      render(
        <EmptyState
          title="No data"
          action={{ label: 'Start Training', href: '/train' }}
        />
      );

      const ctaButton = screen.getByTestId('empty-state-cta');
      expect(ctaButton).toHaveAccessibleName('Start Training');
    });

    it('description is associated with title', () => {
      render(<EmptyState title="No data" description="Description text" />);

      // Description should be readable by screen readers
      const description = screen.getByTestId('empty-state-description');
      expect(description).toBeInTheDocument();
    });
  });

  describe('Responsive Design', () => {
    it('applies responsive spacing classes', () => {
      render(<EmptyState title="No data" />);

      const emptyState = screen.getByTestId('empty-state');
      // space-y is on the CardContent inside the container
      const content = emptyState.querySelector('[class*="space-y"]');
      expect(content).toBeInTheDocument();
    });

    it('has container with full width', () => {
      render(<EmptyState title="No data" />);

      const emptyState = screen.getByTestId('empty-state');
      expect(emptyState.className).toContain('w-full');
    });
  });

  describe('Content Variations', () => {
    it('renders dashboard empty state correctly', () => {
      render(
        <EmptyState
          title="No training sessions yet"
          description="Start your first training session to see your progress here"
          action={{ label: 'Start Training', href: '/train' }}
        />
      );

      expect(screen.getByTestId('empty-state-title')).toHaveTextContent(
        'No training sessions yet'
      );
      expect(screen.getByTestId('empty-state-description')).toHaveTextContent(
        'Start your first training session to see your progress here'
      );
      expect(screen.getByTestId('empty-state-cta')).toHaveTextContent('Start Training');
    });

    it('renders progress page empty state correctly', () => {
      render(
        <EmptyState
          title="No progress data yet"
          description="Complete training sessions to track your improvement over time"
          action={{ label: 'Start Training', href: '/train' }}
        />
      );

      expect(screen.getByTestId('empty-state-title')).toHaveTextContent(
        'No progress data yet'
      );
      expect(screen.getByTestId('empty-state-description')).toHaveTextContent(
        'Complete training sessions to track your improvement over time'
      );
    });

    it('renders achievements page empty state correctly', () => {
      const onClick = vi.fn();

      render(
        <EmptyState
          title="No achievements yet"
          description="Keep training to unlock achievements and show off your skills"
          action={{ label: 'View All Achievements', onClick }}
        />
      );

      expect(screen.getByTestId('empty-state-title')).toHaveTextContent(
        'No achievements yet'
      );
      expect(screen.getByTestId('empty-state-description')).toHaveTextContent(
        'Keep training to unlock achievements and show off your skills'
      );
    });
  });

  describe('Edge Cases', () => {
    it('handles very long title gracefully', () => {
      const longTitle =
        'This is a very long title that should still render properly without breaking the layout';

      render(<EmptyState title={longTitle} />);

      const title = screen.getByTestId('empty-state-title');
      expect(title).toHaveTextContent(longTitle);
    });

    it('handles very long description gracefully', () => {
      const longDescription =
        'This is a very long description that should wrap properly and not break the layout or overflow the container boundaries';

      render(<EmptyState title="No data" description={longDescription} />);

      const description = screen.getByTestId('empty-state-description');
      expect(description).toHaveTextContent(longDescription);
    });

    it('handles action with both href and onClick (href takes precedence)', () => {
      const onClick = vi.fn();

      render(
        <EmptyState
          title="No data"
          action={{ label: 'Action', href: '/action', onClick }}
        />
      );

      const ctaButton = screen.getByTestId('empty-state-cta');
      // Should render as Link with href
      expect(ctaButton).toHaveAttribute('href', '/action');
    });

    it('renders without crashing when only title provided', () => {
      render(<EmptyState title="Minimal empty state" />);

      expect(screen.getByTestId('empty-state')).toBeInTheDocument();
      expect(screen.getByTestId('empty-state-title')).toHaveTextContent(
        'Minimal empty state'
      );
    });
  });
});
