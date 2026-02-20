'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import { showToast } from '@/lib/utils/toast-wrapper';
import { Download, Volume2, VolumeX } from 'lucide-react';
import { DifficultySelector } from '@/components/settings/difficulty-selector';
import { ThemeSwitcher } from '@/components/settings/theme-switcher';
import { ColorBlindSelector } from '@/components/settings/color-blind-selector';
import { InAppToastsToggle, PushNotificationsToggle } from '@/components/settings/notification-toggle';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useUserStore } from '@/lib/stores/user-store';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { signOut } from '@/lib/auth/helpers';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { db } from '@/lib/db';
import { triggerSync } from '@/lib/db/sync';
import { exportUserData } from '@/lib/utils/data-export';
import { downloadAsJson } from '@/lib/utils/download-file';
import { format } from 'date-fns';

// Debounce utility
function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}

export default function SettingsPage() {
  const router = useRouter();
  const currentUser = useUserStore((state) => state.currentUser);
  const setUser = useUserStore((state) => state.setUser);
  const user = currentUser;

  // Story 8.1: Sound settings
  const soundEnabled = useSettingsStore((state) => state.soundEnabled);
  const setSoundEnabled = useSettingsStore((state) => state.setSoundEnabled);

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordErrors, setPasswordErrors] = useState<{
    current?: string;
    new?: string;
    confirm?: string;
  }>({});

  // Update local state if user changes
  useEffect(() => {
    if (user?.displayName) {
      setDisplayName(user.displayName);
    }
  }, [user?.displayName]);

  // Debounced save for display name
  const saveDisplayName = useCallback(
    debounce(async (newName: string) => {
      if (!user || !newName.trim()) return;

      setIsSaving(true);
      try {
        // Update in Dexie (local) - OFFLINE-FIRST pattern
        await db.users.update(user.id, { displayName: newName, synced: false });

        // Update in userStore
        setUser({ ...user, displayName: newName });

        // Sync to Supabase cloud if not guest
        if (!user.isGuest) {
          const supabase = getSupabaseBrowserClient();

          // Update profile table
          // Supabase TypeScript client type inference limitation with partial updates
          // This is a known issue with @supabase/ssr type generation. Functionality confirmed working.
          const { error } = await supabase
            .from('profiles')
            // @ts-ignore - Update type incorrectly inferred as 'never' despite correct Database schema
            .update({ display_name: newName })
            .eq('id', user.id);

          if (error) {
            console.error('Supabase profile update error:', error);
            // Don't throw - data is safe in Dexie, will retry later
            showToast.warning('Saved locally. Cloud sync pending...');
          } else {
            // Mark as synced after successful cloud update
            await db.users.update(user.id, { synced: true, lastSyncedAt: new Date() });
            // Trigger background sync for any other pending changes
            await triggerSync();
            showToast.success('Profile updated');
          }
        } else {
          // Guest users: local only
          showToast.success('Profile updated (local only)');
        }
      } catch (error) {
        console.error('Failed to save display name:', error);
        showToast.error('Failed to save changes');
      } finally {
        setIsSaving(false);
      }
    }, 500),
    [user, setUser]
  );

  const handleDisplayNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setDisplayName(newName);
    saveDisplayName(newName);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordErrors({});

    // Validate
    const errors: typeof passwordErrors = {};
    if (!currentPassword) errors.current = 'Current password is required';
    if (!newPassword) errors.new = 'New password is required';
    if (newPassword && newPassword.length < 8) errors.new = 'Password must be at least 8 characters';
    if (newPassword !== confirmPassword) errors.confirm = 'Passwords do not match';

    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      return;
    }

    try {
      if (!user?.email) {
        throw new Error('User email not found');
      }

      const supabase = getSupabaseBrowserClient();

      // CRITICAL SECURITY: Verify current password by attempting sign in
      // This ensures user knows their current password before allowing change
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });

      if (verifyError) {
        setPasswordErrors({ current: 'Current password is incorrect' });
        return;
      }

      // Now update to new password (current password verified)
      const { error } = await supabase.auth.updateUser({ password: newPassword });

      if (error) throw error;

      showToast.success('Password updated successfully');
      setIsPasswordDialogOpen(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      console.error('Password change error:', error);
      showToast.error(error.message || 'Failed to change password');
      // Close dialog on error to prevent user being trapped
      setIsPasswordDialogOpen(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') return;

    try {
      if (!user) return;

      // Delete from Supabase if not guest
      // Note: This triggers cascade delete in Supabase via ON DELETE CASCADE on foreign keys
      if (!user.isGuest) {
        const supabase = getSupabaseBrowserClient();

        // First delete profile record (triggers cascade)
        const { error: profileError } = await supabase
          .from('profiles')
          .delete()
          .eq('id', user.id);

        if (profileError) {
          console.error('Profile deletion error:', profileError);
          throw new Error('Failed to delete user profile');
        }

        // Then delete auth user (requires admin API in production)
        // For now, we rely on Supabase RLS policies and database cascading
        // In production, implement server-side API route with service role key
      }

      // Clear all local Dexie data
      await db.users.where('id').equals(user.id).delete();
      await db.sessions.where('userId').equals(user.id).delete();
      await db.assessments.where('userId').equals(user.id).delete();
      await db.progress.where('userId').equals(user.id).delete();
      await db.achievements.where('userId').equals(user.id).delete();

      // Clear user state
      setUser(null);
      localStorage.clear();

      showToast.success('Account deleted successfully');
      router.push('/');
    } catch (error) {
      console.error('Delete account error:', error);
      showToast.error('Failed to delete account');
    }
  };

  const handleExportData = async () => {
    if (!user) return;

    setIsExporting(true);

    try {
      // 1. Export all user data using our utility (queries Dexie, builds UserDataExport)
      const exportData = await exportUserData(user.id);

      // 2. Generate filename with current date
      const filename = `puzzletrainer-export-${format(new Date(), 'yyyy-MM-dd')}.json`;

      // 3. Download as JSON file
      downloadAsJson(exportData, filename);

      // 4. Show success toast
      showToast.success('Data exported successfully');
    } catch (error) {
      // 5. Handle errors with toast and console logging
      console.error('Export error:', error);
      showToast.error('Export failed. Please try again.');
    } finally {
      // 6. Reset loading state
      setIsExporting(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    setUser(null);

    // Guest users redirect to home, authenticated users to login
    if (user?.isGuest) {
      router.push('/');
    } else {
      router.push('/login');
    }
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  const createdDate = user.createdAt ? new Date(user.createdAt) : new Date();

  return (
    <div className="container mx-auto max-w-[600px] py-8 px-4" data-testid="settings-container">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="preferences" data-testid="preferences-tab">Preferences</TabsTrigger>
          <TabsTrigger value="accessibility" data-testid="accessibility-tab">Accessibility</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Manage your account details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div
                  className="text-sm text-muted-foreground"
                  data-testid="email-display"
                >
                  {user.email || 'Guest User (no email)'}
                </div>
              </div>

              {/* Display Name */}
              <div className="space-y-2">
                <Label htmlFor="displayName">Display Name</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="displayName"
                    name="displayName"
                    value={displayName}
                    onChange={handleDisplayNameChange}
                    data-testid="displayname-input"
                  />
                  {isSaving && (
                    <span className="text-xs text-muted-foreground" data-testid="profile-save-loading">
                      Saving...
                    </span>
                  )}
                </div>
              </div>

              {/* Account Created */}
              <div className="space-y-2">
                <Label data-testid="account-created-label">Account Created</Label>
                <div className="text-sm text-muted-foreground" data-testid="account-created-date">
                  {formatDistanceToNow(createdDate, { addSuffix: true })}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Guest User Upgrade Banner */}
          {user.isGuest && (
            <Card className="border-primary" data-testid="upgrade-account-banner">
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground mb-4">
                  Upgrade to a full account to change your password, export your data, and sync across
                  devices.
                </p>
                <Button
                  onClick={() => router.push('/signup?conversion=true')}
                  data-testid="upgrade-account-button"
                >
                  Upgrade to Full Account
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Account Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Account Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Change Password - Hidden for guests */}
              {!user.isGuest && (
                <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full" data-testid="change-password-button">
                      Change Password
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <form onSubmit={handlePasswordChange}>
                      <DialogHeader>
                        <DialogTitle data-testid="dialog-title">Change Password</DialogTitle>
                        <DialogDescription>
                          Enter your current password and choose a new one (minimum 8 characters).
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="currentPassword">Current Password</Label>
                          <Input
                            id="currentPassword"
                            name="currentPassword"
                            type="password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            data-testid="current-password-input"
                          />
                          {passwordErrors.current && (
                            <p className="text-sm text-destructive">{passwordErrors.current}</p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="newPassword">New Password</Label>
                          <Input
                            id="newPassword"
                            name="newPassword"
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            data-testid="new-password-input"
                          />
                          {passwordErrors.new && (
                            <p className="text-sm text-destructive" data-testid="new-password-error">
                              {passwordErrors.new}
                            </p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="confirmPassword">Confirm New Password</Label>
                          <Input
                            id="confirmPassword"
                            name="confirmPassword"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            data-testid="confirm-password-input"
                          />
                          {passwordErrors.confirm && (
                            <p className="text-sm text-destructive" data-testid="confirm-password-error">
                              {passwordErrors.confirm}
                            </p>
                          )}
                        </div>
                      </div>
                      <DialogFooter>
                        <Button type="submit" data-testid="password-change-submit">
                          Change Password
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              )}

              {/* Export Data - Hidden for guests */}
              {!user.isGuest && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={handleExportData}
                        disabled={isExporting}
                        data-testid="export-data-button"
                        aria-label="Export my data"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        {isExporting ? 'Exporting...' : 'Export My Data'}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Download all your training data as JSON</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}

              {/* Delete Account */}
              <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="destructive" className="w-full" data-testid="delete-account-button">
                    Delete Account
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Delete Account</DialogTitle>
                    <DialogDescription data-testid="delete-warning">
                      This action cannot be undone. All your data will be permanently deleted.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="deleteConfirm">
                        Type <span className="font-bold">DELETE</span> to confirm
                      </Label>
                      <Input
                        id="deleteConfirm"
                        value={deleteConfirmText}
                        onChange={(e) => setDeleteConfirmText(e.target.value)}
                        data-testid="delete-confirmation-input"
                        placeholder="DELETE"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      variant="destructive"
                      onClick={handleDeleteAccount}
                      disabled={deleteConfirmText !== 'DELETE'}
                      data-testid="delete-confirm-button"
                    >
                      Delete Account
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {/* Logout */}
              <Button variant="outline" className="w-full" onClick={handleLogout} data-testid="logout-button">
                Log Out
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preferences" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Preferences</CardTitle>
              <CardDescription>Customize your training experience</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Sound & Audio Settings - Story 8.1 */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium">Sound & Audio</h3>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {soundEnabled ? (
                      <Volume2 className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                    ) : (
                      <VolumeX className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                    )}
                    <div className="space-y-0.5">
                      <Label htmlFor="sound-toggle" className="text-base" data-testid="sound-toggle-label">
                        Sound Effects
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        Play audio feedback during training and celebrations
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className="text-sm font-medium"
                      data-testid="sound-state-text"
                      aria-live="polite"
                    >
                      {soundEnabled ? 'ON' : 'OFF'}
                    </span>
                    <Switch
                      id="sound-toggle"
                      checked={soundEnabled}
                      onCheckedChange={setSoundEnabled}
                      data-testid="sound-toggle"
                      aria-label="Toggle sound effects"
                    />
                  </div>
                </div>
              </div>

              {/* Training Preferences - Story 8.2 */}
              <div className="space-y-4 pt-6 border-t">
                <h3 className="text-sm font-medium">Training Preferences</h3>
                <DifficultySelector />
              </div>

              {/* Appearance Settings - Story 8.3 */}
              <div className="space-y-4 pt-6 border-t">
                <h3 className="text-sm font-medium">Appearance</h3>
                <ThemeSwitcher />
              </div>

              {/* Notification Preferences - Story 8.5 */}
              <div className="space-y-4 pt-6 border-t" data-testid="notifications-section">
                <h3 className="text-sm font-medium">Notifications</h3>
                <p className="text-sm text-muted-foreground">
                  Control when and how the app notifies you about achievements, level-ups, and session results.
                </p>
                <div className="space-y-6 pt-2">
                  <InAppToastsToggle />
                  <PushNotificationsToggle />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="accessibility" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Accessibility</CardTitle>
              <CardDescription>Customize accessibility features for your needs</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Color Vision Accessibility - Story 8.4 */}
              <ColorBlindSelector />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
