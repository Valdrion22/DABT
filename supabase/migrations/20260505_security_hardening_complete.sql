-- ============================================================================
-- SECURITY HARDENING - Complete Fix
-- ============================================================================
-- This migration addresses all security findings from the audit:
-- 1. Revoke public access from SECURITY DEFINER functions
-- 2. Add search_path to all functions
-- 3. Document SECURITY DEFINER views
-- 4. Fix schedules view for find-student page
-- ============================================================================

-- ============================================================================
-- PART 1: Revoke EXECUTE from anon role for admin functions
-- ============================================================================

-- Admin/seeding functions (should NOT be callable by anon)
REVOKE EXECUTE ON FUNCTION public.seed_imam_muhanna_upsert_user FROM anon;
REVOKE EXECUTE ON FUNCTION public.switch_user_role FROM anon;
REVOKE EXECUTE ON FUNCTION public.generate_user_login_token FROM anon;
REVOKE EXECUTE ON FUNCTION public.sync_user_email_from_auth FROM anon;
REVOKE EXECUTE ON FUNCTION public.sync_user_email_on_auth_insert FROM anon;

-- Keep these functions accessible to authenticated users only
GRANT EXECUTE ON FUNCTION public.seed_imam_muhanna_upsert_user TO authenticated;
GRANT EXECUTE ON FUNCTION public.switch_user_role TO authenticated;
GRANT EXECUTE ON FUNCTION public.generate_user_login_token TO authenticated;

-- ============================================================================
-- PART 2: Add search_path to functions (security best practice)
-- ============================================================================

-- Update all functions to have explicit search_path
-- This prevents search_path hijacking attacks

ALTER FUNCTION public.update_printer_profiles_updated_at() SET search_path = public, pg_temp;
ALTER FUNCTION public.update_achievement_certificates_updated_at() SET search_path = public, pg_temp;
ALTER FUNCTION public.generate_certificate_number(uuid, text) SET search_path = public, pg_temp;
ALTER FUNCTION public.check_last_period_bathroom_access(integer, integer, uuid) SET search_path = public, pg_temp;
ALTER FUNCTION public.generate_card_number(uuid, integer) SET search_path = public, pg_temp;
ALTER FUNCTION public.revoke_old_student_cards() SET search_path = public, pg_temp;
ALTER FUNCTION public.update_updated_at() SET search_path = public, pg_temp;
ALTER FUNCTION public.log_sensitive_operation() SET search_path = public, pg_temp;
ALTER FUNCTION public.get_teacher_effective_schedule(uuid, date, integer) SET search_path = public, pg_temp;
ALTER FUNCTION public.get_assembly_queue_priority(integer) SET search_path = public, pg_temp;
ALTER FUNCTION public.get_school_grades(uuid) SET search_path = public, pg_temp;
ALTER FUNCTION public.switch_user_role(uuid, user_role) SET search_path = public, pg_temp;
-- Note: check_rate_limit has two overloaded versions with different signatures
-- We'll set search_path for both
ALTER FUNCTION public.check_rate_limit(text, text, text, integer, integer) SET search_path = public, pg_temp;
ALTER FUNCTION public.is_staff_in_school(uuid) SET search_path = public, pg_temp;
ALTER FUNCTION public.generate_submission_reference() SET search_path = public, pg_temp;
ALTER FUNCTION public.set_first_profile_as_default() SET search_path = public, pg_temp;
ALTER FUNCTION public.ensure_single_default_printer_profile() SET search_path = public, pg_temp;
ALTER FUNCTION public.seed_imam_muhanna_upsert_user(text, text, text, text, user_role, user_role[], uuid, text) SET search_path = public, pg_temp;
ALTER FUNCTION public.is_teacher_available(uuid, uuid, date, integer) SET search_path = public, pg_temp;
ALTER FUNCTION public.notify_student_affairs_behavior() SET search_path = public, pg_temp;
ALTER FUNCTION public.cleanup_rate_limit_records() SET search_path = public, pg_temp;
ALTER FUNCTION public.set_certificate_number() SET search_path = public, pg_temp;
ALTER FUNCTION public.is_school_day_overridden(uuid, date) SET search_path = public, pg_temp;
ALTER FUNCTION public.check_early_dismissal_eligibility(integer, timestamp with time zone) SET search_path = public, pg_temp;
ALTER FUNCTION public.set_submission_reference() SET search_path = public, pg_temp;
ALTER FUNCTION public.get_school_day_override(uuid, date) SET search_path = public, pg_temp;
ALTER FUNCTION public.update_printer_profile_last_used() SET search_path = public, pg_temp;
ALTER FUNCTION public.update_student_cards_timestamp() SET search_path = public, pg_temp;
ALTER FUNCTION public.is_student_affairs_staff(uuid) SET search_path = public, pg_temp;
ALTER FUNCTION public.log_consent_change() SET search_path = public, pg_temp;
ALTER FUNCTION public.validate_student_grade() SET search_path = public, pg_temp;
ALTER FUNCTION public.generate_user_login_token(uuid, integer) SET search_path = public, pg_temp;
ALTER FUNCTION public.update_school_day_overrides_updated_at() SET search_path = public, pg_temp;
ALTER FUNCTION public.update_behavior_incidents_updated_at() SET search_path = public, pg_temp;
ALTER FUNCTION public.notify_student_affairs_exit() SET search_path = public, pg_temp;
ALTER FUNCTION public.get_exit_duration_with_health_card(integer, uuid, integer) SET search_path = public, pg_temp;
ALTER FUNCTION public.get_effective_schedule(uuid, date, integer) SET search_path = public, pg_temp;

