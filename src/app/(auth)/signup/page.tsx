/**
 * Sign Up Page
 * Story 2.2: Sign Up Flow
 * Story 2.6: Guest to Account Conversion
 *
 * User registration form with email/password
 * Creates account in Supabase Auth and local Dexie cache
 * Supports guest-to-account conversion via ?conversion=true query param
 */

'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signUp } from '@/lib/auth/helpers';
import { createGuest, convertGuestToAccount } from '@/lib/auth/guest';
import { useUserStore } from '@/lib/stores/user-store';
import { validateEmail, getEmailError } from '@/lib/validation/email';
import {
  validatePassword,
  getPasswordError,
  getPasswordStrength,
  getStrengthColor,
  getStrengthLabel,
  type PasswordStrength,
} from '@/lib/validation/password';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setUser = useUserStore((state) => state.setUser);

  // Detect conversion mode (Subtask 3.1)
  const isConversionMode = searchParams.get('conversion') === 'true';
  const [guestUserId, setGuestUserId] = useState<string | null>(null);

  // Load guest user ID from localStorage if in conversion mode
  useEffect(() => {
    if (isConversionMode) {
      const storedGuestId = localStorage.getItem('guestUserId');
      setGuestUserId(storedGuestId);
    }
  }, [isConversionMode]);

  // Form state
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGuestLoading, setIsGuestLoading] = useState(false);

  // Validation state
  const [emailError, setEmailError] = useState('');
  const [displayNameError, setDisplayNameError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordStrength, setPasswordStrength] = useState<PasswordStrength>('weak');

  // Handle email blur validation
  const handleEmailBlur = () => {
    const error = getEmailError(email);
    setEmailError(error);
  };

  // Handle password change and strength calculation
  const handlePasswordChange = (value: string) => {
    setPassword(value);
    setPasswordStrength(getPasswordStrength(value));
  };

  // Handle password blur validation
  const handlePasswordBlur = () => {
    const error = getPasswordError(password);
    setPasswordError(error);
  };

  // Handle display name blur validation
  const handleDisplayNameBlur = () => {
    if (!displayName.trim()) {
      setDisplayNameError('Display name is required');
    } else {
      setDisplayNameError('');
    }
  };

  // Form validation
  const isFormValid = () => {
    const isEmailValid = validateEmail(email);
    const isPasswordValid = validatePassword(password);
    const isDisplayNameValid = displayName.trim().length > 0;

    return isEmailValid && isPasswordValid && isDisplayNameValid;
  };

  // Handle guest mode
  const handleContinueAsGuest = async () => {
    setIsGuestLoading(true);

    try {
      const { data, error } = await createGuest();

      if (error) {
        toast.error('Failed to create guest session', {
          description: 'Please try again',
        });
        setIsGuestLoading(false);
        return;
      }

      if (data) {
        // Update user store
        setUser(data);

        // Show welcome toast
        toast.success('Welcome, Guest!', {
          description: 'Try the app without creating an account',
        });

        // Redirect to dashboard
        router.push('/dashboard');
      }
    } catch (err) {
      console.error('Guest mode error:', err);
      toast.error('Failed to create guest session', {
        description: 'An unexpected error occurred. Please try again.',
      });
      setIsGuestLoading(false);
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all fields on submit
    const emailErr = getEmailError(email);
    const passwordErr = getPasswordError(password);
    const displayNameErr = displayName.trim() ? '' : 'Display name is required';

    setEmailError(emailErr);
    setPasswordError(passwordErr);
    setDisplayNameError(displayNameErr);

    if (emailErr || passwordErr || displayNameErr) {
      return;
    }

    setIsLoading(true);

    try {
      // Subtask 3.4: Call convertGuestToAccount() if in conversion mode
      if (isConversionMode && guestUserId) {
        const { data, error } = await convertGuestToAccount(
          guestUserId,
          email,
          password,
          displayName.trim()
        );

        if (error) {
          // Subtask 3.7: Handle conversion errors
          const errorMessage = error.message.toLowerCase();

          if (errorMessage.includes('already') || errorMessage.includes('exists')) {
            setEmailError('Email already registered');
            toast.error('Email already in use', {
              description: (
                <div>
                  This email is already registered.{' '}
                  <Link href="/login" className="underline">
                    Log in instead
                  </Link>
                </div>
              ),
            });
          } else if (errorMessage.includes('password') || errorMessage.includes('weak')) {
            setPasswordError('Password must be at least 8 characters');
          } else if (errorMessage.includes('email') || errorMessage.includes('invalid')) {
            setEmailError('Please enter a valid email address');
          } else {
            toast.error('Conversion failed', {
              description: error.message || 'An unexpected error occurred. Please try again.',
            });
          }

          setIsLoading(false);
          return;
        }

        if (data) {
          // Subtask 3.6: Handle conversion success
          // Note: userStore already updated by convertGuestToAccount()

          // Subtask AC5: Show success toast
          toast.success('Account created! Your progress has been saved.', {
            description: 'All your training data has been preserved',
          });

          // Redirect to dashboard
          router.push('/dashboard');
        }
      } else {
        // Regular signup flow
        const { data, error } = await signUp(email, password, displayName.trim());

        if (error) {
          // Handle specific error cases
          const errorMessage = error.message.toLowerCase();

          if (errorMessage.includes('already') || errorMessage.includes('exists')) {
            setEmailError('Email already registered');
          } else if (errorMessage.includes('password') || errorMessage.includes('weak')) {
            setPasswordError('Password must be at least 8 characters');
          } else if (errorMessage.includes('email') || errorMessage.includes('invalid')) {
            setEmailError('Please enter a valid email address');
          } else {
            toast.error('Signup failed', {
              description: error.message || 'An unexpected error occurred',
            });
          }

          setIsLoading(false);
          return;
        }

        if (data) {
          // Update user store
          setUser(data);

          // Show welcome toast
          toast.success('Welcome to PuzzleTrainer!', {
            description: 'Your account has been created successfully',
          });

          // Redirect to assessment or dashboard
          // For MVP, redirect to dashboard (assessment flow in Epic 5)
          router.push('/dashboard');
        }
      }
    } catch (err) {
      console.error('Signup error:', err);
      toast.error('Signup failed', {
        description: 'An unexpected error occurred. Please try again.',
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Header - Subtask 3.2: Show different heading for conversion */}
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">
            {isConversionMode ? 'Upgrade Your Guest Account' : 'Create an account'}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {isConversionMode
              ? 'Save your progress permanently with a full account'
              : 'Start training your puzzle-solving skills'}
          </p>
        </div>

        {/* Signup Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email Field */}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={handleEmailBlur}
              data-testid="email-input"
              aria-invalid={!!emailError}
              aria-describedby={emailError ? 'email-error' : undefined}
              disabled={isLoading}
            />
            {emailError && (
              <p
                id="email-error"
                data-testid="email-error"
                className="text-sm text-destructive"
                role="alert"
              >
                {emailError}
              </p>
            )}
          </div>

          {/* Display Name Field */}
          <div className="space-y-2">
            <Label htmlFor="displayName">Display Name</Label>
            <Input
              id="displayName"
              type="text"
              placeholder="Your name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              onBlur={handleDisplayNameBlur}
              data-testid="displayname-input"
              aria-invalid={!!displayNameError}
              aria-describedby={displayNameError ? 'displayname-error' : undefined}
              disabled={isLoading}
            />
            {displayNameError && (
              <p
                id="displayname-error"
                data-testid="displayname-error"
                className="text-sm text-destructive"
                role="alert"
              >
                {displayNameError}
              </p>
            )}
          </div>

          {/* Password Field */}
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => handlePasswordChange(e.target.value)}
                onBlur={handlePasswordBlur}
                data-testid="password-input"
                aria-invalid={!!passwordError}
                aria-describedby={passwordError ? 'password-error' : 'password-strength'}
                disabled={isLoading}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                data-testid="password-toggle"
                disabled={isLoading}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {/* Password Strength Indicator */}
            {password && !passwordError && (
              <div id="password-strength" className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${getStrengthColor(passwordStrength)}`}
                      style={{
                        width:
                          passwordStrength === 'weak'
                            ? '33%'
                            : passwordStrength === 'medium'
                              ? '66%'
                              : '100%',
                      }}
                      data-testid="password-strength-bar"
                    />
                  </div>
                  <span
                    className="text-xs font-medium"
                    data-testid="password-strength-label"
                  >
                    {getStrengthLabel(passwordStrength)}
                  </span>
                </div>
              </div>
            )}

            {passwordError && (
              <p
                id="password-error"
                data-testid="password-error"
                className="text-sm text-destructive"
                role="alert"
              >
                {passwordError}
              </p>
            )}
          </div>

          {/* Submit Button - Subtask 3.5: Show loading state with progress message */}
          <Button
            type="submit"
            className="w-full"
            disabled={isLoading || !isFormValid()}
            data-testid="signup-submit-button"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isConversionMode ? 'Converting account...' : 'Creating account...'}
              </>
            ) : isConversionMode ? (
              'Upgrade to Full Account'
            ) : (
              'Sign Up'
            )}
          </Button>
        </form>

        {/* Continue as Guest - Hide in conversion mode */}
        {!isConversionMode && (
          <>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-muted"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Or</span>
              </div>
            </div>

            <Button
              variant="secondary"
              className="w-full"
              data-testid="continue-as-guest-button"
              onClick={handleContinueAsGuest}
              disabled={isLoading || isGuestLoading}
            >
              {isGuestLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating guest session...
                </>
              ) : (
                'Continue as Guest'
              )}
            </Button>
          </>
        )}

        {/* Login Link */}
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-medium text-primary hover:underline"
            data-testid="login-link"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    }>
      <SignUpForm />
    </Suspense>
  );
}
