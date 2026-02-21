/**
 * Skip Link Component
 *
 * Provides a "Skip to main content" link for keyboard users.
 * The link is visually hidden until focused, following WCAG 2.1 guidelines.
 *
 * Usage: Add to root layout before main navigation
 *
 * @example
 * <SkipLink />
 * <nav>...</nav>
 * <main id="main-content">...</main>
 */

'use client';

export function SkipLink() {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();

    // Find the main content element
    const mainContent = document.querySelector('#main-content') || document.querySelector('main');

    if (mainContent) {
      // Move focus to main content
      mainContent.setAttribute('tabindex', '-1');
      (mainContent as HTMLElement).focus();

      // Remove tabindex after focus (so it's not in tab order)
      setTimeout(() => {
        mainContent.removeAttribute('tabindex');
      }, 1000);
    }
  };

  return (
    <a
      href="#main-content"
      onClick={handleClick}
      className="skip-link"
      style={{
        // Visually hidden until focused
        position: 'absolute',
        left: '-9999px',
        zIndex: 9999,
        padding: '1rem 1.5rem',
        backgroundColor: 'hsl(var(--primary))',
        color: 'hsl(var(--primary-foreground))',
        textDecoration: 'none',
        borderRadius: '0.375rem',
        fontWeight: 600,
        fontSize: '1rem',
        // Visible when focused
        ...(typeof window !== 'undefined' && {
          ':focus': {
            left: '1rem',
            top: '1rem',
          },
        }),
      }}
      onFocus={(e) => {
        // Make visible on focus
        e.currentTarget.style.left = '1rem';
        e.currentTarget.style.top = '1rem';
      }}
      onBlur={(e) => {
        // Hide on blur
        e.currentTarget.style.left = '-9999px';
        e.currentTarget.style.top = 'auto';
      }}
    >
      Skip to main content
    </a>
  );
}
