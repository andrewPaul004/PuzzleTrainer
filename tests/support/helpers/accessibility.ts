/**
 * Accessibility Testing Helpers
 * Provides utilities for WCAG compliance testing
 */

import { Page } from '@playwright/test';

/**
 * Helper: calculateContrastRatio
 * Calculates WCAG contrast ratio between two colors
 * @param foreground - Foreground color (text)
 * @param background - Background color
 * @returns Contrast ratio (1-21)
 */
export const calculateContrastRatio = (foreground: string, background: string): number => {
  const getLuminance = (color: string): number => {
    // Convert hex to RGB
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16) / 255;
    const g = parseInt(hex.substr(2, 2), 16) / 255;
    const b = parseInt(hex.substr(4, 2), 16) / 255;

    // Calculate relative luminance
    const rsRGB = r <= 0.03928 ? r / 12.92 : Math.pow((r + 0.055) / 1.055, 2.4);
    const gsRGB = g <= 0.03928 ? g / 12.92 : Math.pow((g + 0.055) / 1.055, 2.4);
    const bsRGB = b <= 0.03928 ? b / 12.92 : Math.pow((b + 0.055) / 1.055, 2.4);

    return 0.2126 * rsRGB + 0.7152 * gsRGB + 0.0722 * bsRGB;
  };

  const l1 = getLuminance(foreground);
  const l2 = getLuminance(background);

  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);

  return (lighter + 0.05) / (darker + 0.05);
};

/**
 * Helper: meetsWCAG_AA
 * Checks if contrast ratio meets WCAG AA requirements
 * @param ratio - Contrast ratio
 * @param isLargeText - Whether text is large (18pt+ or 14pt+ bold)
 * @returns True if meets WCAG AA
 */
export const meetsWCAG_AA = (ratio: number, isLargeText: boolean = false): boolean => {
  return isLargeText ? ratio >= 3.0 : ratio >= 4.5;
};

/**
 * Helper: meetsWCAG_AAA
 * Checks if contrast ratio meets WCAG AAA requirements
 * @param ratio - Contrast ratio
 * @param isLargeText - Whether text is large (18pt+ or 14pt+ bold)
 * @returns True if meets WCAG AAA
 */
export const meetsWCAG_AAA = (ratio: number, isLargeText: boolean = false): boolean => {
  return isLargeText ? ratio >= 4.5 : ratio >= 7.0;
};

/**
 * Helper: checkKeyboardNavigation
 * Verifies element can be focused via keyboard
 * @param page - Playwright page
 * @param selector - Element selector
 * @returns True if element is focusable
 */
export const checkKeyboardNavigation = async (page: Page, selector: string): Promise<boolean> => {
  const element = page.locator(selector);

  // Check if element exists
  const count = await element.count();
  if (count === 0) return false;

  // Try to focus element
  await element.focus();

  // Check if element is focused
  const isFocused = await element.evaluate((el) => el === document.activeElement);

  return isFocused;
};

/**
 * Helper: checkARIALabel
 * Verifies element has proper ARIA labeling
 * @param page - Playwright page
 * @param selector - Element selector
 * @returns ARIA label or null if not present
 */
export const checkARIALabel = async (page: Page, selector: string): Promise<string | null> => {
  const element = page.locator(selector);

  // Check aria-label
  const ariaLabel = await element.getAttribute('aria-label');
  if (ariaLabel) return ariaLabel;

  // Check aria-labelledby
  const ariaLabelledBy = await element.getAttribute('aria-labelledby');
  if (ariaLabelledBy) {
    const labelElement = page.locator(`#${ariaLabelledBy}`);
    return await labelElement.textContent();
  }

  // Check associated label element
  const id = await element.getAttribute('id');
  if (id) {
    const labelElement = page.locator(`label[for="${id}"]`);
    const count = await labelElement.count();
    if (count > 0) {
      return await labelElement.textContent();
    }
  }

  return null;
};

/**
 * Helper: getElementColorProperties
 * Extracts color and background-color from element
 * @param page - Playwright page
 * @param selector - Element selector
 * @returns Object with color and backgroundColor
 */
export const getElementColorProperties = async (
  page: Page,
  selector: string
): Promise<{ color: string; backgroundColor: string }> => {
  return await page.locator(selector).evaluate((el) => {
    const styles = window.getComputedStyle(el);
    return {
      color: styles.color,
      backgroundColor: styles.backgroundColor,
    };
  });
};
