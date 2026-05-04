-- Check if absence officer tables have data

-- 1. Check daily_attendance_summary
SELECT 
  'daily_attendance_summary' as table_name,
  COUNT(*) as row_count,
  COUNT(DISTINCT date) as unique_dates,
  MAX(date) as latest_date
FROM daily_attendance_summary;

-- 2. Check attendance_audit_log
SELECT 
  'attendance_audit_log' as table_name,
  COUNT(*) as row_count,
  COUNT(DISTINCT date) as unique_dates,
  MAX(date) as latest_date
FROM attendance_audit_log;

-- 3. Check late_policy
SELECT 
  'late_policy' as table_name,
  COUNT(*) as row_count,
  school_id,
  late_count_threshold
FROM late_policy
GROUP BY school_id, late_count_threshold;

-- 4. Sample daily_attendance_summary data
SELECT 
  date,
  computed_status,
  COUNT(*) as count
FROM daily_attendance_summary
GROUP BY date, computed_status
ORDER BY date DESC
LIMIT 20;
