'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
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
import { useUserStore } from '@/lib/stores/user-store';
import { signOut } from '@/lib/auth/helpers';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { db } from '@/lib/db';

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

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [isSaving, setIsSaving] = useState(false);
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
        // Update in Dexie (local)
        await db.users.update(user.id, { displayName: newName });

        // Update in userStore
        setUser({ ...user, displayName: newName });

        // Queue for Supabase sync if not guest
        if (!user.isGuest) {
          const supabase = getSupabaseBrowserClient();
          // @ts-ignore - Supabase types may not be fully generated yet
          await supabase.from('profiles').update({ display_name: newName }).eq('id', user.id);
        }

        toast.success('Profile updated');
      } catch (error) {
        console.error('Failed to save display name:', error);
        toast.error('Failed to save changes');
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
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.auth.updateUser({ password: newPassword });

      if (error) throw error;

      toast.success('Password updated successfully');
      setIsPasswordDialogOpen(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      console.error('Password change error:', error);
      toast.error(error.message || 'Failed to change password');
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') return;

    try {
      if (!user) return;

      // Delete from Supabase if not guest
      if (!user.isGuest) {
        const supabase = getSupabaseBrowserClient();
        const { error } = await supabase.rpc('delete_user_account');
        if (error) throw error;
      }

      // Clear all local data
      await db.users.where('id').equals(user.id).delete();
      await db.sessions.where('userId').equals(user.id).delete();
      if (db.assessments) await db.assessments.where('userId').equals(user.id).delete();
      if (db.progress) await db.progress.where('userId').equals(user.id).delete();
      if (db.achievements) await db.achievements.where('userId').equals(user.id).delete();

      // Clear user state
      setUser(null);
      localStorage.clear();

      toast.success('Account deleted successfully');
      router.push('/');
    } catch (error) {
      console.error('Delete account error:', error);
      toast.error('Failed to delete account');
    }
  };

  const handleExportData = async () => {
    try {
      if (!user) return;

      // Gather all user data from Dexie
      const sessions = await db.sessions.where('userId').equals(user.id).toArray();
      const assessments = db.assessments
        ? await db.assessments.where('userId').equals(user.id).toArray()
        : [];
      const progress = db.progress ? await db.progress.where('userId').equals(user.id).toArray() : [];
      const achievements = db.achievements
        ? await db.achievements.where('userId').equals(user.id).toArray()
        : [];

      // Create export object
      const exportData = {
        metadata: {
          exportDate: new Date().toISOString(),
          appName: 'PuzzleTrainer',
          version: '1.0.0',
        },
        profile: {
          email: user.email,
          displayName: user.displayName,
          createdAt: user.createdAt,
          isGuest: user.isGuest,
        },
        sessions,
        assessments,
        progress,
        achievements,
      };

      // Create blob and download
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const today = new Date().toISOString().split('T')[0];
      link.download = `puzzletrainer-export-${today}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success('Data exported successfully');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export data');
    }
  };

  const handleLogout = async () => {
    await signOut();
    setUser(null);
    router.push('/login');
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
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
          <TabsTrigger value="accessibility">Accessibility</TabsTrigger>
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
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleExportData}
                  data-testid="export-data-button"
                >
                  Export My Data
                </Button>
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
              <CardDescription>Coming soon - sound, difficulty, and theme settings</CardDescription>
            </CardHeader>
          </Card>
        </TabsContent>

        <TabsContent value="accessibility" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Accessibility</CardTitle>
              <CardDescription>Coming soon - color blindness modes and other accessibility features</CardDescription>
            </CardHeader>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
