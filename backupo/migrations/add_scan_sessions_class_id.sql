-- Add class_id column to scan_sessions for attendance officer queries
-- This enables efficient joining with classes table and tracking which class was scanned

-- Check if column already exists
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_name = 'scan_sessions' 
    AND column_name = 'class_id'
  ) THEN
    -- Add class_id column (no FK constraint - classes might be a view)
    ALTER TABLE scan_sessions 
    ADD COLUMN class_id UUID;
    
    RAISE NOTICE 'Added class_id column to scan_sessions';
  ELSE
    RAISE NOTICE 'class_id column already exists in scan_sessions';
  END IF;
END $$;

-- Create index for efficient queries
CREATE INDEX IF NOT EXISTS idx_scan_sessions_class_id 
  ON scan_sessions(class_id, started_at DESC);

-- Backfill class_id for existing records based on grade/section
-- Note: classes might be a view, so we join without FK constraint
DO $$
DECLARE
  v_updated INT;
BEGIN
  UPDATE scan_sessions ss
  SET class_id = c.id
  FROM classes c
  WHERE ss.class_id IS NULL
    AND ss.school_id = c.school_id
    AND ss.grade = c.grade
    AND ss.section = c.section
    AND c.active = true;
  
  GET DIAGNOSTICS v_updated = ROW_COUNT;
  RAISE NOTICE 'Backfilled class_id for % records', v_updated;
EXCEPTION
  WHEN undefined_table THEN
    RAISE NOTICE 'classes table/view does not exist - skipping backfill';
  WHEN OTHERS THEN
    RAISE NOTICE 'Backfill failed: %', SQLERRM;
END $$;

-- Verify results
SELECT 
  COUNT(*) as total_sessions,
  COUNT(class_id) as sessions_with_class_id,
  COUNT(*) - COUNT(class_id) as sessions_without_class_id
FROM scan_sessions;

-- Show sample of updated records
SELECT 
  id,
  school_id,
  teacher_id,
  class_id,
  grade,
  section,
  mode,
  started_at
FROM scan_sessions
ORDER BY started_at DESC
LIMIT 10;

COMMENT ON COLUMN scan_sessions.class_id IS 'UUID linking to classes - enables efficient attendance officer queries (no FK constraint as classes may be a view)';
