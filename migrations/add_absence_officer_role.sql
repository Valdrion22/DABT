-- Add absence_officer role and attendance audit system
-- Part 1: Add absence_officer to role enum

-- Check if absence_officer already exists in role enum
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum 
    WHERE enumlabel = 'absence_officer' 
    AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'user_role')
  ) THEN
    ALTER TYPE user_role ADD VALUE 'absence_officer';
  END IF;
END $$;

-- Part 2: Extend attendance_logs table to support audit trail
-- Add fields to track original status and edits

ALTER TABLE attendance_logs 
ADD COLUMN IF NOT EXISTS original_status TEXT,
ADD COLUMN IF NOT EXISTS current_status TEXT,
ADD COLUMN IF NOT EXISTS marked_by_user_id UUID REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS edited_by_user_id UUID REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS edited_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS edit_reason TEXT,
ADD COLUMN IF NOT EXISTS notes TEXT;

-- Migrate existing data: set original_status = status if not set
UPDATE attendance_logs 
SET original_status = status 
WHERE original_status IS NULL;

-- Set current_status = status if not set
UPDATE attendance_logs 
SET current_status = status 
WHERE current_status IS NULL;

-- Part 3: Create attendance_audit_log table
CREATE TABLE IF NOT EXISTS attendance_audit_log (
  id BIGSERIAL PRIMARY KEY,
  attendance_record_id UUID REFERENCES attendance_logs(id) ON DELETE CASCADE,
  student_id BIGINT REFERENCES students(id) ON DELETE CASCADE,
  school_id BIGINT NOT NULL,
  date DATE NOT NULL,
  period_id BIGINT,
  old_status TEXT NOT NULL,
  new_status TEXT NOT NULL,
  changed_by_user_id UUID REFERENCES auth.users(id) NOT NULL,
  change_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_attendance_audit_log_record_id ON attendance_audit_log(attendance_record_id);
CREATE INDEX IF NOT EXISTS idx_attendance_audit_log_student_id ON attendance_audit_log(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_audit_log_school_id ON attendance_audit_log(school_id);
CREATE INDEX IF NOT EXISTS idx_attendance_audit_log_date ON attendance_audit_log(date);

-- Part 4: Create daily_attendance_summary table
-- Computed from period-level attendance
CREATE TABLE IF NOT EXISTS daily_attendance_summary (
  id BIGSERIAL PRIMARY KEY,
  student_id BIGINT REFERENCES students(id) ON DELETE CASCADE,
  school_id BIGINT NOT NULL,
  date DATE NOT NULL,
  computed_status TEXT NOT NULL, -- present, absent, excused_absent, late, partial_absence
  first_period_status TEXT,
  late_count_today INT DEFAULT 0,
  total_periods INT DEFAULT 0,
  present_periods INT DEFAULT 0,
  absent_periods INT DEFAULT 0,
  excused_periods INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id, school_id, date)
);

-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_daily_attendance_summary_student_id ON daily_attendance_summary(student_id);
CREATE INDEX IF NOT EXISTS idx_daily_attendance_summary_school_id ON daily_attendance_summary(school_id);
CREATE INDEX IF NOT EXISTS idx_daily_attendance_summary_date ON daily_attendance_summary(date);

-- Part 5: Create late_policy table
-- Store school-specific late-to-absence conversion rules
CREATE TABLE IF NOT EXISTS late_policy (
  id BIGSERIAL PRIMARY KEY,
  school_id BIGINT NOT NULL UNIQUE,
  late_count_threshold INT DEFAULT 5, -- Every 5 lates = 1 absence
  first_period_late_counts_as_late BOOLEAN DEFAULT TRUE,
  excused_first_period_counts_as_late BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default policy for all schools (if schools table exists)
-- Skip if schools table doesn't exist
-- NOTE: Type mismatch - schools.id is UUID but late_policy.school_id is BIGINT
-- DO $$
-- BEGIN
--   IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'schools') THEN
--     INSERT INTO late_policy (school_id, late_count_threshold)
--     SELECT id, 5 FROM schools
--     ON CONFLICT (school_id) DO NOTHING;
--   END IF;
-- END $$;
-- Part 6: RLS Policies for absence_officer role

-- attendance_logs: absence_officer can SELECT and UPDATE within their school
CREATE POLICY "absence_officer_select_attendance_logs"
ON attendance_logs
FOR SELECT
TO authenticated
USING (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid() AND role = 'absence_officer'
  )
);

