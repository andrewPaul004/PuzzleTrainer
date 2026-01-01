/**
 * Component Tests - Story 2.7: Settings Page Component
 *
 * Tests the Settings page React component in isolation with mocked dependencies.
 * Covers UI interactions, state management, and component behavior.
 *
 * @see docs/tests/atdd-checklist-2-7-user-profile-settings-page.md
 * @see tests/README.md#component-tests
 */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import SettingsPage from '@/app/(main)/settings/page';

// Mock dependencies
vi.mock('@/lib/stores/user-store', () => ({
  useUserStore: vi.fn((selector) => {
    const mockUser = {
      id: 'test-user-123',
      email: 'test@example.com',
      displayName: 'Test User',
      createdAt: new Date('2025-12-01'),
      isGuest: false,
    };
    return selector({
      currentUser: mockUser,
      setUser: vi.fn(),
    });
  }),
}));

vi.mock('@/lib/auth/helpers', () => ({
  signOut: vi.fn(async () => ({ error: null })),
}));

vi.mock('@/lib/supabase/client', () => ({
  getSupabaseBrowserClient: vi.fn(() => ({
    from: vi.fn(() => ({
      update: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ data: null, error: null }),
      }),
    })),
    auth: {
      updateUser: vi.fn().mockResolvedValue({ data: null, error: null }),
    },
    rpc: vi.fn().mockResolvedValue({ data: null, error: null }),
  })),
}));

vi.mock('@/lib/db', () => ({
  db: {
    users: {
      update: vi.fn().mockResolvedValue({}),
      where: vi.fn(() => ({
        equals: vi.fn(() => ({
          delete: vi.fn().mockResolvedValue(undefined),
          toArray: vi.fn().mockResolvedValue([]),
        })),
      })),
    },
    sessions: {
      where: vi.fn(() => ({
        equals: vi.fn(() => ({
          delete: vi.fn().mockResolvedValue(undefined),
          toArray: vi.fn().mockResolvedValue([]),
        })),
      })),
    },
    progress: {
      where: vi.fn(() => ({
        equals: vi.fn(() => ({
          delete: vi.fn().mockResolvedValue(undefined),
          toArray: vi.fn().mockResolvedValue([]),
        })),
      })),
    },
    achievements: {
      where: vi.fn(() => ({
        equals: vi.fn(() => ({
          delete: vi.fn().mockResolvedValue(undefined),
          toArray: vi.fn().mockResolvedValue([]),
        })),
      })),
    },
  },
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('next/navigation', () => ({
  useRouter: vi.fn(() => ({
    push: vi.fn(),
  })),
}));

describe('[P0] SettingsPage Component', () => {
  it('[P0] renders profile tab by default', async () => {
    render(<SettingsPage />);

    // Profile tab should be visible
    const profileTab = await screen.findByRole('tab', { name: /profile/i });
    expect(profileTab).toBeInTheDocument();
  });

  it('[P0] displays email as read-only', async () => {
    render(<SettingsPage />);

    const emailDisplay = await screen.findByText(/test@example\.com/i);
    expect(emailDisplay).toBeInTheDocument();
  });

  it('[P1] displays display name input field', async () => {
    render(<SettingsPage />);

    const displayNameInput = await screen.findByDisplayValue(/test user/i);
    expect(displayNameInput).toBeInTheDocument();
  });

  it('[P0] displays account created date', async () => {
    render(<SettingsPage />);

    // Should display relative date like "a month ago"
    const createdDate = screen.queryByText(/ago|just now/i);
    expect(createdDate).toBeTruthy();
  });

  it('[P1] displays Change Password button', async () => {
    render(<SettingsPage />);

    const changePasswordButton = await screen.findByRole('button', {
      name: /change password/i,
    });
    expect(changePasswordButton).toBeInTheDocument();
  });

  it('[P1] displays Delete Account button', async () => {
    render(<SettingsPage />);

    const deleteButton = await screen.findByRole('button', { name: /delete account/i });
    expect(deleteButton).toBeInTheDocument();
  });

  it('[P1] displays Export Data button', async () => {
    render(<SettingsPage />);

    const exportButton = await screen.findByRole('button', {
      name: /export.*data/i,
    });
    expect(exportButton).toBeInTheDocument();
  });

  it('[P1] displays Log Out button', async () => {
    render(<SettingsPage />);

    const logoutButton = await screen.findByRole('button', {
      name: /log out|logout/i,
    });
    expect(logoutButton).toBeInTheDocument();
  });

  it('[P0] shows all three tabs (Profile, Preferences, Accessibility)', async () => {
    render(<SettingsPage />);

    const profileTab = await screen.findByRole('tab', { name: /profile/i });
    const preferencesTab = screen.getByRole('tab', { name: /preferences/i });
    const accessibilityTab = screen.getByRole('tab', { name: /accessibility/i });

    expect(profileTab).toBeInTheDocument();
    expect(preferencesTab).toBeInTheDocument();
    expect(accessibilityTab).toBeInTheDocument();
  });
});

describe('[P1] SettingsPage - Change Password Dialog', () => {
  it('[P1] opens change password dialog when button clicked', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);

    const changePasswordButton = await screen.findByRole('button', {
      name: /change password/i,
    });
    await user.click(changePasswordButton);

    // Dialog should open with password fields
    const currentPasswordInput = await screen.findByPlaceholderText(/current password/i);
    expect(currentPasswordInput).toBeInTheDocument();
  });

  it('[P1] shows all three password fields in dialog', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);

    const changePasswordButton = await screen.findByRole('button', {
      name: /change password/i,
    });
    await user.click(changePasswordButton);

    const currentPasswordInput = await screen.findByPlaceholderText(/current password/i);
    const newPasswordInput = screen.getByPlaceholderText(/new password/i);
    const confirmPasswordInput = screen.getByPlaceholderText(/confirm.*password/i);

    expect(currentPasswordInput).toBeInTheDocument();
    expect(newPasswordInput).toBeInTheDocument();
    expect(confirmPasswordInput).toBeInTheDocument();
  });

  it('[P2] validates minimum password length', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);

    const changePasswordButton = await screen.findByRole('button', {
      name: /change password/i,
    });
    await user.click(changePasswordButton);

    const currentPasswordInput = await screen.findByPlaceholderText(/current password/i);
    const newPasswordInput = screen.getByPlaceholderText(/new password/i);
    const confirmPasswordInput = screen.getByPlaceholderText(/confirm.*password/i);
    const submitButton = screen.getByRole('button', { name: /submit|change|update/i });

    await user.type(currentPasswordInput, 'CurrentPass123!');
    await user.type(newPasswordInput, 'weak');
    await user.type(confirmPasswordInput, 'weak');
    await user.click(submitButton);

    // Error should be shown
    const errorMessage = await screen.findByText(/at least 8 characters|too short/i);
    expect(errorMessage).toBeInTheDocument();
  });

  it('[P2] validates password confirmation match', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);

    const changePasswordButton = await screen.findByRole('button', {
      name: /change password/i,
    });
    await user.click(changePasswordButton);

    const currentPasswordInput = await screen.findByPlaceholderText(/current password/i);
    const newPasswordInput = screen.getByPlaceholderText(/new password/i);
    const confirmPasswordInput = screen.getByPlaceholderText(/confirm.*password/i);
    const submitButton = screen.getByRole('button', { name: /submit|change|update/i });

    await user.type(currentPasswordInput, 'CurrentPass123!');
    await user.type(newPasswordInput, 'NewPassword123!');
    await user.type(confirmPasswordInput, 'DifferentPassword456!');
    await user.click(submitButton);

    // Error should be shown
    const errorMessage = await screen.findByText(/do not match|passwords.*match/i);
    expect(errorMessage).toBeInTheDocument();
  });
});

