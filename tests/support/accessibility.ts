/**
 * Accessibility Testing Utilities
 *
 * Provides helper functions for automated accessibility testing using axe-core and Playwright.
 * Supports WCAG 2.1 AA compliance checking and detailed violation reporting.
 */

import { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * Accessibility scan result
 */
export interface AccessibilityScanResult {
  violations: Array<{
    id: string;
    impact?: string | null;
    description: string;
    help: string;
    helpUrl: string;
    nodes: Array<{
      html: string;
      target: string[];
      failureSummary?: string;
    }>;
  }>;
  passes: number;
  incomplete: number;
}

/**
 * Run axe-core accessibility scan on a page
 *
 * @param page - Playwright page object
 * @param options - Optional configuration for the scan
 * @returns Accessibility scan results with violations, passes, and incomplete checks
 *
 * @example
 * const results = await checkAccessibility(page);
 * expect(results.violations).toHaveLength(0);
 */
export async function checkAccessibility(
  page: Page,
  options: {
    /**
     * Array of rule IDs to disable (e.g., ['color-contrast'] for tests where contrast can't be measured)
     */
    disableRules?: string[];
    /**
     * WCAG level to test against (default: 'wcag2aa')
     */
    wcagLevel?: 'wcag2a' | 'wcag2aa' | 'wcag21aa' | 'wcag22aa';
    /**
     * Include incomplete checks in the result (default: false)
     */
    includeIncomplete?: boolean;
  } = {}
): Promise<AccessibilityScanResult> {
  const {
    disableRules = [],
    wcagLevel = 'wcag21aa',
    includeIncomplete = false,
  } = options;

  // Build axe scan with configuration
  const builder = new AxeBuilder({ page })
    .withTags([wcagLevel]);

  // Disable specified rules
  if (disableRules.length > 0) {
    builder.disableRules(disableRules);
  }

  // Run the scan
  const results = await builder.analyze();

  return {
    violations: results.violations.map(v => ({
      id: v.id,
      impact: v.impact ?? null,
      description: v.description,
      help: v.help,
      helpUrl: v.helpUrl,
      nodes: v.nodes.map(n => ({
        html: n.html,
        target: Array.isArray(n.target) ? n.target.map(String) : [String(n.target)],
        failureSummary: n.failureSummary,
      })),
    })),
    passes: results.passes.length,
    incomplete: includeIncomplete ? results.incomplete.length : 0,
  };
}

/**
 * Format accessibility violations for test output
 *
 * @param result - Accessibility scan result
 * @returns Formatted string describing violations
 */
export function formatViolations(result: AccessibilityScanResult): string {
  if (result.violations.length === 0) {
    return '✓ No accessibility violations found';
  }

  const lines: string[] = [
    `✗ Found ${result.violations.length} accessibility violation(s):`,
    '',
  ];

  result.violations.forEach((violation, index) => {
    lines.push(`${index + 1}. ${violation.help} (${violation.id})`);
    lines.push(`   Impact: ${violation.impact || 'unknown'}`);
    lines.push(`   Description: ${violation.description}`);
    lines.push(`   Help: ${violation.helpUrl}`);
    lines.push(`   Affected elements: ${violation.nodes.length}`);

    violation.nodes.slice(0, 3).forEach((node, nodeIndex) => {
      lines.push(`   ${nodeIndex + 1}) ${node.target.join(' > ')}`);
      lines.push(`      HTML: ${node.html.substring(0, 100)}${node.html.length > 100 ? '...' : ''}`);
      if (node.failureSummary) {
        lines.push(`      Issue: ${node.failureSummary}`);
      }
    });

    if (violation.nodes.length > 3) {
      lines.push(`   ... and ${violation.nodes.length - 3} more element(s)`);
    }

    lines.push('');
  });

  return lines.join('\n');
}

/**
 * Check if page has keyboard trap (can't escape with Tab)
 *
 * @param page - Playwright page object
 * @param maxTabPresses - Maximum number of Tab key presses before declaring trap (default: 50)
 * @returns True if keyboard trap detected, false otherwise
 */
export async function detectKeyboardTrap(page: Page, maxTabPresses: number = 50): Promise<boolean> {
  const focusedElements = new Set<string>();

  for (let i = 0; i < maxTabPresses; i++) {
    await page.keyboard.press('Tab');
    await page.waitForTimeout(50);

    const focusedElement = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el) return null;

      // Create a unique identifier for the element
      const tagName = el.tagName.toLowerCase();
      const id = el.id ? `#${el.id}` : '';
      const classes = el.className ? `.${el.className.split(' ').join('.')}` : '';
      return `${tagName}${id}${classes}`;
    });

    if (focusedElement) {
      if (focusedElements.has(focusedElement)) {
        // We've focused this element before - potential trap
        // Give it a few more attempts to escape
        const escapeAttempts = 5;
        let escaped = false;

        for (let j = 0; j < escapeAttempts; j++) {
          await page.keyboard.press('Tab');
          await page.waitForTimeout(50);
          const newFocusedElement = await page.evaluate(() => {
            const el = document.activeElement;
            if (!el) return null;
            const tagName = el.tagName.toLowerCase();
            const id = el.id ? `#${el.id}` : '';
            const classes = el.className ? `.${el.className.split(' ').join('.')}` : '';
            return `${tagName}${id}${classes}`;
          });

          if (newFocusedElement !== focusedElement) {
            escaped = true;
            break;
          }
        }

        if (!escaped) {
          return true; // Keyboard trap detected
        }
      }

      focusedElements.add(focusedElement);
    }
  }

  return false; // No trap detected
}

