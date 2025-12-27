# Task 3: Row Level Security (RLS) Policies Guide

**Story:** 2.1 - Supabase Project Setup & Configuration
**Task:** Apply Row Level Security policies (AC: #4)
**Last Updated:** 2025-12-27

## Overview

Row Level Security (RLS) is PostgreSQL's built-in feature for controlling which rows users can access in a table. In PuzzleTrainer, RLS ensures that users can **only access their own data** - preventing unauthorized access to other users' training sessions, progress, and achievements.

### Why RLS is Critical

Without RLS, anyone with a valid session token could query the database and see **all users' data**. RLS policies enforce data isolation at the database level, so even if client-side code has bugs, the database will reject unauthorized queries.

**Security Pattern:**
- ✅ **With RLS:** User A can only see User A's data, even if they try to query for User B's data
- ❌ **Without RLS:** User A could see everyone's data by crafting custom queries

## Prerequisites

- ✅ Task 1 completed (Supabase project created, Auth enabled)
- ✅ Task 2 completed (All tables created: `profiles`, `sessions`, `assessments`, `skill_progress`, `achievements`)
- ✅ You're logged into the Supabase Dashboard
- ✅ SQL Editor is open

## Table of Contents

1. [Understanding RLS Concepts](#understanding-rls-concepts)
2. [Subtask 3.1-3.4: Profiles Table RLS](#subtask-31-34-profiles-table-rls)
3. [Subtask 3.5-3.6: Sessions Table RLS](#subtask-35-36-sessions-table-rls)
4. [Subtask 3.7: Assessments Table RLS](#subtask-37-assessments-table-rls)
5. [Subtask 3.8: Skill Progress Table RLS](#subtask-38-skill_progress-table-rls)
6. [Subtask 3.9: Achievements Table RLS](#subtask-39-achievements-table-rls)
7. [Subtask 3.10: Test RLS Policies](#subtask-310-test-rls-policies)
8. [Complete All-in-One Script](#complete-rls-setup-script-all-in-one)
9. [Final Verification](#final-verification)
10. [Success Checklist](#success-checklist)
11. [Troubleshooting](#troubleshooting)

---

## Understanding RLS Concepts

### Key PostgreSQL Functions

| Function | Returns | Purpose |
|----------|---------|---------|
| `auth.uid()` | UUID or NULL | Current authenticated user's ID (NULL if not authenticated) |
| `USING (...)` | boolean | **SELECT/UPDATE/DELETE**: Which rows can be read/modified |
| `WITH CHECK (...)` | boolean | **INSERT/UPDATE**: Which rows can be created/modified |

### Policy Types

| Operation | Policy Type | Used For | Example |
|-----------|-------------|----------|---------|
| **SELECT** | `FOR SELECT USING (...)` | Reading data | Users can view own sessions |
| **INSERT** | `FOR INSERT WITH CHECK (...)` | Creating data | Users can create sessions for themselves |
| `UPDATE` | `FOR UPDATE USING (...)` | Modifying data | Users can update own profile |
| **DELETE** | `FOR DELETE USING (...)` | Deleting data | Users can delete own achievements |

### The `auth.uid()` Function

Supabase provides `auth.uid()` which returns:
- The UUID of the currently authenticated user (from JWT token)
- `NULL` if no user is authenticated

**Example:**
```sql
-- This policy allows users to see only their own sessions
CREATE POLICY "Users can view own sessions"
  ON sessions FOR SELECT
  USING (auth.uid() = user_id);
```

When User A (id: `abc-123`) runs `SELECT * FROM sessions`:
- PostgreSQL evaluates: `'abc-123' = user_id` for each row
- Only rows where `user_id = 'abc-123'` are returned
- User A never sees User B's sessions

---

## Subtask 3.1-3.4: Profiles Table RLS

**Purpose:** Allow users to view, insert, and update their own profile. The `profiles.id` is the user's UUID (same as `auth.users.id`), so we use `auth.uid() = id`.

### Step 1: Enable RLS on Profiles

```sql
-- Enable Row Level Security on profiles table
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
```

### Step 2: Create SELECT Policy

**Subtask 3.2:** Users can view own profile

```sql
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);
```

### Step 3: Create INSERT Policy

**Subtask 3.3:** Users can insert own profile

```sql
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);
```

**Note:** In practice, the `handle_new_user()` trigger creates profiles automatically, so users rarely need to INSERT directly. This policy ensures that if they do, they can only create their own profile.

### Step 4: Create UPDATE Policy

**Subtask 3.4:** Users can update own profile

```sql
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);
```

### Validation Query

```sql
-- Check RLS is enabled
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public' AND tablename = 'profiles';
```

**Expected Output:**
```
tablename | rowsecurity
----------+------------
profiles  | true
```

```sql
-- Check all policies exist
SELECT schemaname, tablename, policyname, cmd, qual, with_check
FROM pg_policies
WHERE tablename = 'profiles'
ORDER BY policyname;
```

**Expected Output:** 3 policies (SELECT, INSERT, UPDATE)

---

## Subtask 3.5-3.6: Sessions Table RLS

**Purpose:** Allow users to view, create, update, and delete their own training sessions. Uses `auth.uid() = user_id`.

### SQL Script

```sql
-- Enable RLS on sessions table
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view own sessions
CREATE POLICY "Users can view own sessions"
  ON sessions FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can insert own sessions
CREATE POLICY "Users can insert own sessions"
  ON sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update own sessions
CREATE POLICY "Users can update own sessions"
  ON sessions FOR UPDATE
  USING (auth.uid() = user_id);

-- Policy: Users can delete own sessions
CREATE POLICY "Users can delete own sessions"
  ON sessions FOR DELETE
  USING (auth.uid() = user_id);
```

### Why DELETE Policy?

Users might want to delete old/incomplete sessions from their history. This policy allows that while preventing them from deleting other users' sessions.

### Validation Query

```sql
-- Check RLS enabled and policies exist
SELECT
  tablename,
  COUNT(*) FILTER (WHERE cmd = 'SELECT') AS select_policies,
  COUNT(*) FILTER (WHERE cmd = 'INSERT') AS insert_policies,
  COUNT(*) FILTER (WHERE cmd = 'UPDATE') AS update_policies,
  COUNT(*) FILTER (WHERE cmd = 'DELETE') AS delete_policies
FROM pg_policies
WHERE tablename = 'sessions'
GROUP BY tablename;
```

**Expected Output:**
```
tablename | select_policies | insert_policies | update_policies | delete_policies
----------+-----------------+-----------------+-----------------+----------------
sessions  | 1               | 1               | 1               | 1
```

---

## Subtask 3.7: Assessments Table RLS

**Purpose:** Allow users to manage their own skill assessment results. Uses `auth.uid() = user_id`.

### SQL Script

```sql
-- Enable RLS on assessments table
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view own assessments
CREATE POLICY "Users can view own assessments"
  ON assessments FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can insert own assessments
CREATE POLICY "Users can insert own assessments"
  ON assessments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update own assessments
CREATE POLICY "Users can update own assessments"
  ON assessments FOR UPDATE
  USING (auth.uid() = user_id);

-- Policy: Users can delete own assessments
CREATE POLICY "Users can delete own assessments"
  ON assessments FOR DELETE
  USING (auth.uid() = user_id);
```

### Validation Query

```sql
SELECT policyname, cmd
FROM pg_policies
WHERE tablename = 'assessments'
ORDER BY cmd, policyname;
```

**Expected:** 4 policies (one for each: SELECT, INSERT, UPDATE, DELETE)

---

## Subtask 3.8: Skill Progress Table RLS

**Purpose:** Allow users to track and update their own skill progression. Uses `auth.uid() = user_id`.

### SQL Script

```sql
-- Enable RLS on skill_progress table
ALTER TABLE skill_progress ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view own skill progress
CREATE POLICY "Users can view own skill progress"
  ON skill_progress FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can insert own skill progress
CREATE POLICY "Users can insert own skill progress"
  ON skill_progress FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update own skill progress
CREATE POLICY "Users can update own skill progress"
  ON skill_progress FOR UPDATE
  USING (auth.uid() = user_id);

-- Policy: Users can delete own skill progress
CREATE POLICY "Users can delete own skill progress"
  ON skill_progress FOR DELETE
  USING (auth.uid() = user_id);
```

### Validation Query

```sql
SELECT COUNT(*) AS policy_count
FROM pg_policies
WHERE tablename = 'skill_progress';
```

**Expected:** 4 policies

---

## Subtask 3.9: Achievements Table RLS

**Purpose:** Allow users to view and manage their earned achievements. Uses `auth.uid() = user_id`.

### SQL Script

```sql
-- Enable RLS on achievements table
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view own achievements
CREATE POLICY "Users can view own achievements"
  ON achievements FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can insert own achievements
CREATE POLICY "Users can insert own achievements"
  ON achievements FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update own achievements
CREATE POLICY "Users can update own achievements"
  ON achievements FOR UPDATE
  USING (auth.uid() = user_id);

-- Policy: Users can delete own achievements
CREATE POLICY "Users can delete own achievements"
  ON achievements FOR DELETE
  USING (auth.uid() = user_id);
```

### Validation Query

```sql
SELECT tablename, COUNT(*) AS policy_count
FROM pg_policies
WHERE tablename = 'achievements'
GROUP BY tablename;
```

**Expected:**
```
tablename    | policy_count
-------------+-------------
achievements | 4
```

---

## Subtask 3.10: Test RLS Policies

**Purpose:** Verify that RLS policies actually prevent cross-user data access. This is a **critical security test**.

### Test Strategy

We'll simulate two users and verify:
1. User A can access their own data
2. User A **cannot** access User B's data
3. Unauthenticated requests are blocked

### Test Setup

Since we don't have real users yet, we'll use **administrative queries** to verify the policies are configured correctly. When you create real users in Story 2.2, you'll do end-to-end testing.

### Test 1: Verify RLS is Enabled on All Tables

```sql
SELECT
  tablename,
  rowsecurity AS rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('profiles', 'sessions', 'assessments', 'skill_progress', 'achievements')
ORDER BY tablename;
```

**Expected Output:** All tables should have `rls_enabled = true`

```
tablename      | rls_enabled
---------------+------------
achievements   | true
assessments    | true
profiles       | true
sessions       | true
skill_progress | true
```

### Test 2: Count All Policies

```sql
SELECT
  tablename,
  COUNT(*) AS policy_count
FROM pg_policies
WHERE tablename IN ('profiles', 'sessions', 'assessments', 'skill_progress', 'achievements')
GROUP BY tablename
ORDER BY tablename;
```

**Expected Output:**

```
tablename      | policy_count
---------------+-------------
achievements   | 4
assessments    | 4
profiles       | 3  (no DELETE policy)
sessions       | 4
skill_progress | 4
```

**Total: 19 policies**

### Test 3: Verify Policy Conditions

Check that all policies use the correct `auth.uid()` condition:

```sql
SELECT
  tablename,
  policyname,
  cmd,
  CASE
    WHEN tablename = 'profiles' THEN qual LIKE '%auth.uid() = id%'
    ELSE qual LIKE '%auth.uid() = user_id%'
  END AS correct_condition
FROM pg_policies
WHERE tablename IN ('profiles', 'sessions', 'assessments', 'skill_progress', 'achievements')
ORDER BY tablename, cmd;
```

**Expected:** All rows should have `correct_condition = true`

### Test 4: Manual Security Test (After User Creation)

**When you create users in Story 2.2**, run these tests:

1. **Create two test users:**
   - User A: `test-a@example.com`
   - User B: `test-b@example.com`

2. **Sign in as User A and insert a session:**
```typescript
// In browser console or test file
const { data: session } = await supabase
  .from('sessions')
  .insert({
    user_id: userA.id,  // User A's ID
    module_id: 'test',
    skill_id: 'test',
    difficulty: 'easy',
    started_at: new Date().toISOString(),
  })
  .select()
  .single();
```

3. **Try to read User A's session as User B:**
```typescript
// Sign out User A, sign in as User B
// Try to query User A's session
const { data } = await supabase
  .from('sessions')
  .select('*')
  .eq('id', session.id);  // User A's session ID

// Expected: data should be empty [] or null
// RLS blocks User B from seeing User A's session
```

4. **Verify User B can only see their own data:**
```typescript
// User B should only see sessions where user_id = userB.id
const { data } = await supabase.from('sessions').select('*');
// Should return empty array (User B has no sessions yet)
```

**✅ Security Test Passes If:**
- User A can read/write their own data
- User B **cannot** read User A's data
- User B can only read/write their own data

---

## Complete RLS Setup Script (All-in-One)

If you prefer to run everything at once, copy and paste this complete script into the Supabase SQL Editor:

```sql
-- ============================================
-- PuzzleTrainer Row Level Security Policies
-- Story 2.1: Supabase Project Setup & Configuration
-- Task 3: Apply Row Level Security policies
-- ============================================

-- ==========================================
-- PROFILES TABLE
-- ==========================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Note: No DELETE policy for profiles
-- Profile deletion happens via CASCADE when auth.users record is deleted


-- ==========================================
-- SESSIONS TABLE
-- ==========================================

ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own sessions"
  ON sessions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sessions"
  ON sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sessions"
  ON sessions FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own sessions"
  ON sessions FOR DELETE
  USING (auth.uid() = user_id);


-- ==========================================
-- ASSESSMENTS TABLE
-- ==========================================

ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own assessments"
  ON assessments FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own assessments"
  ON assessments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own assessments"
  ON assessments FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own assessments"
  ON assessments FOR DELETE
  USING (auth.uid() = user_id);


-- ==========================================
-- SKILL_PROGRESS TABLE
-- ==========================================

ALTER TABLE skill_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own skill progress"
  ON skill_progress FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own skill progress"
  ON skill_progress FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own skill progress"
  ON skill_progress FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own skill progress"
  ON skill_progress FOR DELETE
  USING (auth.uid() = user_id);


-- ==========================================
-- ACHIEVEMENTS TABLE
-- ==========================================

ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own achievements"
  ON achievements FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own achievements"
  ON achievements FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own achievements"
  ON achievements FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own achievements"
  ON achievements FOR DELETE
  USING (auth.uid() = user_id);


-- ==========================================
-- VERIFICATION
-- ==========================================

-- Verify RLS is enabled on all tables
DO $$
DECLARE
  table_record RECORD;
  total_tables INTEGER := 0;
  secured_tables INTEGER := 0;
BEGIN
  FOR table_record IN
    SELECT tablename, rowsecurity
    FROM pg_tables
    WHERE schemaname = 'public'
      AND tablename IN ('profiles', 'sessions', 'assessments', 'skill_progress', 'achievements')
  LOOP
    total_tables := total_tables + 1;
    IF table_record.rowsecurity THEN
      secured_tables := secured_tables + 1;
    END IF;
  END LOOP;

  RAISE NOTICE '=== RLS VERIFICATION ===';
  RAISE NOTICE 'Tables with RLS enabled: % / %', secured_tables, total_tables;

  IF secured_tables = total_tables THEN
    RAISE NOTICE 'SUCCESS: All tables have Row Level Security enabled!';
  ELSE
    RAISE WARNING 'INCOMPLETE: Some tables are missing RLS!';
  END IF;
END $$;
```

---

## Final Verification

After running all RLS scripts, verify everything is set up correctly:

### 1. Check RLS Enabled on All Tables

```sql
SELECT
  tablename,
  rowsecurity AS rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('profiles', 'sessions', 'assessments', 'skill_progress', 'achievements')
ORDER BY tablename;
```

**Expected:** All 5 tables with `rls_enabled = true`

### 2. Check Policy Counts by Table

```sql
SELECT
  tablename,
  COUNT(*) AS policy_count,
  ARRAY_AGG(cmd ORDER BY cmd) AS policy_types
FROM pg_policies
WHERE tablename IN ('profiles', 'sessions', 'assessments', 'skill_progress', 'achievements')
GROUP BY tablename
ORDER BY tablename;
```

**Expected Output:**

```
tablename      | policy_count | policy_types
---------------+--------------+------------------------
achievements   | 4            | {DELETE, INSERT, SELECT, UPDATE}
assessments    | 4            | {DELETE, INSERT, SELECT, UPDATE}
profiles       | 3            | {INSERT, SELECT, UPDATE}
sessions       | 4            | {DELETE, INSERT, SELECT, UPDATE}
skill_progress | 4            | {DELETE, INSERT, SELECT, UPDATE}
```

### 3. Verify All Policies Use Correct Conditions

```sql
SELECT
  tablename,
  policyname,
  cmd,
  qual AS using_clause,
  with_check
FROM pg_policies
WHERE tablename IN ('profiles', 'sessions', 'assessments', 'skill_progress', 'achievements')
ORDER BY tablename, cmd;
```

**Expected:** All policies should use:
- `auth.uid() = id` for `profiles` table
- `auth.uid() = user_id` for all other tables

### 4. Security Audit Summary

```sql
-- Comprehensive security audit
SELECT
  'Total RLS-enabled tables' AS metric,
  COUNT(*)::TEXT AS value
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('profiles', 'sessions', 'assessments', 'skill_progress', 'achievements')
  AND rowsecurity = true

UNION ALL

SELECT
  'Total RLS policies',
  COUNT(*)::TEXT
FROM pg_policies
WHERE tablename IN ('profiles', 'sessions', 'assessments', 'skill_progress', 'achievements')

UNION ALL

SELECT
  'SELECT policies',
  COUNT(*)::TEXT
FROM pg_policies
WHERE tablename IN ('profiles', 'sessions', 'assessments', 'skill_progress', 'achievements')
  AND cmd = 'SELECT'

UNION ALL

SELECT
  'INSERT policies',
  COUNT(*)::TEXT
FROM pg_policies
WHERE tablename IN ('profiles', 'sessions', 'assessments', 'skill_progress', 'achievements')
  AND cmd = 'INSERT'

UNION ALL

SELECT
  'UPDATE policies',
  COUNT(*)::TEXT
FROM pg_policies
WHERE tablename IN ('profiles', 'sessions', 'assessments', 'skill_progress', 'achievements')
  AND cmd = 'UPDATE'

UNION ALL

SELECT
  'DELETE policies',
  COUNT(*)::TEXT
FROM pg_policies
WHERE tablename IN ('profiles', 'sessions', 'assessments', 'skill_progress', 'achievements')
  AND cmd = 'DELETE';
```

**Expected Output:**

```
metric                         | value
-------------------------------+------
Total RLS-enabled tables       | 5
Total RLS policies             | 19
SELECT policies                | 5
INSERT policies                | 5
UPDATE policies                | 5
DELETE policies                | 4
```

---

## Success Checklist

After completing Task 3, you should have:

- ✅ **RLS enabled on all 5 tables:** profiles, sessions, assessments, skill_progress, achievements
- ✅ **19 total policies created:**
  - 3 policies on `profiles` (SELECT, INSERT, UPDATE)
  - 4 policies on `sessions` (SELECT, INSERT, UPDATE, DELETE)
  - 4 policies on `assessments` (SELECT, INSERT, UPDATE, DELETE)
  - 4 policies on `skill_progress` (SELECT, INSERT, UPDATE, DELETE)
  - 4 policies on `achievements` (SELECT, INSERT, UPDATE, DELETE)
- ✅ **All policies use correct conditions:**
  - `auth.uid() = id` for profiles
  - `auth.uid() = user_id` for all other tables
- ✅ **All validation queries return expected results**
- ✅ **Security test plan documented** for Story 2.2

---

## Key Design Decisions

### Why No DELETE Policy on Profiles?

The `profiles` table doesn't have a DELETE policy because:
1. Profile deletion happens automatically via `ON DELETE CASCADE` when a user is deleted from `auth.users`
2. Users shouldn't manually delete their profile - they should use the "Delete Account" feature (future story)
3. The CASCADE constraint ensures all related data (sessions, progress, etc.) is cleaned up automatically

### USING vs WITH CHECK

| Clause | Used For | Purpose | Example |
|--------|----------|---------|---------|
| `USING (condition)` | SELECT, UPDATE, DELETE | **Which rows can be read/modified?** | Only show sessions where `user_id` matches current user |
| `WITH CHECK (condition)` | INSERT, UPDATE | **Which rows can be created/modified?** | Only allow creating sessions with current user's `user_id` |

**For UPDATE policies:**
- `USING`: Determines which rows can be selected for updating
- `WITH CHECK`: Validates the new values after update

**Example:**
```sql
-- User can only update their own sessions (USING)
-- And can't change user_id to someone else (WITH CHECK)
CREATE POLICY "Users can update own sessions"
  ON sessions FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);  -- Prevents changing user_id
```

### Policy Naming Convention

All policies follow the pattern: `"Users can [action] own [resource]"`

Examples:
- ✅ `"Users can view own sessions"`
- ✅ `"Users can insert own achievements"`
- ✅ `"Users can update own profile"`

This makes it clear:
1. Who the policy applies to (Users = authenticated users)
2. What action is allowed (view/insert/update/delete)
3. What data scope (own = only their own data)

---

## Security Best Practices

### Defense in Depth

RLS is one layer of security. PuzzleTrainer also implements:

1. **Application-level auth checks:** Client code verifies `user.id` before making requests
2. **API route protection:** Next.js middleware checks authentication before processing
3. **RLS database policies:** Final enforcement at database level (this task)

Even if client code has bugs, RLS prevents unauthorized data access.

### Testing RLS Policies

**Manual Testing (Story 2.2+):**
1. Create two test users (A and B)
2. Insert data as User A
3. Try to read/modify User A's data as User B
4. Verify User B gets empty results (RLS blocks access)

**Automated Testing (Story 2.1 Task 7):**
- Integration tests will use service_role key to create test users
- Tests will verify RLS blocks cross-user access
- Tests will verify legitimate access succeeds

### Common RLS Mistakes to Avoid

❌ **Mistake 1: Forgetting to enable RLS**
```sql
-- Missing: ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own sessions" ON sessions FOR SELECT USING (...);
-- Policy exists but RLS is disabled = no protection!
```

✅ **Correct:** Always enable RLS first, then create policies

❌ **Mistake 2: Using wrong column**
```sql
-- profiles table uses 'id', not 'user_id'
CREATE POLICY "wrong" ON profiles FOR SELECT USING (auth.uid() = user_id);
-- This will fail because profiles.user_id doesn't exist
```

✅ **Correct:** Use `auth.uid() = id` for profiles, `auth.uid() = user_id` for others

❌ **Mistake 3: Missing WITH CHECK on INSERT**
```sql
CREATE POLICY "Users can insert sessions" ON sessions FOR INSERT USING (auth.uid() = user_id);
-- USING doesn't apply to INSERT, need WITH CHECK
```

✅ **Correct:** Use `WITH CHECK` for INSERT policies

---

## Troubleshooting

### Error: "new row violates row-level security policy for table"

**Cause:** You're trying to insert a row that doesn't match the `WITH CHECK` condition.

**Example:**
```typescript
// User A (id: 'aaa-111') tries to insert session for User B
await supabase.from('sessions').insert({
  user_id: 'bbb-222',  // User B's ID
  // ... other fields
});
// Error: auth.uid() = 'aaa-111', but user_id = 'bbb-222' → fails WITH CHECK
```

**Solution:** Ensure `user_id` matches `auth.uid()`:
```typescript
const { data: { user } } = await supabase.auth.getUser();
await supabase.from('sessions').insert({
  user_id: user.id,  // Correct: use authenticated user's ID
  // ... other fields
});
```

### Error: "insufficient privilege" when creating policies

**Cause:** You're not using a privileged connection (service_role or postgres user).

**Solution:**
1. Use Supabase Dashboard SQL Editor (has admin privileges)
2. Or use service_role key in code (never expose this key to clients!)

### RLS Blocks All Access (Even Own Data)

**Cause:** RLS is enabled but no policies exist, or policies are too restrictive.

**Debug:**
```sql
-- Check if RLS is enabled
SELECT tablename, rowsecurity FROM pg_tables WHERE tablename = 'sessions';

-- Check if policies exist
SELECT * FROM pg_policies WHERE tablename = 'sessions';

-- If rowsecurity = true but no policies exist, ALL access is blocked
```

**Solution:** Create at least one policy for each operation (SELECT, INSERT, UPDATE, DELETE).

### Policy Exists But Still Can't Access Data

**Cause:** Policy condition doesn't match your query.

**Debug:**
```sql
-- Test if auth.uid() returns expected value
SELECT auth.uid();  -- Should return your user UUID when authenticated

-- Check what the policy is actually checking
SELECT policyname, qual, with_check FROM pg_policies WHERE tablename = 'sessions';

-- Manually test the condition
SELECT * FROM sessions WHERE auth.uid() = user_id;
```

**Solution:** Verify the policy uses correct column (`id` vs `user_id`) and correct operator (`=` not `==`).

### Can't Delete Policies to Re-Create Them

**Error:** `policy "name" for table "table" already exists`

**Solution:** Drop existing policy first:
```sql
DROP POLICY IF EXISTS "Users can view own sessions" ON sessions;

-- Then re-create
CREATE POLICY "Users can view own sessions" ON sessions FOR SELECT USING (auth.uid() = user_id);
```

### Testing with Service Role Key Bypasses RLS

**Cause:** The `service_role` key bypasses RLS by design (it's for admin operations).

**Solution:** For testing RLS:
1. Use the `anon` key (public key) for client requests
2. Or create real test users and authenticate them
3. Never use `service_role` key in client-side code

---

## Next Steps

After completing Task 3 (RLS policies), proceed to:

1. **Task 4:** Configure environment variables for Supabase connection
2. **Task 5:** Create Supabase client helper files in `src/lib/supabase/`
3. **Task 6:** Document setup in README.md
4. **Task 7:** Write tests to verify RLS policies work correctly
5. **Story 2.2:** Implement Sign Up flow (will test RLS policies end-to-end)

---

## References

- **Story File:** [2-1-supabase-project-setup-configuration.md](./2-1-supabase-project-setup-configuration.md)
- **Tech Spec:** [tech-spec-epic-2.md](./tech-spec-epic-2.md) - Lines 194-207, 487-493
- **Architecture:** [docs/architecture.md](../architecture.md) - Row Level Security section (lines 670-676)
- **Supabase RLS Docs:** [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- **PostgreSQL RLS Docs:** [Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)
- **Epic 1 Retro:** [epic-1-retro-2025-12-25.md](./epic-1-retro-2025-12-25.md) - Action 4: Security Checklist

---

**Document Version:** 1.0
**Last Updated:** 2025-12-27
**Author:** PuzzleTrainer Development Team
**Story:** 2.1 - Supabase Project Setup & Configuration