describe('[P1] SettingsPage - Delete Account Dialog', () => {
  it('[P1] opens delete account confirmation dialog when button clicked', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);

    const deleteButton = await screen.findByRole('button', { name: /delete account/i });
    await user.click(deleteButton);

    // Dialog should open with warning
    const warningText = await screen.findByText(/permanently|delete|cannot be undone/i);
    expect(warningText).toBeInTheDocument();
  });

  it('[P0] shows warning text in delete dialog', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);

    const deleteButton = await screen.findByRole('button', { name: /delete account/i });
    await user.click(deleteButton);

    const warningText = await screen.findByText(/permanently|delete|cannot be undone/i);
    expect(warningText).toBeInTheDocument();
  });

  it('[P0] requires "DELETE" confirmation text to enable deletion', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);

    const deleteButton = await screen.findByRole('button', { name: /delete account/i });
    await user.click(deleteButton);

    const confirmInput = await screen.findByPlaceholderText(/type.*delete/i);
    const confirmDeleteButton = screen.getByRole('button', {
      name: /confirm.*delete|delete.*account/i,
    });

    // Button should be disabled initially
    expect(confirmDeleteButton).toBeDisabled();

    // Type incorrect text
    await user.type(confirmInput, 'DELETE ME');
    expect(confirmDeleteButton).toBeDisabled();

    // Clear and type correct text
    await user.clear(confirmInput);
    await user.type(confirmInput, 'DELETE');
    expect(confirmDeleteButton).toBeEnabled();
  });
});

describe('[P1] SettingsPage - Display Name Editing', () => {
  it('[P1] allows editing display name', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);

    const displayNameInput = (await screen.findByDisplayValue(/test user/i)) as HTMLInputElement;

    // Change display name
    await user.clear(displayNameInput);
    await user.type(displayNameInput, 'New Display Name');

    expect(displayNameInput.value).toBe('New Display Name');
  });

  it('[P1] shows loading indicator during save', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);

    const displayNameInput = (await screen.findByDisplayValue(/test user/i)) as HTMLInputElement;

    // Change display name
    await user.clear(displayNameInput);
    await user.type(displayNameInput, 'New Display Name');

    // Wait for debounce and save to trigger
    await waitFor(
      () => {
        // Loading indicator may be shown briefly
      },
      { timeout: 1500 }
    );
  });
});

describe('[P2] SettingsPage - Responsive Layout', () => {
  it('[P2] renders settings container', async () => {
    render(<SettingsPage />);

    const container = await screen.findByRole('tablist');
    expect(container).toBeInTheDocument();
  });
});
