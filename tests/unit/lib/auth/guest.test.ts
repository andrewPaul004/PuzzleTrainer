/**
 * Unit Tests - Story 2.5: Guest Mode - createGuest() Helper
 *
 * Tests the guest user creation helper function including:
 * - Guest user generation with UUID
 * - Dexie user record creation
 * - localStorage persistence
 * - User store updates
 *
 * @see docs/tests/atdd-checklist-2-5-guest-mode.md
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock dependencies
vi.mock('@/lib/db/index', () => ({
  db: {
    users: {
      put: vi.fn(),
      get: vi.fn(),
    },
  },
}));

vi.mock('@/lib/stores/user-store', () => ({
  useUserStore: {
    getState: vi.fn(() => ({
      setUser: vi.fn(),
    })),
  },
}));

// Import after mocks
import { createGuest } from '@/lib/auth/guest';
import { db } from '@/lib/db/index';
import { useUserStore } from '@/lib/stores/user-store';

describe('Story 2.5: Guest Mode - createGuest()', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    vi.clearAllMocks();

    // Mock localStorage
    const localStorageMock = {
      getItem: vi.fn(),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    };
    global.localStorage = localStorageMock as any;

    // Mock crypto.randomUUID()
    vi.spyOn(global.crypto, 'randomUUID').mockReturnValue('12345678-1234-1234-1234-123456789abc');
  });

  /**
   * [P1] AC1: createGuest() generates valid guest user with UUID
   *
   * Given: createGuest() is called
   * When: Function executes
   * Then: Returns guest user object with UUID, isGuest: true, email: null
   */
  it('[P1] generates valid guest user with UUID', async () => {
    // GIVEN: createGuest() is called
    // WHEN: Function executes
    const result = await createGuest();

    // THEN: Returns success response
    expect(result.error).toBeNull();
    expect(result.data).toBeDefined();

    // AND: Guest user has correct properties
    expect(result.data.id).toBe('12345678-1234-1234-1234-123456789abc');
    expect(result.data.email).toBeNull();
    expect(result.data.displayName).toBe('Guest User');
    expect(result.data.isGuest).toBe(true);
    expect(result.data.synced).toBe(false);
    expect(result.data.lastSyncedAt).toBeNull();
    expect(result.data.createdAt).toBeInstanceOf(Date);
  });

  /**
   * [P1] AC1: createGuest() saves guest user to Dexie
   *
   * Given: createGuest() is called
   * When: Function executes
   * Then: db.users.put() called with guest user object
   */
  it('[P1] saves guest user to Dexie', async () => {
    // GIVEN: createGuest() is called
    // WHEN: Function executes
    await createGuest();

    // THEN: db.users.put() called with guest user
    expect(db.users.put).toHaveBeenCalledTimes(1);
    expect(db.users.put).toHaveBeenCalledWith(
      expect.objectContaining({
        id: '12345678-1234-1234-1234-123456789abc',
        email: null,
        displayName: 'Guest User',
        isGuest: true,
        synced: false,
        lastSyncedAt: null,
      })
    );
  });

  /**
   * [P1] AC6: createGuest() saves guestUserId to localStorage
   *
   * Given: createGuest() is called
   * When: Function executes
   * Then: localStorage.setItem() called with 'guestUserId' key
   */
  it('[P1] saves guestUserId to localStorage', async () => {
    // GIVEN: createGuest() is called
    // WHEN: Function executes
    await createGuest();

    // THEN: localStorage.setItem() called with guest UUID
    expect(localStorage.setItem).toHaveBeenCalledTimes(1);
    expect(localStorage.setItem).toHaveBeenCalledWith(
      'guestUserId',
      '12345678-1234-1234-1234-123456789abc'
    );
  });

  /**
   * [P1] AC1: createGuest() updates user store with guest data
   *
   * Given: createGuest() is called
   * When: Function executes
   * Then: useUserStore.getState().setUser() called with guest user
   */
  it('[P1] updates user store with guest data', async () => {
    // GIVEN: Mock setUser function
    const mockSetUser = vi.fn();
    vi.mocked(useUserStore.getState).mockReturnValue({
      setUser: mockSetUser,
    } as any);

    // WHEN: createGuest() is called
    await createGuest();

    // THEN: setUser() called with guest user
    expect(mockSetUser).toHaveBeenCalledTimes(1);
    expect(mockSetUser).toHaveBeenCalledWith(
      expect.objectContaining({
        id: '12345678-1234-1234-1234-123456789abc',
        isGuest: true,
      })
    );
  });

  /**
   * [P2] AC1: createGuest() generates unique UUID each time
   *
   * Given: crypto.randomUUID() generates different UUIDs
   * When: createGuest() called multiple times
   * Then: Each guest has unique ID
   */
  it('[P2] generates unique UUID each call', async () => {
    // GIVEN: Mock crypto to return different UUIDs
    const uuids = [
      '11111111-1111-1111-1111-111111111111',
      '22222222-2222-2222-2222-222222222222',
    ];
    let callCount = 0;
    vi.mocked(global.crypto.randomUUID).mockImplementation(() => uuids[callCount++]);

    // WHEN: createGuest() called twice
    const result1 = await createGuest();
    const result2 = await createGuest();

    // THEN: Each has unique ID
    expect(result1.data.id).toBe('11111111-1111-1111-1111-111111111111');
    expect(result2.data.id).toBe('22222222-2222-2222-2222-222222222222');
    expect(result1.data.id).not.toBe(result2.data.id);
  });

  /**
   * [P1] AC1: createGuest() returns standardized response format
   *
   * Given: createGuest() is called
   * When: Function executes successfully
   * Then: Returns { data: User, error: null } format
   */
  it('[P1] returns standardized response format', async () => {
    // GIVEN: createGuest() is called
    // WHEN: Function executes
    const result = await createGuest();

    // THEN: Response has correct shape
    expect(result).toHaveProperty('data');
    expect(result).toHaveProperty('error');
    expect(result.error).toBeNull();
    expect(result.data).toBeDefined();
  });

  /**
   * [P2] AC6: createGuest() handles Dexie errors gracefully
   *
   * Given: Dexie put() operation fails
   * When: createGuest() is called
   * Then: Error is thrown with clear message
   */
  it('[P2] throws error when Dexie operation fails', async () => {
    // GIVEN: Mock Dexie to throw error
    vi.mocked(db.users.put).mockRejectedValueOnce(new Error('Dexie error'));

    // WHEN: createGuest() is called
    // THEN: Error is thrown
    await expect(createGuest()).rejects.toThrow('Dexie error');
  });
});
