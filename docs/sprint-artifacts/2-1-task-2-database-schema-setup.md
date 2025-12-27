# Task 2: Database Schema Setup Guide

**Story:** 2.1 - Supabase Project Setup & Configuration
**Task:** Create database schema and tables (AC: #3)
**Last Updated:** 2025-12-27

## Overview

This guide provides detailed SQL scripts and instructions for creating all database tables in Supabase. The schema matches the Dexie IndexedDB schema from Story 1.4 to enable seamless offline-first data synchronization.

## Prerequisites

- ✅ Subtask 2.1 completed (SQL Editor open in Supabase Dashboard)
- ✅ Supabase project created and database provisioned
- ✅ You're logged into the Supabase Dashboard

## Table of Contents

1. [Subtask 2.2: Create profiles table](#subtask-22-create-profiles-table)
2. [Subtask 2.3: Create sessions table](#subtask-23-create-sessions-table)
3. [Subtask 2.4: Create assessments table](#subtask-24-create-assessments-table)
4. [Subtask 2.5: Create skill_progress table](#subtask-25-create-skill_progress-table)
5. [Subtask 2.6: Create achievements table](#subtask-26-create-achievements-table)
6. [Subtask 2.7: Add foreign key constraints](#subtask-27-add-foreign-key-constraints)
7. [Subtask 2.8: Add indexes](#subtask-28-add-indexes-on-user_id-columns)
8. [Subtask 2.9: Create trigger function](#subtask-29-set-up-handle_new_user-trigger-function)
9. [Complete All-in-One Script](#complete-setup-script-all-in-one)
10. [Final Verification](#final-verification)

---

## Subtask 2.2: Create `profiles` table

**Purpose:** Extends Supabase's built-in `auth.users` with additional profile information.

### SQL Script

```sql
-- Create profiles table
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add comment for documentation
COMMENT ON TABLE profiles IS 'User profile information, extends auth.users';
COMMENT ON COLUMN profiles.id IS 'References auth.users(id), automatically deleted when user deleted';
COMMENT ON COLUMN profiles.display_name IS 'User chosen display name';
```

### Validation Query

```sql
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'profiles'
ORDER BY ordinal_position;
```

**Expected Output:**
```
column_name   | data_type                   | is_nullable
--------------+-----------------------------+------------
id            | uuid                        | NO
display_name  | text                        | NO
created_at    | timestamp with time zone    | YES
updated_at    | timestamp with time zone    | YES
```

---

## Subtask 2.3: Create `sessions` table

**Purpose:** Stores training session data with performance metrics and round-by-round results.

### Schema Details

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key, auto-generated |
| user_id | UUID | Foreign key to auth.users |
| module_id | TEXT | Training module identifier (e.g., "pattern-recognition") |
| skill_id | TEXT | Specific skill identifier (e.g., "fragment-matching") |
| difficulty | TEXT | One of: 'easy', 'medium', 'hard' |
| started_at | TIMESTAMPTZ | When session began |
| completed_at | TIMESTAMPTZ | When session ended (NULL if abandoned) |
| status | TEXT | One of: 'in_progress', 'completed', 'abandoned' |
| duration_ms | INTEGER | Total duration in milliseconds |
| score | INTEGER | Score from 0-100 |
| rounds | JSONB | Array of RoundResult objects |
| xp_earned | INTEGER | Experience points earned |
| synced | BOOLEAN | Sync status with local IndexedDB |

### SQL Script

```sql
-- Create sessions table
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  module_id TEXT NOT NULL,
  skill_id TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  started_at TIMESTAMP WITH TIME ZONE NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'abandoned')),
  duration_ms INTEGER NOT NULL DEFAULT 0,
  score INTEGER NOT NULL DEFAULT 0 CHECK (score >= 0 AND score <= 100),
  rounds JSONB NOT NULL DEFAULT '[]',
  xp_earned INTEGER NOT NULL DEFAULT 0,
  synced BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add comments
COMMENT ON TABLE sessions IS 'Training session records with performance metrics';
COMMENT ON COLUMN sessions.rounds IS 'Array of RoundResult objects: [{roundNumber, correct, responseTimeMs, timestamp}]';
COMMENT ON COLUMN sessions.synced IS 'Sync status with local IndexedDB';
```

### Validation Query

```sql
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_name = 'sessions'
ORDER BY ordinal_position;
```

---

## Subtask 2.4: Create `assessments` table

**Purpose:** Stores comprehensive skill assessment results.

### Schema Details

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key, auto-generated |
| user_id | UUID | Foreign key to auth.users |
| completed_at | TIMESTAMPTZ | When assessment was completed |
| skill_scores | JSONB | Map of skillId → score (0-100) |
| weakest_skills | TEXT[] | Array of skillIds, sorted by weakness |
| recommendations | TEXT[] | Array of recommended moduleIds |
| synced | BOOLEAN | Sync status with local IndexedDB |

### SQL Script

```sql
-- Create assessments table
CREATE TABLE assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE NOT NULL,
  skill_scores JSONB NOT NULL DEFAULT '{}',
  weakest_skills TEXT[] NOT NULL DEFAULT '{}',
  recommendations TEXT[] NOT NULL DEFAULT '{}',
  synced BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add comments
COMMENT ON TABLE assessments IS 'Comprehensive skill assessment results';
COMMENT ON COLUMN assessments.skill_scores IS 'JSON object mapping skillId to score (0-100): {"pattern-recognition": 85, "color-discrimination": 72}';
COMMENT ON COLUMN assessments.weakest_skills IS 'Array of skillIds sorted by weakness (lowest scores first)';
COMMENT ON COLUMN assessments.recommendations IS 'Array of recommended moduleIds based on assessment results';
```

### Validation Query

```sql
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'assessments'
ORDER BY ordinal_position;
```

---

## Subtask 2.5: Create `skill_progress` table

**Purpose:** Tracks user's progression for each individual skill.

### Schema Details

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key, auto-generated |
| user_id | UUID | Foreign key to auth.users |
| skill_id | TEXT | Skill identifier |
| level | INTEGER | Skill level (1-100) |
| sessions_completed | INTEGER | Total sessions for this skill |
| last_trained_at | TIMESTAMPTZ | Last time this skill was trained |
| recorded_at | TIMESTAMPTZ | When this record was created/updated |
| synced | BOOLEAN | Sync status with local IndexedDB |

### SQL Script

```sql
-- Create skill_progress table
CREATE TABLE skill_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  skill_id TEXT NOT NULL,
  level INTEGER NOT NULL DEFAULT 1 CHECK (level >= 1 AND level <= 100),
  sessions_completed INTEGER NOT NULL DEFAULT 0,
  last_trained_at TIMESTAMP WITH TIME ZONE NOT NULL,
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  synced BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, skill_id)
);

-- Add comments
COMMENT ON TABLE skill_progress IS 'Per-skill progression tracking for each user';
COMMENT ON COLUMN skill_progress.level IS 'Skill level from 1-100';
COMMENT ON COLUMN skill_progress.sessions_completed IS 'Total number of training sessions for this skill';
COMMENT ON CONSTRAINT skill_progress_user_id_skill_id_key ON skill_progress IS 'Ensures one progress record per user per skill';
```

### Validation Query

```sql
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'skill_progress'
ORDER BY ordinal_position;
```

---

## Subtask 2.6: Create `achievements` table

**Purpose:** Tracks earned achievements for each user.

### Schema Details

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key, auto-generated |
| user_id | UUID | Foreign key to auth.users |
| achievement_id | TEXT | References static achievement definition |
| earned_at | TIMESTAMPTZ | When achievement was unlocked |
| synced | BOOLEAN | Sync status with local IndexedDB |

### SQL Script

```sql
-- Create achievements table
CREATE TABLE achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  achievement_id TEXT NOT NULL,
  earned_at TIMESTAMP WITH TIME ZONE NOT NULL,
  synced BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, achievement_id)
);

-- Add comments
COMMENT ON TABLE achievements IS 'User achievement records';
COMMENT ON COLUMN achievements.achievement_id IS 'References static achievement definition (e.g., "first-session", "7-day-streak")';
COMMENT ON CONSTRAINT achievements_user_id_achievement_id_key ON achievements IS 'Prevents duplicate achievements for same user';
```

### Validation Query

```sql
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'achievements'
ORDER BY ordinal_position;
```

---

## Subtask 2.7: Add foreign key constraints

**Purpose:** Enforce referential integrity - all user_id columns must reference valid users. When a user is deleted, all their data is automatically removed (CASCADE).

### SQL Script

```sql
-- Add foreign key constraints to sessions
ALTER TABLE sessions
  ADD CONSTRAINT fk_sessions_user
  FOREIGN KEY (user_id)
  REFERENCES auth.users(id)
  ON DELETE CASCADE;

-- Add foreign key constraints to assessments
ALTER TABLE assessments
  ADD CONSTRAINT fk_assessments_user
  FOREIGN KEY (user_id)
  REFERENCES auth.users(id)
  ON DELETE CASCADE;

-- Add foreign key constraints to skill_progress
ALTER TABLE skill_progress
  ADD CONSTRAINT fk_skill_progress_user
  FOREIGN KEY (user_id)
  REFERENCES auth.users(id)
  ON DELETE CASCADE;

-- Add foreign key constraints to achievements
ALTER TABLE achievements
  ADD CONSTRAINT fk_achievements_user
  FOREIGN KEY (user_id)
  REFERENCES auth.users(id)
  ON DELETE CASCADE;
```

### Validation Query

```sql
SELECT
  tc.table_name,
  tc.constraint_name,
  kcu.column_name,
  ccu.table_name AS foreign_table_name,
  ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_name IN ('sessions', 'assessments', 'skill_progress', 'achievements')
ORDER BY tc.table_name;
```

**Expected Output:**
```
table_name       | constraint_name           | column_name | foreign_table_name | foreign_column_name
-----------------+---------------------------+-------------+--------------------+--------------------
achievements     | fk_achievements_user      | user_id     | users              | id
assessments      | fk_assessments_user       | user_id     | users              | id
sessions         | fk_sessions_user          | user_id     | users              | id
skill_progress   | fk_skill_progress_user    | user_id     | users              | id
```

---

## Subtask 2.8: Add indexes on user_id columns

**Purpose:** Dramatically improve query performance when filtering by user. Queries like "get all sessions for user X" will use these indexes instead of full table scans.

### Index Strategy

- **Simple indexes:** For basic user lookups
- **Composite indexes:** For common query patterns (user + status, user + date)
- **DESC ordering:** For date-based indexes to optimize "recent first" queries

### SQL Script

```sql
-- Index on sessions.user_id for fast user session queries
CREATE INDEX idx_sessions_user_id ON sessions(user_id);

-- Composite index for sessions by user and status (common query pattern)
CREATE INDEX idx_sessions_user_status ON sessions(user_id, status);

-- Composite index for sessions by user and started_at (for date range queries)
CREATE INDEX idx_sessions_user_started ON sessions(user_id, started_at DESC);

-- Index on assessments.user_id
CREATE INDEX idx_assessments_user_id ON assessments(user_id);

-- Composite index for assessments by user and completion date
CREATE INDEX idx_assessments_user_completed ON assessments(user_id, completed_at DESC);

-- Index on skill_progress.user_id
CREATE INDEX idx_skill_progress_user_id ON skill_progress(user_id);

-- Composite index for skill progress by user and skill (exact match queries)
CREATE INDEX idx_skill_progress_user_skill ON skill_progress(user_id, skill_id);

-- Index on achievements.user_id
CREATE INDEX idx_achievements_user_id ON achievements(user_id);

-- Additional index for achievements by earned date
CREATE INDEX idx_achievements_user_earned ON achievements(user_id, earned_at DESC);
```

### Validation Query

```sql
SELECT
  tablename,
  indexname,
  indexdef
FROM pg_indexes
WHERE tablename IN ('sessions', 'assessments', 'skill_progress', 'achievements')
  AND schemaname = 'public'
ORDER BY tablename, indexname;
```

**Expected Output:** 10 indexes total
- 3 indexes on sessions
- 2 indexes on assessments
- 2 indexes on skill_progress
- 2 indexes on achievements
- Plus automatic UNIQUE constraint indexes

---

## Subtask 2.9: Set up `handle_new_user()` trigger function

**Purpose:** Automatically create a profile record when a new user signs up via Supabase Auth. This ensures every user in `auth.users` has a corresponding `profiles` record.

### How It Works

1. User signs up via `supabase.auth.signUp({ email, password, options: { data: { displayName } } })`
2. Supabase creates record in `auth.users` table
3. Trigger fires AFTER INSERT
4. Trigger function creates matching record in `profiles` table
5. Display name comes from `raw_user_meta_data`, defaults to "User" if not provided

### SQL Script

```sql
-- Create trigger function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', 'User')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add comment
COMMENT ON FUNCTION public.handle_new_user IS 'Automatically creates profile when new user signs up';

-- Create trigger on auth.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
```

### Validation Query

```sql
-- Check trigger exists
SELECT
  trigger_name,
  event_object_table,
  action_statement
FROM information_schema.triggers
WHERE trigger_name = 'on_auth_user_created';
```

**Expected Output:**
```
trigger_name            | event_object_table | action_statement
------------------------+--------------------+------------------
on_auth_user_created    | users              | EXECUTE FUNCTION public.handle_new_user()
```

### Testing the Trigger

The trigger will be automatically tested when you create your first user in Story 2.2 (Sign Up Flow). You can manually verify by checking:

```sql
-- After creating a user, verify profile was auto-created
SELECT u.id, u.email, p.display_name
FROM auth.users u
LEFT JOIN profiles p ON u.id = p.id
LIMIT 5;
```

Every user should have a matching profile.

---

## Complete Setup Script (All-in-One)

If you prefer to run everything at once, copy and paste this complete script into the Supabase SQL Editor:

```sql
-- ============================================
-- PuzzleTrainer Database Schema Setup
-- Story 2.1: Supabase Project Setup & Configuration
-- Task 2: Create database schema and tables
-- ============================================

-- 1. Create profiles table
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Create sessions table
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  module_id TEXT NOT NULL,
  skill_id TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  started_at TIMESTAMP WITH TIME ZONE NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'abandoned')),
  duration_ms INTEGER NOT NULL DEFAULT 0,
  score INTEGER NOT NULL DEFAULT 0 CHECK (score >= 0 AND score <= 100),
  rounds JSONB NOT NULL DEFAULT '[]',
  xp_earned INTEGER NOT NULL DEFAULT 0,
  synced BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Create assessments table
CREATE TABLE assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE NOT NULL,
  skill_scores JSONB NOT NULL DEFAULT '{}',
  weakest_skills TEXT[] NOT NULL DEFAULT '{}',
  recommendations TEXT[] NOT NULL DEFAULT '{}',
  synced BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Create skill_progress table
CREATE TABLE skill_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  skill_id TEXT NOT NULL,
  level INTEGER NOT NULL DEFAULT 1 CHECK (level >= 1 AND level <= 100),
  sessions_completed INTEGER NOT NULL DEFAULT 0,
  last_trained_at TIMESTAMP WITH TIME ZONE NOT NULL,
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  synced BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, skill_id)
);

-- 5. Create achievements table
CREATE TABLE achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  achievement_id TEXT NOT NULL,
  earned_at TIMESTAMP WITH TIME ZONE NOT NULL,
  synced BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, achievement_id)
);

-- 6. Add foreign key constraints
ALTER TABLE sessions ADD CONSTRAINT fk_sessions_user
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE assessments ADD CONSTRAINT fk_assessments_user
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE skill_progress ADD CONSTRAINT fk_skill_progress_user
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE achievements ADD CONSTRAINT fk_achievements_user
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- 7. Add indexes for performance
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_user_status ON sessions(user_id, status);
CREATE INDEX idx_sessions_user_started ON sessions(user_id, started_at DESC);

CREATE INDEX idx_assessments_user_id ON assessments(user_id);
CREATE INDEX idx_assessments_user_completed ON assessments(user_id, completed_at DESC);

CREATE INDEX idx_skill_progress_user_id ON skill_progress(user_id);
CREATE INDEX idx_skill_progress_user_skill ON skill_progress(user_id, skill_id);

CREATE INDEX idx_achievements_user_id ON achievements(user_id);
CREATE INDEX idx_achievements_user_earned ON achievements(user_id, earned_at DESC);

-- 8. Create trigger function for auto-profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', 'User'));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 9. Add table comments
COMMENT ON TABLE profiles IS 'User profile information, extends auth.users';
COMMENT ON TABLE sessions IS 'Training session records with performance metrics';
COMMENT ON TABLE assessments IS 'Comprehensive skill assessment results';
COMMENT ON TABLE skill_progress IS 'Per-skill progression tracking for each user';
COMMENT ON TABLE achievements IS 'User achievement records';

COMMENT ON COLUMN sessions.rounds IS 'Array of RoundResult objects: [{roundNumber, correct, responseTimeMs, timestamp}]';
COMMENT ON COLUMN assessments.skill_scores IS 'JSON object mapping skillId to score (0-100)';
```

---

## Final Verification

After running all scripts, verify everything is set up correctly:

### 1. Check All Tables Exist

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('profiles', 'sessions', 'assessments', 'skill_progress', 'achievements')
ORDER BY table_name;
```

**Expected:** 5 tables

### 2. Check All Foreign Keys Exist

```sql
SELECT tc.table_name, tc.constraint_name
FROM information_schema.table_constraints AS tc
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_name IN ('sessions', 'assessments', 'skill_progress', 'achievements')
ORDER BY tc.table_name;
```

**Expected:** 4 foreign keys (one per table except profiles)

### 3. Check All Indexes Exist

```sql
SELECT tablename, COUNT(*) as index_count
FROM pg_indexes
WHERE tablename IN ('sessions', 'assessments', 'skill_progress', 'achievements')
  AND schemaname = 'public'
GROUP BY tablename
ORDER BY tablename;
```

**Expected Output:**
```
tablename        | index_count
-----------------+------------
achievements     | 4  (PK + 2 custom + 1 UNIQUE)
assessments      | 3  (PK + 2 custom)
sessions         | 4  (PK + 3 custom)
skill_progress   | 4  (PK + 2 custom + 1 UNIQUE)
```

### 4. Check Trigger Exists

```sql
SELECT trigger_name, event_object_table
FROM information_schema.triggers
WHERE trigger_name = 'on_auth_user_created';
```

**Expected:** 1 trigger on users table

### 5. Verify Table Schemas

```sql
-- Quick overview of all columns across all tables
SELECT
  table_name,
  COUNT(*) as column_count
FROM information_schema.columns
WHERE table_name IN ('profiles', 'sessions', 'assessments', 'skill_progress', 'achievements')
  AND table_schema = 'public'
GROUP BY table_name
ORDER BY table_name;
```

**Expected Output:**
```
table_name       | column_count
-----------------+-------------
achievements     | 7
assessments      | 9
profiles         | 4
sessions         | 15
skill_progress   | 10
```

---

## Success Checklist

After completing Task 2, you should have:

- ✅ **5 tables created:** profiles, sessions, assessments, skill_progress, achievements
- ✅ **4 foreign keys:** All data tables reference auth.users(id) with CASCADE delete
- ✅ **10 indexes:** Optimized for common query patterns (user lookups, date ranges)
- ✅ **1 trigger function:** Auto-creates profile when user signs up
- ✅ **All validations passed:** Verification queries return expected results
- ✅ **Schema matches Dexie:** Column names align with TypeScript interfaces from Story 1.4

---

## Key Design Decisions

### Data Types

| Dexie (TypeScript) | PostgreSQL | Notes |
|-------------------|------------|-------|
| `string` (UUID) | `UUID` | Primary and foreign keys |
| `string` | `TEXT` | Variable-length text |
| `number` | `INTEGER` | Whole numbers (scores, durations) |
| `Date` | `TIMESTAMP WITH TIME ZONE` | Timezone-aware timestamps |
| `boolean` | `BOOLEAN` | True/false flags |
| `Record<string, number>` | `JSONB` | Key-value maps |
| `RoundResult[]` | `JSONB` | Nested objects |
| `string[]` | `TEXT[]` | Arrays of strings |

### Naming Conventions

- **PostgreSQL:** snake_case (database convention)
- **TypeScript:** camelCase (JavaScript convention)
- **Mapping:** Automatic conversion in Supabase client helpers

Examples:
- `display_name` (SQL) ↔ `displayName` (TypeScript)
- `started_at` (SQL) ↔ `startedAt` (TypeScript)
- `skill_progress` (SQL) ↔ `skillProgress` (TypeScript)

### Constraints

- **CHECK constraints:** Enforce valid values (difficulty, status, score ranges)
- **UNIQUE constraints:** Prevent duplicates (one progress record per user per skill)
- **NOT NULL constraints:** Required fields
- **DEFAULT values:** Sensible defaults reduce client-side complexity
- **CASCADE deletes:** Clean up all user data when user account is deleted

### Performance Optimizations

- **Composite indexes:** Multiple columns for complex queries
- **DESC ordering:** Optimize "recent first" queries
- **JSONB:** Faster than JSON, supports indexing (future optimization)
- **Partial indexes:** Could add later for `WHERE synced = false` queries

---

## Next Steps

1. **Task 3:** Apply Row Level Security (RLS) policies to these tables
2. **Task 4:** Configure environment variables for Supabase connection
3. **Task 5:** Create Supabase client helper files in `src/lib/supabase/`
4. **Task 6:** Document setup in README.md
5. **Task 7:** Write tests to verify schema and RLS policies

---

## References

- **Story File:** [2-1-supabase-project-setup-configuration.md](./2-1-supabase-project-setup-configuration.md)
- **Dexie Schema:** [src/lib/db/schema.ts](../../src/lib/db/schema.ts)
- **Tech Spec:** [tech-spec-epic-2.md](./tech-spec-epic-2.md) - Lines 185-222
- **Architecture:** [docs/architecture.md](../architecture.md) - Data Models section (lines 545-655)
- **Supabase Docs:** [Database Tables](https://supabase.com/docs/guides/database/tables)
- **PostgreSQL Docs:** [Data Types](https://www.postgresql.org/docs/current/datatype.html)

---

## Troubleshooting

### Error: "permission denied for schema auth"

**Solution:** You're trying to query auth.users directly. Use Supabase Dashboard → Authentication → Users instead, or ensure you're using service_role key for admin access.

### Error: "relation 'auth.users' does not exist"

**Solution:** The auth schema might not be enabled. Check your Supabase project is fully provisioned. Wait for database setup to complete.

### Error: "duplicate key value violates unique constraint"

**Solution:** You're trying to create duplicate records. Check the UNIQUE constraints:
- `skill_progress`: One record per (user_id, skill_id)
- `achievements`: One record per (user_id, achievement_id)

### Trigger not firing

**Solution:**
1. Verify trigger exists: `SELECT * FROM information_schema.triggers WHERE trigger_name = 'on_auth_user_created';`
2. Check function exists: `SELECT * FROM pg_proc WHERE proname = 'handle_new_user';`
3. Try creating user via Supabase Dashboard → Authentication → Users
4. Check profiles table for matching record

### Performance issues with large datasets

**Solution:**
1. Verify indexes exist: Run index validation query
2. Check query plan: `EXPLAIN ANALYZE SELECT * FROM sessions WHERE user_id = 'some-uuid';`
3. Ensure you're filtering by indexed columns (user_id, status, dates)
4. Consider adding partial indexes for frequently queried subsets

---

**Document Version:** 1.0
**Last Updated:** 2025-12-27
**Author:** PuzzleTrainer Development Team
**Story:** 2.1 - Supabase Project Setup & Configuration
