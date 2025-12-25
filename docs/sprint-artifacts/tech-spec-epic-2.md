# Epic Technical Specification: User Authentication & Account Management

Date: 2025-12-25
Author: Andrew
Epic ID: 2
Epic Title: User Authentication & Account Management
Status: Ready for Implementation
Stories: 2.1 - 2.8 (8 stories total)

---

## Overview

Epic 2 implements the complete authentication and account management system for PuzzleTrainer, enabling users to create accounts, log in, and maintain their training progress across devices. The epic establishes the foundational Supabase integration for authentication and cloud synchronization while maintaining the offline-first architecture established in Epic 1.

This epic delivers both traditional email/password authentication and a "guest mode" that allows users to try the app without commitment, then seamlessly upgrade to a full account without losing progress. The implementation prioritizes security (Row Level Security policies, httpOnly cookies), data persistence (Dexie ↔ Supabase sync), and user experience (session persistence, password reset flows).

## Objectives and Scope

### In Scope

**Authentication Flows:**
- Email/password signup with account creation (FR1)
- Email/password login with session establishment (FR2)
- Password reset via email verification (FR3)
- Guest mode with local-only storage (FR1, FR5)
- Guest-to-account conversion with data migration (FR5)
- Session persistence across browser sessions (FR2, FR6)
- Logout with session cleanup

**Account Management:**
- User profile viewing and editing (FR4)
- Display name management
- Password change functionality
- Account deletion with data cleanup (NFR11)
- Data export (FR40, covered in Epic 6 but profile access needed here)

**Infrastructure:**
- Supabase project setup with PostgreSQL database
- Supabase Auth configuration (email/password provider)
- Row Level Security (RLS) policies for data isolation
- Dexie ↔ Supabase sync architecture
- Session management in Next.js 15 App Router (Server/Client components)
- Auth middleware for route protection

### Out of Scope

**Deferred to Future Epics:**
- Social auth providers (Google, Apple) - Growth feature
- Multi-factor authentication (MFA) - Vision feature
- Email verification requirement (optional for MVP)
- Account recovery beyond password reset - Vision feature
- User roles and permissions (single-user app for MVP)

**Explicitly Not Included:**
- Training data visualization (Epic 6)
- Gamification features (Epic 7)
- Assessment system (Epic 5)
- Training modules (Epic 3, 4)

## System Architecture Alignment

Epic 2 implements the authentication layer as specified in `architecture.md` ADR-003 (Supabase for Backend Services) and extends the offline-first sync architecture from ADR-002 (Dexie.js for Offline-First Storage).

### Architecture Components Referenced

**From Epic 1 Foundation:**
- **Dexie Database (Story 1.4):** `users` table established; Epic 2 populates with auth user data and establishes sync patterns
- **Zustand Stores (Story 1.5):** `userStore` manages auth state (logged in/out, current user, loading states)
- **Next.js Middleware (architecture.md:149):** Created for auth route protection
- **Supabase Clients (architecture.md:146-150):** Browser client (`src/lib/supabase/client.ts`) and server client (`src/lib/supabase/server.ts`) for auth operations
- **Route Groups (architecture.md:72-80):** `(auth)` layout (no navigation) and `(main)` layout (protected routes with navigation)

### Auth Architecture Patterns

**Session Management (architecture.md:376-388):**
```
Login Page → Supabase Auth → Callback Route → Store Session (Cookie) → Dexie Cache
```

**Offline-First Sync (architecture.md:352-373):**
```
Auth Operations (Sign up, Profile update) → Local Dexie → Sync Queue → Supabase PostgreSQL
```

**Row Level Security (architecture.md:670-676):**
- Users can only read/write their own data: `auth.uid() = user_id`
- Guest users: No RLS (data stays local only)
- Policy enforcement at Supabase database level

### Constraints Applied

- **TypeScript Strict Mode:** All auth code follows naming conventions (kebab-case files, PascalCase components)
- **Path Aliases:** All imports use `@/` alias (e.g., `@/lib/supabase/client`)
- **Error Handling:** API responses follow standard format: `{ data: T | null, error: { code, message, details? } | null }`
- **Dark Mode Default:** Auth pages respect theme from `layout.tsx` (architecture.md:84)

## Detailed Design

### Services and Modules

| Module/Service | Responsibilities | Inputs | Outputs | Owner/Location |
|----------------|------------------|---------|---------|----------------|
| **Supabase Auth Service** | User signup, login, password reset, session management | Email, password, tokens | User object, session tokens, errors | `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts` |
| **Auth Pages (Client)** | UI for signup, login, password reset forms | User input (email/password) | Form submissions, navigation triggers | `src/app/(auth)/signup/page.tsx`, `src/app/(auth)/login/page.tsx`, `src/app/(auth)/reset-password/page.tsx` |
| **Auth Callback Route** | Handle Supabase auth redirect, establish session | Auth tokens from URL params | Session stored in cookies, redirect to app | `src/app/api/auth/callback/route.ts` |
| **Auth Middleware** | Protect routes, redirect unauthorized users | Request with/without auth cookie | Allow/redirect response | `src/middleware.ts` |
| **User Store (Zustand)** | Manage client-side auth state | User object, loading states | Current user, auth status, actions | `src/lib/stores/user-store.ts` (from Epic 1) |
| **Dexie User Operations** | Local user profile cache, CRUD operations | User object from Supabase | Cached user data, query results | `src/lib/db/index.ts` (users table) |
| **Sync Service** | Sync local Dexie data with Supabase PostgreSQL | Sync queue items, online status | Sync success/failure, conflict resolution | `src/lib/db/sync.ts` (new) |
| **Profile Settings Page** | View/edit profile, password change, account deletion | User input (display name, etc.) | Profile updates, confirmations | `src/app/(main)/settings/page.tsx` |
| **Guest Mode Manager** | Create guest user, store locally, convert to full account | Guest user creation trigger, signup data | Guest user ID (UUID), conversion result | `src/lib/auth/guest.ts` (new) |

### Data Models and Contracts

**User Model (Supabase + Dexie)**
```typescript
// src/lib/supabase/types.ts
interface User {
  id: string;                    // Supabase auth.uid() or local UUID for guest
  email: string | null;          // null for guest users
  displayName: string;
  isGuest: boolean;              // true = guest mode, false = full account
  createdAt: Date;
  lastSyncedAt: Date | null;    // null for guest users
}
```

