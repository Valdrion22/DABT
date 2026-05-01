-- ============================================================
-- Security & Performance Hardening Migration
-- Applied: 2026-04-28
-- Reduces Supabase advisor warnings: security 87→37, performance 415→349
-- ============================================================

-- ============================================================
-- 1. RLS policy for schedule_templates (fixes rls_enabled_no_policy)
-- ============================================================
CREATE POLICY "Users can view schedule templates in their school"
  ON public.schedule_templates FOR SELECT
  TO authenticated
  USING (school_id = public.get_user_school_id());

CREATE POLICY "Users can insert schedule templates in their school"
  ON public.schedule_templates FOR INSERT
  TO authenticated
  WITH CHECK (school_id = public.get_user_school_id());

CREATE POLICY "Users can update schedule templates in their school"
  ON public.schedule_templates FOR UPDATE
  TO authenticated
  USING (school_id = public.get_user_school_id())
  WITH CHECK (school_id = public.get_user_school_id());

CREATE POLICY "Users can delete schedule templates in their school"
  ON public.schedule_templates FOR DELETE
  TO authenticated
  USING (school_id = public.get_user_school_id());

-- ============================================================
-- 2. REVOKE EXECUTE from PUBLIC + anon on ALL 40 security definer functions
--    (fixes 40 anon_security_definer_function_executable)
-- ============================================================
REVOKE EXECUTE ON FUNCTION public.auto_audit_trigger() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.block_ip_address(character varying, integer, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.calculate_late_absence_equivalent(bigint, uuid, date, date) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.can_manage_attendance() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.can_manage_behavior() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.check_rate_limit(character varying, character varying, character varying, integer, integer) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.clean_old_rate_limits() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.create_incident_queue_entry() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.detect_brute_force(character varying, integer, integer) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.detect_suspicious_activity() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.encrypt_sensitive_field(uuid, character varying, character varying, character varying, text, character varying) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.ensure_card_token() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.generate_card_token(integer) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.generate_daily_analytics_snapshot(uuid, date) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.generate_predictive_insights(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.get_analytics_dashboard(uuid, date, date) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.get_email_from_username(text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.get_encrypted_field(character varying, character varying, character varying) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.get_encryption_statistics(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.get_entity_audit_trail(character varying, character varying, integer) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.get_security_dashboard(uuid, integer) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.get_student_event_counts(integer, timestamp with time zone, timestamp with time zone) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.get_student_timeline(integer, integer, integer, text[]) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.get_trend_analysis(uuid, character varying, integer) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.get_user_activity_report(uuid, timestamp with time zone, timestamp with time zone) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.get_user_role() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.get_user_school_id() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_principal_or_admin() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_user_active() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.log_audit_entry(uuid, uuid, character varying, name, text, jsonb, jsonb, text, jsonb) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.log_sensitive_access() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.protect_audit_fields() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.recalculate_daily_attendance(bigint, uuid, date) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.refresh_student_profile_cache(integer) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.rotate_encryption_key(character varying, character varying) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.scan_student_arrival(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.search_encrypted_field(character varying, character varying, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.set_updated_by() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.sync_user_metadata() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.update_incident_queue_status(uuid, text, text) FROM PUBLIC, anon;

-- ============================================================
-- 3. GRANT EXECUTE back to authenticated for 33 RPC functions
--    (trigger-only functions excluded — they don't need RPC access)
-- ============================================================
GRANT EXECUTE ON FUNCTION public.block_ip_address(character varying, integer, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.calculate_late_absence_equivalent(bigint, uuid, date, date) TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_manage_attendance() TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_manage_behavior() TO authenticated;
GRANT EXECUTE ON FUNCTION public.check_rate_limit(character varying, character varying, character varying, integer, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.clean_old_rate_limits() TO authenticated;
GRANT EXECUTE ON FUNCTION public.detect_brute_force(character varying, integer, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.encrypt_sensitive_field(uuid, character varying, character varying, character varying, text, character varying) TO authenticated;
GRANT EXECUTE ON FUNCTION public.generate_card_token(integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.generate_daily_analytics_snapshot(uuid, date) TO authenticated;
GRANT EXECUTE ON FUNCTION public.generate_predictive_insights(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_analytics_dashboard(uuid, date, date) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_email_from_username(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_encrypted_field(character varying, character varying, character varying) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_encryption_statistics(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_entity_audit_trail(character varying, character varying, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_security_dashboard(uuid, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_student_event_counts(integer, timestamp with time zone, timestamp with time zone) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_student_timeline(integer, integer, integer, text[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_trend_analysis(uuid, character varying, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_activity_report(uuid, timestamp with time zone, timestamp with time zone) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_school_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_principal_or_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_user_active() TO authenticated;
GRANT EXECUTE ON FUNCTION public.log_audit_entry(uuid, uuid, character varying, name, text, jsonb, jsonb, text, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.recalculate_daily_attendance(bigint, uuid, date) TO authenticated;
GRANT EXECUTE ON FUNCTION public.refresh_student_profile_cache(integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.rotate_encryption_key(character varying, character varying) TO authenticated;
GRANT EXECUTE ON FUNCTION public.scan_student_arrival(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.search_encrypted_field(character varying, character varying, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sync_user_metadata() TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_incident_queue_status(uuid, text, text) TO authenticated;

-- ============================================================
-- 4. REVOKE authenticated on trigger-only functions
--    (fixes 7 authenticated_security_definer_function_executable)
-- ============================================================
REVOKE EXECUTE ON FUNCTION public.auto_audit_trigger() FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.create_incident_queue_entry() FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.detect_suspicious_activity() FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.ensure_card_token() FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.log_sensitive_access() FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.protect_audit_fields() FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.set_updated_by() FROM authenticated;

-- ============================================================
-- 5. Revoke anon SELECT on materialized views (fixes materialized_view_in_api)
-- ============================================================
REVOKE SELECT ON public.mv_student_risk_summary FROM anon;
REVOKE SELECT ON public.mv_behavior_summary FROM anon;
REVOKE SELECT ON public.mv_daily_attendance_summary FROM anon;

-- ============================================================
-- 6. Move extensions from public to extensions schema (fixes extension_in_public)
-- ============================================================
ALTER EXTENSION pg_trgm SET SCHEMA extensions;
ALTER EXTENSION btree_gin SET SCHEMA extensions;

-- ============================================================
-- 7. Drop 39 duplicate indexes (fixes all 33 duplicate_index warnings)
-- ============================================================
DROP INDEX IF EXISTS public.idx_alert_log_student;
DROP INDEX IF EXISTS public.idx_analytics_school_date;
DROP INDEX IF EXISTS public.idx_attendance_audit_record;
DROP INDEX IF EXISTS public.idx_attendance_logs_school_scanned;
DROP INDEX IF EXISTS public.idx_attendance_school_date;
DROP INDEX IF EXISTS public.idx_attendance_logs_session;
DROP INDEX IF EXISTS public.idx_attendance_logs_session_student;
DROP INDEX IF EXISTS public.idx_attendance_session_student;
DROP INDEX IF EXISTS public.idx_attendance_status;
DROP INDEX IF EXISTS public.idx_attendance_logs_student;
DROP INDEX IF EXISTS public.idx_attendance_student_date;
DROP INDEX IF EXISTS public.idx_attendance_unique_scan;
DROP INDEX IF EXISTS public.idx_audit_suspicious;
DROP INDEX IF EXISTS public.idx_behavior_status;
DROP INDEX IF EXISTS public.idx_behavior_incidents_school_date;
DROP INDEX IF EXISTS public.idx_behavior_school_time;
DROP INDEX IF EXISTS public.idx_behavior_school_resolution;
DROP INDEX IF EXISTS public.idx_behavior_student_time;
DROP INDEX IF EXISTS public.idx_class_sessions_teacher_day;
DROP INDEX IF EXISTS public.idx_daily_attendance_student_date;
DROP INDEX IF EXISTS public.idx_data_mod_type_entity;
DROP INDEX IF EXISTS public.idx_data_mod_school_date;
DROP INDEX IF EXISTS public.idx_encrypted_entity;
DROP INDEX IF EXISTS public.idx_exit_emergency;
DROP INDEX IF EXISTS public.idx_exit_requests_status_school;
DROP INDEX IF EXISTS public.idx_exit_school_status;
DROP INDEX IF EXISTS public.idx_exits_school_status;
DROP INDEX IF EXISTS public.idx_health_cards_student;
DROP INDEX IF EXISTS public.idx_insights_target;
DROP INDEX IF EXISTS public.idx_scan_events_school_date;
DROP INDEX IF EXISTS public.idx_scan_sessions_mode;
DROP INDEX IF EXISTS public.idx_scan_school_date;
DROP INDEX IF EXISTS public.idx_scan_status;
DROP INDEX IF EXISTS public.idx_schedule_templates_id_lookup;
DROP INDEX IF EXISTS public.idx_security_unresolved;
DROP INDEX IF EXISTS public.idx_student_events_type;
DROP INDEX IF EXISTS public.idx_student_events_composite;
DROP INDEX IF EXISTS public.idx_students_grade_section_active;
ALTER TABLE public.students DROP CONSTRAINT IF EXISTS students_unique_school_student_id;

-- ============================================================
-- 8. Add indexes for 29 unindexed foreign keys (fixes all unindexed_foreign_keys)
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_admin_referrals_class_session ON public.administrative_referrals(class_session_id);
CREATE INDEX IF NOT EXISTS idx_admin_referrals_decided_by ON public.administrative_referrals(decided_by);
CREATE INDEX IF NOT EXISTS idx_admin_referrals_period ON public.administrative_referrals(period_id);
CREATE INDEX IF NOT EXISTS idx_admin_referrals_scanned_by ON public.administrative_referrals(scanned_by);
CREATE INDEX IF NOT EXISTS idx_alert_log_created_by ON public.alert_log(created_by);
CREATE INDEX IF NOT EXISTS idx_alert_log_resolved_by ON public.alert_log(resolved_by);
CREATE INDEX IF NOT EXISTS idx_attendance_audit_changed_by ON public.attendance_audit_log(changed_by_user_id);
CREATE INDEX IF NOT EXISTS idx_attendance_logs_edited_by ON public.attendance_logs(edited_by_user_id);
CREATE INDEX IF NOT EXISTS idx_attendance_logs_marked_by ON public.attendance_logs(marked_by_user_id);
CREATE INDEX IF NOT EXISTS idx_attendance_logs_scanned_by ON public.attendance_logs(scanned_by);
CREATE INDEX IF NOT EXISTS idx_behavior_incidents_resolved_by ON public.behavior_incidents(resolved_by);
CREATE INDEX IF NOT EXISTS idx_data_modifications_modified_by ON public.data_modifications(modified_by);
CREATE INDEX IF NOT EXISTS idx_encryption_keys_created_by ON public.encryption_keys(created_by);
CREATE INDEX IF NOT EXISTS idx_exit_cards_issued_by ON public.exit_cards(issued_by);
CREATE INDEX IF NOT EXISTS idx_exit_requests_responsible_teacher ON public.exit_requests(current_responsible_teacher_id);
CREATE INDEX IF NOT EXISTS idx_exit_requests_original_teacher ON public.exit_requests(original_teacher_id);
CREATE INDEX IF NOT EXISTS idx_exit_requests_return_verified_by ON public.exit_requests(return_verified_by);
CREATE INDEX IF NOT EXISTS idx_health_cards_issued_by ON public.health_cards(issued_by);
CREATE INDEX IF NOT EXISTS idx_health_cards_template_key ON public.health_cards(template_key);
CREATE INDEX IF NOT EXISTS idx_incident_queue_resolved_by ON public.incident_queue(resolved_by);
CREATE INDEX IF NOT EXISTS idx_late_return_alerts_resolved_by ON public.late_return_alerts(resolved_by);
CREATE INDEX IF NOT EXISTS idx_late_return_alerts_teacher ON public.late_return_alerts(teacher_id);
CREATE INDEX IF NOT EXISTS idx_predictive_insights_acknowledged_by ON public.predictive_insights(acknowledged_by);
CREATE INDEX IF NOT EXISTS idx_security_events_resolved_by ON public.security_events(resolved_by);
CREATE INDEX IF NOT EXISTS idx_student_events_actor ON public.student_events(actor_id);
CREATE INDEX IF NOT EXISTS idx_students_card_printed_by ON public.students(card_printed_by);
CREATE INDEX IF NOT EXISTS idx_students_deleted_by ON public.students(deleted_by);
CREATE INDEX IF NOT EXISTS idx_students_updated_by ON public.students(updated_by);
CREATE INDEX IF NOT EXISTS idx_users_created_by ON public.users(created_by);
