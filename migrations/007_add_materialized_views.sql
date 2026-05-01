-- ============================================
-- PHASE 3: Add Materialized Views
-- ============================================
-- Fixes: Issue #13
-- Risk: LOW (read-only, improves performance)
-- Rollback: See bottom of file

-- ============================================
-- 1. Daily Attendance Summary (Materialized)
-- ============================================

-- Drop existing table if converting to materialized view
-- ALTER TABLE daily_attendance_summary RENAME TO daily_attendance_summary_backup;

CREATE MATERIALIZED VIEW IF NOT EXISTS mv_daily_attendance_summary AS
SELECT 
  gen_random_uuid() as id,
  s.school_id,
  s.id as student_id,
  CURRENT_DATE as date,
  
  -- Computed status based on logs
  CASE 
    WHEN COUNT(al.id) FILTER (WHERE al.status = 'present') > 0 THEN 'present'
    WHEN COUNT(al.id) FILTER (WHERE al.status = 'late') > 0 THEN 'late'
    WHEN COUNT(al.id) FILTER (WHERE al.status = 'excused') > 0 THEN 'excused'
    ELSE 'absent'
  END as computed_status,
  
  -- Daily counts
  COUNT(al.id) FILTER (WHERE al.status = 'late') as late_count_today,
  COUNT(al.id) FILTER (WHERE al.status = 'absent') as absent_count_today,
  COUNT(al.id) FILTER (WHERE al.status = 'excused') as excused_count_today,
  COUNT(al.id) FILTER (WHERE al.status = 'present') as present_count_today,
  
  -- Class attendance
  COUNT(DISTINCT cs.id) as total_classes,
  COUNT(DISTINCT al.session_id) as attended_classes,
  
  -- Scan times
  MIN(al.scanned_at) as first_scan_at,
  MAX(al.scanned_at) as last_scan_at,
  
  NOW() as refreshed_at
FROM students s
LEFT JOIN attendance_logs al ON s.id = al.student_id 
  AND al.scanned_at::date = CURRENT_DATE
LEFT JOIN class_sessions cs ON s.class_id = cs.id 
  AND EXTRACT(DOW FROM CURRENT_DATE) = cs.day_of_week
WHERE s.is_active = true
  AND s.deleted_at IS NULL
GROUP BY s.school_id, s.id;

-- Create indexes
CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_daily_attendance_student_date 
  ON mv_daily_attendance_summary(student_id, date);