**Supabase Auth Session (from @supabase/ssr)**
```typescript
interface Session {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  user: SupabaseUser;           // Supabase's user type
}
```

**Auth State (Zustand userStore)**
```typescript
// src/lib/stores/user-store.ts
interface UserState {
  user: User | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  isGuest: boolean;

  // Actions
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}
```

**Profile Update Request**
```typescript
interface ProfileUpdateRequest {
  displayName?: string;
  // Future: avatar, preferences
}
```

**Password Change Request**
```typescript
interface PasswordChangeRequest {
  currentPassword: string;
  newPassword: string;
}
```

**Guest Conversion Request**
```typescript
interface GuestConversionRequest {
  email: string;
  password: string;
  guestUserId: string;          // Current guest UUID to migrate data
}
```

**Supabase Database Schema (PostgreSQL)**

```sql
-- profiles table (extends Supabase auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS Policies for profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Trigger to create profile on signup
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
```

**Dexie User Table (from Epic 1, now populated)**
```typescript
// src/lib/db/schema.ts
export interface DexieUser {
  id: string;                    // Supabase auth.uid() or local guest UUID
  email: string | null;
  displayName: string;
  isGuest: boolean;
  createdAt: Date;
  lastSyncedAt: Date | null;
  synced: boolean;               // Has this user been synced to cloud?
}
```

### APIs and Interfaces

**Supabase Auth Methods (via @supabase/supabase-js)**

| Method | Endpoint/Function | Request | Response | Error Codes |
|--------|------------------|---------|----------|-------------|
| Sign Up | `supabase.auth.signUp({ email, password, options })` | `{ email, password, options: { data: { displayName } } }` | `{ data: { user, session }, error: null }` | `'user_already_exists'`, `'weak_password'`, `'invalid_email'` |
| Sign In | `supabase.auth.signInWithPassword({ email, password })` | `{ email, password }` | `{ data: { user, session }, error: null }` | `'invalid_credentials'`, `'email_not_confirmed'` |
| Sign Out | `supabase.auth.signOut()` | None | `{ error: null }` | `'session_not_found'` |
| Password Reset Request | `supabase.auth.resetPasswordForEmail(email, options)` | `email, { redirectTo: '/reset-password' }` | `{ data: {}, error: null }` | `'invalid_email'` |
| Update User | `supabase.auth.updateUser({ password, data })` | `{ password?, data?: { displayName } }` | `{ data: { user }, error: null }` | `'weak_password'`, `'same_password'` |
| Get Session | `supabase.auth.getSession()` | None | `{ data: { session }, error: null }` | `'session_expired'` |
| Refresh Session | `supabase.auth.refreshSession()` | None | `{ data: { session }, error: null }` | `'refresh_token_invalid'` |

**API Routes (Next.js App Router)**

| Route | Method | Purpose | Request Body | Response | Auth Required |
|-------|--------|---------|--------------|----------|---------------|
| `/api/auth/callback` | GET | Handle Supabase auth redirect | Query params: `code`, `next` | Redirect to app or error page | No |
| `/api/sync` | POST | Trigger manual sync (future) | `{ userId }` | `{ data: { synced: number }, error: null }` | Yes |

**Client-Side Auth Helpers**

```typescript
// src/lib/auth/helpers.ts

/**
 * Sign up a new user with email/password
 */
export async function signUp(
  email: string,
  password: string,
  displayName: string
): Promise<{ data: User | null; error: AuthError | null }> {
  // Implementation uses supabase.auth.signUp
  // Creates profile in Supabase, caches in Dexie
  // Returns standardized response
}

/**
 * Sign in existing user
 */
export async function signIn(
  email: string,
  password: string
): Promise<{ data: User | null; error: AuthError | null }> {
  // Implementation uses supabase.auth.signInWithPassword
  // Caches user in Dexie
  // Triggers initial sync
}

/**
 * Sign out current user
 */
export async function signOut(): Promise<{ error: AuthError | null }> {
  // Clears Supabase session
  // Updates userStore
  // Keeps local Dexie data (for potential re-login)
}

/**
 * Create a guest user (local only)
 */
export async function createGuest(): Promise<{ data: User; error: null }> {
  // Generates UUID
  // Creates local Dexie user with isGuest: true
  // Updates userStore
}

/**
 * Convert guest to full account
 */
export async function convertGuestToAccount(
  guestUserId: string,
  email: string,
  password: string,
  displayName: string
): Promise<{ data: User | null; error: AuthError | null }> {
  // 1. Sign up for Supabase account
  // 2. Update all local Dexie records (sessions, progress) with new user ID
  // 3. Queue all records for sync
  // 4. Trigger sync
  // 5. Delete guest user from localStorage
}
```

**Middleware Auth Protection**

```typescript
// src/middleware.ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // Create Supabase client with request/response
  const supabase = createServerClient(/* ... */)

  // Check session
  const { data: { session } } = await supabase.auth.getSession()

  // Protected routes require auth
  if (!session && request.nextUrl.pathname.startsWith('/(main)')) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Auth routes redirect if already logged in
  if (session && request.nextUrl.pathname.startsWith('/(auth)')) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/(main)/:path*', '/(auth)/:path*']
}
```

### Workflows and Sequencing

**Signup Flow Sequence**

```
User                    Signup Page              Supabase Auth         Dexie           Callback Route       Dashboard
  │                          │                         │                  │                   │                │
  ├──Enter email/password───>│                         │                  │                   │                │
  │                          ├──Validate form──────────>│                  │                   │                │
  │                          │                         ├─Create user──────>│                   │                │
  │                          │                         ├─Send confirm email│                   │                │
  │                          │                         ├─Return session────>│                   │                │
  │                          ├──Store in Dexie────────>│                  ├─Cache user data    │                │
  │                          ├──Redirect to callback───────────────────────────>│                │
  │                          │                         │                  │   ├─Set cookie     │                │
  │                          │                         │                  │   ├─Update userStore│                │
  │<─────────────────────────────────────────────────────────────────────────────────Redirect──>│
  │                          │                         │                  │                   │  ├─Load user data
  │<────────────────────────────────────────────────────────────────────────────────────────────Show dashboard
```

**Login Flow Sequence**

