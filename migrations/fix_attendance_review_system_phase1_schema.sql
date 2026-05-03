-- ============================================
-- Fix Attendance Review System - Phase 1: Schema
-- ============================================
-- Separates attendance_status from review_status
-- Adds context tracking for exits/pickups
-- Prepares for period-level attendance grid

-- ============================================
-- 1. Create Enums
-- ============================================

-- Drop existing types if they exist (safe for fresh install)
DROP TYPE IF EXISTS attendance_status_enum CASCADE;
DROP TYPE IF EXISTS review_status_enum CASCADE;
DROP TYPE IF EXISTS attendance_context_type CASCADE;

-- attendance_status: visible status shown to users
CREATE TYPE attendance_status_enum AS ENUM (
  'present',
  'excused_absent',
  'unexcused_absent'
);

-- review_status: internal workflow state
CREATE TYPE review_status_enum AS ENUM (
  'normal',
  'pending_review',
  'reviewed',
  'corrected'
);

-- context_type: why student was marked present/absent
CREATE TYPE attendance_context_type AS ENUM (
  'normal_attendance',
  'authorized_exit',
  'teacher_pickup',
  'health_card',
  'project_card',
  'admin_approved',
  'late_arrival',
  'early_dismissal'
);

-- ============================================
-- 2. Add Columns to attendance_logs
-- ============================================

-- Temporarily disable RLS for schema changes
ALTER TABLE attendance_logs DISABLE ROW LEVEL SECURITY;

-- Add new columns
ALTER TABLE attendance_logs 
ADD COLUMN IF NOT EXISTS attendance_status attendance_status_enum,
ADD COLUMN IF NOT EXISTS review_status review_status_enum DEFAULT 'normal',
ADD COLUMN IF NOT EXISTS context_type attendance_context_type DEFAULT 'normal_attendance',
ADD COLUMN IF NOT EXISTS context_ref_id UUID,
ADD COLUMN IF NOT EXISTS context_metadata JSONB,
ADD COLUMN IF NOT EXISTS period_id INTEGER REFERENCES schedule_templates(id),
ADD COLUMN IF NOT EXISTS period_number INTEGER,
ADD COLUMN IF NOT EXISTS date DATE;

-- ============================================
-- 3. Migrate Existing Data
-- ============================================

-- Add temporary text column for migration
ALTER TABLE attendance_logs ADD COLUMN IF NOT EXISTS attendance_status_temp TEXT;

-- Map old status values to temp text column
UPDATE attendance_logs 
SET attendance_status_temp = CASE 
  WHEN status = 'present' THEN 'present'
  WHEN status IN ('excused', 'excused_absent') THEN 'excused_absent'
  WHEN status IN ('absent', 'absent_without_excuse', 'unexcused_absent') THEN 'unexcused_absent'
  ELSE 'unexcused_absent'
END
WHERE attendance_status_temp IS NULL;

-- Now cast from temp text column to enum column
UPDATE attendance_logs 
SET attendance_status = attendance_status_temp::attendance_status_enum
WHERE attendance_status IS NULL AND attendance_status_temp IS NOT NULL;

-- Drop temp column
ALTER TABLE attendance_logs DROP COLUMN IF EXISTS attendance_status_temp;

-- Set review_status based on current_status if it was 'pending_review'
UPDATE attendance_logs 
SET review_status = 'pending_review'::review_status_enum
WHERE (current_status = 'pending_review' OR status = 'pending_review')
  AND review_status = 'normal';

-- Extract date from scanned_at if not set
UPDATE attendance_logs 
SET date = DATE(scanned_at)
WHERE date IS NULL AND scanned_at IS NOT NULL;

-- Re-enable RLS
ALTER TABLE attendance_logs ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 4. Create Indexes
-- ============================================

CREATE INDEX IF NOT EXISTS idx_attendance_logs_attendance_status 
  ON attendance_logs(school_id, attendance_status, date DESC);

CREATE INDEX IF NOT EXISTS idx_attendance_logs_review_status 
  ON attendance_logs(school_id, review_status, date DESC)
  WHERE review_status != 'normal';

CREATE INDEX IF NOT EXISTS idx_attendance_logs_context 
  ON attendance_logs(context_type, context_ref_id)
  WHERE context_type != 'normal_attendance';

CREATE INDEX IF NOT EXISTS idx_attendance_logs_period 
  ON attendance_logs(student_id, date, period_number);

CREATE INDEX IF NOT EXISTS idx_attendance_logs_date_student 
  ON attendance_logs(date, student_id, school_id);