/**
 * Check if focus indicators are visible on interactive elements
 *
 * @param page - Playwright page object
 * @param selector - CSS selector for interactive elements to check (default: 'a, button, input, select, textarea')
 * @returns Array of elements with invisible or insufficient focus indicators
 */
export async function checkFocusIndicators(
  page: Page,
  selector: string = 'a, button, input, select, textarea'
): Promise<Array<{ element: string; issue: string }>> {
  const issues = await page.evaluate((sel) => {
    const elements = document.querySelectorAll(sel);
    const problems: Array<{ element: string; issue: string }> = [];

    elements.forEach((el) => {
      if (!(el instanceof HTMLElement)) return;

      // Focus the element
      el.focus();

      // Get computed styles
      const styles = window.getComputedStyle(el);
      const outlineWidth = styles.outlineWidth;
      const outlineStyle = styles.outlineStyle;
      const outlineColor = styles.outlineColor;

      // Check if outline is visible
      const hasVisibleOutline =
        outlineStyle !== 'none' &&
        outlineWidth !== '0px' &&
        outlineColor !== 'rgba(0, 0, 0, 0)' &&
        outlineColor !== 'transparent';

      if (!hasVisibleOutline) {
        const tagName = el.tagName.toLowerCase();
        const id = el.id ? `#${el.id}` : '';
        const classes = el.className ? `.${el.className.split(' ').join('.')}` : '';
        const elementDesc = `${tagName}${id}${classes}`;

        problems.push({
          element: elementDesc,
          issue: `No visible focus indicator (outline: ${outlineStyle} ${outlineWidth} ${outlineColor})`,
        });
      }
    });

    return problems;
  }, selector);

  return issues;
}

/**
 * Test reduced motion support by checking if animations are disabled
 *
 * @param page - Playwright page object
 * @returns True if reduced motion is properly respected, false otherwise
 */
export async function testReducedMotion(page: Page): Promise<boolean> {
  // Emulate prefers-reduced-motion: reduce
  await page.emulateMedia({ reducedMotion: 'reduce' });

  // Check if animations are disabled or minimal
  const animationStatus = await page.evaluate(() => {
    // Check for data-attribute that indicates reduced motion mode
    const hasReducedMotionIndicator = document.documentElement.getAttribute('data-reduced-motion') === 'true';

    // Check if Framer Motion animations are disabled
    const hasFramerMotionDisabled = document.querySelectorAll('[data-framer-motion-disabled]').length > 0;

    // Check if CSS animations are minimal
    const elements = document.querySelectorAll('*');
    let hasLongAnimations = false;

    elements.forEach((el) => {
      if (!(el instanceof HTMLElement)) return;
      const styles = window.getComputedStyle(el);
      const animationDuration = styles.animationDuration;
      const transitionDuration = styles.transitionDuration;

      // Parse duration (format: "1s" or "1000ms")
      const parseMS = (duration: string): number => {
        if (duration.endsWith('ms')) {
          return parseFloat(duration);
        } else if (duration.endsWith('s')) {
          return parseFloat(duration) * 1000;
        }
        return 0;
      };

      const animMS = parseMS(animationDuration);
      const transMS = parseMS(transitionDuration);

      // Animations > 200ms are considered "long" in reduced motion mode
      if (animMS > 200 || transMS > 200) {
        hasLongAnimations = true;
      }
    });

    return {
      hasReducedMotionIndicator,
      hasFramerMotionDisabled,
      hasLongAnimations,
    };
  });

  // Reduced motion is properly supported if:
  // - There's a reduced motion indicator OR Framer Motion is disabled
  // - AND there are no long animations
  return (
    (animationStatus.hasReducedMotionIndicator || animationStatus.hasFramerMotionDisabled) &&
    !animationStatus.hasLongAnimations
  );
}

/**
 * Get tab order of interactive elements on the page
 *
 * @param page - Playwright page object
 * @returns Array of element descriptions in tab order
 */
export async function getTabOrder(page: Page): Promise<string[]> {
  const tabOrder: string[] = [];

  // Focus first element
  await page.keyboard.press('Tab');

  // Tab through elements
  for (let i = 0; i < 100; i++) {
    const focusedElement = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;

      const tagName = el.tagName.toLowerCase();
      const id = el.id ? `#${el.id}` : '';
      const classes = el.className && typeof el.className === 'string'
        ? `.${el.className.split(' ').filter(c => c).slice(0, 2).join('.')}`
        : '';
      const text = el.textContent?.trim().substring(0, 30) || '';

      return `${tagName}${id}${classes}${text ? ` "${text}"` : ''}`;
    });

    if (!focusedElement) break;

    // Check if we've looped back to the beginning
    if (tabOrder.includes(focusedElement) && tabOrder.length > 5) {
      break;
    }

    tabOrder.push(focusedElement);
    await page.keyboard.press('Tab');
    await page.waitForTimeout(50);
  }

  return tabOrder;
}
