-- Fix attendance_logs.school_id type mismatch
-- Problem: school_id is UUID but app expects BIGINT
-- Solution: Drop FK, document the mismatch

-- Drop FK constraint (may or may not exist)
DO $$ 
BEGIN
  EXECUTE (
    SELECT 'ALTER TABLE attendance_logs DROP CONSTRAINT ' || conname || ';'
    FROM pg_constraint
    WHERE conrelid = 'attendance_logs'::regclass
      AND conname = 'attendance_logs_school_id_fkey'
  );
EXCEPTION
  WHEN OTHERS THEN 
    RAISE NOTICE 'FK constraint does not exist or already dropped';
END $$;

-- Check actual type
DO $$
DECLARE
  col_type TEXT;
BEGIN
  SELECT udt_name INTO col_type
  FROM information_schema.columns
  WHERE table_name = 'attendance_logs'
    AND column_name = 'school_id';
    
  RAISE NOTICE 'attendance_logs.school_id type is: %', col_type;
  
  -- Document the finding
  IF col_type = 'uuid' THEN
    COMMENT ON COLUMN attendance_logs.school_id IS 'UUID school identifier (FK dropped due to type conflicts)';
  ELSIF col_type = 'int8' OR col_type = 'bigint' THEN
    COMMENT ON COLUMN attendance_logs.school_id IS 'Numeric school identifier (no FK to schools.id UUID)';
  ELSE
    RAISE EXCEPTION 'Unexpected school_id type: %', col_type;
  END IF;
END $$;

-- NOTE: FK to schools table dropped due to type inconsistencies
-- App must enforce referential integrity at application level