```
User                    Login Page               Supabase Auth         Dexie           Callback Route       Dashboard
  │                          │                         │                  │                   │                │
  ├──Enter credentials───────>│                         │                  │                   │                │
  │                          ├──Validate form──────────>│                  │                   │                │
  │                          │                         ├─Verify password───│                   │                │
  │                          │                         ├─Return session────>│                   │                │
  │                          ├──Cache user in Dexie────>│                  ├─Store user        │                │
  │                          ├──Trigger sync─────────────────────────────>│                   │                │
  │                          ├──Redirect to callback───────────────────────────>│                │
  │                          │                         │                  │   ├─Set cookie     │                │
  │<─────────────────────────────────────────────────────────────────────────────────Redirect──>│
  │<────────────────────────────────────────────────────────────────────────────────────────────Show dashboard
```

**Guest Mode Flow**

```
User                    Landing/Signup           Guest Manager         Dexie           userStore
  │                          │                         │                  │                │
  ├──Click "Continue as Guest"────>│                     │                  │                │
  │                          ├──Create guest user──────>│                  │                │
  │                          │                         ├─Generate UUID     │                │
  │                          │                         ├─Create user object│                │
  │                          │                         ├─Save to Dexie─────>│                │
  │                          │                         ├─Save to localStorage│                │
  │                          │                         ├─Update userStore─────────────────────>│
  │<─────────────────────────────────────────────────────────────────────────────Redirect to app
```

**Guest-to-Account Conversion Flow**

```
User                    Conversion UI            Supabase Auth         Dexie           Sync Service
  │                          │                         │                  │                │
  ├──Click "Sign Up"─────────>│                         │                  │                │
  ├──Enter email/password────>│                         │                  │                │
  │                          ├──Get guest user ID───────────────────────────>│                │
  │                          ├──Sign up new account────>│                  │                │
  │                          │                         ├─Create Supabase user│                │
  │                          │                         ├─Return new user ID──>│                │
  │                          ├──Migrate Dexie data─────────────────────────>│                │
  │                          │                         │                  ├─Update sessions  │
  │                          │                         │                  ├─Update progress  │
  │                          │                         │                  ├─Update achievements│
  │                          │                         │                  ├─Queue for sync────>│
  │                          ├──Trigger sync──────────────────────────────────────────────────>│
  │                          │                         │                  │  ├─Sync sessions  │
  │                          │                         │                  │  ├─Sync progress  │
  │                          ├──Delete guest from localStorage─────────────>│                │
  │<──────────────────────────────────────────────────────────────────────────Show success toast
```

**Password Reset Flow**

```
User                    Reset Request Page       Supabase Auth         Email Service    Reset Page
  │                          │                         │                  │                │
  ├──Enter email─────────────>│                         │                  │                │
  │                          ├──Request reset──────────>│                  │                │
  │                          │                         ├─Generate token    │                │
  │                          │                         ├─Send email────────>│                │
  │<─────────────────────────────────────────────────────────────────────────Receive email
  ├──Click reset link──────────────────────────────────────────────────────────────────────>│
  │                          │                         │                  │  ├─Verify token  │
  ├──Enter new password──────────────────────────────────────────────────────────────────────>│
  │                          │                         │                  │  ├─Update password─>│
  │<─────────────────────────────────────────────────────────────────────────────────────────Auto-login + redirect
```

**Session Persistence on App Load**

```
App Load                 Middleware               Supabase Client       Dexie           userStore
  │                          │                         │                  │                │
  ├──Request page────────────>│                         │                  │                │
  │                          ├──Read session cookie────>│                  │                │
  │                          │                         ├─Validate token    │                │
  │                          │                         ├─Return session────>│                │
  │                          ├──Load user from Dexie───────────────────────>│                │
  │                          ├──Update userStore────────────────────────────────────────────>│
  │<─────────────────────────────────────────────────────────────────────────Continue to page

(If session expired)
  │                          │                         │                  │                │
  │                          ├──No valid session       │                  │                │
  │<─────────────────────────────────────────────────────────────────────────Redirect to /login
```

## Non-Functional Requirements

### Performance

| Requirement | Target | Implementation Strategy | Source |
|-------------|--------|------------------------|--------|
| **Login response time** | < 2 seconds from submit to dashboard load | Optimistic UI updates; parallel Dexie caching during auth; prefetch dashboard data | NFR1 (2s load time) |
| **Session validation** | < 100ms middleware check | Use httpOnly cookies (no DB lookup); validate JWT signature only | NFR2 (100ms interactions) |
| **Guest mode creation** | < 500ms from click to app access | Local UUID generation + Dexie write only (no network calls) | NFR2, UX "Speed" principle |
| **Guest conversion** | < 5 seconds for full data migration | Batch Dexie updates; queue sync in background; show progress indicator | User experience requirement |
| **Password reset email** | Delivered within 1 minute | Supabase handles email sending; show confirmation immediately without waiting | Standard auth UX |
| **Offline auth check** | Instant (no network delay) | Middleware reads session cookie; falls back to Dexie if Supabase unavailable | NFR13-16 (offline capability) |

### Security

| Requirement | Implementation | Validation Method | Source |
|-------------|----------------|-------------------|--------|
| **Password storage** | Never stored client-side; Supabase handles hashing (bcrypt) | Code review: no password variables in localStorage/Dexie; Supabase auth audit | NFR9 (encryption at rest) |
| **Session tokens** | Stored in httpOnly cookies (not accessible via JavaScript) | Browser DevTools inspection: cookies flagged httpOnly, Secure, SameSite=Lax | Security best practice |
| **Row Level Security (RLS)** | PostgreSQL policies enforce `auth.uid() = user_id` on all tables | SQL policy review; penetration test: attempt to access other user's data via API | NFR9, architecture.md:670-676 |
| **Password requirements** | Minimum 8 characters enforced client-side + Supabase server-side | E2E test: submit weak password, verify rejection | FR2, security standard |
| **XSS protection** | All user input escaped; React default escaping + CSP headers | Attempt XSS injection in display name field; verify CSP blocks inline scripts | NFR9, Next.js defaults |
| **CSRF protection** | Supabase SDK handles CSRF tokens; Next.js middleware validates origin | Test cross-origin requests; verify rejection | Standard auth security |
| **Data isolation** | Guest data stays local; authenticated user data isolated by RLS | E2E test: verify guest user cannot see other users' data after conversion | NFR10 (no data sharing) |
| **Account deletion** | Cascade delete from Supabase (ON DELETE CASCADE); manual Dexie cleanup | Test account deletion; verify all data removed from both Supabase and Dexie | NFR11 (user can delete account) |
| **HTTPS enforcement** | Vercel enforces HTTPS; redirect HTTP to HTTPS | Production test: attempt HTTP request, verify redirect | NFR9 (in transit encryption) |

