-- Migration: Fix SECURITY DEFINER function warnings from Supabase linter
-- Date: 2026-05-07
-- Issue: Functions exposed to anon/authenticated roles as SECURITY DEFINER
-- Solution: Switch to SECURITY INVOKER where possible, revoke unnecessary permissions

-- ============================================================================
-- 1. Fix current_profile_id() - Switch to SECURITY INVOKER
-- ============================================================================
-- This function only reads from profiles table based on auth.uid()
-- No elevated privileges needed - can run with caller's permissions

create or replace function public.current_profile_id()
returns uuid
language sql
stable
security invoker  -- Changed from implicit SECURITY DEFINER
set search_path = public
as $$
  select id from public.profiles where auth_user_id = auth.uid() and is_active = true limit 1
$$;

comment on function public.current_profile_id() is 
  'Returns the profile ID for the current authenticated user. Runs as SECURITY INVOKER.';


-- ============================================================================
-- 2. Fix current_school_id() - Switch to SECURITY INVOKER
-- ============================================================================
-- This function only reads from profiles table based on auth.uid()
-- No elevated privileges needed - can run with caller's permissions

create or replace function public.current_school_id()
returns uuid
language sql
stable
security invoker  -- Changed from implicit SECURITY DEFINER
set search_path = public
as $$
  select school_id from public.profiles where auth_user_id = auth.uid() and is_active = true limit 1
$$;

comment on function public.current_school_id() is 
  'Returns the school ID for the current authenticated user. Runs as SECURITY INVOKER.';


-- ============================================================================
-- 3. Fix profile_in_school() - Keep SECURITY DEFINER but restrict access
-- ============================================================================
-- This function needs SECURITY DEFINER to call current_school_id()
-- But anonymous users should NOT be able to execute it

-- Revoke execute permission from anon role
revoke execute on function public.profile_in_school(uuid) from anon;

-- Ensure authenticated users can still execute it
grant execute on function public.profile_in_school(uuid) to authenticated;

comment on function public.profile_in_school(uuid) is 
  'Checks if the current user belongs to the specified school. SECURITY DEFINER but restricted to authenticated users only.';


-- ============================================================================
-- Verification queries (for manual testing)
-- ============================================================================
-- Run these to verify the changes:
--
-- 1. Check function security settings:
-- select 
--   proname as function_name,
--   prosecdef as is_security_definer,
--   proacl as permissions
-- from pg_proc 
-- where proname in ('current_profile_id', 'current_school_id', 'profile_in_school')
--   and pronamespace = 'public'::regnamespace;
--
-- 2. Test as authenticated user:
-- select current_profile_id();
-- select current_school_id();
-- select profile_in_school('some-uuid');
--
-- 3. Test as anon (should fail for profile_in_school):
-- set role anon;
-- select profile_in_school('some-uuid');  -- Should get permission denied
-- reset role;
