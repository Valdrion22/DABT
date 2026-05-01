-- ============================================
-- PHASE 1: Add Performance Indexes
-- ============================================
-- Fixes: Issue #5
-- Risk: LOW (indexes don't break queries, may slow writes temporarily)
-- Rollback: See bottom of file

-- ============================================
-- 1. Exit Requests - Cron Job Optimization
-- ============================================

-- Overdue check query: WHERE status = 'approved' AND expected_return_at < NOW()
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_exit_requests_overdue_check
  ON exit_requests(status, expected_return_at)
  WHERE status = 'approved';

-- Student exit history: WHERE student_id = X ORDER BY requested_at DESC
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_exit_requests_student_history
  ON exit_requests(student_id, requested_at DESC);

-- Teacher dashboard: WHERE teacher_id = X AND status IN (...)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_exit_requests_teacher_status
  ON exit_requests(teacher_id, status);

-- School-wide active exits
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_exit_requests_school_active
  ON exit_requests(school_id, status)
  WHERE status IN ('approved', 'overdue');

-- ============================================
-- 2. Behavior Incidents - Query Optimization
-- ============================================

-- Student behavior history: WHERE student_id = X ORDER BY incident_time DESC
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_behavior_incidents_student_timeline
  ON behavior_incidents(student_id, incident_time DESC);

-- Teacher incident log: WHERE teacher_id = X AND status = Y
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_behavior_incidents_teacher_status
  ON behavior_incidents(teacher_id, status, incident_time DESC);

-- Principal review queue: WHERE status IN ('logged', 'shared') AND school_id = X
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_behavior_incidents_review_queue
  ON behavior_incidents(school_id, status, incident_time DESC)
  WHERE status IN ('logged', 'shared', 'pending_decision');

-- Severity filtering: WHERE severity_level = X AND school_id = Y
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_behavior_incidents_severity
  ON behavior_incidents(school_id, severity_level, incident_time DESC);

-- Class-specific incidents
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_behavior_incidents_class
  ON behavior_incidents(class_id, incident_time DESC)
  WHERE class_id IS NOT NULL;

-- ============================================
-- 3. Scan Events - High Volume Optimization
-- ============================================

-- Session scans: WHERE session_id = X ORDER BY timestamp
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_scan_events_session_timeline
  ON scan_events(session_id, timestamp DESC);

-- Student scan history: WHERE student_id = X ORDER BY timestamp DESC
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_scan_events_student_history
  ON scan_events(student_id, timestamp DESC)
  WHERE student_id IS NOT NULL;

-- School daily scans: WHERE school_id = X AND timestamp >= TODAY
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_scan_events_school_daily
  ON scan_events(school_id, timestamp DESC);

-- Person lookup: WHERE person_id = X
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_scan_events_person
  ON scan_events(person_id, timestamp DESC);

-- ============================================
-- 4. Attendance Logs - Daily Operations
-- ============================================

-- Student daily attendance: WHERE student_id = X AND scanned_at::date = TODAY
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_attendance_logs_student_daily
  ON attendance_logs(student_id, scanned_at DESC);

-- Session attendance: WHERE session_id = X
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_attendance_logs_session
  ON attendance_logs(session_id, scanned_at);

-- Status filtering: WHERE status = X AND school_id = Y
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_attendance_logs_status
  ON attendance_logs(school_id, status, scanned_at DESC);

-- Late students: WHERE is_late = true
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_attendance_logs_late
  ON attendance_logs(school_id, scanned_at DESC)
  WHERE is_late = true;

-- ============================================
-- 5. Daily Attendance Summary - Dashboard Queries
-- ============================================

-- Student summary lookup: WHERE student_id = X AND date = TODAY
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_daily_attendance_student_date
  ON daily_attendance_summary(student_id, date DESC);

-- School daily summary: WHERE school_id = X AND date = TODAY
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_daily_attendance_school_date
  ON daily_attendance_summary(school_id, date DESC);

-- Absent students: WHERE computed_status = 'absent' AND date = TODAY
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_daily_attendance_absent
  ON daily_attendance_summary(school_id, date, computed_status)
  WHERE computed_status = 'absent';

-- ============================================
-- 6. Health Cards - Exit Request Checks
-- ============================================

-- Active health cards: WHERE student_id = X AND is_active = true
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_health_cards_student_active
  ON health_cards(student_id, is_active)
  WHERE is_active = true AND (expires_at IS NULL OR expires_at > NOW());

-- School health cards: WHERE school_id = X AND is_active = true
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_health_cards_school_active
  ON health_cards(school_id, is_active)
  WHERE is_active = true;

-- Expiring cards: WHERE expires_at BETWEEN NOW() AND NOW() + INTERVAL '30 days'
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_health_cards_expiring
  ON health_cards(expires_at)
  WHERE is_active = true AND expires_at IS NOT NULL;

-- ============================================
-- 7. Scan Sessions - Active Session Lookup
-- ============================================

-- Active sessions: WHERE teacher_id = X AND ended_at IS NULL
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_scan_sessions_teacher_active
  ON scan_sessions(teacher_id, started_at DESC)
  WHERE ended_at IS NULL;

-- School sessions: WHERE school_id = X ORDER BY started_at DESC
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_scan_sessions_school_recent
  ON scan_sessions(school_id, started_at DESC);

-- Class sessions: WHERE class_id = X
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_scan_sessions_class
  ON scan_sessions(class_id, started_at DESC)
  WHERE class_id IS NOT NULL;

-- ============================================
-- 8. Alert Log - Notification Queries
-- ============================================

-- Unread alerts: WHERE school_id = X AND is_read = false
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_alert_log_unread
  ON alert_log(school_id, created_at DESC)
  WHERE is_read = false;

-- Student alerts: WHERE student_id = X ORDER BY created_at DESC
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_alert_log_student
  ON alert_log(student_id, created_at DESC)
  WHERE student_id IS NOT NULL;

-- Unresolved alerts: WHERE is_resolved = false
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_alert_log_unresolved
  ON alert_log(school_id, severity, created_at DESC)
  WHERE is_resolved = false;

-- ============================================
-- 9. Audit Trail - Compliance Queries
-- ============================================

-- User actions: WHERE user_id = X ORDER BY created_at DESC
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_trail_user
  ON audit_trail(user_id, created_at DESC);

-- Entity audit: WHERE entity_type = X AND entity_id = Y
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_trail_entity
  ON audit_trail(entity_type, entity_id, created_at DESC);

-- Suspicious activity: WHERE is_suspicious = true
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_trail_suspicious
  ON audit_trail(school_id, created_at DESC)
  WHERE is_suspicious = true;

-- School audit log: WHERE school_id = X AND created_at >= DATE
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_trail_school_date
  ON audit_trail(school_id, created_at DESC);

-- ============================================
-- 10. Foreign Key Indexes (prep for constraints)
-- ============================================

-- Students foreign keys
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_students_class_id ON students(class_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_students_school_id ON students(school_id);

-- Teachers foreign keys
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_teachers_school_id ON teachers(school_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_teachers_user_id ON teachers(user_id);

-- Classes foreign keys
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_classes_school_id ON classes(school_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_classes_teacher_id ON classes(teacher_id);

-- Behavior incidents foreign keys
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_behavior_incidents_school_id ON behavior_incidents(school_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_behavior_incidents_student_id ON behavior_incidents(student_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_behavior_incidents_teacher_id ON behavior_incidents(teacher_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_behavior_incidents_class_id ON behavior_incidents(class_id);

-- Exit requests foreign keys
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_exit_requests_school_id ON exit_requests(school_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_exit_requests_student_id ON exit_requests(student_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_exit_requests_teacher_id ON exit_requests(teacher_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_exit_requests_destination_id ON exit_requests(destination_id);

-- ============================================
-- VALIDATION QUERIES
-- ============================================

-- Check all indexes created
SELECT 
  schemaname,
  tablename,
  indexname,
  indexdef
FROM pg_indexes
WHERE schemaname = 'public'
  AND indexname LIKE 'idx_%'
ORDER BY tablename, indexname;

-- Check index sizes
SELECT 
  schemaname,
  tablename,
  indexname,
  pg_size_pretty(pg_relation_size(indexrelid)) as index_size
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
ORDER BY pg_relation_size(indexrelid) DESC;

-- Check index usage (run after a few days)
SELECT 
  schemaname,
  tablename,
  indexname,
  idx_scan as index_scans,
  idx_tup_read as tuples_read,
  idx_tup_fetch as tuples_fetched
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
  AND indexname LIKE 'idx_%'
ORDER BY idx_scan DESC;

-- ============================================
-- ROLLBACK (if needed)
-- ============================================

/*
-- Drop all indexes (use with caution!)
DROP INDEX CONCURRENTLY IF EXISTS idx_exit_requests_overdue_check;
DROP INDEX CONCURRENTLY IF EXISTS idx_exit_requests_student_history;
DROP INDEX CONCURRENTLY IF EXISTS idx_exit_requests_teacher_status;
DROP INDEX CONCURRENTLY IF EXISTS idx_exit_requests_school_active;
DROP INDEX CONCURRENTLY IF EXISTS idx_behavior_incidents_student_timeline;
DROP INDEX CONCURRENTLY IF EXISTS idx_behavior_incidents_teacher_status;
DROP INDEX CONCURRENTLY IF EXISTS idx_behavior_incidents_review_queue;
DROP INDEX CONCURRENTLY IF EXISTS idx_behavior_incidents_severity;
DROP INDEX CONCURRENTLY IF EXISTS idx_behavior_incidents_class;
DROP INDEX CONCURRENTLY IF EXISTS idx_scan_events_session_timeline;
DROP INDEX CONCURRENTLY IF EXISTS idx_scan_events_student_history;
DROP INDEX CONCURRENTLY IF EXISTS idx_scan_events_school_daily;
DROP INDEX CONCURRENTLY IF EXISTS idx_scan_events_person;
DROP INDEX CONCURRENTLY IF EXISTS idx_attendance_logs_student_daily;
DROP INDEX CONCURRENTLY IF EXISTS idx_attendance_logs_session;
DROP INDEX CONCURRENTLY IF EXISTS idx_attendance_logs_status;
DROP INDEX CONCURRENTLY IF EXISTS idx_attendance_logs_late;
DROP INDEX CONCURRENTLY IF EXISTS idx_daily_attendance_student_date;
DROP INDEX CONCURRENTLY IF EXISTS idx_daily_attendance_school_date;
DROP INDEX CONCURRENTLY IF EXISTS idx_daily_attendance_absent;
DROP INDEX CONCURRENTLY IF EXISTS idx_health_cards_student_active;
DROP INDEX CONCURRENTLY IF EXISTS idx_health_cards_school_active;
DROP INDEX CONCURRENTLY IF EXISTS idx_health_cards_expiring;
DROP INDEX CONCURRENTLY IF EXISTS idx_scan_sessions_teacher_active;
DROP INDEX CONCURRENTLY IF EXISTS idx_scan_sessions_school_recent;
DROP INDEX CONCURRENTLY IF EXISTS idx_scan_sessions_class;
DROP INDEX CONCURRENTLY IF EXISTS idx_alert_log_unread;
DROP INDEX CONCURRENTLY IF EXISTS idx_alert_log_student;
DROP INDEX CONCURRENTLY IF EXISTS idx_alert_log_unresolved;
DROP INDEX CONCURRENTLY IF EXISTS idx_audit_trail_user;
DROP INDEX CONCURRENTLY IF EXISTS idx_audit_trail_entity;
DROP INDEX CONCURRENTLY IF EXISTS idx_audit_trail_suspicious;
DROP INDEX CONCURRENTLY IF EXISTS idx_audit_trail_school_date;
DROP INDEX CONCURRENTLY IF EXISTS idx_students_class_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_students_school_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_teachers_school_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_teachers_user_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_classes_school_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_classes_teacher_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_behavior_incidents_school_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_behavior_incidents_student_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_behavior_incidents_teacher_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_behavior_incidents_class_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_exit_requests_school_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_exit_requests_student_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_exit_requests_teacher_id;
DROP INDEX CONCURRENTLY IF EXISTS idx_exit_requests_destination_id;
*/
