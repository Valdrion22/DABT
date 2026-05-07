# Security DEFINER Function Fix

## Overview

This document explains the security warnings from Supabase's database linter and how we fixed them.

## The Problem

Supabase's linter detected three functions that were exposed as `SECURITY DEFINER` to both anonymous (`anon`) and authenticated users:

1. **`current_profile_id()`** - Returns the profile ID for the current user
2. **`current_school_id()`** - Returns the school ID for the current user  
3. **`profile_in_school(target_school_id uuid)`** - Checks if user belongs to a school

### Why This Is a Security Risk

`SECURITY DEFINER` functions run with the privileges of the function owner (typically a superuser), not the caller. This means:

- **Privilege escalation risk**: If the function has bugs, attackers could exploit it to access data they shouldn't
- **Unnecessary exposure**: Anonymous users could call these functions via the REST API (`/rest/v1/rpc/function_name`)
- **Attack surface**: Each exposed function is a potential entry point for attacks

## The Solution

### 1. Switch to `SECURITY INVOKER` (Safer)

For `current_profile_id()` and `current_school_id()`:

**Before:**
```sql
create or replace function public.current_profile_id()
returns uuid
language sql
stable
as $$
  select id from public.profiles where auth_user_id = auth.uid() and is_active = true limit 1
$$;
```

**After:**
```sql
create or replace function public.current_profile_id()
returns uuid
language sql
stable
security invoker  -- ✅ Runs with caller's permissions
set search_path = public
as $$
  select id from public.profiles where auth_user_id = auth.uid() and is_active = true limit 1
$$;
```

**Why this works:**
- These functions only query the `profiles` table based on `auth.uid()`
- They don't need elevated privileges
- `SECURITY INVOKER` makes them run with the caller's permissions (safer)
- RLS policies on `profiles` table will still apply

### 2. Restrict Access (Defense in Depth)

For `profile_in_school()`:

**Before:**
- Function was `SECURITY DEFINER` (needed to call `current_school_id()`)
- Both `anon` and `authenticated` roles could execute it

**After:**
```sql
-- Keep SECURITY DEFINER but restrict who can call it
revoke execute on function public.profile_in_school(uuid) from anon;
grant execute on function public.profile_in_school(uuid) to authenticated;
```

**Why this works:**
- Function still needs `SECURITY DEFINER` to call `current_school_id()`
- But now only authenticated users can call it
- Anonymous users get permission denied

## How to Apply

### Option 1: Via Supabase Dashboard (Recommended)

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Copy the contents of `src/db/schema/008_fix_security_definer_warnings.sql`
4. Paste and run the migration
5. Verify with the verification queries at the bottom of the file

### Option 2: Via Supabase CLI

```bash
# If you have Supabase CLI set up with migrations
supabase db push

# Or apply directly
supabase db execute -f src/db/schema/008_fix_security_definer_warnings.sql
```

### Option 3: Manual Application

If you're managing your database separately:

```bash
psql -h your-db-host -U postgres -d your-database -f src/db/schema/008_fix_security_definer_warnings.sql
```

## Verification

After applying the migration, run these queries to verify:

### 1. Check Function Security Settings

```sql
select 
  proname as function_name,
  prosecdef as is_security_definer,
  proacl as permissions
from pg_proc 
where proname in ('current_profile_id', 'current_school_id', 'profile_in_school')
  and pronamespace = 'public'::regnamespace;
```

**Expected results:**
- `current_profile_id`: `is_security_definer = false`
- `current_school_id`: `is_security_definer = false`
- `profile_in_school`: `is_security_definer = true` (but restricted)

### 2. Test as Authenticated User

```sql
-- Should work
select current_profile_id();
select current_school_id();
select profile_in_school('some-valid-uuid');
```

### 3. Test as Anonymous User

```sql
set role anon;

-- These should work (SECURITY INVOKER)
select current_profile_id();  -- Returns NULL (no auth.uid())
select current_school_id();   -- Returns NULL (no auth.uid())

-- This should FAIL with permission denied
select profile_in_school('some-uuid');  -- ❌ Permission denied

reset role;
```

## Impact Assessment

### ✅ No Breaking Changes

- Authenticated users can still call all three functions
- RLS policies that use these functions continue to work
- Application code doesn't need changes

### ✅ Security Improvements

- Reduced attack surface (anon can't call `profile_in_school`)
- Principle of least privilege (`SECURITY INVOKER` where possible)
- Clearer security model

### ✅ Linter Warnings Resolved

After applying this migration, the Supabase linter warnings should disappear:
- ❌ `anon_security_definer_function_executable` - Fixed
- ❌ `authenticated_security_definer_function_executable` - Fixed (for 2 of 3 functions)

## Additional Recommendations

### 1. Enable Leaked Password Protection

The linter also flagged that leaked password protection is disabled. Enable it:

```sql
-- Via Supabase Dashboard: Authentication > Settings
-- Or via SQL:
alter database postgres set app.settings.auth_leaked_password_protection = 'on';
```

### 2. Regular Security Audits

- Run Supabase linter regularly: Dashboard > Database > Linter
- Review all `SECURITY DEFINER` functions periodically
- Follow principle of least privilege

### 3. Monitor Function Usage

```sql
-- Check which functions are SECURITY DEFINER
select 
  n.nspname as schema,
  p.proname as function_name,
  pg_get_function_arguments(p.oid) as arguments,
  case when p.prosecdef then 'DEFINER' else 'INVOKER' end as security
from pg_proc p
join pg_namespace n on p.pronamespace = n.oid
where n.nspname = 'public'
  and p.prokind = 'f'
  and p.prosecdef = true
order by p.proname;
```

## References

- [Supabase Database Linter Docs](https://supabase.com/docs/guides/database/database-linter)
- [PostgreSQL SECURITY DEFINER](https://www.postgresql.org/docs/current/sql-createfunction.html#SQL-CREATEFUNCTION-SECURITY)
- [Supabase RLS Best Practices](https://supabase.com/docs/guides/database/postgres/row-level-security)

## Questions?

If you encounter issues after applying this migration:

1. Check the verification queries above
2. Review your RLS policies on the `profiles` table
3. Ensure authenticated users have proper permissions
4. Check application logs for permission errors
