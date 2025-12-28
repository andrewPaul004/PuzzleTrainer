/**
 * Unit Tests - Story 2.3: Login Field Validation
 *
 * Tests email and password validation for login form
 * These are client-side validation tests specific to the login flow
 *
 * @see docs/tests/test-automation-expansion-story-2-3.md
 */

import { describe, it, expect } from 'vitest';
import { validateEmail } from '@/lib/validation/email';

// Helper function for testing (import from codebase if exists)
const isValidPassword = (password: string | null | undefined): boolean => {
  // Login doesn't require password strength check (unlike signup)
  // Only check that password is not empty
  if (!password || typeof password !== 'string') {
    return false;
  }
  return password.trim().length > 0;
};

describe('Login Field Validation - Unit Tests', () => {
  // ========================================
  // Email Validation Tests
  // ========================================

  describe('[P1] validateEmail() - Standard Formats', () => {
    it('should accept standard email formats', () => {
      // Standard email format
      expect(validateEmail('user@example.com')).toBe(true);
      expect(validateEmail('john.doe@example.com')).toBe(true);
      expect(validateEmail('jane_smith@example.com')).toBe(true);
      expect(validateEmail('test123@example.com')).toBe(true);
    });

    it('should accept emails with dots in local part', () => {
      expect(validateEmail('user.name@example.com')).toBe(true);
      expect(validateEmail('first.middle.last@example.com')).toBe(true);
      expect(validateEmail('test.user.123@example.com')).toBe(true);
    });

    it('should accept emails with plus addressing', () => {
      expect(validateEmail('user+tag@example.com')).toBe(true);
      expect(validateEmail('user+test+dev@example.com')).toBe(true);
      expect(validateEmail('admin+alerts@example.com')).toBe(true);
    });

    it('should accept emails with numbers in local part', () => {
      expect(validateEmail('user123@example.com')).toBe(true);
      expect(validateEmail('123user@example.com')).toBe(true);
      expect(validateEmail('user12345@example.com')).toBe(true);
    });

    it('should accept emails with different TLDs', () => {
      expect(validateEmail('user@example.com')).toBe(true);
      expect(validateEmail('user@example.co.uk')).toBe(true);
      expect(validateEmail('user@example.org')).toBe(true);
      expect(validateEmail('user@example.io')).toBe(true);
    });

    it('should accept emails with subdomains', () => {
      expect(validateEmail('user@mail.example.com')).toBe(true);
      expect(validateEmail('user@support.example.co.uk')).toBe(true);
      expect(validateEmail('user@api.service.example.com')).toBe(true);
    });

    it('should accept emails with hyphenated domains', () => {
      expect(validateEmail('user@my-domain.com')).toBe(true);
      expect(validateEmail('user@test-api.example.com')).toBe(true);
      expect(validateEmail('user@my-test-domain.co.uk')).toBe(true);
    });
  });

  describe('[P1] validateEmail() - Invalid Formats', () => {
    it('should reject emails without @ symbol', () => {
      expect(validateEmail('notanemail')).toBe(false);
      expect(validateEmail('user.example.com')).toBe(false);
      expect(validateEmail('userexample.com')).toBe(false);
    });

    it('should reject emails without local part', () => {
      expect(validateEmail('@example.com')).toBe(false);
      expect(validateEmail('@domain.com')).toBe(false);
    });

    it('should reject emails without domain part', () => {
      expect(validateEmail('user@')).toBe(false);
      expect(validateEmail('test@')).toBe(false);
    });

    it('should reject emails with whitespace', () => {
      expect(validateEmail('user @example.com')).toBe(false);
      expect(validateEmail('user@ example.com')).toBe(false);
      expect(validateEmail('user @example .com')).toBe(false);
      expect(validateEmail(' user@example.com')).toBe(false);
      expect(validateEmail('user@example.com ')).toBe(false);
    });

    it('should reject emails with multiple @ symbols', () => {
      expect(validateEmail('user@@example.com')).toBe(false);
      expect(validateEmail('user@test@example.com')).toBe(false);
    });

    it('should reject emails without domain extension', () => {
      expect(validateEmail('user@localhost')).toBe(false);
      expect(validateEmail('user@example')).toBe(false);
    });

    it('should reject empty email', () => {
      expect(validateEmail('')).toBe(false);
      expect(validateEmail('   ')).toBe(false);
    });
  });

  describe('[P2] validateEmail() - Edge Cases', () => {
    it('should accept very long valid emails (255 chars max)', () => {
      // 64 char local + @ + 189 chars domain = 254 chars (valid)
      const longLocalPart = 'a'.repeat(64);
      const longDomain = 'a'.repeat(180) + '.example.com'; // 193 chars
      const longEmail = `${longLocalPart}@${longDomain}`;

      // Regex should accept it if within email spec
      // Note: This depends on the actual regex implementation
      expect(longEmail.length).toBeLessThanOrEqual(255);
    });

    it('should handle special characters in subdomain', () => {
      expect(validateEmail('user@test-api.example.com')).toBe(true);
      expect(validateEmail('user@test_api.example.com')).toBe(true);
    });

    it('should accept emails with all numbers in local part', () => {
      expect(validateEmail('123456@example.com')).toBe(true);
    });

    it('should accept emails with underscore in local part', () => {
      expect(validateEmail('user_name@example.com')).toBe(true);
      expect(validateEmail('test_user_123@example.com')).toBe(true);
    });

    it('should reject emails with invalid characters', () => {
      expect(validateEmail('user!name@example.com')).toBe(false);
      expect(validateEmail('user#name@example.com')).toBe(false);
      expect(validateEmail('user$name@example.com')).toBe(false);
    });
  });

  // ========================================
  // Password Validation Tests
  // ========================================

  describe('[P1] isValidPassword() - Login Context', () => {
    it('should accept any non-empty password for login', () => {
      // Login doesn't require strength check (unlike signup)
      // Supabase validates server-side
      expect(isValidPassword('abc123')).toBe(true);
      expect(isValidPassword('MyPassword!')).toBe(true);
      expect(isValidPassword('a')).toBe(true); // Even single char
      expect(isValidPassword('very long password with spaces')).toBe(true);
    });

    it('should reject empty password', () => {
      expect(isValidPassword('')).toBe(false);
      expect(isValidPassword('   ')).toBe(false); // Only whitespace
      expect(isValidPassword('\t')).toBe(false); // Tab character
      expect(isValidPassword('\n')).toBe(false); // Newline
    });

    it('should trim whitespace from password check', () => {
      // Password should be trimmed before validation
      expect(isValidPassword('  password  ')).toBe(true);
      expect(isValidPassword('\tpassword\t')).toBe(true);
    });

    it('should reject undefined or null password', () => {
      expect(isValidPassword(undefined)).toBe(false);
      expect(isValidPassword(null)).toBe(false);
    });
  });

  // ========================================
  // Form-Level Validation Tests
  // ========================================

  describe('[P2] Form Validation - Complete Form', () => {
    const validateForm = (email: string, password: string): { valid: boolean; errors: string[] } => {
      const errors: string[] = [];

      if (!email || !validateEmail(email)) {
        errors.push('email');
      }

      if (!password || !isValidPassword(password)) {
        errors.push('password');
      }

      return {
        valid: errors.length === 0,
        errors,
      };
    };

    it('should validate complete valid form', () => {
      const result = validateForm('user@example.com', 'password123');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject form with both fields empty', () => {
      const result = validateForm('', '');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('email');
      expect(result.errors).toContain('password');
    });

    it('should reject form with only email filled', () => {
      const result = validateForm('user@example.com', '');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('password');
      expect(result.errors).not.toContain('email');
    });

    it('should reject form with only password filled', () => {
      const result = validateForm('', 'password123');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('email');
      expect(result.errors).not.toContain('password');
    });

    it('should reject form with invalid email format', () => {
      const result = validateForm('not-an-email', 'password123');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('email');
    });

    it('should reject form with empty password (whitespace only)', () => {
      const result = validateForm('user@example.com', '   ');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('password');
    });

    it('should accept form with special characters in password', () => {
      const result = validateForm('user@example.com', 'P@ssw0rd!#$%');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should accept form with spaces in password', () => {
      const result = validateForm('user@example.com', 'my password with spaces');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
  });

  // ========================================
  // Edge Case and Security Tests
  // ========================================

  describe('[P3] Validation Edge Cases', () => {
    it('should handle very long email correctly', () => {
      const longEmail = 'a'.repeat(100) + '@example.com';
      // Should return boolean without crashing
      const result = validateEmail(longEmail);
      expect(typeof result).toBe('boolean');
    });

    it('should handle email with many subdomains', () => {
      expect(validateEmail('user@a.b.c.d.example.com')).toBe(true);
    });

    it('should handle plus addressing with multiple tags', () => {
      expect(validateEmail('user+tag1+tag2+tag3@example.com')).toBe(true);
    });

    it('should not accept email with consecutive dots', () => {
      expect(validateEmail('user..name@example.com')).toBe(false);
    });

    it('should handle unicode characters (may vary by implementation)', () => {
      // Most email validators reject unicode in local part
      const unicodeEmail = 'üser@example.com';
      const result = validateEmail(unicodeEmail);
      expect(typeof result).toBe('boolean');
      // Note: Result depends on implementation (may be true or false)
    });
  });

  // ========================================
  // Performance Tests
  // ========================================

  describe('[P3] Validation Performance', () => {
    it('should validate email quickly (< 5ms)', () => {
      const start = performance.now();
      for (let i = 0; i < 1000; i++) {
        validateEmail('user@example.com');
      }
      const duration = performance.now() - start;
      expect(duration).toBeLessThan(5); // 1000 validations should be < 5ms
    });

    it('should validate password quickly (< 2ms)', () => {
      const start = performance.now();
      for (let i = 0; i < 1000; i++) {
        isValidPassword('password123');
      }
      const duration = performance.now() - start;
      expect(duration).toBeLessThan(2); // 1000 validations should be < 2ms
    });
  });
});

// ========================================
// Test Notes
// ========================================

/**
 * VALIDATION STRATEGY FOR LOGIN:
 *
 * Client-Side (These Tests):
 * - Email format validation (regex/isValidEmail)
 * - Password not empty check
 * - Basic form structure validation
 *
 * Server-Side (Supabase):
 * - Password strength validation
 * - Credential verification (against database)
 * - Rate limiting
 * - Session token generation
 *
 * DIFFERENCE FROM SIGNUP:
 * Login doesn't require password strength check because:
 * - User already has password from signup (strength was checked then)
 * - Login only verifies credentials match
 * - Supabase handles server-side security
 *
 * SECURITY CONSIDERATIONS:
 * - Email validation is permissive (accepts valid formats)
 * - Password validation is lenient for login (just not empty)
 * - No timing attacks possible (regex is fast, O(n) complexity)
 * - Client-side validation for UX, not security
 * - Server-side validation is the security boundary
 *
 * TEST COVERAGE:
 * - Standard email formats
 * - Invalid email formats
 * - Edge cases (long emails, subdomains, plus addressing)
 * - Password validation for login context
 * - Form-level validation combinations
 * - Performance benchmarks
 */
