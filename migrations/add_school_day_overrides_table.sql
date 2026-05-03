-- ============================================================
-- ADD SCHOOL DAY OVERRIDES TABLE
-- ============================================================
-- Stores schedule overrides for specific dates
-- Holidays, half-days, special schedules, etc.
-- ============================================================

BEGIN;

-- Create school day overrides table (minimal base)
CREATE TABLE IF NOT EXISTS school_day_overrides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add all columns conditionally
DO $$ 
BEGIN
  -- Core columns
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'school_day_overrides' AND column_name = 'override_date') THEN
    ALTER TABLE school_day_overrides ADD COLUMN override_date DATE NOT NULL DEFAULT CURRENT_DATE;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'school_day_overrides' AND column_name = 'reason') THEN
    ALTER TABLE school_day_overrides ADD COLUMN reason TEXT;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'school_day_overrides' AND column_name = 'updated_at') THEN
    ALTER TABLE school_day_overrides ADD COLUMN updated_at TIMESTAMPTZ DEFAULT NOW();
  END IF;
  
  -- Additional columns
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'school_day_overrides' AND column_name = 'is_holiday') THEN
    ALTER TABLE school_day_overrides ADD COLUMN is_holiday BOOLEAN DEFAULT false;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'school_day_overrides' AND column_name = 'override_type') THEN
    ALTER TABLE school_day_overrides ADD COLUMN override_type TEXT DEFAULT 'holiday';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'school_day_overrides' AND column_name = 'is_half_day') THEN
    ALTER TABLE school_day_overrides ADD COLUMN is_half_day BOOLEAN DEFAULT false;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'school_day_overrides' AND column_name = 'custom_schedule_id') THEN
    ALTER TABLE school_day_overrides ADD COLUMN custom_schedule_id UUID;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'school_day_overrides' AND column_name = 'reason_ar') THEN
    ALTER TABLE school_day_overrides ADD COLUMN reason_ar TEXT;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'school_day_overrides' AND column_name = 'notes') THEN
    ALTER TABLE school_day_overrides ADD COLUMN notes TEXT;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'school_day_overrides' AND column_name = 'start_time') THEN
    ALTER TABLE school_day_overrides ADD COLUMN start_time TIME;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'school_day_overrides' AND column_name = 'end_time') THEN
    ALTER TABLE school_day_overrides ADD COLUMN end_time TIME;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'school_day_overrides' AND column_name = 'affected_grades') THEN
    ALTER TABLE school_day_overrides ADD COLUMN affected_grades TEXT[];
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'school_day_overrides' AND column_name = 'created_by') THEN
    ALTER TABLE school_day_overrides ADD COLUMN created_by UUID REFERENCES users(id);
  END IF;
END $$;

-- Add comments
COMMENT ON TABLE school_day_overrides IS 'Schedule overrides for specific dates (holidays, half-days, etc.)';
COMMENT ON COLUMN school_day_overrides.override_type IS 'Type: holiday, half_day, custom_schedule, early_dismissal, late_start';
COMMENT ON COLUMN school_day_overrides.is_holiday IS 'True if school is closed this day';
COMMENT ON COLUMN school_day_overrides.is_half_day IS 'True if this is a half day';
COMMENT ON COLUMN school_day_overrides.custom_schedule_id IS 'Reference to custom schedule template if applicable';
COMMENT ON COLUMN school_day_overrides.affected_grades IS 'Array of grades affected (empty = all grades)';
COMMENT ON COLUMN school_day_overrides.start_time IS 'Custom start time for this day';
COMMENT ON COLUMN school_day_overrides.end_time IS 'Custom end time for this day';

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_school_day_overrides_school_date 
  ON school_day_overrides(school_id, override_date);

CREATE INDEX IF NOT EXISTS idx_school_day_overrides_date_range 
  ON school_day_overrides(override_date);

CREATE INDEX IF NOT EXISTS idx_school_day_overrides_type 
  ON school_day_overrides(school_id, override_type);

-- Unique constraint: one override per school per date
CREATE UNIQUE INDEX IF NOT EXISTS idx_school_day_overrides_unique 
  ON school_day_overrides(school_id, override_date);

-- Add RLS policies
ALTER TABLE school_day_overrides ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Principals can view school day overrides" ON school_day_overrides;
DROP POLICY IF EXISTS "Principals can create school day overrides" ON school_day_overrides;
DROP POLICY IF EXISTS "Principals can update school day overrides" ON school_day_overrides;
DROP POLICY IF EXISTS "Principals can delete school day overrides" ON school_day_overrides;
DROP POLICY IF EXISTS "Teachers can view school day overrides" ON school_day_overrides;

-- Principals and admins can view overrides
CREATE POLICY "Principals can view school day overrides" ON school_day_overrides
  FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND role IN ('principal', 'admin')
      AND is_active = true
    )
  );

-- Principals can create overrides
CREATE POLICY "Principals can create school day overrides" ON school_day_overrides
  FOR INSERT
  WITH CHECK (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND role = 'principal'
      AND is_active = true
    )
  );

-- Principals can update overrides
CREATE POLICY "Principals can update school day overrides" ON school_day_overrides
  FOR UPDATE
  USING (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND role = 'principal'
      AND is_active = true
    )
  )
  WITH CHECK (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND role = 'principal'
      AND is_active = true
    )
  );

-- Principals can delete overrides
CREATE POLICY "Principals can delete school day overrides" ON school_day_overrides
  FOR DELETE
  USING (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND role = 'principal'
      AND is_active = true
    )
  );

-- Teachers can view overrides (read-only)
CREATE POLICY "Teachers can view school day overrides" ON school_day_overrides
  FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users 
      WHERE id = auth.uid() 
      AND is_active = true
    )
  );

-- Function to check if a date is overridden
CREATE OR REPLACE FUNCTION is_school_day_overridden(
  p_school_id UUID,
  p_date DATE
) RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM school_day_overrides
    WHERE school_id = p_school_id
      AND override_date = p_date
  );
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION is_school_day_overridden IS 'Check if a specific date has a schedule override';

-- Function to get override for a date
CREATE OR REPLACE FUNCTION get_school_day_override(
  p_school_id UUID,
  p_date DATE
) RETURNS school_day_overrides AS $$
DECLARE
  v_override school_day_overrides;
BEGIN
  SELECT * INTO v_override
  FROM school_day_overrides
  WHERE school_id = p_school_id
    AND override_date = p_date;
  
  RETURN v_override;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION get_school_day_override IS 'Get schedule override details for a specific date';

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_school_day_overrides_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_school_day_overrides_updated_at ON school_day_overrides;
CREATE TRIGGER trigger_school_day_overrides_updated_at
  BEFORE UPDATE ON school_day_overrides
  FOR EACH ROW
  EXECUTE FUNCTION update_school_day_overrides_updated_at();

COMMIT;

DO $$
BEGIN
  RAISE NOTICE '✅ Created school_day_overrides table with RLS policies';
END $$;
