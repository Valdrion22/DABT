-- ============================================
-- PHASE 2: Add CHECK Constraints
-- ============================================
-- Fixes: Issue #7
-- Risk: MEDIUM (will fail if invalid data exists)
-- Rollback: See bottom of file

-- ============================================
-- 1. Exit Requests - Destination Logic
-- ============================================

-- Either destination_id OR destination_custom must be set
ALTER TABLE exit_requests
  DROP CONSTRAINT IF EXISTS chk_exit_destination_required,
  ADD CONSTRAINT chk_exit_destination_required
    CHECK (
      (destination_id IS NOT NULL AND destination_custom IS NULL) OR
      (destination_id IS NULL AND destination_custom IS NOT NULL)
    );

-- Duration must be positive
ALTER TABLE exit_requests
  DROP CONSTRAINT IF EXISTS chk_exit_duration_positive,
  ADD CONSTRAINT chk_exit_duration_positive
    CHECK (duration_minutes > 0 AND duration_minutes <= 480); -- Max 8 hours

-- Return time must be after request time
ALTER TABLE exit_requests
  DROP CONSTRAINT IF EXISTS chk_exit_return_after_request,
  ADD CONSTRAINT chk_exit_return_after_request
    CHECK (
      actual_return_at IS NULL OR
      actual_return_at >= requested_at
    );

-- Expected return must be after approval
ALTER TABLE exit_requests
  DROP CONSTRAINT IF EXISTS chk_exit_expected_after_approval,
  ADD CONSTRAINT chk_exit_expected_after_approval
    CHECK (
      expected_return_at IS NULL OR
      approved_at IS NULL OR
      expected_return_at >= approved_at
    );

-- Overdue level only set when status is overdue
ALTER TABLE exit_requests
  DROP CONSTRAINT IF EXISTS chk_exit_overdue_level_logic,
  ADD CONSTRAINT chk_exit_overdue_level_logic
    CHECK (
      (status = 'overdue' AND overdue_level IS NOT NULL) OR
      (status != 'overdue' AND overdue_level IS NULL)
    );

-- ============================================
-- 2. Behavior Incidents - Status Logic
-- ============================================

-- Status and resolution_status must be consistent
ALTER TABLE behavior_incidents
  DROP CONSTRAINT IF EXISTS chk_behavior_status_consistency,
  ADD CONSTRAINT chk_behavior_status_consistency
    CHECK (
      (status = 'logged' AND resolution_status = 'pending') OR
      (status = 'shared' AND resolution_status IN ('pending', 'in_progress')) OR
      (status = 'pending_decision' AND resolution_status = 'in_progress') OR
      (status = 'resolved' AND resolution_status = 'resolved')
    );

-- Parent notification logic
ALTER TABLE behavior_incidents
  DROP CONSTRAINT IF EXISTS chk_behavior_parent_notification,
  ADD CONSTRAINT chk_behavior_parent_notification
    CHECK (
      (parent_notified = false AND parent_notified_at IS NULL AND notification_method IS NULL) OR
      (parent_notified = true AND parent_notified_at IS NOT NULL AND notification_method IS NOT NULL)
    );

-- Incident time must be in the past or present
ALTER TABLE behavior_incidents
  DROP CONSTRAINT IF EXISTS chk_behavior_incident_time,
  ADD CONSTRAINT chk_behavior_incident_time
    CHECK (incident_time <= NOW());

-- Period number must be valid (1-8)
ALTER TABLE behavior_incidents
  DROP CONSTRAINT IF EXISTS chk_behavior_period_number,
  ADD CONSTRAINT chk_behavior_period_number
    CHECK (period_number IS NULL OR (period_number >= 1 AND period_number <= 8));

-- ============================================
-- 3. Health Cards - Privilege Logic
-- ============================================