**Security Checklist (from Epic 1 Retro Action 4):**

1. ✅ RLS policies on all tables (`profiles`, `sessions`, `assessments`, `progress`, `achievements`)
2. ✅ Passwords never stored client-side
3. ✅ Session tokens in httpOnly cookies
4. ✅ Input validation on all forms (email format, password strength)
5. ✅ Error messages don't leak sensitive info ("Invalid credentials" vs "User not found")
6. ✅ Rate limiting on auth endpoints (Supabase default: 30 req/hour per IP)
7. ✅ CSRF protection via Supabase SDK + Next.js middleware

### Reliability/Availability

| Requirement | Target | Implementation | Source |
|-------------|--------|----------------|--------|
| **Session persistence** | Sessions last 7 days (Supabase default); refresh token valid 60 days | Supabase handles token refresh; middleware checks expiration; auto-refresh if < 60 min remaining | FR2, FR6 (maintain sessions) |
| **Offline auth** | Users remain logged in when offline | Session stored in httpOnly cookie (persists across browser restarts); middleware reads cookie when offline | NFR13-16 (offline capability) |
| **Failed sync recovery** | Sync retries with exponential backoff (1s, 2s, 4s, 8s, max 60s); max 5 attempts before showing error | Sync service tracks retry count; queued operations preserved in Dexie until successful | NFR14-16 (sync reliability) |
| **Graceful degradation** | App works offline in guest mode; authenticated users see sync indicator | Online status hook (`use-online-status.ts`); UI shows "Offline" badge + sync pending count | NFR15 (graceful connection handling) |
| **Data loss prevention** | Zero data loss during guest conversion | Transaction-based Dexie updates; rollback on error; verify all records migrated before deleting guest data | NFR16 (no data loss) |
| **Service availability** | 99.9% uptime (Supabase SLA); fallback to cached data if Supabase down | Monitor Supabase status; serve from Dexie cache during outages; queue writes for later sync | NFR12 (reliable sync) |

### Observability

| Signal Type | Implementation | Purpose | Storage |
|-------------|----------------|---------|---------|
| **Auth events** | Log all auth operations (signup, login, logout, password reset) with timestamps and user IDs (hashed in prod) | Security audit trail; debug auth issues | Vercel logs (production); console (development) |
| **Error tracking** | Log all auth errors with context (error code, user action, stack trace) | Debug failed logins, sync failures; identify patterns | Vercel logs; future: Sentry integration |
| **Sync metrics** | Track sync queue length, successful/failed syncs, retry count, sync duration | Monitor sync health; alert if queue growing | Logged to Vercel; exposed in dev tools panel (future) |
| **Session metrics** | Track session duration, refresh count, expiration events | Understand user engagement; optimize session length | Analytics (future); Vercel logs for now |
| **Performance metrics** | Time auth operations (login, guest creation, conversion); log slow operations (> 2s) | Identify performance bottlenecks; optimize slow paths | Vercel logs; Web Vitals integration (future) |

**Logging Format (architecture.md:498-509):**

```typescript
// Development
console.info({
  level: 'info',
  message: 'User logged in',
  timestamp: new Date().toISOString(),
  userId: 'uuid-hash',
  action: 'login',
  duration: 1234 // ms
})

// Production (Vercel logs)
{
  level: 'info',
  message: 'User logged in',
  timestamp: '2025-12-25T10:30:00.000Z',
  userId: 'sha256-hash',  // Hashed for privacy
  action: 'login',
  duration: 1234,
  environment: 'production'
}
```

**Key Metrics to Track:**

- Signup conversion rate (signup clicks → successful accounts)
- Login success rate (login attempts → successful logins)
- Guest conversion rate (guest users → full accounts)
- Password reset completion rate (reset requests → successful password changes)
- Session expiration rate (sessions expired → re-logins required)
- Sync failure rate (sync attempts → successful syncs)

## Dependencies and Integrations

### External Dependencies (from package.json)

| Dependency | Version | Purpose | Epic 2 Usage |
|------------|---------|---------|--------------|
| `@supabase/supabase-js` | ^2.87.1 | Supabase JavaScript client | Auth operations (signup, login, password reset) |
| `@supabase/ssr` | ^0.8.0 | Supabase SSR helpers for Next.js | Server-side auth in middleware and Server Components |
| `dexie` | ^4.2.1 | IndexedDB wrapper (from Epic 1) | Local user cache, offline auth state |
| `dexie-react-hooks` | ^4.2.0 | React hooks for Dexie | `useLiveQuery` for reactive user data |
| `zustand` | ^5.0.9 | State management (from Epic 1) | `userStore` for global auth state |
| `next` | ^16.0.10 | Next.js framework (from Epic 1) | App Router, middleware, API routes |
| `react` | ^19.2.3 | React library | UI components |
| `sonner` | ^2.0.7 | Toast notifications (from Epic 1) | Auth success/error feedback |

### Integration Points

**Supabase Services:**

| Service | Integration Point | Configuration |
|---------|------------------|---------------|
| Supabase Auth | `supabase.auth.*` methods | Email/password provider enabled; email templates customized; redirect URLs configured |
| Supabase PostgreSQL | RLS-protected tables | `profiles` table with foreign key to `auth.users`; RLS policies enforced |
| Supabase Realtime (future) | Subscribe to profile changes | Not implemented in Epic 2; planned for multi-device sync |

**Environment Variables (.env.local):**

```bash
# Supabase Configuration (PUBLIC - safe for client-side)
NEXT_PUBLIC_SUPABASE_URL=https://[project-ref].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Supabase Admin (SERVER-ONLY - never expose to client)
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# App Configuration
NEXT_PUBLIC_SITE_URL=http://localhost:3000  # For auth redirects
```

**New Files Created in Epic 2:**

