/**
 * Email Validation Utility
 * Story 2.2: Sign Up Flow
 *
 * Validates email addresses for signup and login forms
 */

/**
 * Email validation regex pattern
 * Standard email format: localpart@domain.tld
 * - No whitespace allowed anywhere
 * - Must have @ symbol
 * - Domain must have at least one dot (for TLD)
 * - No consecutive dots
 * - No dots at start or end of local/domain parts
 */
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

/**
 * Validates an email address format
 *
 * @param email - Email address to validate
 * @returns true if valid, false otherwise
 *
 * @example
 * ```ts
 * validateEmail('user@example.com') // => true
 * validateEmail('invalid-email') // => false
 * validateEmail('') // => false
 * validateEmail(' user@example.com') // => false (whitespace not allowed)
 * ```
 */
export function validateEmail(email: string): boolean {
  if (!email || typeof email !== 'string') {
    return false;
  }

  // Don't trim - whitespace should make it invalid
  // Check for any whitespace
  if (/\s/.test(email)) {
    return false;
  }

  // Check for consecutive dots
  if (/\.\./.test(email)) {
    return false;
  }

  // Must have at least one dot after @ for TLD
  const atIndex = email.indexOf('@');
  if (atIndex === -1 || email.indexOf('.', atIndex) === -1) {
    return false;
  }

  return EMAIL_REGEX.test(email);
}

/**
 * Gets a user-friendly error message for invalid email
 *
 * @param email - Email address that failed validation
 * @returns Error message string
 *
 * @example
 * ```ts
 * getEmailError('') // => 'Email is required'
 * getEmailError('invalid') // => 'Please enter a valid email address'
 * ```
 */
export function getEmailError(email: string): string {
  if (!email || email.trim() === '') {
    return 'Email is required';
  }

  if (!validateEmail(email)) {
    return 'Please enter a valid email address';
  }

  return '';
}