-- Extra time must be reasonable (0-120 minutes)
ALTER TABLE health_cards
  DROP CONSTRAINT IF EXISTS chk_health_extra_time,
  ADD CONSTRAINT chk_health_extra_time
    CHECK (extra_time_minutes IS NULL OR (extra_time_minutes >= 0 AND extra_time_minutes <= 120));

-- Min exit duration must be positive
ALTER TABLE health_cards
  DROP CONSTRAINT IF EXISTS chk_health_min_exit_duration,
  ADD CONSTRAINT chk_health_min_exit_duration
    CHECK (min_exit_duration_minutes IS NULL OR (min_exit_duration_minutes > 0 AND min_exit_duration_minutes <= 240));

-- Max exits per day must be reasonable (1-20)
ALTER TABLE health_cards
  DROP CONSTRAINT IF EXISTS chk_health_max_exits,
  ADD CONSTRAINT chk_health_max_exits
    CHECK (max_exits_per_day IS NULL OR (max_exits_per_day >= 1 AND max_exits_per_day <= 20));

-- Expiry date must be in the future (if set)
ALTER TABLE health_cards
  DROP CONSTRAINT IF EXISTS chk_health_expiry_future,
  ADD CONSTRAINT chk_health_expiry_future
    CHECK (expires_at IS NULL OR expires_at > created_at);

-- ============================================
-- 4. Students - Data Validation
-- ============================================

-- Grade must be valid (1-12) - cast VARCHAR to INTEGER
ALTER TABLE students
  DROP CONSTRAINT IF EXISTS chk_students_grade,
  ADD CONSTRAINT chk_students_grade
    CHECK (grade::integer >= 1 AND grade::integer <= 12);

-- Risk score must be 0-100
ALTER TABLE students
  DROP CONSTRAINT IF EXISTS chk_students_risk_score,
  ADD CONSTRAINT chk_students_risk_score
    CHECK (risk_score IS NULL OR (risk_score >= 0 AND risk_score <= 100));

-- Gender must be valid
ALTER TABLE students
  DROP CONSTRAINT IF EXISTS chk_students_gender,
  ADD CONSTRAINT chk_students_gender
    CHECK (gender IN ('male', 'female'));

-- Card type validation
ALTER TABLE students
  DROP CONSTRAINT IF EXISTS chk_students_card_type,
  ADD CONSTRAINT chk_students_card_type
    CHECK (
      (card_type = 'standard' AND pulse_uuid IS NULL AND pulse_privileges IS NULL) OR
      (card_type = 'pulse' AND pulse_uuid IS NOT NULL)
    );

-- ============================================
-- 5. Classes - Capacity Validation
-- ============================================

-- Capacity must be positive and reasonable (1-50)
ALTER TABLE classes
  DROP CONSTRAINT IF EXISTS chk_classes_capacity,
  ADD CONSTRAINT chk_classes_capacity
    CHECK (capacity >= 1 AND capacity <= 50);

-- Grade must be valid (1-12)
ALTER TABLE classes
  DROP CONSTRAINT IF EXISTS chk_classes_grade,
  ADD CONSTRAINT chk_classes_grade
    CHECK (grade >= 1 AND grade <= 12);

-- ============================================
-- 6. Attendance Logs - Status Validation
-- ============================================

-- Late minutes only set when is_late = true
ALTER TABLE attendance_logs
  DROP CONSTRAINT IF EXISTS chk_attendance_late_logic,
  ADD CONSTRAINT chk_attendance_late_logic
    CHECK (
      (is_late = false AND late_minutes IS NULL) OR
      (is_late = true AND late_minutes IS NOT NULL AND late_minutes > 0)
    );

-- Edit tracking consistency
ALTER TABLE attendance_logs
  DROP CONSTRAINT IF EXISTS chk_attendance_edit_tracking,
  ADD CONSTRAINT chk_attendance_edit_tracking
    CHECK (
      (edited_by_user_id IS NULL AND edited_at IS NULL AND edit_reason IS NULL) OR
      (edited_by_user_id IS NOT NULL AND edited_at IS NOT NULL)
    );