```
src/
├── app/
│   ├── (auth)/
│   │   ├── layout.tsx                      # Auth layout (no navigation)
│   │   ├── login/
│   │   │   └── page.tsx                    # Login form
│   │   ├── signup/
│   │   │   └── page.tsx                    # Signup form
│   │   └── reset-password/
│   │       └── page.tsx                    # Password reset
│   ├── (main)/
│   │   └── settings/
│   │       └── page.tsx                    # Profile settings
│   └── api/
│       └── auth/
│           └── callback/
│               └── route.ts                # OAuth callback handler
├── lib/
│   ├── auth/
│   │   ├── helpers.ts                      # Auth helper functions
│   │   └── guest.ts                        # Guest mode management
│   ├── db/
│   │   └── sync.ts                         # Sync service (NEW)
│   └── supabase/
│       ├── client.ts                       # (Updated from Epic 1)
│       ├── server.ts                       # (Updated from Epic 1)
│       └── types.ts                        # (Updated with User, Session types)
└── middleware.ts                           # (Created for route protection)
```

### Migration from Epic 1

**Modified Files:**

- `src/lib/stores/user-store.ts` - Populated with auth state and actions
- `src/lib/db/index.ts` - `users` table now actively used
- `src/components/layout/header.tsx` - Add user avatar and profile dropdown
- `src/components/layout/mobile-nav.tsx` - Add profile tab

**Data Migration:**

Epic 1 created empty Dexie tables; Epic 2 populates them:

- `users` table: Filled with authenticated users and guest users
- `syncQueue` table: Populated with sync operations during guest conversion

## Acceptance Criteria (Authoritative)

These acceptance criteria are extracted from Epic 2 stories (epics.md lines 361-631) and serve as the authoritative source of truth for implementation and testing.

### Story 2.1: Supabase Project Setup & Configuration

**AC1:** Supabase project created with PostgreSQL database
**AC2:** Auth enabled with email/password provider
**AC3:** Database tables created matching Dexie schema (`profiles`, `sessions`, `assessments`, `skill_progress`, `achievements`)
**AC4:** Row Level Security (RLS) policies applied: users can only access own data
**AC5:** Environment variables set in `.env.local`
**AC6:** Supabase client helpers created for browser and server contexts

### Story 2.2: Sign Up Flow

**AC1:** Account created in Supabase Auth when valid email and password submitted
**AC2:** User profile created in database
**AC3:** Local Dexie user record created
**AC4:** Redirected to assessment intro (or dashboard if skipping)
**AC5:** Welcome toast notification shown
**AC6:** Inline error shown if email already exists ("Email already registered")
**AC7:** Password requirements enforced: 8+ characters, shown with visual feedback
**AC8:** Form validates on blur and on submit
**AC9:** Loading spinner shows during submission

### Story 2.3: Login Flow

**AC1:** Authenticated with Supabase when valid credentials submitted
**AC2:** Session established (JWT in httpOnly cookie)
**AC3:** Local Dexie synced with cloud data
**AC4:** Redirected to dashboard
**AC5:** "Welcome back" toast shown
**AC6:** "Invalid email or password" error shown for invalid credentials
**AC7:** Loading spinner shows during submission
**AC8:** "Remember me" checkbox extends session duration
**AC9:** Link to password reset is available

### Story 2.4: Password Reset Flow

**AC1:** Password reset email sent via Supabase when email entered
**AC2:** Confirmation message shown: "Check your email for reset link"
**AC3:** Email contains link to `/reset-password?token=xxx`
**AC4:** Password updated in Supabase when new password entered with valid token
**AC5:** User logged in automatically after password updated
**AC6:** Redirected to dashboard
**AC7:** "Password updated successfully" toast shown

### Story 2.5: Guest Mode

**AC1:** Anonymous session created locally when "Continue as Guest" clicked
**AC2:** All features work (training, progress tracking, gamification)
**AC3:** Data stored in local Dexie only (not synced to cloud)
**AC4:** Persistent banner shown: "Guest mode - Sign up to save your progress"
**AC5:** Guest indicator shown in profile area
**AC6:** Guest data persists across browser sessions (localStorage/IndexedDB)

### Story 2.6: Guest to Account Conversion

**AC1:** Signup form shown when upgrade clicked
**AC2:** All local data migrated after account created: sessions, progress, achievements, XP, level
**AC3:** Data syncs to Supabase cloud
**AC4:** Guest banner disappears
**AC5:** "Account created! Your progress has been saved." toast shown

### Story 2.7: User Profile & Settings Page

**AC1:** Email address displayed (read-only)
**AC2:** Display name is editable
**AC3:** Account created date shown
**AC4:** "Change Password" button available
**AC5:** "Delete Account" button with confirmation available
**AC6:** "Export My Data" button available
**AC7:** "Log Out" button available
**AC8:** Changes save immediately with success feedback
**AC9:** Profile updates sync to Supabase

### Story 2.8: Session Persistence & Auth State

**AC1:** User stays logged in when returning to app (session persisted)
**AC2:** User data loads from local cache immediately
**AC3:** Background sync checks for cloud updates
**AC4:** Redirected to login with message if session expired
**AC5:** Logging out clears session and local auth state
**AC6:** Protected routes redirect to login if not authenticated

## Traceability Mapping

This table maps acceptance criteria to technical implementation components and test strategies.

