# Story 2.6: Guest to Account Conversion

Status: ready-for-dev

## Story

As a **guest user**,
I want **to convert to a full account without losing my progress**,
So that **I can sync my data and access it on other devices**.

## Acceptance Criteria

1. **AC1:** Signup form shown when upgrade clicked
2. **AC2:** All local data migrated after account created: sessions, progress, achievements, XP, level
3. **AC3:** Data syncs to Supabase cloud
4. **AC4:** Guest banner disappears
5. **AC5:** "Account created! Your progress has been saved." toast shown

## Tasks / Subtasks

- [ ] Task 1: Create guest-to-account conversion helper (AC: #1, #2, #3)
  - [ ] Subtask 1.1: Create `convertGuestToAccount()` function in `src/lib/auth/guest.ts`
  - [ ] Subtask 1.2: Accept email, password, displayName, and current guestUserId as parameters
  - [ ] Subtask 1.3: Call Supabase signUp to create new account
  - [ ] Subtask 1.4: Get new authenticated user ID from Supabase response
  - [ ] Subtask 1.5: Update all Dexie records (sessions, progress, achievements) with new user ID
  - [ ] Subtask 1.6: Use Dexie transactions to ensure atomicity (rollback on failure)
  - [ ] Subtask 1.7: Queue all migrated records for sync to Supabase
  - [ ] Subtask 1.8: Trigger sync to upload data to cloud
  - [ ] Subtask 1.9: Delete guestUserId from localStorage
  - [ ] Subtask 1.10: Update userStore with new authenticated user
  - [ ] Subtask 1.11: Return standardized { data: User | null, error: AuthError | null } response

- [ ] Task 2: Add conversion trigger to guest banner (AC: #1)
  - [ ] Subtask 2.1: Update GuestBanner "Sign Up" button to navigate to signup with conversion flag
  - [ ] Subtask 2.2: Pass conversion=true query parameter to signup page
  - [ ] Subtask 2.3: Store guest user ID in localStorage before navigation

- [ ] Task 3: Modify signup page for conversion flow (AC: #1, #2, #5)
  - [ ] Subtask 3.1: Detect conversion mode from query parameter (conversion=true)
  - [ ] Subtask 3.2: Show different heading for conversion: "Upgrade Your Guest Account"
  - [ ] Subtask 3.3: Pre-fill or highlight benefits of converting (progress preservation)
  - [ ] Subtask 3.4: On form submit, call convertGuestToAccount() instead of regular signUp()
  - [ ] Subtask 3.5: Show loading state during conversion with progress message
  - [ ] Subtask 3.6: Handle conversion success: redirect to dashboard, show success toast
  - [ ] Subtask 3.7: Handle conversion errors: display inline error, allow retry

- [ ] Task 4: Implement data migration logic (AC: #2)
  - [ ] Subtask 4.1: Create helper to get all guest data from Dexie (sessions, progress, achievements)
  - [ ] Subtask 4.2: Update userId field on all retrieved records
  - [ ] Subtask 4.3: Use Dexie.transaction() to update all records atomically
  - [ ] Subtask 4.4: Verify all records updated before committing transaction
  - [ ] Subtask 4.5: Add error handling: rollback transaction on failure
  - [ ] Subtask 4.6: Log migration success with record counts

- [ ] Task 5: Queue migrated data for sync (AC: #3)
  - [ ] Subtask 5.1: Add migrated records to syncQueue with operation: 'create'
  - [ ] Subtask 5.2: Mark all migrated records as synced: false
  - [ ] Subtask 5.3: Trigger immediate sync after conversion completes
  - [ ] Subtask 5.4: Handle sync failures gracefully (data already migrated locally)
  - [ ] Subtask 5.5: Show sync status indicator during cloud upload

- [ ] Task 6: Clean up guest session after conversion (AC: #4)
  - [ ] Subtask 6.1: Remove guestUserId from localStorage
  - [ ] Subtask 6.2: Update userStore.isGuest to false
  - [ ] Subtask 6.3: Verify guest banner no longer renders (isGuest check)
  - [ ] Subtask 6.4: Preserve guest user record in Dexie for audit trail (optional)

- [ ] Task 7: Handle edge cases and errors (AC: All)
  - [ ] Subtask 7.1: Handle email already exists: show friendly error, offer login instead
  - [ ] Subtask 7.2: Handle network failure during signup: retry mechanism
  - [ ] Subtask 7.3: Handle data migration failure: rollback, keep guest session
  - [ ] Subtask 7.4: Handle partial sync failure: data safe locally, retry later
  - [ ] Subtask 7.5: Add comprehensive error logging for debugging

- [ ] Task 8: Write tests for guest conversion (AC: All)
  - [ ] Subtask 8.1: Unit test: convertGuestToAccount() creates account and migrates data
  - [ ] Subtask 8.2: Unit test: Data migration updates all userId fields
  - [ ] Subtask 8.3: Unit test: Transaction rollback on migration failure
  - [ ] Subtask 8.4: Integration test: Guest data migrated to new user ID
  - [ ] Subtask 8.5: Integration test: Migrated data queued for sync
  - [ ] Subtask 8.6: Integration test: Guest session cleaned up after conversion
  - [ ] Subtask 8.7: E2E test: Click banner "Sign Up", complete form, verify data migrated
  - [ ] Subtask 8.8: E2E test: Guest banner disappears after conversion
  - [ ] Subtask 8.9: E2E test: Success toast appears with correct message
  - [ ] Subtask 8.10: E2E test: Converted user can log out and log back in with new credentials

## Dev Notes

### Architecture Alignment

**From Epic 2 Tech Spec:**
- Guest-to-account conversion flow (tech spec lines 409-430)
- convertGuestToAccount() implementation pattern (lines 309-321)
- Data migration strategy: Update all local Dexie records with new user ID
- Transaction-based updates to ensure atomicity
- Queue all records for sync after migration
- Delete guest user from localStorage after successful conversion
- Success response format: `{ data: User | null, error: AuthError | null }`

**From Architecture:**
- Offline-first sync architecture: Dexie → Sync Queue → Supabase (architecture.md:352-373)
- User model transformation: isGuest: true → isGuest: false (architecture.md:120-126)
- Dexie transaction pattern for atomic operations
- Last-write-wins conflict resolution (architecture.md:373)

**UX Design Requirements:**
- Success toast on conversion: "Account created! Your progress has been saved."
- Guest banner disappears immediately after conversion
- Signup page shows conversion-specific messaging when in conversion mode
- Loading state with progress indicator during migration

**Security Requirements:**
- Email validation before signup
- Password requirements: 8+ characters minimum
- New account uses Supabase Auth (secure password hashing)
- Guest data isolated until conversion (no premature cloud access)
- Transaction rollback prevents data loss on failure

### Learnings from Previous Story

**From Story 2.5: Guest Mode (Status: done)**

#### Services/Patterns to REUSE:

**Guest Management (Already Created):**
- `src/lib/auth/guest.ts` - Contains createGuest(), restoreGuestSession(), clearGuestSession()
- Add convertGuestToAccount() to same file for consistency
- Follows auth helper pattern: standardized `{ data, error }` response

**Dexie Database Operations:**
- `src/lib/db/index.ts` - Database instance with users, sessions, progress, achievements tables
- Use Dexie.transaction() for atomic multi-table updates
- Pattern: `db.transaction('rw', [db.sessions, db.progress, db.achievements], async () => { ... })`

**Sync Service (Story 2.3):**
- `src/lib/db/sync.ts` - Already has triggerSync() and queue management
- Add records to syncQueue with operation: 'create'
- Trigger sync after migration completes

**User Store (Zustand):**
- `src/lib/stores/user-store.ts` - Manages auth state including isGuest flag
- Update user object after conversion: setUser(newAuthenticatedUser)
- isGuest automatically updates when user object changes

**shadcn/ui Components:**
- Button (primary for signup, secondary for back)
- Input, Toast (Sonner) for feedback
- Loading spinner (Loader2 from lucide-react)

#### New Patterns for Story 2.6:

**Data Migration Transaction Pattern:**
```typescript
// src/lib/auth/guest.ts

async function migrateGuestData(guestId: string, newUserId: string): Promise<void> {
  await db.transaction('rw', [db.sessions, db.progress, db.achievements], async () => {
    // Update all sessions
    const sessions = await db.sessions.where('userId').equals(guestId).toArray();
    for (const session of sessions) {
      await db.sessions.update(session.id, { userId: newUserId, synced: false });
    }

    // Update all progress records
    const progressRecords = await db.progress.where('userId').equals(guestId).toArray();
    for (const record of progressRecords) {
      await db.progress.update(record.id, { userId: newUserId, synced: false });
    }

    // Update all achievements
    const achievements = await db.achievements.where('userId').equals(guestId).toArray();
    for (const achievement of achievements) {
      await db.achievements.update(achievement.id, { userId: newUserId, synced: false });
    }
  });
}
```

**Conversion Helper Implementation:**
```typescript
// src/lib/auth/guest.ts

export async function convertGuestToAccount(
  guestUserId: string,
  email: string,
  password: string,
  displayName: string
): Promise<{ data: User | null; error: AuthError | null }> {
  try {
    // 1. Create Supabase account
    const { data: authData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { displayName }
      }
    });

    if (signUpError || !authData.user) {
      return { data: null, error: signUpError };
    }

    const newUserId = authData.user.id;

    // 2. Migrate all Dexie data (atomic transaction)
    await migrateGuestData(guestUserId, newUserId);

    // 3. Queue all records for sync
    await queueGuestDataForSync(newUserId);

    // 4. Trigger sync to cloud
    await triggerSync();

    // 5. Clean up guest session
    localStorage.removeItem('guestUserId');

    // 6. Update user store with new authenticated user
    const newUser: User = {
      id: newUserId,
      email,
      displayName,
      isGuest: false,
      createdAt: new Date(),
      lastSyncedAt: new Date(),
      synced: true
    };

    useUserStore.getState().setUser(newUser);

    return { data: newUser, error: null };
  } catch (err) {
    // Rollback handled by Dexie transaction
    console.error('Guest conversion failed:', err);
    return { data: null, error: err as AuthError };
  }
}
```

**Sync Queue Helper:**
```typescript
async function queueGuestDataForSync(userId: string): Promise<void> {
  const sessions = await db.sessions.where('userId').equals(userId).toArray();
  const progressRecords = await db.progress.where('userId').equals(userId).toArray();
  const achievements = await db.achievements.where('userId').equals(userId).toArray();

  const syncOperations = [
    ...sessions.map(s => ({ table: 'sessions', operation: 'create', recordId: s.id, userId })),
    ...progressRecords.map(p => ({ table: 'progress', operation: 'create', recordId: p.id, userId })),
    ...achievements.map(a => ({ table: 'achievements', operation: 'create', recordId: a.id, userId }))
  ];

  await db.syncQueue.bulkAdd(syncOperations);
}
```

#### Technical Constraints:

**Data Migration Atomicity:**
- Use Dexie.transaction() to ensure all-or-nothing updates
- If any update fails, entire transaction rolls back
- Guest data remains intact, guest session continues
- User sees error message, can retry conversion

**Sync Reliability:**
- Migrated data marked as synced: false to trigger upload
- Sync queue contains all records to upload
- Sync can fail without breaking conversion (data safe locally)
- Retry sync automatically when online

**Email Uniqueness:**
- Supabase enforces email uniqueness (database constraint)
- If email already exists, signUp() returns error
- Show friendly message: "Email already registered. Would you like to log in instead?"
- Offer direct link to login page

**Network Failure Handling:**
- Signup can fail due to network issues
- Show retry button on error
- Don't delete guest data until conversion fully succeeds
- Preserve guest session if conversion fails

### Project Structure Notes

**Files to Modify:**
```
src/
├── lib/
│   └── auth/
│       └── guest.ts                        # Add convertGuestToAccount()
├── components/
│   └── auth/
│       └── guest-banner.tsx                # Update "Sign Up" button to pass conversion flag
├── app/
│   └── (auth)/
│       └── signup/
│           └── page.tsx                    # Add conversion mode handling
```

**Files to Use (Already Exist):**
```
src/
├── lib/
│   ├── stores/
│   │   └── user-store.ts                   # Update user after conversion
│   ├── db/
│   │   ├── index.ts                        # Dexie tables and transactions
│   │   └── sync.ts                         # triggerSync() and queue management
│   └── supabase/
│       └── client.ts                       # Supabase signUp()
```

**Test Files to Create:**
```
tests/
├── unit/
│   └── lib/
│       └── auth/
│           └── guest-conversion.test.ts    # Unit tests for convertGuestToAccount()
├── integration/
│   └── auth/
│       └── guest-conversion.test.ts        # Integration tests for data migration
└── e2e/
    └── guest-conversion.spec.ts            # E2E tests for conversion flow
```

### Testing Strategy

**Unit Tests (Vitest):**
- Test convertGuestToAccount() with valid inputs returns success
- Test data migration updates all userId fields correctly
- Test transaction rollback on Dexie error
- Test email already exists error handling
- Test network failure error handling
- Test syncQueue populated with migrated records
- Test localStorage cleanup after conversion

**Integration Tests (Vitest + fake-indexeddb):**
- Test guest data (sessions, progress, achievements) migrated to new user ID
- Test migrated records marked as synced: false
- Test sync queue contains all migrated records
- Test guest user record (optional preservation) handling
- Test user store updated with new authenticated user
- Test isGuest flag changes from true to false

**E2E Tests (Playwright):**
- [P0] Click guest banner "Sign Up", complete form, verify data migrated and redirected to dashboard
- [P1] Guest banner disappears after successful conversion
- [P1] Success toast shows correct message: "Account created! Your progress has been saved."
- [P1] Converted user can log out and log back in with new credentials
- [P2] Email already exists error shows friendly message
- [P2] Network failure during signup shows retry option
- [P3] Partial data migration (edge case) handled gracefully

**Test Data:**
- Create guest user with training sessions, progress, achievements
- Use fake-indexeddb for Dexie tests
- Mock Supabase signUp() responses (success, email exists, network error)
- Verify data integrity before and after conversion

### Technical Constraints

**Next.js 15 App Router:**
- Conversion flow is client-side ('use client' in signup page)
- Query parameters used for conversion mode detection
- Server Components for layout (not affected by conversion flow)

**Dexie Transactions:**
- Transaction scope includes all tables being modified
- Automatic rollback on error (no partial updates)
- Use 'rw' (read-write) mode for transaction
- Pattern: `db.transaction('rw', [tables...], async () => { ... })`

**Supabase Auth:**
- signUp() with email/password creates account
- Returns user object with new user ID
- Email uniqueness enforced at database level
- Password hashing handled by Supabase (bcrypt)

**Data Preservation:**
- Zero data loss requirement (NFR16)
- Guest data stays in Dexie until conversion fully succeeds
- No deletion until all steps complete successfully
- Rollback mechanism preserves guest session on failure

### References

- **Tech Spec:** [docs/sprint-artifacts/tech-spec-epic-2.md](../tech-spec-epic-2.md)
  - Guest conversion flow: lines 409-430
  - convertGuestToAccount() spec: lines 309-321
  - Data migration requirements: lines 421-426

- **Architecture:** [docs/architecture.md](../architecture.md)
  - Offline-first sync: lines 352-373
  - User model: lines 118-126
  - Dexie transactions: lines 262-296

- **UX Design:** [docs/ux-design-specification.md](../ux-design-specification.md)
  - Success feedback patterns: section 7.1
  - Toast notifications: section 6.1

- **Epics:** [docs/epics.md](../epics.md)
  - Story 2.6 acceptance criteria: lines 538-567
  - Prerequisites: Story 2.5 (Guest Mode), Story 2.2 (Sign Up Flow)

- **PRD:** [docs/prd.md](../prd.md)
  - FR5: Guest users can convert to full accounts without losing progress
  - NFR16: No data loss during conversion

- **Previous Stories:**
  - [docs/sprint-artifacts/2-5-guest-mode.md](./2-5-guest-mode.md) - Guest creation patterns, clearGuestSession()
  - [docs/sprint-artifacts/2-2-sign-up-flow.md](./2-2-sign-up-flow.md) - Signup form patterns
  - [docs/sprint-artifacts/2-3-login-flow.md](./2-3-login-flow.md) - Sync service patterns

## Change Log

### 2025-12-28 - Story Created

**Agent:** Claude Sonnet 4.5 (create-story workflow)

**Changes:**
- Created story 2-6-guest-to-account-conversion from epics breakdown
- Extracted acceptance criteria from Epic 2 Story 2.6 (epics.md lines 538-567)
- Derived tasks and subtasks from acceptance criteria and tech spec
- Analyzed previous story (2-5-guest-mode) for learnings and patterns
- Identified guest management patterns: createGuest(), clearGuestSession()
- Identified Dexie transaction pattern for atomic data migration
- Added convertGuestToAccount() helper specification
- Created comprehensive dev notes with architecture alignment
- Documented guest conversion flow from tech spec (lines 409-430)
- Included data migration strategy (transaction-based, all-or-nothing)
- Included sync queue pattern for cloud upload
- Referenced zero data loss requirement (NFR16)
- Noted error handling: email exists, network failure, migration failure
- Documented cleanup pattern: localStorage removal, userStore update

**Learnings from Previous Story (2-5-guest-mode):**
- **New Files Created:** `guest.ts` with createGuest(), restoreGuestSession(), clearGuestSession()
- **Services to Reuse:** User store (isGuest flag), Dexie database (transactions), sync service (triggerSync())
- **Patterns Established:** Guest user creation with UUID, localStorage persistence, Dexie-first storage
- **Architecture:** Offline-first pattern maintained, no cloud sync for guest data
- **Files Modified:** GuestBanner component available for conversion trigger, signup page pattern established
- **Technical Debt:** None identified
- **Warnings for This Story:**
  - Use Dexie.transaction() for atomicity (prevent partial migrations)
  - Handle email uniqueness errors gracefully (friendly message)
  - Don't delete guest data until conversion fully succeeds
  - Test rollback scenarios thoroughly
- **Review Findings:** All 6 ACs met, 39/39 tasks verified, comprehensive test coverage
- **Pending Items:** None affecting this story

**Status:** drafted (ready for story-ready workflow)

## Dev Agent Record

### Context Reference

<!-- Path(s) to story context XML will be added here by context workflow -->

### Agent Model Used

Claude Sonnet 4.5 (claude-sonnet-4-5-20250929)

### Debug Log References

### Completion Notes List

### File List
