-- Performance indexes for absence pages
-- Fixes slow loading on policy, audit, classes, students, daily, first-period pages

-- daily_attendance_summary indexes (most critical)
CREATE INDEX IF NOT EXISTS idx_daily_attendance_summary_school_date 
  ON daily_attendance_summary(school_id, date);

CREATE INDEX IF NOT EXISTS idx_daily_attendance_summary_student_date 
  ON daily_attendance_summary(student_id, date DESC);

CREATE INDEX IF NOT EXISTS idx_daily_attendance_summary_first_period 
  ON daily_attendance_summary(school_id, date, first_period_status) 
  WHERE first_period_status = 'absent';

CREATE INDEX IF NOT EXISTS idx_daily_attendance_summary_computed_status 
  ON daily_attendance_summary(school_id, date, computed_status);

-- students indexes for search + filtering
CREATE INDEX IF NOT EXISTS idx_students_school_active 
  ON students(school_id, is_active) 
  WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_students_grade_section 
  ON students(school_id, grade, section) 
  WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_students_search_ar 
  ON students USING gin(to_tsvector('arabic', full_name_ar));

CREATE INDEX IF NOT EXISTS idx_students_search_en 
  ON students USING gin(to_tsvector('english', full_name_en));

CREATE INDEX IF NOT EXISTS idx_students_id_number 
  ON students(student_id_number) 
  WHERE student_id_number IS NOT NULL;

-- attendance_logs indexes
CREATE INDEX IF NOT EXISTS idx_attendance_logs_school_date 
  ON attendance_logs(school_id, scanned_at DESC);

CREATE INDEX IF NOT EXISTS idx_attendance_logs_student 
  ON attendance_logs(student_id, scanned_at DESC);

CREATE INDEX IF NOT EXISTS idx_attendance_logs_session 
  ON attendance_logs(session_id);

-- attendance_audit_log indexes
CREATE INDEX IF NOT EXISTS idx_attendance_audit_school_date 
  ON attendance_audit_log(school_id, date DESC);

CREATE INDEX IF NOT EXISTS idx_attendance_audit_student 
  ON attendance_audit_log(student_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_attendance_audit_record 
  ON attendance_audit_log(attendance_record_id);

-- scan_sessions indexes
CREATE INDEX IF NOT EXISTS idx_scan_sessions_school_date 
  ON scan_sessions(school_id, started_at DESC);

CREATE INDEX IF NOT EXISTS idx_scan_sessions_class 
  ON scan_sessions(class_id, started_at DESC) 
  WHERE class_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_scan_sessions_mode 
  ON scan_sessions(school_id, mode, started_at DESC);

-- Analyze tables to update statistics
ANALYZE daily_attendance_summary;
ANALYZE students;
ANALYZE attendance_logs;
ANALYZE attendance_audit_log;
ANALYZE scan_sessions;