| AC | Spec Section | Component(s)/API(s) | Test Strategy |
|----|--------------|---------------------|---------------|
| **Story 2.1** | | | |
| AC1 | Dependencies → Supabase Services | Supabase project at supabase.com | Manual verification: project exists, database active |
| AC2 | Dependencies → Supabase Services | Supabase Dashboard → Authentication → Providers | E2E test: signup succeeds with email/password |
| AC3 | Data Models → Supabase Database Schema | SQL migrations create tables | Integration test: query each table, verify schema |
| AC4 | Security → Row Level Security | RLS policies in SQL | Penetration test: attempt cross-user data access, verify rejection |
| AC5 | Dependencies → Environment Variables | `.env.local` file | Unit test: verify env vars loaded correctly |
| AC6 | Services → Supabase Auth Service | `src/lib/supabase/client.ts`, `server.ts` | Unit test: client instantiation, auth methods callable |
| **Story 2.2** | | | |
| AC1 | APIs → Supabase Auth Methods | `supabase.auth.signUp()` | E2E test: submit signup form, verify Supabase user created |
| AC2 | Data Models → Supabase Database Schema | `profiles` table + trigger `handle_new_user()` | Integration test: signup → verify profile row exists |
| AC3 | Data Models → Dexie User Table | Dexie `users` table | Integration test: signup → verify Dexie user record |
| AC4 | Workflows → Signup Flow Sequence | Callback route → redirect logic | E2E test: signup flow end-to-end, verify redirect |
| AC5 | UX → Feedback Patterns | Sonner toast component | E2E test: verify toast appears with "Welcome" message |
| AC6 | APIs → Client-Side Auth Helpers | Form validation in `signup/page.tsx` | E2E test: submit existing email, verify error message |
| AC7 | Security → Password Requirements | Client + server validation | Unit test: weak password rejected; E2E test: visual feedback shown |
| AC8 | UX → Form Patterns | Form component with onBlur handlers | E2E test: trigger validation on blur, verify error display |
| AC9 | UX → Loading State Patterns | Button loading state | E2E test: verify spinner during async signup |
| **Story 2.3** | | | |
| AC1 | APIs → Supabase Auth Methods | `supabase.auth.signInWithPassword()` | E2E test: login with valid credentials, verify success |
| AC2 | APIs → Middleware Auth Protection | Callback route sets httpOnly cookie | Integration test: verify cookie set, flags correct (httpOnly, Secure, SameSite) |
| AC3 | Services → Sync Service | `src/lib/db/sync.ts` sync on login | Integration test: login → verify Dexie data synced from Supabase |
| AC4 | Workflows → Login Flow Sequence | Redirect to `/dashboard` | E2E test: login → verify dashboard URL |
| AC5 | UX → Feedback Patterns | Sonner toast | E2E test: verify "Welcome back" toast |
| AC6 | APIs → Supabase Auth Methods | Error handling in login form | E2E test: invalid credentials → verify error message |
| AC7 | UX → Loading State Patterns | Button loading state | E2E test: verify spinner during async login |
| AC8 | APIs → Supabase Auth Methods | Session duration parameter | E2E test: "Remember me" → verify extended session |
| AC9 | UX → Feedback Patterns | Link component to `/reset-password` | E2E test: verify link present and clickable |
| **Story 2.4** | | | |
| AC1 | APIs → Supabase Auth Methods | `supabase.auth.resetPasswordForEmail()` | E2E test: submit email → verify Supabase sent reset email |
| AC2 | UX → Feedback Patterns | Confirmation message display | E2E test: verify confirmation text shown |
| AC3 | Dependencies → Supabase Services | Supabase email template config | Manual test: check email inbox, verify link format |
| AC4 | APIs → Supabase Auth Methods | `supabase.auth.updateUser({ password })` | E2E test: reset flow → verify password updated |
| AC5 | Workflows → Password Reset Flow | Auto-login after reset | E2E test: reset → verify session established without re-login |
| AC6 | Workflows → Password Reset Flow | Redirect logic | E2E test: verify redirect to `/dashboard` |
| AC7 | UX → Feedback Patterns | Sonner toast | E2E test: verify success toast message |
| **Story 2.5** | | | |
| AC1 | APIs → Client-Side Auth Helpers | `createGuest()` in `guest.ts` | Unit test: verify guest user object created with UUID |
| AC2 | Dependencies → Integration Points | All app features work with guest user ID | E2E test: guest user completes training session, verify data saved locally |
| AC3 | Data Models → Dexie User Table | Guest user stored with `isGuest: true` | Integration test: verify guest data in Dexie, not synced to Supabase |
| AC4 | UX → Feedback Patterns | Guest banner component | E2E test: verify banner visible, contains upgrade CTA |
| AC5 | Services → User Store (Zustand) | `userStore.isGuest` flag | Unit test: verify isGuest state set correctly |
| AC6 | Data Models → Dexie User Table | Persistence via localStorage + Dexie | E2E test: close browser, reopen → verify guest session restored |
| **Story 2.6** | | | |
| AC1 | APIs → Client-Side Auth Helpers | `convertGuestToAccount()` | E2E test: guest clicks upgrade → verify signup form shown |
| AC2 | APIs → Client-Side Auth Helpers | Data migration logic in `convertGuestToAccount()` | Integration test: guest data (sessions, progress, achievements) migrated to new user ID |
| AC3 | Services → Sync Service | Sync triggered after migration | Integration test: verify all migrated data synced to Supabase |
| AC4 | UX → Feedback Patterns | Guest banner removal | E2E test: after conversion → verify banner not shown |
| AC5 | UX → Feedback Patterns | Sonner toast | E2E test: verify success toast with progress saved message |
| **Story 2.7** | | | |
| AC1 | Data Models → User Model | Profile component displays `user.email` | E2E test: verify email shown, field disabled |
| AC2 | Data Models → Profile Update Request | Editable input field | E2E test: change display name, verify saved |
| AC3 | Data Models → User Model | Display `user.createdAt` | E2E test: verify date shown in readable format |
| AC4 | UX → Feedback Patterns | Button triggers password change dialog | E2E test: click button → verify password change form |
| AC5 | UX → Confirmation Patterns | Confirmation dialog for destructive action | E2E test: click delete → verify confirmation dialog |
| AC6 | Dependencies → Integration Points | Export button calls data export function | E2E test: click export → verify JSON download |
| AC7 | APIs → Client-Side Auth Helpers | `signOut()` function | E2E test: click logout → verify redirected to login |
| AC8 | UX → Feedback Patterns | Toast on save | E2E test: update profile → verify success toast |
| AC9 | Services → Sync Service | Profile updates queued for sync | Integration test: offline update → online → verify synced to Supabase |
| **Story 2.8** | | | |
| AC1 | APIs → Middleware Auth Protection | Middleware reads session cookie | E2E test: login, close browser, reopen → verify still logged in |
| AC2 | Services → Dexie User Operations | User loaded from Dexie cache | Unit test: mock Dexie query → verify user data returned |
| AC3 | Services → Sync Service | Background sync on app load | Integration test: app load → verify sync check initiated |
| AC4 | APIs → Middleware Auth Protection | Expired session handling | E2E test: expire session → verify redirect with message |
| AC5 | APIs → Client-Side Auth Helpers | `signOut()` clears cookies and store | Integration test: logout → verify session cookie deleted, userStore cleared |
| AC6 | APIs → Middleware Auth Protection | Protected route logic | E2E test: access `/dashboard` without auth → verify redirect to `/login` |

