-- ============================================================================
-- QUICK FIX: Security DEFINER Function Warnings
-- ============================================================================
-- Copy and paste this entire file into Supabase SQL Editor and run it
-- This will fix all 6 security warnings from the database linter
-- ============================================================================

-- 1. Fix current_profile_id() - Switch to SECURITY INVOKER
create or replace function public.current_profile_id()
returns uuid
language sql
stable
security invoker
set search_path = public
as $$
  select id from public.profiles where auth_user_id = auth.uid() and is_active = true limit 1
$$;

-- 2. Fix current_school_id() - Switch to SECURITY INVOKER
create or replace function public.current_school_id()
returns uuid
language sql
stable
security invoker
set search_path = public
as $$
  select school_id from public.profiles where auth_user_id = auth.uid() and is_active = true limit 1
$$;

-- 3. Fix profile_in_school() - Revoke anon access
revoke execute on function public.profile_in_school(uuid) from anon;
grant execute on function public.profile_in_school(uuid) to authenticated;

-- ============================================================================
-- DONE! The warnings should now be resolved.
-- ============================================================================
-- To verify, run the Database Linter again in your Supabase dashboard
-- Or run this query to check the function security settings:

-- select 
--   proname as function_name,
--   case when prosecdef then 'DEFINER' else 'INVOKER' end as security_type,
--   proacl as permissions
-- from pg_proc 
-- where proname in ('current_profile_id', 'current_school_id', 'profile_in_school')
--   and pronamespace = 'public'::regnamespace;