CREATE INDEX IF NOT EXISTS idx_mv_daily_attendance_school 
  ON mv_daily_attendance_summary(school_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_mv_daily_attendance_status 
  ON mv_daily_attendance_summary(school_id, computed_status, date);

-- ============================================
-- 2. School Analytics Dashboard
-- ============================================

CREATE MATERIALIZED VIEW IF NOT EXISTS mv_school_analytics AS
SELECT 
  s.id as school_id,
  CURRENT_DATE as snapshot_date,
  
  -- Student metrics
  COUNT(DISTINCT st.id) FILTER (WHERE st.is_active = true) as total_students,
  COUNT(DISTINCT st.id) FILTER (WHERE st.is_active = true AND st.deleted_at IS NULL) as active_students,
  COUNT(DISTINCT st.id) FILTER (WHERE st.risk_score >= 70) as high_risk_students,
  
  -- Attendance metrics (today)
  ROUND(
    COUNT(DISTINCT al.student_id) FILTER (WHERE al.status = 'present')::NUMERIC / 
    NULLIF(COUNT(DISTINCT st.id) FILTER (WHERE st.is_active = true), 0) * 100,
    2
  ) as attendance_rate_today,
  COUNT(DISTINCT al.student_id) FILTER (WHERE al.status = 'present') as present_count_today,
  COUNT(DISTINCT al.student_id) FILTER (WHERE al.status = 'absent') as absent_count_today,
  COUNT(DISTINCT al.student_id) FILTER (WHERE al.status = 'late') as late_count_today,
  
  -- Scan sessions (today)
  COUNT(DISTINCT ss.id) FILTER (WHERE ss.started_at::date = CURRENT_DATE) as scan_sessions_today,
  
  -- Behavior incidents (today)
  COUNT(DISTINCT bi.id) FILTER (WHERE bi.type = 'positive' AND bi.incident_time::date = CURRENT_DATE) as positive_incidents_today,
  COUNT(DISTINCT bi.id) FILTER (WHERE bi.type = 'negative' AND bi.incident_time::date = CURRENT_DATE) as negative_incidents_today,
  COUNT(DISTINCT bi.id) FILTER (WHERE bi.status IN ('logged', 'shared') AND bi.incident_time::date = CURRENT_DATE) as pending_incidents_today,
  
  -- Exit requests (today)
  COUNT(DISTINCT er.id) FILTER (WHERE er.requested_at::date = CURRENT_DATE) as exit_requests_today,
  COUNT(DISTINCT er.id) FILTER (WHERE er.status = 'approved' AND er.requested_at::date = CURRENT_DATE) as approved_exits_today,
  COUNT(DISTINCT er.id) FILTER (WHERE er.status = 'overdue') as overdue_exits_now,
  
  -- Averages
  ROUND(AVG(er.duration_minutes) FILTER (WHERE er.status = 'returned' AND er.requested_at::date = CURRENT_DATE), 2) as avg_exit_duration_today,
  ROUND(AVG(st.risk_score) FILTER (WHERE st.is_active = true), 2) as avg_risk_score,
  
  NOW() as refreshed_at
FROM schools s
LEFT JOIN students st ON s.id = st.school_id
LEFT JOIN attendance_logs al ON st.id = al.student_id AND al.scanned_at::date = CURRENT_DATE
LEFT JOIN scan_sessions ss ON s.id = ss.school_id
LEFT JOIN behavior_incidents bi ON s.id = bi.school_id
LEFT JOIN exit_requests er ON s.id = er.school_id
WHERE s.is_active = true
GROUP BY s.id;

-- Create indexes
CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_school_analytics_school 
  ON mv_school_analytics(school_id, snapshot_date);

-- ============================================
-- 3. Student Risk Assessment
-- ============================================

CREATE MATERIALIZED VIEW IF NOT EXISTS mv_student_risk_assessment AS
SELECT 
  s.id as student_id,
  s.school_id,
  s.full_name_ar,
  s.full_name_en,
  s.grade,
  s.section,
  
  -- Attendance metrics (last 30 days)
  COUNT(DISTINCT al.id) FILTER (WHERE al.status = 'absent' AND al.scanned_at >= NOW() - INTERVAL '30 days') as absences_30d,
  COUNT(DISTINCT al.id) FILTER (WHERE al.status = 'late' AND al.scanned_at >= NOW() - INTERVAL '30 days') as lates_30d,
  ROUND(
    COUNT(DISTINCT al.id) FILTER (WHERE al.status = 'present' AND al.scanned_at >= NOW() - INTERVAL '30 days')::NUMERIC /
    NULLIF(COUNT(DISTINCT al.id) FILTER (WHERE al.scanned_at >= NOW() - INTERVAL '30 days'), 0) * 100,
    2
  ) as attendance_rate_30d,
  
  -- Behavior metrics (last 30 days)
  COUNT(DISTINCT bi.id) FILTER (WHERE bi.type = 'negative' AND bi.incident_time >= NOW() - INTERVAL '30 days') as negative_incidents_30d,
  COUNT(DISTINCT bi.id) FILTER (WHERE bi.severity_level = 'level_3' AND bi.incident_time >= NOW() - INTERVAL '30 days') as severe_incidents_30d,
  
  -- Exit metrics (last 30 days)
  COUNT(DISTINCT er.id) FILTER (WHERE er.status = 'overdue' AND er.requested_at >= NOW() - INTERVAL '30 days') as overdue_exits_30d,
  
  -- Computed risk score (0-100)
  LEAST(100, GREATEST(0,
    (COUNT(DISTINCT al.id) FILTER (WHERE al.status = 'absent' AND al.scanned_at >= NOW() - INTERVAL '30 days') * 5) +
    (COUNT(DISTINCT al.id) FILTER (WHERE al.status = 'late' AND al.scanned_at >= NOW() - INTERVAL '30 days') * 2) +
    (COUNT(DISTINCT bi.id) FILTER (WHERE bi.type = 'negative' AND bi.incident_time >= NOW() - INTERVAL '30 days') * 10) +
    (COUNT(DISTINCT bi.id) FILTER (WHERE bi.severity_level = 'level_3' AND bi.incident_time >= NOW() - INTERVAL '30 days') * 20) +
    (COUNT(DISTINCT er.id) FILTER (WHERE er.status = 'overdue' AND er.requested_at >= NOW() - INTERVAL '30 days') * 15)
  )) as computed_risk_score,
  
  -- Risk level
  CASE 
    WHEN LEAST(100, GREATEST(0,
      (COUNT(DISTINCT al.id) FILTER (WHERE al.status = 'absent' AND al.scanned_at >= NOW() - INTERVAL '30 days') * 5) +
      (COUNT(DISTINCT al.id) FILTER (WHERE al.status = 'late' AND al.scanned_at >= NOW() - INTERVAL '30 days') * 2) +
      (COUNT(DISTINCT bi.id) FILTER (WHERE bi.type = 'negative' AND bi.incident_time >= NOW() - INTERVAL '30 days') * 10) +
      (COUNT(DISTINCT bi.id) FILTER (WHERE bi.severity_level = 'level_3' AND bi.incident_time >= NOW() - INTERVAL '30 days') * 20) +
      (COUNT(DISTINCT er.id) FILTER (WHERE er.status = 'overdue' AND er.requested_at >= NOW() - INTERVAL '30 days') * 15)
    )) >= 70 THEN 'high'
    WHEN LEAST(100, GREATEST(0,
      (COUNT(DISTINCT al.id) FILTER (WHERE al.status = 'absent' AND al.scanned_at >= NOW() - INTERVAL '30 days') * 5) +
      (COUNT(DISTINCT al.id) FILTER (WHERE al.status = 'late' AND al.scanned_at >= NOW() - INTERVAL '30 days') * 2) +
      (COUNT(DISTINCT bi.id) FILTER (WHERE bi.type = 'negative' AND bi.incident_time >= NOW() - INTERVAL '30 days') * 10) +
      (COUNT(DISTINCT bi.id) FILTER (WHERE bi.severity_level = 'level_3' AND bi.incident_time >= NOW() - INTERVAL '30 days') * 20) +
      (COUNT(DISTINCT er.id) FILTER (WHERE er.status = 'overdue' AND er.requested_at >= NOW() - INTERVAL '30 days') * 15)
    )) >= 40 THEN 'medium'
    ELSE 'low'
  END as risk_level,
  
  NOW() as refreshed_at
FROM students s
LEFT JOIN attendance_logs al ON s.id = al.student_id
LEFT JOIN behavior_incidents bi ON s.id = bi.student_id
LEFT JOIN exit_requests er ON s.id = er.student_id
WHERE s.is_active = true
  AND s.deleted_at IS NULL
GROUP BY s.id, s.school_id, s.full_name_ar, s.full_name_en, s.grade, s.section;

-- Create indexes
CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_student_risk_student 
  ON mv_student_risk_assessment(student_id);
CREATE INDEX IF NOT EXISTS idx_mv_student_risk_school_level 
  ON mv_student_risk_assessment(school_id, risk_level);
CREATE INDEX IF NOT EXISTS idx_mv_student_risk_score 
  ON mv_student_risk_assessment(school_id, computed_risk_score DESC);

-- ============================================
-- 4. Teacher Performance Summary
-- ============================================

CREATE MATERIALIZED VIEW IF NOT EXISTS mv_teacher_performance AS
SELECT 
  t.id as teacher_id,
  t.school_id,
  t.full_name_ar,
  t.full_name_en,
  
  -- Scan sessions (last 30 days)
  COUNT(DISTINCT ss.id) FILTER (WHERE ss.started_at >= NOW() - INTERVAL '30 days') as scan_sessions_30d,
  COUNT(DISTINCT ss.id) FILTER (WHERE ss.mode = 'attendance' AND ss.started_at >= NOW() - INTERVAL '30 days') as attendance_sessions_30d,
  
  -- Students scanned (last 30 days)
  SUM(ss.unique_students) FILTER (WHERE ss.started_at >= NOW() - INTERVAL '30 days') as students_scanned_30d,
  
  -- Behavior incidents logged (last 30 days)
  COUNT(DISTINCT bi.id) FILTER (WHERE bi.incident_time >= NOW() - INTERVAL '30 days') as incidents_logged_30d,
  COUNT(DISTINCT bi.id) FILTER (WHERE bi.type = 'positive' AND bi.incident_time >= NOW() - INTERVAL '30 days') as positive_incidents_30d,
  COUNT(DISTINCT bi.id) FILTER (WHERE bi.type = 'negative' AND bi.incident_time >= NOW() - INTERVAL '30 days') as negative_incidents_30d,
  
  -- Exit requests created (last 30 days)
  COUNT(DISTINCT er.id) FILTER (WHERE er.requested_at >= NOW() - INTERVAL '30 days') as exit_requests_30d,
  
  -- Classes taught
  COUNT(DISTINCT c.id) as classes_count,
  
  NOW() as refreshed_at
FROM teachers t
LEFT JOIN scan_sessions ss ON t.id = ss.teacher_id
LEFT JOIN behavior_incidents bi ON t.id = bi.teacher_id
LEFT JOIN exit_requests er ON t.id = er.teacher_id
LEFT JOIN classes c ON t.id = c.teacher_id AND c.active = true
WHERE t.active = true
  AND t.deleted_at IS NULL
GROUP BY t.id, t.school_id, t.full_name_ar, t.full_name_en;

-- Create indexes
CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_teacher_performance_teacher 
  ON mv_teacher_performance(teacher_id);
CREATE INDEX IF NOT EXISTS idx_mv_teacher_performance_school 
  ON mv_teacher_performance(school_id);

-- ============================================
-- 5. Create refresh functions
-- ============================================

-- Refresh all materialized views
CREATE OR REPLACE FUNCTION refresh_all_materialized_views()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_daily_attendance_summary;
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_school_analytics;
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_student_risk_assessment;
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_teacher_performance;
  
  RAISE NOTICE 'All materialized views refreshed at %', NOW();
END;
$$ LANGUAGE plpgsql;

-- Refresh specific view
CREATE OR REPLACE FUNCTION refresh_materialized_view(view_name TEXT)
RETURNS void AS $$
BEGIN
  EXECUTE format('REFRESH MATERIALIZED VIEW CONCURRENTLY %I', view_name);
  RAISE NOTICE 'Materialized view % refreshed at %', view_name, NOW();
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- 6. Schedule automatic refresh (requires pg_cron)
-- ============================================

/*
-- Refresh daily attendance every 15 minutes during school hours (7 AM - 3 PM)
SELECT cron.schedule('refresh-daily-attendance', '*/15 7-15 * * *', 
  'REFRESH MATERIALIZED VIEW CONCURRENTLY mv_daily_attendance_summary');