-- ============================================
-- 5. Update attendance_audit_log
-- ============================================

-- Add review_status tracking to audit log
ALTER TABLE attendance_audit_log 
ADD COLUMN IF NOT EXISTS old_review_status TEXT,
ADD COLUMN IF NOT EXISTS new_review_status TEXT,
ADD COLUMN IF NOT EXISTS old_attendance_status TEXT,
ADD COLUMN IF NOT EXISTS new_attendance_status TEXT;

-- Rename old_status/new_status for clarity (keep for backward compat)
COMMENT ON COLUMN attendance_audit_log.old_status IS 'Legacy status field - use old_attendance_status instead';
COMMENT ON COLUMN attendance_audit_log.new_status IS 'Legacy status field - use new_attendance_status instead';

-- ============================================
-- 6. Create Helper Views
-- ============================================

-- View: attendance_logs_with_context
-- Joins attendance with exit/pickup context
CREATE OR REPLACE VIEW attendance_logs_with_context AS
SELECT 
  al.*,
  er.destination_custom as exit_destination,
  er.expected_return_at as exit_expected_return,
  er.actual_return_at as exit_actual_return,
  er.status as exit_status,
  u.full_name_ar as picked_up_by_name
FROM attendance_logs al
LEFT JOIN exit_requests er ON al.context_ref_id = er.id AND al.context_type = 'authorized_exit'
LEFT JOIN users u ON al.context_ref_id = u.id AND al.context_type = 'teacher_pickup';

COMMENT ON VIEW attendance_logs_with_context IS 'Attendance logs enriched with exit/pickup context';

-- ============================================
-- 7. Create Reconciliation Function
-- ============================================

CREATE OR REPLACE FUNCTION reconcile_period_attendance(
  p_student_id UUID,
  p_date DATE,
  p_period_id INTEGER
) RETURNS TABLE (
  display_status attendance_status_enum,
  context_badges TEXT[],
  needs_review BOOLEAN
) AS $$
DECLARE
  v_attendance_record RECORD;
  v_exit_record RECORD;
  v_display_status attendance_status_enum;
  v_context_badges TEXT[] := ARRAY[]::TEXT[];
  v_needs_review BOOLEAN := false;
BEGIN
  -- Get attendance record
  SELECT * INTO v_attendance_record
  FROM attendance_logs
  WHERE student_id = p_student_id
    AND date = p_date
    AND (period_id = p_period_id OR period_number = (SELECT period_number FROM schedule_templates WHERE id = p_period_id))
  ORDER BY scanned_at DESC
  LIMIT 1;

  -- If no attendance record, check for approved exit
  IF v_attendance_record IS NULL THEN
    SELECT * INTO v_exit_record
    FROM exit_requests
    WHERE student_id = p_student_id
      AND status = 'approved'
      AND DATE(requested_at) = p_date
      AND requested_at <= (
        SELECT start_time::TIME 
        FROM schedule_templates 
        WHERE id = p_period_id
      )
      AND (
        actual_return_at IS NULL 
        OR actual_return_at >= (
          SELECT end_time::TIME 
          FROM schedule_templates 
          WHERE id = p_period_id
        )
      )
    LIMIT 1;

    IF v_exit_record IS NOT NULL THEN
      -- Student was on approved exit during this period
      v_display_status := 'present'::attendance_status_enum;
      v_context_badges := array_append(v_context_badges, 'authorized_exit');
      
      IF v_exit_record.actual_return_at IS NULL THEN
        v_context_badges := array_append(v_context_badges, 'not_returned');
        v_needs_review := true;
      ELSIF v_exit_record.actual_return_at > v_exit_record.expected_return_at THEN
        v_context_badges := array_append(v_context_badges, 'late_return');
      END IF;
    ELSE
      -- No record and no exit = absent
      v_display_status := 'unexcused_absent'::attendance_status_enum;
      v_needs_review := true;
    END IF;
  ELSE
    -- Use attendance record status
    v_display_status := v_attendance_record.attendance_status;
    
    -- Add context badges
    IF v_attendance_record.context_type != 'normal_attendance' THEN
      v_context_badges := array_append(v_context_badges, v_attendance_record.context_type::TEXT);
    END IF;
    
    IF v_attendance_record.review_status = 'pending_review' THEN
      v_context_badges := array_append(v_context_badges, 'needs_review');
      v_needs_review := true;
    END IF;
    
    IF v_attendance_record.is_late THEN
      v_context_badges := array_append(v_context_badges, 'late');
    END IF;
  END IF;

  RETURN QUERY SELECT v_display_status, v_context_badges, v_needs_review;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION reconcile_period_attendance IS 'Reconciles attendance status with exits/pickups for a single period';