-- Scanned at must be in the past or present
ALTER TABLE attendance_logs
  DROP CONSTRAINT IF EXISTS chk_attendance_scanned_at,
  ADD CONSTRAINT chk_attendance_scanned_at
    CHECK (scanned_at <= NOW());

-- ============================================
-- 7. Daily Attendance Summary - Count Validation
-- ============================================

-- Counts must be non-negative
ALTER TABLE daily_attendance_summary
  DROP CONSTRAINT IF EXISTS chk_daily_attendance_counts,
  ADD CONSTRAINT chk_daily_attendance_counts
    CHECK (
      late_count_today >= 0 AND
      absent_count_today >= 0 AND
      excused_count_today >= 0 AND
      present_count_today >= 0 AND
      total_classes >= 0 AND
      attended_classes >= 0
    );

-- Attended classes can't exceed total classes
ALTER TABLE daily_attendance_summary
  DROP CONSTRAINT IF EXISTS chk_daily_attendance_attended_vs_total,
  ADD CONSTRAINT chk_daily_attendance_attended_vs_total
    CHECK (attended_classes <= total_classes);

-- First scan must be before or equal to last scan
ALTER TABLE daily_attendance_summary
  DROP CONSTRAINT IF EXISTS chk_daily_attendance_scan_order,
  ADD CONSTRAINT chk_daily_attendance_scan_order
    CHECK (
      first_scan_at IS NULL OR
      last_scan_at IS NULL OR
      first_scan_at <= last_scan_at
    );

-- ============================================
-- 8. Exit Destinations - Configuration Validation
-- ============================================

-- Default duration must be positive
ALTER TABLE exit_destinations
  DROP CONSTRAINT IF EXISTS chk_exit_dest_duration,
  ADD CONSTRAINT chk_exit_dest_duration
    CHECK (default_duration_minutes > 0 AND default_duration_minutes <= 480);

-- Max concurrent students must be positive
ALTER TABLE exit_destinations
  DROP CONSTRAINT IF EXISTS chk_exit_dest_max_concurrent,
  ADD CONSTRAINT chk_exit_dest_max_concurrent
    CHECK (max_concurrent_students IS NULL OR max_concurrent_students > 0);

-- ============================================
-- 9. Schedule Templates - Time Validation
-- ============================================

-- Period number must be valid (1-8)
ALTER TABLE schedule_templates
  DROP CONSTRAINT IF EXISTS chk_schedule_period_number,
  ADD CONSTRAINT chk_schedule_period_number
    CHECK (period_number >= 1 AND period_number <= 8);

-- Duration must be positive and reasonable (5-120 minutes)
ALTER TABLE schedule_templates
  DROP CONSTRAINT IF EXISTS chk_schedule_duration,
  ADD CONSTRAINT chk_schedule_duration
    CHECK (duration_minutes >= 5 AND duration_minutes <= 120);

-- Day of week must be valid (0-6, where 0 = Sunday)
ALTER TABLE schedule_templates
  DROP CONSTRAINT IF EXISTS chk_schedule_day_of_week,
  ADD CONSTRAINT chk_schedule_day_of_week
    CHECK (day_of_week IS NULL OR (day_of_week >= 0 AND day_of_week <= 6));

-- End time must be after start time
ALTER TABLE schedule_templates
  DROP CONSTRAINT IF EXISTS chk_schedule_time_order,
  ADD CONSTRAINT chk_schedule_time_order
    CHECK (end_time > start_time);

-- ============================================
-- 10. Alert Log - Severity Validation
-- ============================================

-- Resolved tracking consistency
ALTER TABLE alert_log
  DROP CONSTRAINT IF EXISTS chk_alert_resolved_tracking,
  ADD CONSTRAINT chk_alert_resolved_tracking
    CHECK (
      (is_resolved = false AND resolved_at IS NULL AND resolved_by IS NULL) OR
      (is_resolved = true AND resolved_at IS NOT NULL AND resolved_by IS NOT NULL)
    );

