# Authentication Setup Guide

## Architecture Overview

Dabt uses a **hybrid authentication architecture**:

- **Clerk**: Identity layer (sign up, login, session management)
- **Supabase**: Data layer (user profiles, roles, permissions, subscriptions)

This gives you the best of both worlds:
- Fast, secure authentication with Clerk
- Full control over user data and business logic with Supabase

## Why This Architecture?

### Clerk Handles:
✅ User sign up / login (email, Google, etc.)  
✅ Session management (JWT tokens)  
✅ Password reset / email verification  
✅ User profile UI (pre-built components)  
✅ Security (rate limiting, bot detection)

### Supabase Handles:
✅ User data storage (roles, school assignments)  
✅ Permissions & authorization  
✅ Subscription management  
✅ Business logic (attendance, intelligence)  
✅ Real-time features (live updates)

## Setup Steps

### 1. Clerk Setup (Authentication)

#### Step 1.1: Create Clerk Account
1. Go to https://clerk.com
2. Sign up for a free account
3. Create a new application
4. Choose "Next.js" as your framework

#### Step 1.2: Get API Keys
1. In Clerk dashboard, go to "API Keys"
2. Copy your keys:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (starts with `pk_test_` or `pk_live_`)
   - `CLERK_SECRET_KEY` (starts with `sk_test_` or `sk_live_`)

#### Step 1.3: Add to Environment Variables
```bash
# apps/web/.env.local
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx
CLERK_SECRET_KEY=sk_test_xxxxx
```

#### Step 1.4: Configure Clerk Settings
In Clerk dashboard:
1. **Email/Password**: Enable email + password authentication
2. **Social Login** (optional): Enable Google, Microsoft, etc.
3. **Phone** (optional): Enable phone number authentication
4. **Paths**: Set redirect URLs:
   - Sign in: `/sign-in`
   - Sign up: `/sign-up`
   - After sign in: `/dashboard`
   - After sign up: `/dashboard`

### 2. Supabase Setup (Database)

#### Step 2.1: Create Supabase Project
1. Go to https://supabase.com
2. Sign up for a free account
3. Create a new project
4. **Important**: Choose region closest to Oman:
   - AWS Middle East (Bahrain) - BEST
   - AWS Mumbai - Good alternative
5. Set a strong database password (save it!)

#### Step 2.2: Get API Keys
1. In Supabase dashboard, go to Settings > API
2. Copy your keys:
   - `Project URL` (your Supabase URL)
   - `anon public` key (safe for client-side)

#### Step 2.3: Add to Environment Variables
```bash
# apps/web/.env.local
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Step 2.4: Create Database Schema
Run this SQL in Supabase SQL Editor:

```sql
-- Users table (synced from Clerk)
CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  clerk_user_id TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('Teacher', 'Principal', 'Student Affairs', 'Parent')),
  school_id INTEGER NOT NULL,
  person_id INTEGER NOT NULL,
  subscription_status TEXT CHECK (subscription_status IN ('active', 'inactive', 'trial')),
  subscription_plan TEXT CHECK (subscription_plan IN ('free', 'pro', 'enterprise')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast lookups
CREATE INDEX idx_users_clerk_id ON users(clerk_user_id);
CREATE INDEX idx_users_school ON users(school_id);

-- Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own data
CREATE POLICY users_read_own ON users
  FOR SELECT
  USING (clerk_user_id = auth.jwt()->>'sub');

-- Policy: Users can update their own data
CREATE POLICY users_update_own ON users
  FOR UPDATE
  USING (clerk_user_id = auth.jwt()->>'sub');
```

### 3. Connect Clerk + Supabase

The connection happens automatically in `auth-context.tsx`:

1. User signs up/in via Clerk
2. Clerk provides `user_id`
3. We call `syncUserToSupabase(clerkUserId, email, name)`
4. Supabase creates/updates user record
5. Returns role, schoolId, personId, subscription info

## Development Mode (No Setup Required)

If you don't add Clerk/Supabase keys, the app runs in **mock mode**:
- Mock user: "أحمد المعلم" (Teacher)
- Mock school: School ID 1
- All features work with mock data

This is perfect for:
- Local development
- Testing UI/UX
- Building features without backend

## Production Checklist

Before deploying to production:

- [ ] Clerk account created
- [ ] Clerk keys added to environment variables
- [ ] Clerk redirect URLs configured
- [ ] Supabase project created (Bahrain/Mumbai region)
- [ ] Supabase keys added to environment variables
- [ ] Database schema created
- [ ] Row Level Security (RLS) enabled
- [ ] Test sign up flow
- [ ] Test sign in flow
- [ ] Test user data sync
- [ ] Test role-based access

## User Flow Example

### New User Sign Up
```
1. User visits /sign-in
2. Clicks "Sign up"
3. Enters email + password (Clerk handles this)
4. Clerk creates user account
5. Clerk redirects to /dashboard
6. AuthProvider detects new Clerk user
7. Calls syncUserToSupabase(clerkUserId, email, name)
8. Supabase creates user record with:
   - clerk_user_id: "user_xxxxx"
   - role: "Teacher" (default)
   - school_id: 1 (TODO: assign based on signup flow)
   - subscription_status: "trial"
9. User sees dashboard with their role
```

### Existing User Sign In
```
1. User visits /sign-in
2. Enters email + password
3. Clerk validates credentials
4. Clerk redirects to /dashboard
5. AuthProvider fetches user from Supabase
6. Returns role, schoolId, personId
7. User sees dashboard with their data
```

## Troubleshooting

### "useUser can only be used within ClerkProvider"
- Make sure Clerk keys are in `.env.local`
- Restart dev server after adding keys
- Check that keys don't contain "placeholder"

### "Supabase not configured"
- Add Supabase URL and anon key to `.env.local`
- Restart dev server
- Check that URL doesn't contain "placeholder"

### User data not syncing
- Check Supabase SQL Editor for errors
- Verify RLS policies are correct
- Check browser console for errors
- Verify Clerk user ID matches Supabase record

## Next Steps

1. **Add Clerk keys** to enable real authentication
2. **Add Supabase keys** to enable data storage
3. **Create database schema** in Supabase
4. **Test sign up flow** with a real email
5. **Customize user roles** based on your needs
6. **Add subscription logic** (Stripe integration)

## Resources

- Clerk Docs: https://clerk.com/docs
- Supabase Docs: https://supabase.com/docs
- Next.js + Clerk: https://clerk.com/docs/quickstarts/nextjs
- Supabase + Next.js: https://supabase.com/docs/guides/getting-started/quickstarts/nextjs