-- Refresh school analytics every 30 minutes
SELECT cron.schedule('refresh-school-analytics', '*/30 * * * *', 
  'REFRESH MATERIALIZED VIEW CONCURRENTLY mv_school_analytics');

-- Refresh student risk assessment daily at 2 AM
SELECT cron.schedule('refresh-student-risk', '0 2 * * *', 
  'REFRESH MATERIALIZED VIEW CONCURRENTLY mv_student_risk_assessment');

-- Refresh teacher performance daily at 3 AM
SELECT cron.schedule('refresh-teacher-performance', '0 3 * * *', 
  'REFRESH MATERIALIZED VIEW CONCURRENTLY mv_teacher_performance');
*/

-- ============================================
-- VALIDATION QUERIES
-- ============================================

-- List all materialized views
SELECT 
  schemaname,
  matviewname,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||matviewname)) as size,
  ispopulated
FROM pg_matviews
WHERE schemaname = 'public'
ORDER BY matviewname;

-- Check refresh status
SELECT 
  matviewname,
  last_refresh
FROM pg_stat_user_tables
WHERE schemaname = 'public'
  AND relname LIKE 'mv_%';

-- Compare counts
SELECT 'mv_daily_attendance_summary' as view_name, COUNT(*) as count FROM mv_daily_attendance_summary
UNION ALL
SELECT 'mv_school_analytics', COUNT(*) FROM mv_school_analytics
UNION ALL
SELECT 'mv_student_risk_assessment', COUNT(*) FROM mv_student_risk_assessment
UNION ALL
SELECT 'mv_teacher_performance', COUNT(*) FROM mv_teacher_performance;

-- ============================================
-- ROLLBACK (if needed)
-- ============================================

/*
-- Drop materialized views
DROP MATERIALIZED VIEW IF EXISTS mv_daily_attendance_summary;
DROP MATERIALIZED VIEW IF EXISTS mv_school_analytics;
DROP MATERIALIZED VIEW IF EXISTS mv_student_risk_assessment;
DROP MATERIALIZED VIEW IF EXISTS mv_teacher_performance;

-- Drop functions
DROP FUNCTION IF EXISTS refresh_all_materialized_views();
DROP FUNCTION IF EXISTS refresh_materialized_view(TEXT);

-- Unschedule cron jobs
SELECT cron.unschedule('refresh-daily-attendance');
SELECT cron.unschedule('refresh-school-analytics');
SELECT cron.unschedule('refresh-student-risk');
SELECT cron.unschedule('refresh-teacher-performance');
*/