## Risks, Assumptions, Open Questions

### Risks (from Epic 1 Retro - Epic 2 Readiness Assessment)

| Risk ID | Risk Description | Likelihood | Impact | Mitigation Strategy | Status |
|---------|------------------|------------|---------|---------------------|--------|
| **R1** | RLS policy security vulnerabilities (incorrect policies allow cross-user data access) | Medium | CRITICAL | Action 4 (Epic 1 Retro): Security checklist created; RLS policies code-reviewed; penetration testing during Story 2.1 | Mitigated by Action 4 |
| **R2** | Offline sync data loss during guest conversion | Medium | HIGH | Action 5 (Epic 1 Retro): Conflict resolution strategy documented; transaction-based Dexie updates with rollback; verify all data migrated before deleting guest | Mitigated by Action 5 |
| **R3** | Email verification testing difficulty in dev environment | High | MEDIUM | Action 6 (Epic 1 Retro): Mailtrap or dev email service configured; mock email service in tests | Mitigated by Action 6 |
| **R4** | Auth session bugs in Server vs Client Components | Medium | HIGH | Action 7 (Epic 1 Retro): Study Supabase + Next.js App Router patterns before Story 2.1; follow official Supabase SSR guide | Mitigated by Action 7 |
| **R5** | False task completion (repeat of Epic 1 Story 1.3) | Low | MEDIUM | Action 1 (Epic 1 Retro): AC verification checklist enforced before marking tasks complete | Process improvement |
| **R6** | Test failures in code review (repeat of Epic 1 Story 1.4) | Low | MEDIUM | Action 2 (Epic 1 Retro): Run full test suite locally before code review submission | Process improvement |
| **R7** | Supabase rate limiting on auth endpoints during testing | Low | LOW | Respect Supabase rate limits (30 req/hour per IP); use test accounts sparingly; mock Supabase in unit tests | Accepted risk |
| **R8** | Password reset email delivery delays | Low | LOW | Show immediate confirmation message; set user expectation of "up to 5 minutes"; Supabase handles delivery | Accepted risk |

### Assumptions

| ID | Assumption | Validation Method | Risk if Invalid |
|----|------------|-------------------|-----------------|
| **A1** | Supabase free tier limits (50k MAU, 500MB database) are sufficient for MVP | Monitor Supabase usage dashboard | Need to upgrade to paid tier sooner than expected |
| **A2** | Browser IndexedDB quota (50MB minimum, typically 1GB+) is sufficient for local guest data | Test with large dataset; monitor quota usage | Guest data limited or needs cleanup strategy |
| **A3** | Users will accept httpOnly cookies (required for secure session storage) | Standard auth UX; no known browser restrictions | None - httpOnly is required for security |
| **A4** | Email provider (Supabase default) delivers emails reliably | Monitor email delivery rates | Switch to custom SMTP provider (SendGrid, Postmark) |
| **A5** | Guest-to-account conversion is rare enough that data migration performance is acceptable | Monitor conversion rate; optimize if > 20% of guests convert | Need to optimize migration (batch updates, background processing) |
| **A6** | Password reset token expiration (1 hour default) is acceptable | User feedback during testing | Adjust expiration time if needed |
| **A7** | Session persistence (7 days) meets user expectations | User feedback; monitor re-login frequency | Adjust session duration or add "Remember me" option |

### Open Questions (to resolve during Epic 2)

| ID | Question | Proposed Answer | Decision Point | Owner |
|----|----------|-----------------|----------------|-------|
| **Q1** | Should email verification be required for signup? | No (optional for MVP); users can use app immediately after signup; email verification added in Growth phase | Story 2.2 | Andrew |
| **Q2** | How should we handle concurrent logins (same user on multiple devices)? | Allow concurrent sessions; Supabase handles this by default with JWT tokens | Story 2.3 | Andrew |
| **Q3** | Should we implement session inactivity timeout? | No for MVP; Supabase default session duration (7 days) is sufficient | Story 2.8 | Andrew |
| **Q4** | How to handle guest data when localStorage quota exceeded? | Show warning when approaching quota (90%); offer upgrade to full account; as last resort, delete oldest sessions | Story 2.5 | Andrew |
| **Q5** | Should password change require current password verification? | Yes for security; implement in Story 2.7 | Story 2.7 | Andrew |
| **Q6** | How to test RLS policies without direct database access in tests? | Use Supabase client with different user sessions; attempt unauthorized operations; verify rejection | Story 2.1 | Andrew |
| **Q7** | Should account deletion be soft delete (mark as deleted) or hard delete (permanent)? | Hard delete for MVP (NFR11 requires user can delete data); soft delete in future for audit trail | Story 2.7 | Andrew |
| **Q8** | How to handle sync conflicts (user updates profile on two devices while offline)? | Last-write-wins for MVP (simpler); track `updated_at` timestamp; future: conflict resolution UI | Story 2.3, 2.8 | Andrew |

## Test Strategy Summary

Epic 2 follows the ATDD (Acceptance Test-Driven Development) workflow established in Epic 1, with enhanced focus on security testing and integration testing for Supabase ↔ Dexie sync.

### Test Levels

| Test Level | Framework | Coverage | Priority | Epic 2 Focus |
|------------|-----------|----------|----------|--------------|
| **Unit Tests** | Vitest | Pure functions, auth helpers, validation logic | P1-P2 | Auth helper functions (`signUp`, `signIn`, `createGuest`, `convertGuestToAccount`), password validation, email validation, JWT parsing |
| **Integration Tests** | Vitest + fake-indexeddb | Dexie ↔ Supabase sync, RLS policies, database triggers | P0-P1 | Sync service, guest data migration, RLS policy enforcement, profile trigger (`handle_new_user`) |
| **E2E Tests** | Playwright | Complete user flows (signup, login, guest mode, password reset) | P0-P1 | All 8 stories have end-to-end coverage; auth flows tested in real browser environment |

### Test Priorities (from tests/README.md)

