-- ============================================
-- PERFORMANCE OPTIMIZATION INDEXES
-- Add missing indexes for common query patterns
-- ============================================

-- Students table indexes
CREATE INDEX IF NOT EXISTS idx_students_school_grade_section 
  ON students(school_id, grade, section) 
  WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_students_school_active 
  ON students(school_id, is_active);

CREATE INDEX IF NOT EXISTS idx_students_grade_section_active
  ON students(school_id, grade, section, is_active)
  WHERE is_active = true;

-- Attendance logs indexes
CREATE INDEX IF NOT EXISTS idx_attendance_logs_student_date 
  ON attendance_logs(student_id, scanned_at DESC);

CREATE INDEX IF NOT EXISTS idx_attendance_logs_session_student 
  ON attendance_logs(session_id, student_id);

CREATE INDEX IF NOT EXISTS idx_attendance_logs_school_date 
  ON attendance_logs(school_id, scanned_at DESC);

-- Exit requests indexes
CREATE INDEX IF NOT EXISTS idx_exit_requests_student_status 
  ON exit_requests(student_id, status, requested_at DESC);

CREATE INDEX IF NOT EXISTS idx_exit_requests_school_status 
  ON exit_requests(school_id, status, requested_at DESC);

CREATE INDEX IF NOT EXISTS idx_exit_requests_status_expected 
  ON exit_requests(status, expected_return_at) 
  WHERE status IN ('approved', 'overdue');

-- Behavior incidents indexes
CREATE INDEX IF NOT EXISTS idx_behavior_incidents_student_date 
  ON behavior_incidents(student_id, incident_time DESC);

CREATE INDEX IF NOT EXISTS idx_behavior_incidents_school_date 
  ON behavior_incidents(school_id, incident_time DESC);

CREATE INDEX IF NOT EXISTS idx_behavior_incidents_severity 
  ON behavior_incidents(school_id, severity_level, incident_time DESC);

CREATE INDEX IF NOT EXISTS idx_behavior_incidents_status 
  ON behavior_incidents(school_id, resolution_status, incident_time DESC) 
  WHERE resolution_status != 'resolved';

-- Student events (timeline) indexes
CREATE INDEX IF NOT EXISTS idx_student_events_student_timestamp 
  ON student_events(student_id, event_timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_student_events_school_timestamp 
  ON student_events(school_id, event_timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_student_events_type_timestamp 
  ON student_events(event_type, event_timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_student_events_status 
  ON student_events(status, event_timestamp DESC) 
  WHERE status != 'completed';

CREATE INDEX IF NOT EXISTS idx_student_events_composite 
  ON student_events(student_id, event_type, event_timestamp DESC);

-- Scan sessions indexes
CREATE INDEX IF NOT EXISTS idx_scan_sessions_teacher_date 
  ON scan_sessions(teacher_id, started_at DESC);

CREATE INDEX IF NOT EXISTS idx_scan_sessions_school_mode 
  ON scan_sessions(school_id, mode, started_at DESC);

CREATE INDEX IF NOT EXISTS idx_scan_sessions_active 
  ON scan_sessions(school_id, started_at DESC) 
  WHERE ended_at IS NULL;

-- Scan events indexes
CREATE INDEX IF NOT EXISTS idx_scan_events_session 
  ON scan_events(session_id, timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_scan_events_person
  ON scan_events(person_id, timestamp DESC);

-- Health cards indexes
CREATE INDEX IF NOT EXISTS idx_health_cards_student_active 
  ON health_cards(student_id, is_active) 
  WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_health_cards_school_active 
  ON health_cards(school_id, is_active) 
  WHERE is_active = true;

-- Administrative referrals indexes
CREATE INDEX IF NOT EXISTS idx_admin_referrals_student_date 
  ON administrative_referrals(student_id, referred_at DESC);

CREATE INDEX IF NOT EXISTS idx_admin_referrals_school_status 
  ON administrative_referrals(school_id, arrival_status, referred_at DESC);

CREATE INDEX IF NOT EXISTS idx_admin_referrals_pending 
  ON administrative_referrals(school_id, referred_at DESC) 
  WHERE arrival_status = 'pending';

-- Daily attendance summary indexes
CREATE INDEX IF NOT EXISTS idx_daily_attendance_student_date 
  ON daily_attendance_summary(student_id, date DESC);

CREATE INDEX IF NOT EXISTS idx_daily_attendance_school_date 
  ON daily_attendance_summary(school_id, date DESC);

-- Users indexes
CREATE INDEX IF NOT EXISTS idx_users_school_role 
  ON users(school_id, role) 
  WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_users_person_id 
  ON users(person_id);

-- Schedule templates indexes
CREATE INDEX IF NOT EXISTS idx_schedule_templates_school_day 
  ON schedule_templates(school_id, day_of_week, is_active) 
  WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_schedule_templates_time 
  ON schedule_templates(school_id, day_of_week, start_time, end_time) 
  WHERE is_active = true;

-- Class sessions indexes
CREATE INDEX IF NOT EXISTS idx_class_sessions_teacher_day 
  ON class_sessions(teacher_id, day_of_week, is_active) 
  WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_class_sessions_school_grade 
  ON class_sessions(school_id, grade, section, is_active) 
  WHERE is_active = true;

-- Alert log indexes
CREATE INDEX IF NOT EXISTS idx_alert_log_school_unread 
  ON alert_log(school_id, created_at DESC) 
  WHERE is_read = false;

CREATE INDEX IF NOT EXISTS idx_alert_log_student
  ON alert_log(student_id, created_at DESC);

-- Analyze tables for query planner
ANALYZE students;
ANALYZE attendance_logs;
ANALYZE exit_requests;
ANALYZE behavior_incidents;
ANALYZE student_events;
ANALYZE scan_sessions;
ANALYZE scan_events;

COMMENT ON INDEX idx_students_school_grade_section IS 'Optimize class roster queries';
COMMENT ON INDEX idx_exit_requests_status_expected IS 'Optimize overdue exit checks';
COMMENT ON INDEX idx_student_events_composite IS 'Optimize timeline queries';
COMMENT ON INDEX idx_scan_sessions_active IS 'Optimize active session lookups';
