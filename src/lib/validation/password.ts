/**
 * Password Validation Utility
 * Story 2.2: Sign Up Flow
 *
 * Validates password strength and provides visual feedback
 */

/**
 * Password strength levels
 */
export type PasswordStrength = 'weak' | 'medium' | 'strong';

/**
 * Password validation rules
 */
export const PASSWORD_RULES = {
  MIN_LENGTH: 8,
  MEDIUM_LENGTH: 12,
  STRONG_LENGTH: 12,
} as const;

/**
 * Validates password meets minimum requirements
 *
 * @param password - Password to validate
 * @returns true if password meets minimum 8 characters, false otherwise
 *
 * @example
 * ```ts
 * validatePassword('short') // => false
 * validatePassword('longpassword123') // => true
 * ```
 */
export function validatePassword(password: string): boolean {
  if (!password || typeof password !== 'string') {
    return false;
  }

  return password.length >= PASSWORD_RULES.MIN_LENGTH;
}

/**
 * Calculates password strength based on length and complexity
 *
 * Strength criteria:
 * - Weak: < 8 characters
 * - Medium: 8-11 characters
 * - Strong: 12+ characters with uppercase, lowercase, number, and special character
 *
 * @param password - Password to evaluate
 * @returns Password strength level
 *
 * @example
 * ```ts
 * getPasswordStrength('short') // => 'weak'
 * getPasswordStrength('password123') // => 'medium'
 * getPasswordStrength('SecureP@ss123') // => 'strong'
 * ```
 */
export function getPasswordStrength(password: string): PasswordStrength {
  if (!password || password.length < PASSWORD_RULES.MIN_LENGTH) {
    return 'weak';
  }

  if (password.length < PASSWORD_RULES.MEDIUM_LENGTH) {
    return 'medium';
  }

  // Check for complexity requirements
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  const complexityScore = [hasUpperCase, hasLowerCase, hasNumber, hasSpecial].filter(Boolean).length;

  // Strong requires ALL 4 complexity types
  return complexityScore === 4 ? 'strong' : 'medium';
}

/**
 * Gets a user-friendly error message for invalid password
 *
 * @param password - Password that failed validation
 * @returns Error message string
 *
 * @example
 * ```ts
 * getPasswordError('') // => 'Password is required'
 * getPasswordError('short') // => 'Password must be at least 8 characters'
 * ```
 */
export function getPasswordError(password: string): string {
  if (!password || password.trim() === '') {
    return 'Password is required';
  }

  if (password.length < PASSWORD_RULES.MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_RULES.MIN_LENGTH} characters`;
  }

  return '';
}

/**
 * Gets color class for password strength indicator
 *
 * @param strength - Password strength level
 * @returns Tailwind color class
 *
 * @example
 * ```ts
 * getStrengthColor('weak') // => 'bg-red-500'
 * getStrengthColor('medium') // => 'bg-yellow-500'
 * getStrengthColor('strong') // => 'bg-green-500'
 * ```
 */
export function getStrengthColor(strength: PasswordStrength): string {
  const colors = {
    weak: 'bg-red-500',
    medium: 'bg-yellow-500',
    strong: 'bg-green-500',
  };

  return colors[strength];
}

/**
 * Gets label text for password strength
 *
 * @param strength - Password strength level
 * @returns Human-readable strength label
 *
 * @example
 * ```ts
 * getStrengthLabel('weak') // => 'Weak'
 * getStrengthLabel('strong') // => 'Strong'
 * ```
 */
export function getStrengthLabel(strength: PasswordStrength): string {
  const labels = {
    weak: 'Weak',
    medium: 'Medium',
    strong: 'Strong',
  };

  return labels[strength];
}