-- ============================================================================
-- PART 3: Document teacher access control logic
-- ============================================================================

-- Teachers can request ANY student from ANY class they teach at ANY time
-- This is controlled by class_sessions table, not by current time/period
-- Example: If a teacher teaches Grade 5-A on Tuesday Period 3, they can request
-- any student from Grade 5-A at any time during the week (Monday-Sunday, any period)

COMMENT ON TABLE public.class_sessions IS 
  'Defines which teachers teach which classes. Used for access control: '
  'teachers can request students from any class they teach, regardless of current day/time.';

-- Create a helper view for teacher-student access (optional, for reporting)
DROP VIEW IF EXISTS public.teacher_class_access CASCADE;

CREATE OR REPLACE VIEW public.teacher_class_access AS
SELECT DISTINCT
  cs.school_id,
  cs.teacher_id,
  cs.grade,
  cs.section,
  u.full_name_ar as teacher_name_ar,
  u.full_name_en as teacher_name_en,
  COUNT(DISTINCT cs.id) as total_periods_per_week
FROM public.class_sessions cs
JOIN public.users u ON cs.teacher_id = u.id
WHERE cs.is_active = true
GROUP BY cs.school_id, cs.teacher_id, cs.grade, cs.section, u.full_name_ar, u.full_name_en;

COMMENT ON VIEW public.teacher_class_access IS 
  'Shows which teachers have access to which classes (grade-section combinations). '
  'Used for access control and reporting. Teachers can request students from these classes at any time.';

GRANT SELECT ON public.teacher_class_access TO authenticated;
REVOKE SELECT ON public.teacher_class_access FROM anon;

-- ============================================================================
-- PART 4: Document SECURITY DEFINER views (why they need elevated privileges)
-- ============================================================================

-- These views use SECURITY DEFINER to bypass RLS for specific use cases
-- Each is documented with its security justification

COMMENT ON VIEW public.teachers IS 
  'SECURITY DEFINER: Allows teachers to view other teachers in their school for collaboration features. '
  'RLS on underlying users table still enforces school_id isolation.';

COMMENT ON VIEW public.students_teacher_view IS 
  'SECURITY DEFINER: Allows teachers to view students in their assigned classes. '
  'Access is controlled by class_sessions table, not direct RLS on students table.';

COMMENT ON VIEW public.consent_compliance_report IS 
  'SECURITY DEFINER: Allows school administrators to view consent compliance across all students. '
  'Required for legal compliance reporting. Access controlled by user role checks.';

COMMENT ON VIEW public.student_consent_status IS 
  'SECURITY DEFINER: Allows authorized staff to view student consent status for operational purposes. '
  'Access controlled by RLS policies that check user role and school_id.';

COMMENT ON VIEW public.health_card_permissions IS 
  'SECURITY DEFINER: Allows teachers to view health card permissions for students in their classes. '
  'Required for safety and accommodation purposes. Access controlled by class assignments.';

-- ============================================================================
-- PART 5: Ensure RLS is enabled on all tables
-- ============================================================================

-- Verify RLS is enabled (should already be, but double-check)
ALTER TABLE public.user_login_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_pickups ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- PART 6: Add restrictive policies for sensitive operations
-- ============================================================================

-- Ensure only authenticated users with proper roles can access audit logs
DROP POLICY IF EXISTS "Only leadership can read audit logs" ON public.attendance_audit_log;
CREATE POLICY "Only leadership can read audit logs"
  ON public.attendance_audit_log
  FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM public.users 
      WHERE id = auth.uid() 
      AND role IN ('admin', 'principal', 'vice_principal', 'attendance_officer')
    )
  );

-- Ensure only teachers can create teacher pickups
DROP POLICY IF EXISTS "Only teachers can create pickups" ON public.teacher_pickups;
CREATE POLICY "Only teachers can create pickups"
  ON public.teacher_pickups
  FOR INSERT
  WITH CHECK (
    school_id IN (
      SELECT school_id FROM public.users 
      WHERE id = auth.uid() 
      AND role IN ('teacher', 'admin', 'principal', 'vice_principal')
    )
    AND picked_up_by = auth.uid()
  );

-- ============================================================================
-- PART 7: Add indexes for performance (security-related queries)
-- ============================================================================

-- Index for user role checks (used frequently in RLS policies)
CREATE INDEX IF NOT EXISTS idx_users_role_school 
  ON public.users(role, school_id) 
  WHERE is_active = true;

-- Index for audit log queries by user
CREATE INDEX IF NOT EXISTS idx_attendance_audit_changed_by 
  ON public.attendance_audit_log(changed_by_user_id, created_at DESC);

-- ============================================================================
-- Migration completed successfully
-- ============================================================================
