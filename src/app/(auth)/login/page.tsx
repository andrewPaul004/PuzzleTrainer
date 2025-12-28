/**
 * Login Page
 * Story 2.3: Login Flow
 *
 * User authentication form with email/password
 * Logs in to existing account and establishes session
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { signIn } from '@/lib/auth/helpers';
import { triggerSync } from '@/lib/db/sync';
import { useUserStore } from '@/lib/stores/user-store';
import { validateEmail, getEmailError } from '@/lib/validation/email';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const setUser = useUserStore((state) => state.setUser);

  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Validation state
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [formError, setFormError] = useState('');

  // Load remember me preference from localStorage on mount
  useEffect(() => {
    const savedRememberMe = localStorage.getItem('rememberMe');
    if (savedRememberMe === 'true') {
      setRememberMe(true);
    }
  }, []);

  // Handle email blur validation
  const handleEmailBlur = () => {
    const error = getEmailError(email);
    setEmailError(error);
  };

  // Handle password blur validation
  const handlePasswordBlur = () => {
    if (!password) {
      setPasswordError('Password is required');
    } else {
      setPasswordError('');
    }
  };

  // Form validation
  const isFormValid = () => {
    const isEmailValid = validateEmail(email);
    const isPasswordValid = password.length > 0;

    return isEmailValid && isPasswordValid;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Clear previous form error
    setFormError('');

    // Validate all fields on submit
    const emailErr = getEmailError(email);
    const passwordErr = password ? '' : 'Password is required';

    setEmailError(emailErr);
    setPasswordError(passwordErr);

    if (emailErr || passwordErr) {
      return;
    }

    setIsLoading(true);

    try {
      // Sign in with remember me option
      const { data, error } = await signIn(email, password, { rememberMe });

      if (error) {
        // Handle specific error cases
        const errorMessage = error.message.toLowerCase();

        if (
          errorMessage.includes('invalid') ||
          errorMessage.includes('credentials') ||
          errorMessage.includes('not found')
        ) {
          setFormError('Invalid email or password');
        } else if (errorMessage.includes('email') && errorMessage.includes('confirm')) {
          setFormError('Please confirm your email address');
        } else if (errorMessage.includes('network') || errorMessage.includes('connect')) {
          setFormError('Unable to connect. Please check your internet connection.');
        } else {
          setFormError(error.message || 'An unexpected error occurred');
        }

        setIsLoading(false);
        return;
      }

      if (data) {
        // Save remember me preference
        localStorage.setItem('rememberMe', rememberMe.toString());

        // Update user store
        setUser(data);

        // Trigger sync to pull cloud data to local Dexie
        // AC3: Local Dexie is synced with cloud data
        try {
          await triggerSync();
        } catch (syncErr) {
          // Don't block login if sync fails - it will retry later
          console.warn('Initial sync failed:', syncErr);
        }

        // Show welcome back toast with display name
        toast.success(`Welcome back, ${data.displayName}!`, {
          description: 'Successfully logged in',
        });

        // Redirect to dashboard
        router.push('/dashboard');
      }
    } catch (err) {
      // Development only logging per review finding #10
      if (process.env.NODE_ENV === 'development') {
        console.error('Login error:', err);
      }
      setFormError('An unexpected error occurred. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">Welcome back</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Log in to continue your training
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Form-level error message */}
          {formError && (
            <div
              data-testid="form-error"
              className="rounded-md bg-destructive/10 p-3 text-sm text-destructive"
              role="alert"
            >
              {formError}
            </div>
          )}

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

          {/* Password Field */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Link
                href="/reset-password"
                className="text-sm font-medium text-primary hover:underline"
                data-testid="forgot-password-link"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={handlePasswordBlur}
                data-testid="password-input"
                aria-invalid={!!passwordError}
                aria-describedby={passwordError ? 'password-error' : undefined}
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

          {/* Remember Me Checkbox */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="remember-me"
              checked={rememberMe}
              onCheckedChange={(checked) => setRememberMe(checked === true)}
              data-testid="remember-me-checkbox"
              disabled={isLoading}
            />
            <label
              htmlFor="remember-me"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
            >
              Remember me
            </label>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full"
            disabled={isLoading || !isFormValid()}
            data-testid="login-submit-button"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" data-testid="login-loading" />
                Logging in...
              </>
            ) : (
              'Log In'
            )}
          </Button>
        </form>

        {/* Signup Link */}
        <p className="text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{' '}
          <Link
            href="/signup"
            className="font-medium text-primary hover:underline"
            data-testid="signup-link"
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
