-- ============================================================
-- ADD HONORABLE BEHAVIOR SYSTEM
-- ============================================================
-- Adds columns to track honorable behavior ratings
-- Principals can mark positive incidents as "honorable"
-- Used for achievement certificates and recognition
-- ============================================================

BEGIN;

-- Add honorable behavior columns to behavior_incidents
ALTER TABLE behavior_incidents 
  ADD COLUMN IF NOT EXISTS is_honorable BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS honorable_notes TEXT,
  ADD COLUMN IF NOT EXISTS honorable_marked_by UUID REFERENCES users(id),
  ADD COLUMN IF NOT EXISTS honorable_marked_at TIMESTAMPTZ;

-- Add comments
COMMENT ON COLUMN behavior_incidents.is_honorable IS 'True if principal marked this as honorable behavior';
COMMENT ON COLUMN behavior_incidents.honorable_notes IS 'Principal notes about why this is honorable';
COMMENT ON COLUMN behavior_incidents.honorable_marked_by IS 'Principal who marked this as honorable';
COMMENT ON COLUMN behavior_incidents.honorable_marked_at IS 'When this was marked as honorable';

-- Create index for querying honorable incidents
CREATE INDEX IF NOT EXISTS idx_behavior_incidents_honorable 
  ON behavior_incidents(school_id, is_honorable, honorable_marked_at DESC) 
  WHERE is_honorable = true;

-- Create index for student honorable incidents
CREATE INDEX IF NOT EXISTS idx_behavior_incidents_student_honorable 
  ON behavior_incidents(student_id, is_honorable) 
  WHERE is_honorable = true;

-- Add RLS policy for principals to mark honorable
CREATE POLICY "Principals can mark incidents as honorable" ON behavior_incidents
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

COMMIT;

DO $$
BEGIN
  RAISE NOTICE '✅ Added honorable behavior system to behavior_incidents table';
END $$;