CREATE POLICY "absence_officer_update_attendance_logs"
ON attendance_logs
FOR UPDATE
TO authenticated
USING (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid() AND role = 'absence_officer'
  )
)
WITH CHECK (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid() AND role = 'absence_officer'
  )
);

-- attendance_audit_log: absence_officer can SELECT and INSERT within their school
CREATE POLICY "absence_officer_select_audit_log"
ON attendance_audit_log
FOR SELECT
TO authenticated
USING (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid() AND role = 'absence_officer'
  )
);

CREATE POLICY "absence_officer_insert_audit_log"
ON attendance_audit_log
FOR INSERT
TO authenticated
WITH CHECK (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid() AND role = 'absence_officer'
  )
);

-- daily_attendance_summary: absence_officer can SELECT and UPDATE within their school
CREATE POLICY "absence_officer_select_daily_summary"
ON daily_attendance_summary
FOR SELECT
TO authenticated
USING (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid() AND role = 'absence_officer'
  )
);

CREATE POLICY "absence_officer_update_daily_summary"
ON daily_attendance_summary
FOR UPDATE
TO authenticated
USING (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid() AND role = 'absence_officer'
  )
)
WITH CHECK (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid() AND role = 'absence_officer'
  )
);

CREATE POLICY "absence_officer_insert_daily_summary"
ON daily_attendance_summary
FOR INSERT
TO authenticated
WITH CHECK (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid() AND role = 'absence_officer'
  )
);

-- late_policy: absence_officer can SELECT within their school
CREATE POLICY "absence_officer_select_late_policy"
ON late_policy
FOR SELECT
TO authenticated
USING (
  school_id IN (
    SELECT school_id FROM users WHERE id = auth.uid() AND role = 'absence_officer'
  )
);

-- students: absence_officer can SELECT within their school (already exists, verify)
-- If not exists, create:
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'students' 
    AND policyname = 'absence_officer_select_students'
  ) THEN
    CREATE POLICY "absence_officer_select_students"
    ON students
    FOR SELECT
    TO authenticated
    USING (
      school_id IN (
        SELECT school_id FROM users WHERE id = auth.uid() AND role = 'absence_officer'
      )
    );
  END IF;
END $$;

-- Enable RLS on new tables
ALTER TABLE attendance_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_attendance_summary ENABLE ROW LEVEL SECURITY;
ALTER TABLE late_policy ENABLE ROW LEVEL SECURITY;

-- Part 7: Function to recalculate daily attendance
CREATE OR REPLACE FUNCTION recalculate_daily_attendance(
  p_student_id BIGINT,
  p_school_id BIGINT,
  p_date DATE
) RETURNS TEXT AS $$
DECLARE
  v_first_period_status TEXT;
  v_total_periods INT;
  v_present_periods INT;
  v_absent_periods INT;
  v_excused_periods INT;
  v_late_periods INT;
  v_computed_status TEXT;
  v_late_count_today INT;
