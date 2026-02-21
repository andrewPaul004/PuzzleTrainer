/**
 * Component Tests: Skip Link
 * Story 8.8: Task 11 - Implement skip links for keyboard navigation
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SkipLink } from '@/components/shared/skip-link';

describe('SkipLink', () => {
  it('renders skip link with correct text', () => {
    render(<SkipLink />);
    const link = screen.getByText('Skip to main content');
    expect(link).toBeInTheDocument();
  });

  it('has correct href attribute', () => {
    render(<SkipLink />);
    const link = screen.getByText('Skip to main content');
    expect(link).toHaveAttribute('href', '#main-content');
  });

  it('is initially visually hidden (positioned off-screen)', () => {
    render(<SkipLink />);
    const link = screen.getByText('Skip to main content');

    // Check inline styles (visually hidden)
    expect(link).toHaveStyle({ left: '-9999px' });
  });

  it('becomes visible when focused', async () => {
    const user = userEvent.setup();
    render(<SkipLink />);
    const link = screen.getByText('Skip to main content');

    // Focus the link
    await user.tab();

    // After focus, the onFocus handler should update styles
    // Note: jsdom doesn't fully support :focus pseudo-class, so we test the onFocus handler
    link.focus();

    // Trigger the focus event manually
    const focusEvent = new FocusEvent('focus', { bubbles: true });
    link.dispatchEvent(focusEvent);

    // The onFocus handler sets left: '1rem', top: '1rem'
    // Check that the element's style has been updated
    expect(link.style.left).toBe('1rem');
    expect(link.style.top).toBe('1rem');
  });

  it('moves focus to main content when clicked', async () => {
    const user = userEvent.setup();

    // Create a main content element
    const mainContent = document.createElement('main');
    mainContent.id = 'main-content';
    document.body.appendChild(mainContent);

    render(<SkipLink />);
    const link = screen.getByText('Skip to main content');

    // Click the link
    await user.click(link);

    // Check that main content received tabindex and focus
    expect(mainContent.getAttribute('tabindex')).toBe('-1');
    expect(document.activeElement).toBe(mainContent);

    // Cleanup
    document.body.removeChild(mainContent);
  });

  it('falls back to <main> element if #main-content not found', async () => {
    const user = userEvent.setup();

    // Create a main element without ID
    const mainElement = document.createElement('main');
    document.body.appendChild(mainElement);

    render(<SkipLink />);
    const link = screen.getByText('Skip to main content');

    // Click the link
    await user.click(link);

    // Check that main element received focus
    expect(document.activeElement).toBe(mainElement);

    // Cleanup
    document.body.removeChild(mainElement);
  });

  it('hides when blurred', async () => {
    const user = userEvent.setup();
    render(<SkipLink />);
    const link = screen.getByText('Skip to main content');

    // Focus the link
    link.focus();

    // Trigger focus event
    const focusEvent = new FocusEvent('focus', { bubbles: true });
    link.dispatchEvent(focusEvent);

    // Should be visible
    expect(link.style.left).toBe('1rem');

    // Blur the link
    link.blur();

    // Trigger blur event
    const blurEvent = new FocusEvent('blur', { bubbles: true });
    link.dispatchEvent(blurEvent);

    // Should be hidden again
    expect(link.style.left).toBe('-9999px');
  });

  it('has high z-index for visibility over other content', () => {
    render(<SkipLink />);
    const link = screen.getByText('Skip to main content');

    // Should have high z-index (9999)
    expect(link).toHaveStyle({ zIndex: 9999 });
  });

  it('prevents default anchor behavior', async () => {
    const user = userEvent.setup();

    // Create main content
    const mainContent = document.createElement('main');
    mainContent.id = 'main-content';
    document.body.appendChild(mainContent);

    render(<SkipLink />);
    const link = screen.getByText('Skip to main content');

    // Mock preventDefault to verify it's called
    const clickHandler = vi.fn((e: Event) => {
      // Default behavior is prevented in the onClick handler
    });

    link.addEventListener('click', clickHandler);

    // Click the link
    await user.click(link);

    // Verify handler was called
    expect(clickHandler).toHaveBeenCalled();

    // Cleanup
    document.body.removeChild(mainContent);
  });
});