-- ============================================
-- 11. Predictive Insights - Confidence Validation
-- ============================================

-- Confidence score must be 0-1
ALTER TABLE predictive_insights
  DROP CONSTRAINT IF EXISTS chk_insights_confidence,
  ADD CONSTRAINT chk_insights_confidence
    CHECK (confidence_score >= 0 AND confidence_score <= 1);

-- Acknowledged tracking consistency
ALTER TABLE predictive_insights
  DROP CONSTRAINT IF EXISTS chk_insights_acknowledged,
  ADD CONSTRAINT chk_insights_acknowledged
    CHECK (
      (is_acknowledged = false AND acknowledged_by IS NULL AND acknowledged_at IS NULL) OR
      (is_acknowledged = true AND acknowledged_by IS NOT NULL AND acknowledged_at IS NOT NULL)
    );

-- Valid until must be after predicted date
ALTER TABLE predictive_insights
  DROP CONSTRAINT IF EXISTS chk_insights_valid_until,
  ADD CONSTRAINT chk_insights_valid_until
    CHECK (valid_until IS NULL OR valid_until >= predicted_date);

-- ============================================
-- 12. Analytics Snapshots - Count Validation
-- ============================================

-- All counts must be non-negative
ALTER TABLE analytics_snapshots
  DROP CONSTRAINT IF EXISTS chk_analytics_counts,
  ADD CONSTRAINT chk_analytics_counts
    CHECK (
      total_students >= 0 AND
      active_students >= 0 AND
      high_risk_students >= 0 AND
      present_count >= 0 AND
      absent_count >= 0 AND
      late_count >= 0 AND
      total_scan_sessions >= 0 AND
      positive_incidents >= 0 AND
      negative_incidents >= 0 AND
      pending_incidents >= 0 AND
      resolved_incidents >= 0 AND
      total_exit_requests >= 0 AND
      approved_exits >= 0 AND
      rejected_exits >= 0 AND
      overdue_exits >= 0
    );

-- Active students can't exceed total students
ALTER TABLE analytics_snapshots
  DROP CONSTRAINT IF EXISTS chk_analytics_active_vs_total,
  ADD CONSTRAINT chk_analytics_active_vs_total
    CHECK (active_students <= total_students);

-- Attendance rate must be 0-100
ALTER TABLE analytics_snapshots
  DROP CONSTRAINT IF EXISTS chk_analytics_attendance_rate,
  ADD CONSTRAINT chk_analytics_attendance_rate
    CHECK (attendance_rate IS NULL OR (attendance_rate >= 0 AND attendance_rate <= 100));

-- ============================================
-- VALIDATION QUERIES
-- ============================================

-- List all check constraints
SELECT
  tc.table_name,
  tc.constraint_name,
  cc.check_clause
FROM information_schema.table_constraints AS tc
JOIN information_schema.check_constraints AS cc
  ON tc.constraint_name = cc.constraint_name
WHERE tc.constraint_type = 'CHECK'
  AND tc.table_schema = 'public'
  AND tc.constraint_name LIKE 'chk_%'
ORDER BY tc.table_name, tc.constraint_name;

-- Count constraints per table
SELECT
  table_name,
  COUNT(*) as check_count
FROM information_schema.table_constraints
WHERE constraint_type = 'CHECK'
  AND table_schema = 'public'
  AND constraint_name LIKE 'chk_%'
GROUP BY table_name
ORDER BY check_count DESC;

-- ============================================
-- ROLLBACK (if needed)
-- ============================================

