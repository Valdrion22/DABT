-- Fix Schedule Management Constraints
-- Add missing unique constraints and improve conflict detection

-- ============================================================
-- 1. ADD UNIQUE CONSTRAINT TO teacher_schedule_overrides
-- ============================================================

-- Prevent duplicate overrides for same teacher/date/period
CREATE UNIQUE INDEX IF NOT EXISTS idx_teacher_schedule_overrides_unique
  ON teacher_schedule_overrides(school_id, date, original_teacher_id, original_period_id)
  WHERE original_period_id IS NOT NULL;

-- Also prevent duplicate new assignments
CREATE UNIQUE INDEX IF NOT EXISTS idx_teacher_schedule_overrides_new_unique
  ON teacher_schedule_overrides(school_id, date, new_teacher_id, new_period_id)
  WHERE new_teacher_id IS NOT NULL AND new_period_id IS NOT NULL;

COMMENT ON INDEX idx_teacher_schedule_overrides_unique IS 
'Prevents duplicate overrides for same teacher/date/period combination';

COMMENT ON INDEX idx_teacher_schedule_overrides_new_unique IS 
'Prevents teacher double-booking in new assignments';

-- ============================================================
-- 2. ADD TYPE DEFINITIONS TO SUPABASE
-- ============================================================

-- These help with TypeScript type generation
COMMENT ON TABLE school_day_overrides IS 
'Principal-defined special school days. RLS: All school users can read, only leadership can modify.';

COMMENT ON TABLE teacher_schedule_overrides IS 
'Principal-defined period changes for specific dates. RLS: All school users can read, only leadership can modify.';

COMMENT ON TABLE schedule_audit_log IS 
'Audit trail for schedule changes. RLS: Only leadership can read/write.';

-- ============================================================
-- 3. IMPROVE CONFLICT DETECTION
-- ============================================================

-- Function to check if teacher is available for a period
CREATE OR REPLACE FUNCTION is_teacher_available(
  p_school_id UUID,
  p_teacher_id UUID,
  p_date DATE,
  p_period_id INTEGER
)
RETURNS BOOLEAN AS $$
DECLARE
  v_has_override BOOLEAN;
  v_has_base_schedule BOOLEAN;
BEGIN
  -- Check if teacher has an override for this period
  SELECT EXISTS (
    SELECT 1 FROM teacher_schedule_overrides
    WHERE school_id = p_school_id
      AND date = p_date
      AND new_teacher_id = p_teacher_id
      AND new_period_id = p_period_id
  ) INTO v_has_override;

  IF v_has_override THEN
    RETURN FALSE;
  END IF;

  -- Check base schedule (only if no override exists)
  SELECT EXISTS (
    SELECT 1 FROM class_sessions cs
    JOIN schedule_templates st ON st.id = cs.period_id
    WHERE cs.teacher_id = p_teacher_id
      AND cs.is_active = true
      AND st.id = p_period_id
      AND EXTRACT(DOW FROM p_date) = cs.day_of_week
  ) INTO v_has_base_schedule;

  RETURN NOT v_has_base_schedule;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION is_teacher_available IS 
'Checks if teacher is available for a specific period on a date, considering both base schedule and overrides';

-- ============================================================
-- COMPLETE
-- ============================================================
