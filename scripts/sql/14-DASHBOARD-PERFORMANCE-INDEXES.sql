-- ============================================================================
-- DASHBOARD PERFORMANCE INDEXES
-- Critical composite indexes for fast dashboard queries
-- ============================================================================

-- Attendance logs: Optimize for dashboard stats queries
-- This index covers: school_id + status + scanned_at (for today's attendance by status)
CREATE INDEX IF NOT EXISTS idx_attendance_logs_school_status_scanned 
  ON attendance_logs(school_id, status, scanned_at DESC);

-- Students: Optimize for active student counts
CREATE INDEX IF NOT EXISTS idx_students_school_active 
  ON students(school_id, is_active) 
  WHERE is_active = true;

-- Students: Optimize for risk score queries
CREATE INDEX IF NOT EXISTS idx_students_school_risk 
  ON students(school_id, risk_score) 
  WHERE is_active = true AND risk_score >= 0.5;

-- Behavior incidents: Optimize for pending incidents count
CREATE INDEX IF NOT EXISTS idx_behavior_school_resolution 
  ON behavior_incidents(school_id, resolution_status) 
  WHERE resolution_status = 'pending';

-- Behavior incidents: Optimize for today's incidents
CREATE INDEX IF NOT EXISTS idx_behavior_school_time 
  ON behavior_incidents(school_id, incident_time DESC);

-- Exit requests: Optimize for status-based queries
CREATE INDEX IF NOT EXISTS idx_exits_school_status 
  ON exit_requests(school_id, status);

-- Teachers: Optimize for active teacher counts
CREATE INDEX IF NOT EXISTS idx_teachers_school_active 
  ON teachers(school_id, active) 
  WHERE active = true;

-- ============================================================================
-- ANALYZE TABLES
-- Update statistics for query planner
-- ============================================================================

ANALYZE attendance_logs;
ANALYZE students;
ANALYZE behavior_incidents;
ANALYZE exit_requests;
ANALYZE teachers;

-- ============================================================================
-- VERIFICATION QUERIES (Run these separately after the indexes are created)
-- ============================================================================

-- To verify indexes were created, run this query separately:
/*
SELECT 
  schemaname,
  tablename,
  indexname,
  indexdef
FROM pg_indexes
WHERE tablename IN ('attendance_logs', 'students', 'behavior_incidents', 'exit_requests', 'teachers')
  AND indexname LIKE 'idx_%'
ORDER BY tablename, indexname;
*/

-- To check index usage after some dashboard loads, run this separately:
/*
SELECT 
  schemaname,
  tablename,
  indexname,
  idx_scan as index_scans,
  idx_tup_read as tuples_read,
  idx_tup_fetch as tuples_fetched
FROM pg_stat_user_indexes
WHERE tablename IN ('attendance_logs', 'students', 'behavior_incidents', 'exit_requests', 'teachers')
ORDER BY idx_scan DESC;
*/
