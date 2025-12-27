/**
 * Unit Tests - Password Validation
 *
 * Tests password strength calculation logic.
 * Pure functions, no external dependencies.
 *
 * @see src/lib/validation/password.ts (to be created)
 * @see docs/tests/atdd-checklist-2-2-sign-up-flow.md
 */

import { describe, it, expect } from 'vitest';
import { getPasswordStrength } from '@/lib/validation/password';

describe('getPasswordStrength', () => {
  /**
   * [P1] AC7: Password strength - weak
   *
   * Passwords with less than 8 characters are always weak
   */
  it('should return "weak" for passwords less than 8 characters', () => {
    // Given: Passwords with less than 8 characters
    const weakPasswords = [
      '',
      'a',
      'abc',
      'Test1!',
      '1234567',
    ];

    // When/Then: All return "weak"
    weakPasswords.forEach((password) => {
      expect(getPasswordStrength(password)).toBe('weak');
    });
  });

  /**
   * [P1] AC7: Password strength - medium
   *
   * Passwords with 8-11 characters are medium strength
   */
  it('should return "medium" for passwords with 8-11 characters', () => {
    // Given: Passwords with 8-11 characters
    const mediumPasswords = [
      'abcdefgh',        // 8 chars
      'Password1',       // 9 chars
      'Test123456',      // 11 chars
      'Medium12',        // 8 chars with numbers
    ];

    // When/Then: All return "medium"
    mediumPasswords.forEach((password) => {
      expect(getPasswordStrength(password)).toBe('medium');
    });
  });

  /**
   * [P1] AC7: Password strength - strong
   *
   * Passwords with 12+ characters and complexity (uppercase, lowercase, number, special)
   * are strong
   */
  it('should return "strong" for passwords with 12+ chars and complexity', () => {
    // Given: Passwords with 12+ chars and complexity
    const strongPasswords = [
      'Strong123!@#',          // 12 chars, all complexity
      'MyP@ssw0rd2024',        // 14 chars, all complexity
      'SecurePass123!',        // 15 chars, all complexity
      'Ab1!efghijkl',          // 12 chars, all complexity
    ];

    // When/Then: All return "strong"
    strongPasswords.forEach((password) => {
      expect(getPasswordStrength(password)).toBe('strong');
    });
  });

  /**
   * [P2] Password strength - edge case: 12+ chars but low complexity
   *
   * Even with 12+ characters, passwords lacking complexity should be medium
   */
  it('should return "medium" for 12+ char passwords without complexity', () => {
    // Given: 12+ char passwords but low complexity
    const mediumPasswords = [
      'alllowercase12', // No uppercase, no special
      'ALLUPPERCASE12', // No lowercase, no special
      'NoNumbers!@#$',  // No numbers
    ];

    // When/Then: Return "medium" (not strong due to lack of complexity)
    mediumPasswords.forEach((password) => {
      expect(getPasswordStrength(password)).toBe('medium');
    });
  });

  /**
   * [P2] Password strength - special characters check
   */
  it('should recognize special characters in complexity check', () => {
    // Given: Password with uppercase, lowercase, number, and special char
    const password = 'Test123!@#$%';

    // When: Password strength calculated
    const strength = getPasswordStrength(password);

    // Then: Returns "strong" (12 chars with full complexity)
    expect(strength).toBe('strong');
  });

  /**
   * [P2] Password strength - uppercase check
   */
  it('should check for uppercase letters in complexity', () => {
    // Given: Password without uppercase
    const noUppercase = 'test123!@#$%';

    // When: Password strength calculated
    const strength = getPasswordStrength(noUppercase);

    // Then: Returns "medium" (lacks uppercase)
    expect(strength).toBe('medium');
  });

  /**
   * [P2] Password strength - lowercase check
   */
  it('should check for lowercase letters in complexity', () => {
    // Given: Password without lowercase
    const noLowercase = 'TEST123!@#$%';

    // When: Password strength calculated
    const strength = getPasswordStrength(noLowercase);

    // Then: Returns "medium" (lacks lowercase)
    expect(strength).toBe('medium');
  });

  /**
   * [P2] Password strength - number check
   */
  it('should check for numbers in complexity', () => {
    // Given: Password without numbers
    const noNumbers = 'TestPass!@#$';

    // When: Password strength calculated
    const strength = getPasswordStrength(noNumbers);

    // Then: Returns "medium" (lacks numbers)
    expect(strength).toBe('medium');
  });

  /**
   * [P2] Password strength - exactly 8 characters boundary
   */
  it('should treat exactly 8 characters as medium strength', () => {
    // Given: Exactly 8 character password
    const password = 'Test1234';

    // When: Password strength calculated
    const strength = getPasswordStrength(password);

    // Then: Returns "medium"
    expect(strength).toBe('medium');
  });

  /**
   * [P2] Password strength - exactly 12 characters boundary with complexity
   */
  it('should treat exactly 12 characters with complexity as strong', () => {
    // Given: Exactly 12 character password with complexity
    const password = 'Test1234!@#$'.substring(0, 12); // "Test1234!@#$"

    // When: Password strength calculated
    const strength = getPasswordStrength(password);

    // Then: Returns "strong"
    expect(strength).toBe('strong');
  });
});