BEGIN
  -- Get all period attendance for this student on this date
  SELECT 
    COUNT(*),
    COUNT(*) FILTER (WHERE current_status = 'present'),
    COUNT(*) FILTER (WHERE current_status = 'absent' OR current_status = 'absent_without_excuse'),
    COUNT(*) FILTER (WHERE current_status = 'excused'),
    COUNT(*) FILTER (WHERE current_status = 'late')
  INTO 
    v_total_periods,
    v_present_periods,
    v_absent_periods,
    v_excused_periods,
    v_late_periods
  FROM attendance_logs
  WHERE student_id = p_student_id
    AND school_id = p_school_id
    AND DATE(scanned_at) = p_date;

  -- Get first period status (period_number = 1 or earliest)
  SELECT current_status INTO v_first_period_status
  FROM attendance_logs
  WHERE student_id = p_student_id
    AND school_id = p_school_id
    AND DATE(scanned_at) = p_date
  ORDER BY scanned_at ASC
  LIMIT 1;

  -- Calculate late count for today
  v_late_count_today := v_late_periods;

  -- Determine computed status
  IF v_total_periods = 0 THEN
    v_computed_status := 'absent'; -- No records = absent
  ELSIF v_absent_periods = v_total_periods THEN
    v_computed_status := 'absent'; -- All periods absent
  ELSIF v_excused_periods = v_total_periods THEN
    v_computed_status := 'excused_absent'; -- All periods excused
  ELSIF v_first_period_status IN ('absent', 'absent_without_excuse') AND v_present_periods > 0 THEN
    v_computed_status := 'late'; -- First period absent but present later = late
    v_late_count_today := v_late_count_today + 1;
  ELSIF v_present_periods = v_total_periods THEN
    v_computed_status := 'present'; -- All periods present
  ELSIF v_present_periods > 0 THEN
    v_computed_status := 'partial_absence'; -- Some present, some absent
  ELSE
    v_computed_status := 'absent';
  END IF;

  -- Upsert daily summary
  INSERT INTO daily_attendance_summary (
    student_id,
    school_id,
    date,
    computed_status,
    first_period_status,
    late_count_today,
    total_periods,
    present_periods,
    absent_periods,
    excused_periods,
    updated_at
  ) VALUES (
    p_student_id,
    p_school_id,
    p_date,
    v_computed_status,
    v_first_period_status,
    v_late_count_today,
    v_total_periods,
    v_present_periods,
    v_absent_periods,
    v_excused_periods,
    NOW()
  )
  ON CONFLICT (student_id, school_id, date)
  DO UPDATE SET
    computed_status = EXCLUDED.computed_status,
    first_period_status = EXCLUDED.first_period_status,
    late_count_today = EXCLUDED.late_count_today,
    total_periods = EXCLUDED.total_periods,
    present_periods = EXCLUDED.present_periods,
    absent_periods = EXCLUDED.absent_periods,
    excused_periods = EXCLUDED.excused_periods,
    updated_at = NOW();

  RETURN v_computed_status;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Part 8: Function to calculate late-to-absence equivalent
CREATE OR REPLACE FUNCTION calculate_late_absence_equivalent(
  p_student_id BIGINT,
  p_school_id BIGINT,
  p_start_date DATE DEFAULT NULL,
  p_end_date DATE DEFAULT NULL
) RETURNS INT AS $$
DECLARE
  v_late_count INT;
  v_threshold INT;
  v_absence_equivalent INT;
BEGIN
  -- Get school's late policy threshold
  SELECT late_count_threshold INTO v_threshold
  FROM late_policy
  WHERE school_id = p_school_id;

  IF v_threshold IS NULL THEN
    v_threshold := 5; -- Default
  END IF;

  -- Count late days in date range
  SELECT COUNT(*) INTO v_late_count
  FROM daily_attendance_summary
  WHERE student_id = p_student_id
    AND school_id = p_school_id
    AND computed_status = 'late'
    AND (p_start_date IS NULL OR date >= p_start_date)
    AND (p_end_date IS NULL OR date <= p_end_date);

  -- Calculate absence equivalent
  v_absence_equivalent := v_late_count / v_threshold;

  RETURN v_absence_equivalent;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON TABLE attendance_audit_log IS 'Audit trail for all attendance record edits by absence officers';
COMMENT ON TABLE daily_attendance_summary IS 'Daily attendance status computed from period-level records';
COMMENT ON TABLE late_policy IS 'School-specific late-to-absence conversion rules';
COMMENT ON FUNCTION recalculate_daily_attendance IS 'Recalculates daily attendance status from period records';
COMMENT ON FUNCTION calculate_late_absence_equivalent IS 'Calculates absence equivalent from late count';