/*
-- Drop all check constraints
ALTER TABLE exit_requests DROP CONSTRAINT IF EXISTS chk_exit_destination_required;
ALTER TABLE exit_requests DROP CONSTRAINT IF EXISTS chk_exit_duration_positive;
ALTER TABLE exit_requests DROP CONSTRAINT IF EXISTS chk_exit_return_after_request;
ALTER TABLE exit_requests DROP CONSTRAINT IF EXISTS chk_exit_expected_after_approval;
ALTER TABLE exit_requests DROP CONSTRAINT IF EXISTS chk_exit_overdue_level_logic;
ALTER TABLE behavior_incidents DROP CONSTRAINT IF EXISTS chk_behavior_status_consistency;
ALTER TABLE behavior_incidents DROP CONSTRAINT IF EXISTS chk_behavior_parent_notification;
ALTER TABLE behavior_incidents DROP CONSTRAINT IF EXISTS chk_behavior_incident_time;
ALTER TABLE behavior_incidents DROP CONSTRAINT IF EXISTS chk_behavior_period_number;
ALTER TABLE health_cards DROP CONSTRAINT IF EXISTS chk_health_extra_time;
ALTER TABLE health_cards DROP CONSTRAINT IF EXISTS chk_health_min_exit_duration;
ALTER TABLE health_cards DROP CONSTRAINT IF EXISTS chk_health_max_exits;
ALTER TABLE health_cards DROP CONSTRAINT IF EXISTS chk_health_expiry_future;
ALTER TABLE students DROP CONSTRAINT IF EXISTS chk_students_grade;
ALTER TABLE students DROP CONSTRAINT IF EXISTS chk_students_risk_score;
ALTER TABLE students DROP CONSTRAINT IF EXISTS chk_students_gender;
ALTER TABLE students DROP CONSTRAINT IF EXISTS chk_students_card_type;
ALTER TABLE classes DROP CONSTRAINT IF EXISTS chk_classes_capacity;
ALTER TABLE classes DROP CONSTRAINT IF EXISTS chk_classes_grade;
ALTER TABLE attendance_logs DROP CONSTRAINT IF EXISTS chk_attendance_late_logic;
ALTER TABLE attendance_logs DROP CONSTRAINT IF EXISTS chk_attendance_edit_tracking;
ALTER TABLE attendance_logs DROP CONSTRAINT IF EXISTS chk_attendance_scanned_at;
ALTER TABLE daily_attendance_summary DROP CONSTRAINT IF EXISTS chk_daily_attendance_counts;
ALTER TABLE daily_attendance_summary DROP CONSTRAINT IF EXISTS chk_daily_attendance_attended_vs_total;
ALTER TABLE daily_attendance_summary DROP CONSTRAINT IF EXISTS chk_daily_attendance_scan_order;
ALTER TABLE exit_destinations DROP CONSTRAINT IF EXISTS chk_exit_dest_duration;
ALTER TABLE exit_destinations DROP CONSTRAINT IF EXISTS chk_exit_dest_max_concurrent;
ALTER TABLE schedule_templates DROP CONSTRAINT IF EXISTS chk_schedule_period_number;
ALTER TABLE schedule_templates DROP CONSTRAINT IF EXISTS chk_schedule_duration;
ALTER TABLE schedule_templates DROP CONSTRAINT IF EXISTS chk_schedule_day_of_week;
ALTER TABLE schedule_templates DROP CONSTRAINT IF EXISTS chk_schedule_time_order;
ALTER TABLE alert_log DROP CONSTRAINT IF EXISTS chk_alert_resolved_tracking;
ALTER TABLE predictive_insights DROP CONSTRAINT IF EXISTS chk_insights_confidence;
ALTER TABLE predictive_insights DROP CONSTRAINT IF EXISTS chk_insights_acknowledged;
ALTER TABLE predictive_insights DROP CONSTRAINT IF EXISTS chk_insights_valid_until;
ALTER TABLE analytics_snapshots DROP CONSTRAINT IF EXISTS chk_analytics_counts;
ALTER TABLE analytics_snapshots DROP CONSTRAINT IF EXISTS chk_analytics_active_vs_total;
ALTER TABLE analytics_snapshots DROP CONSTRAINT IF EXISTS chk_analytics_attendance_rate;
*/
