-- Add student_id column to scan_events for easier querying
-- Currently scan_events only has person_id, but student_id makes joins simpler

-- Check if column already exists
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_name = 'scan_events' 
    AND column_name = 'student_id'
  ) THEN
    -- Add student_id column
    ALTER TABLE scan_events 
    ADD COLUMN student_id BIGINT REFERENCES students(id) ON DELETE CASCADE;
    
    RAISE NOTICE 'Added student_id column to scan_events';
  ELSE
    RAISE NOTICE 'student_id column already exists in scan_events';
  END IF;
END $$;

-- Create index for efficient queries
CREATE INDEX IF NOT EXISTS idx_scan_events_student_id 
  ON scan_events(student_id, timestamp DESC);

-- Backfill student_id for existing records based on person_id
UPDATE scan_events se
SET student_id = s.id
FROM students s
WHERE se.student_id IS NULL
  AND se.person_id = s.person_id
  AND se.school_id = s.school_id;

-- Verify results
SELECT 
  COUNT(*) as total_events,
  COUNT(student_id) as events_with_student_id,
  COUNT(*) - COUNT(student_id) as events_without_student_id
FROM scan_events;

-- Show sample of updated records
SELECT 
  id,
  session_id,
  person_id,
  student_id,
  school_id,
  scanner_location,
  timestamp
FROM scan_events
ORDER BY timestamp DESC
LIMIT 10;

COMMENT ON COLUMN scan_events.student_id IS 'Foreign key to students table - simplifies attendance queries';
