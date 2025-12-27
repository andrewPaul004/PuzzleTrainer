/**
 * Unit Tests - Email Validation
 *
 * Tests email format validation logic.
 * Pure functions, no external dependencies.
 *
 * @see src/lib/validation/email.ts (to be created)
 * @see docs/tests/atdd-checklist-2-2-sign-up-flow.md
 */

import { describe, it, expect } from 'vitest';
import { validateEmail } from '@/lib/validation/email';

describe('validateEmail', () => {
  /**
   * [P1] AC8: Email validation with valid email formats
   */
  it('should return true for valid email formats', () => {
    // Given: Valid email formats
    const validEmails = [
      'user@example.com',
      'test.user@example.com',
      'user+tag@example.com',
      'user@subdomain.example.com',
      'user123@example.co.uk',
      'first.last@example.org',
      'user_name@example.com',
      'user-name@example.com',
    ];

    // When/Then: All return true
    validEmails.forEach((email) => {
      expect(validateEmail(email)).toBe(true);
    });
  });

  /**
   * [P1] AC8: Email validation with invalid email formats
   */
  it('should return false for invalid email formats', () => {
    // Given: Invalid email formats
    const invalidEmails = [
      '',
      'not-an-email',
      'missing-at-sign.com',
      '@example.com',
      'user@',
      'user @example.com',     // Space before @
      'user@ example.com',     // Space after @
      'user..double@example.com', // Double dots (depending on strictness)
      'user@example',          // Missing TLD
      'user@.com',             // Missing domain
    ];

    // When/Then: All return false
    invalidEmails.forEach((email) => {
      expect(validateEmail(email)).toBe(false);
    });
  });

  /**
   * [P2] Email validation with subdomain
   */
  it('should accept emails with subdomains', () => {
    // Given: Email with subdomain
    const email = 'user@mail.example.com';

    // When: Email validated
    const isValid = validateEmail(email);

    // Then: Returns true
    expect(isValid).toBe(true);
  });

  /**
   * [P2] Email validation with plus addressing
   */
  it('should accept emails with plus addressing', () => {
    // Given: Email with plus tag
    const email = 'user+tag@example.com';

    // When: Email validated
    const isValid = validateEmail(email);

    // Then: Returns true
    expect(isValid).toBe(true);
  });

  /**
   * [P2] Email validation with dots in local part
   */
  it('should accept emails with dots in local part', () => {
    // Given: Email with dots
    const email = 'first.last@example.com';

    // When: Email validated
    const isValid = validateEmail(email);

    // Then: Returns true
    expect(isValid).toBe(true);
  });

  /**
   * [P2] Email validation with numbers
   */
  it('should accept emails with numbers', () => {
    // Given: Email with numbers
    const email = 'user123@example456.com';

    // When: Email validated
    const isValid = validateEmail(email);

    // Then: Returns true
    expect(isValid).toBe(true);
  });

  /**
   * [P2] Email validation rejects whitespace
   */
  it('should reject emails with whitespace', () => {
    // Given: Emails with whitespace
    const emailsWithWhitespace = [
      ' user@example.com',
      'user@example.com ',
      'user @example.com',
      'user@ example.com',
      'user@exa mple.com',
    ];

    // When/Then: All return false
    emailsWithWhitespace.forEach((email) => {
      expect(validateEmail(email)).toBe(false);
    });
  });

  /**
   * [P3] Email validation with multiple TLDs
   */
  it('should accept emails with multiple TLD levels', () => {
    // Given: Email with .co.uk TLD
    const email = 'user@example.co.uk';

    // When: Email validated
    const isValid = validateEmail(email);

    // Then: Returns true
    expect(isValid).toBe(true);
  });

  /**
   * [P3] Email validation rejects missing TLD
   */
  it('should reject emails without TLD', () => {
    // Given: Email without TLD
    const email = 'user@example';

    // When: Email validated
    const isValid = validateEmail(email);

    // Then: Returns false
    expect(isValid).toBe(false);
  });

  /**
   * [P3] Email validation rejects missing local part
   */
  it('should reject emails without local part', () => {
    // Given: Email without local part
    const email = '@example.com';

    // When: Email validated
    const isValid = validateEmail(email);

    // Then: Returns false
    expect(isValid).toBe(false);
  });
});