-- ============================================
-- 8. Create Daily Absence Calculation Function
-- ============================================

CREATE OR REPLACE FUNCTION calculate_student_daily_attendance(
  p_student_id UUID,
  p_date DATE
) RETURNS TABLE (
  total_periods INTEGER,
  present_periods INTEGER,
  authorized_exit_periods INTEGER,
  excused_absent_periods INTEGER,
  unexcused_absent_periods INTEGER,
  late_periods INTEGER,
  daily_absence_status TEXT
) AS $$
DECLARE
  v_total INTEGER := 0;
  v_present INTEGER := 0;
  v_authorized_exit INTEGER := 0;
  v_excused INTEGER := 0;
  v_unexcused INTEGER := 0;
  v_late INTEGER := 0;
  v_daily_status TEXT;
BEGIN
  -- Count periods by status
  SELECT 
    COUNT(*),
    COUNT(*) FILTER (WHERE attendance_status = 'present' AND context_type = 'normal_attendance'),
    COUNT(*) FILTER (WHERE attendance_status = 'present' AND context_type IN ('authorized_exit', 'teacher_pickup', 'health_card')),
    COUNT(*) FILTER (WHERE attendance_status = 'excused_absent'),
    COUNT(*) FILTER (WHERE attendance_status = 'unexcused_absent'),
    COUNT(*) FILTER (WHERE is_late = true)
  INTO 
    v_total,
    v_present,
    v_authorized_exit,
    v_excused,
    v_unexcused,
    v_late
  FROM attendance_logs
  WHERE student_id = p_student_id
    AND date = p_date;

  -- Determine daily absence status
  IF v_unexcused > 0 THEN
    v_daily_status := 'has_unexcused_absence';
  ELSIF v_total = 0 THEN
    v_daily_status := 'no_records';
  ELSIF v_excused = v_total THEN
    v_daily_status := 'fully_excused';
  ELSIF (v_present + v_authorized_exit) = v_total THEN
    v_daily_status := 'not_absent';
  ELSE
    v_daily_status := 'partial_absence';
  END IF;

  RETURN QUERY SELECT 
    v_total,
    v_present,
    v_authorized_exit,
    v_excused,
    v_unexcused,
    v_late,
    v_daily_status;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION calculate_student_daily_attendance IS 'Calculates daily attendance summary from period records';

-- ============================================
-- 9. Update RLS Policies
-- ============================================

-- Teachers can view/edit attendance for their classes
-- Absence officers can view/edit all attendance in their school
-- Principals can view/edit all attendance in their school

-- (Existing policies should already cover this, but verify)

-- ============================================
-- 10. Validation Queries
-- ============================================

-- Check data migration
SELECT 
  'attendance_logs' as table_name,
  COUNT(*) as total_records,
  COUNT(*) FILTER (WHERE attendance_status IS NOT NULL) as migrated_status,
  COUNT(*) FILTER (WHERE date IS NOT NULL) as has_date,
  COUNT(*) FILTER (WHERE review_status = 'pending_review') as needs_review
FROM attendance_logs;

-- Check enum values
SELECT enumlabel 
FROM pg_enum 
WHERE enumtypid = 'attendance_status_enum'::regtype
ORDER BY enumsortorder;

SELECT enumlabel 
FROM pg_enum 
WHERE enumtypid = 'review_status_enum'::regtype
ORDER BY enumsortorder;

-- ============================================
-- ROLLBACK (if needed)
-- ============================================

/*
-- Drop new columns
ALTER TABLE attendance_logs 
DROP COLUMN IF EXISTS attendance_status,
DROP COLUMN IF EXISTS review_status,
DROP COLUMN IF EXISTS context_type,
DROP COLUMN IF EXISTS context_ref_id,
DROP COLUMN IF EXISTS context_metadata,
DROP COLUMN IF EXISTS period_id,
DROP COLUMN IF EXISTS period_number,
DROP COLUMN IF EXISTS date;

-- Drop functions
DROP FUNCTION IF EXISTS reconcile_period_attendance(UUID, DATE, INTEGER);
DROP FUNCTION IF EXISTS calculate_student_daily_attendance(UUID, DATE);

-- Drop view
DROP VIEW IF EXISTS attendance_logs_with_context;

-- Drop enums
DROP TYPE IF EXISTS attendance_status_enum CASCADE;
DROP TYPE IF EXISTS review_status_enum CASCADE;
DROP TYPE IF EXISTS attendance_context_type CASCADE;
*/