- **[P0] Critical:** Auth middleware, RLS policies, session persistence, guest conversion (data migration)
- **[P1] High:** Signup flow, login flow, password reset, profile updates, logout
- **[P2] Medium:** Form validation, error messages, loading states, toast notifications
- **[P3] Low:** Edge cases (concurrent logins, expired tokens, rate limiting)

### ATDD Workflow (RED-GREEN-REFACTOR)

**Phase 1: RED (Write failing tests)**
1. Write E2E test for acceptance criteria (e.g., "User can sign up with email/password")
2. Write integration tests for Supabase/Dexie operations
3. Write unit tests for auth helper functions
4. Run tests → ALL FAIL (no implementation yet)

**Phase 2: GREEN (Implement to pass tests)**
1. Implement minimum code to pass tests
2. Run tests iteratively until all pass
3. Code review: verify all ACs met

**Phase 3: REFACTOR (Improve while keeping tests green)**
1. Optimize performance (e.g., reduce Supabase API calls)
2. Improve error handling
3. Add edge case tests as discovered
4. Run tests after each change → ALL PASS

### Epic 2 Specific Testing Strategies

**Security Testing (Story 2.1):**

```typescript
// Penetration test: Attempt cross-user data access
describe('RLS Policy Enforcement', () => {
  it('prevents user A from accessing user B profile', async () => {
    const userA = await createTestUser('userA@test.com')
    const userB = await createTestUser('userB@test.com')

    // Attempt to read user B's profile while logged in as user A
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userB.id)
      .single()

    expect(data).toBeNull()
    expect(error).toBeDefined()
    expect(error.code).toBe('PGRST301') // Row Level Security violation
  })
})
```

**Sync Testing (Story 2.3, 2.6, 2.8):**

```typescript
// Integration test: Verify Dexie → Supabase sync
describe('Profile Sync', () => {
  it('syncs profile updates from Dexie to Supabase', async () => {
    const user = await loginTestUser()

    // Update profile locally (Dexie)
    await db.users.update(user.id, { displayName: 'New Name' })

    // Trigger sync
    await syncService.syncNow()

    // Verify Supabase has updated data
    const { data } = await supabase
      .from('profiles')
      .select('display_name')
      .eq('id', user.id)
      .single()

    expect(data.display_name).toBe('New Name')
  })
})
```

**Guest Conversion Testing (Story 2.6):**

```typescript
// E2E test: Guest-to-account conversion preserves data
describe('Guest Conversion', () => {
  it('migrates all guest data to new account', async () => {
    // Create guest user
    await page.click('[data-testid="continue-as-guest"]')
    const guestId = await page.evaluate(() => localStorage.getItem('guestUserId'))

    // Create training session as guest
    await createTrainingSession()

    // Convert to full account
    await page.click('[data-testid="upgrade-banner"]')
    await page.fill('[name="email"]', 'newuser@test.com')
    await page.fill('[name="password"]', 'SecurePass123')
    await page.click('[type="submit"]')

    // Verify session data migrated
    const { data: sessions } = await supabase
      .from('sessions')
      .select('*')
      .eq('user_id', newUser.id)  // Not guest ID

    expect(sessions.length).toBeGreaterThan(0)
    expect(sessions[0].user_id).not.toBe(guestId)
  })
})
```

**Session Persistence Testing (Story 2.8):**

```typescript
// E2E test: Session survives browser restart
describe('Session Persistence', () => {
  it('maintains session across browser restart', async () => {
    // Login
    await login('user@test.com', 'password')
    expect(page.url()).toContain('/dashboard')

    // Close browser context (simulates browser restart)
    await context.close()
    const newContext = await browser.newContext()
    const newPage = await newContext.newPage()

    // Navigate to protected route
    await newPage.goto('/dashboard')

    // Should NOT redirect to login (session persisted in cookie)
    expect(newPage.url()).toContain('/dashboard')
  })
})
```

### Test Coverage Goals

| Story | Unit Tests | Integration Tests | E2E Tests | Total Test Scenarios (Target) |
|-------|-----------|------------------|-----------|-------------------------------|
| 2.1 | 10 (env vars, client setup) | 15 (RLS, triggers, migrations) | 5 (Supabase UI verification) | 30 |
| 2.2 | 15 (validation, signup helper) | 10 (profile creation, Dexie cache) | 20 (signup flow variants) | 45 |
| 2.3 | 12 (login helper, session parsing) | 12 (sync on login, cache update) | 18 (login flow variants) | 42 |
| 2.4 | 8 (reset helper, token validation) | 5 (email sending mock) | 15 (reset flow) | 28 |
| 2.5 | 10 (guest creation, UUID generation) | 8 (local storage, Dexie isolation) | 12 (guest mode flows) | 30 |
| 2.6 | 15 (conversion logic, data migration) | 20 (migration verification, rollback) | 15 (conversion flow variants) | 50 |
| 2.7 | 12 (profile update, password change) | 10 (sync, deletion cascade) | 18 (settings page interactions) | 40 |
| 2.8 | 8 (session refresh, logout) | 10 (middleware, cookie handling) | 15 (persistence scenarios) | 33 |
| **Total** | **90** | **90** | **118** | **298 test scenarios** |

### Test Execution Strategy

**Pre-Commit (Local):**
```bash
npm run type-check  # TypeScript must pass
npm run test        # All unit + integration tests
npm run test:e2e -- --grep "@P0|@P1"  # Critical + high priority E2E only
```

**CI/CD Pipeline:**
```bash
npm run lint        # Code quality
npm run type-check  # TypeScript validation
npm run test        # All unit + integration tests
npm run test:e2e    # Full E2E suite (all priorities)
npm run build       # Production build must succeed
```

**Code Review Gate:**
- All tests passing (100% pass rate required)
- Test coverage > 80% for new auth code
- Security checklist reviewed (RLS policies, password handling, cookie flags)
- No TypeScript errors (strict mode)

### Test Data Management

**Test Users:**
- `test-user-1@example.com` through `test-user-5@example.com` (seeded in Supabase test project)
- Password: `TestPass123!` (never committed to repo)
- Cleanup after each test run to avoid quota issues

**Test Database:**
- Separate Supabase project for testing (`puzzletrainer-test`)
- Reset after each test suite (truncate tables, reset sequences)
- Dexie uses `fake-indexeddb` in tests (in-memory, no persistence)
