-- Migration: Fix exposed SECURITY DEFINER helper functions
--
-- Supabase exposes functions in the public API schema as RPC endpoints. These
-- auth helper functions do not need elevated owner privileges, so run them as
-- SECURITY INVOKER and remove anonymous execution.

DO $migration$
BEGIN
  IF to_regprocedure('public.current_profile_id()') IS NOT NULL THEN
    EXECUTE 'ALTER FUNCTION public.current_profile_id() SECURITY INVOKER';
    EXECUTE 'ALTER FUNCTION public.current_profile_id() SET search_path = public, auth';
    EXECUTE 'REVOKE EXECUTE ON FUNCTION public.current_profile_id() FROM PUBLIC, anon';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.current_profile_id() TO authenticated';
    EXECUTE $sql$COMMENT ON FUNCTION public.current_profile_id() IS 'Returns the current user profile id without elevated privileges.'$sql$;
  END IF;

  IF to_regprocedure('public.current_school_id()') IS NOT NULL THEN
    EXECUTE 'ALTER FUNCTION public.current_school_id() SECURITY INVOKER';
    EXECUTE 'ALTER FUNCTION public.current_school_id() SET search_path = public, auth';
    EXECUTE 'REVOKE EXECUTE ON FUNCTION public.current_school_id() FROM PUBLIC, anon';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.current_school_id() TO authenticated';
    EXECUTE $sql$COMMENT ON FUNCTION public.current_school_id() IS 'Returns the current user school id without elevated privileges.'$sql$;
  END IF;

  IF to_regprocedure('public.profile_in_school(uuid)') IS NOT NULL THEN
    EXECUTE 'ALTER FUNCTION public.profile_in_school(uuid) SECURITY INVOKER';
    EXECUTE 'ALTER FUNCTION public.profile_in_school(uuid) SET search_path = public, auth';
    EXECUTE 'REVOKE EXECUTE ON FUNCTION public.profile_in_school(uuid) FROM PUBLIC, anon';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.profile_in_school(uuid) TO authenticated';
    EXECUTE $sql$COMMENT ON FUNCTION public.profile_in_school(uuid) IS 'Checks school membership without elevated privileges.'$sql$;
  END IF;
END;
$migration$;
