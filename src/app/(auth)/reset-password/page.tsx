/**
 * Reset Password Page
 * Story 2.4: Password Reset Flow
 *
 * Two-step password reset flow:
 * 1. Email request form - User enters email to receive reset link
 * 2. Password update form - User enters new password with valid token
 *
 * Flow:
 * - Initially shows email form
 * - After email sent, shows confirmation message
 * - When user clicks email link (type=recovery), shows password form
 * - After password updated, auto-login and redirect to dashboard
 */

'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { resetPassword, updatePassword } from '@/lib/auth/helpers';
import { useUserStore } from '@/lib/stores/user-store';
import { validateEmail, getEmailError } from '@/lib/validation/email';
import { getPasswordError } from '@/lib/validation/password';
import { Eye, EyeOff, Loader2, ArrowLeft } from 'lucide-react';

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setUser = useUserStore((state) => state.setUser);

  // Determine which form to show based on URL params
  const type = searchParams.get('type');
  const errorParam = searchParams.get('error');
  const showPasswordForm = type === 'recovery';

  // Form state - Email Request
  const [email, setEmail] = useState('');
  const [isRequestLoading, setIsRequestLoading] = useState(false);
  const [requestSent, setRequestSent] = useState(false);

  // Form state - Password Update
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isUpdateLoading, setIsUpdateLoading] = useState(false);

  // Validation state
  const [emailError, setEmailError] = useState('');
  const [newPasswordError, setNewPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const [tokenError, setTokenError] = useState('');

  // Check for token errors on mount
  useEffect(() => {
    if (errorParam === 'invalid_token' || errorParam === 'expired_token') {
      setTokenError(
        'This reset link has expired or is invalid. Please request a new one.'
      );
    }
  }, [errorParam]);

  // Handle email blur validation
  const handleEmailBlur = () => {
    const error = getEmailError(email);
    setEmailError(error);
  };

  // Handle new password blur validation
  const handleNewPasswordBlur = () => {
    const error = getPasswordError(newPassword);
    setNewPasswordError(error);

    // Also check confirm password match if it's filled
    if (confirmPassword) {
      handleConfirmPasswordBlur();
    }
  };

  // Handle confirm password blur validation
  const handleConfirmPasswordBlur = () => {
    if (!confirmPassword) {
      setConfirmPasswordError('Please confirm your password');
    } else if (newPassword !== confirmPassword) {
      setConfirmPasswordError('Passwords do not match');
    } else {
      setConfirmPasswordError('');
    }
  };

  // Email request form validation
  const isEmailFormValid = () => {
    return validateEmail(email);
  };

  // Password update form validation
  const isPasswordFormValid = () => {
    const isNewPasswordValid = getPasswordError(newPassword) === '';
    const isConfirmPasswordValid = confirmPassword === newPassword;
    return isNewPasswordValid && isConfirmPasswordValid;
  };

  // Handle email request submission
  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate email
    const emailErr = getEmailError(email);
    setEmailError(emailErr);

    if (emailErr) {
      return;
    }

    setIsRequestLoading(true);

    try {
      const { error } = await resetPassword(email);

      if (error) {
        // Show error toast
        if (error.message.toLowerCase().includes('rate limit')) {
          toast.error('Too many requests. Please try again in a few minutes.');
        } else {
          toast.error(error.message || 'Failed to send reset email');
        }
      } else {
        // Show success message
        setRequestSent(true);
        toast.info('Check your email for reset instructions');
      }
    } catch (err) {
      toast.error('An unexpected error occurred. Please try again.');
    } finally {
      setIsRequestLoading(false);
    }
  };

  // Handle password update submission
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate passwords
    const newPasswordErr = getPasswordError(newPassword);
    const confirmPasswordErr =
      newPassword !== confirmPassword
        ? 'Passwords do not match'
        : !confirmPassword
          ? 'Please confirm your password'
          : '';

    setNewPasswordError(newPasswordErr);
    setConfirmPasswordError(confirmPasswordErr);

    if (newPasswordErr || confirmPasswordErr) {
      return;
    }

    setIsUpdateLoading(true);

    try {
      const { data, error } = await updatePassword(newPassword);

      if (error) {
        // Handle specific error cases
        const errorMessage = error.message.toLowerCase();

        if (errorMessage.includes('expired') || errorMessage.includes('invalid')) {
          setTokenError(
            'This reset link has expired. Please request a new one.'
          );
          toast.error('Reset link expired');
        } else if (errorMessage.includes('weak') || errorMessage.includes('8 characters')) {
          toast.error('Password must be at least 8 characters');
        } else {
          toast.error(error.message || 'Failed to update password');
        }
      } else if (data) {
        // Success! User is now logged in
        // Update user store
        setUser(data);

        // Show success toast
        toast.success('Password updated successfully!');

        // Redirect to dashboard
        router.push('/dashboard');
      }
    } catch (err) {
      toast.error('An unexpected error occurred. Please try again.');
    } finally {
      setIsUpdateLoading(false);
    }
  };

  // Email Request Form
  if (!showPasswordForm) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-8">
          {/* Header */}
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight">Reset Password</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {requestSent
                ? 'Check your email for reset instructions'
                : 'Enter your email to receive a reset link'}
            </p>
          </div>

          {/* Form or Success Message */}
          {requestSent ? (
            <div className="rounded-lg border border-border bg-card p-6 text-center">
              <p className="text-sm text-muted-foreground">
                We&apos;ve sent a password reset link to <strong>{email}</strong>
              </p>
              <p className="mt-4 text-xs text-muted-foreground">
                The link will expire in 1 hour. If you don&apos;t see the email, check
                your spam folder.
              </p>
              <Button
                variant="outline"
                className="mt-6 w-full"
                onClick={() => {
                  setRequestSent(false);
                  setEmail('');
                }}
              >
                Send another link
              </Button>
            </div>
          ) : (
            <form onSubmit={handleRequestSubmit} className="space-y-6">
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
                  disabled={isRequestLoading}
                  className={emailError ? 'border-destructive' : ''}
                  autoComplete="email"
                  autoFocus
                />
                {emailError && (
                  <p className="text-sm text-destructive">{emailError}</p>
                )}
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full"
                disabled={isRequestLoading || !isEmailFormValid()}
              >
                {isRequestLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  'Send Reset Link'
                )}
              </Button>
            </form>
          )}

          {/* Back to Login Link */}
          <div className="text-center">
            <Link
              href="/login"
              className="inline-flex items-center text-sm text-primary hover:underline"
            >
              <ArrowLeft className="mr-1 h-4 w-4" />
              Back to login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Password Update Form (when type=recovery)
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">Create New Password</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Enter your new password below
          </p>
        </div>

        {/* Token Error Message */}
        {tokenError && (
          <div className="rounded-lg border border-destructive bg-destructive/10 p-4">
            <p className="text-sm text-destructive">{tokenError}</p>
            <Link
              href="/reset-password"
              className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
            >
              Request new link
            </Link>
          </div>
        )}

        {/* Password Update Form */}
        <form onSubmit={handlePasswordSubmit} className="space-y-6">
          {/* New Password Field */}
          <div className="space-y-2">
            <Label htmlFor="newPassword">New Password</Label>
            <div className="relative">
              <Input
                id="newPassword"
                type={showNewPassword ? 'text' : 'password'}
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                onBlur={handleNewPasswordBlur}
                disabled={isUpdateLoading || !!tokenError}
                className={newPasswordError ? 'border-destructive pr-10' : 'pr-10'}
                autoComplete="new-password"
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                tabIndex={-1}
                aria-label="Toggle password visibility"
              >
                {showNewPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {newPasswordError && (
              <p className="text-sm text-destructive">{newPasswordError}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Password must be at least 8 characters long
            </p>
          </div>

          {/* Confirm Password Field */}
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onBlur={handleConfirmPasswordBlur}
                disabled={isUpdateLoading || !!tokenError}
                className={
                  confirmPasswordError ? 'border-destructive pr-10' : 'pr-10'
                }
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                tabIndex={-1}
                aria-label="Toggle password visibility"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {confirmPasswordError && (
              <p className="text-sm text-destructive">{confirmPasswordError}</p>
            )}
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full"
            disabled={isUpdateLoading || !isPasswordFormValid() || !!tokenError}
          >
            {isUpdateLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Updating...
              </>
            ) : (
              'Update Password'
            )}
          </Button>
        </form>

        {/* Back to Login Link */}
        <div className="text-center">
          <Link
            href="/login"
            className="inline-flex items-center text-sm text-primary hover:underline"
          >
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}>
      <ResetPasswordContent />
    </Suspense>
  );
}
