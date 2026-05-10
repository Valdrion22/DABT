-- Fix "stack depth limit exceeded" (Postgres 54001) on public.students.
--
-- Symptom: queries to public.students return
--   code: 54001, message: 'stack depth limit exceeded'
-- This is almost always recursive RLS — a policy on students references a
-- helper that re-queries students (directly or through a view), causing
-- Postgres to evaluate the policy infinitely.
--
-- Run the diagnostic block first to confirm. Then apply the rewrite below.
--
-- =========================================================================
-- DIAGNOSTIC (paste into Supabase SQL editor; does not modify anything)
-- =========================================================================
-- SELECT schemaname, tablename, policyname, cmd, qual, with_check
-- FROM pg_policies
-- WHERE schemaname = 'public' AND tablename = 'students';
--
-- -- Look for any policy that joins back to `students` or calls a function
-- -- that itself selects from `students` / a view over `students`.
-- =========================================================================

-- Helper: SECURITY DEFINER function returns the caller's school_id without
-- triggering RLS recursion on profiles. Profiles is queried with elevated
-- privileges so the policy on students can reference it safely.
CREATE OR REPLACE FUNCTION public.current_user_school_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT school_id
  FROM public.profiles
  WHERE auth_user_id = auth.uid()
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.current_user_school_id() FROM public;
GRANT EXECUTE ON FUNCTION public.current_user_school_id() TO authenticated, service_role;

-- Drop any old recursive policies. The names below cover the common ones we
-- generate; add others your schema may have.
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT policyname FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'students'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.students;', r.policyname);
  END LOOP;
END $$;

ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;

-- Single, non-recursive policy: every authenticated user sees students from
-- their own school. Tighten further with role-specific policies if needed.
CREATE POLICY "students_same_school_read"
  ON public.students
  FOR SELECT
  TO authenticated
  USING (school_id = public.current_user_school_id());

CREATE POLICY "students_same_school_write"
  ON public.students
  FOR ALL
  TO authenticated
  USING (school_id = public.current_user_school_id())
  WITH CHECK (school_id = public.current_user_school_id());
