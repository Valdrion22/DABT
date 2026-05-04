-- Populate daily_attendance_summary from existing attendance_logs
-- This runs the recalculate_daily_attendance function for all students

DO $$
DECLARE
  v_school_id BIGINT;
  v_student_id BIGINT;
  v_date DATE;
  v_count INT := 0;
BEGIN
  -- Get all unique (school_id, student_id, date) combinations from attendance_logs
  FOR v_school_id, v_student_id, v_date IN
    SELECT DISTINCT 
      school_id,
      student_id,
      DATE(scanned_at) as date
    FROM attendance_logs
    WHERE scanned_at IS NOT NULL
    ORDER BY school_id, student_id, date DESC
  LOOP
    -- Call recalculate function for each combination
    PERFORM recalculate_daily_attendance(v_school_id, v_student_id, v_date);
    v_count := v_count + 1;
    
    -- Log progress every 100 records
    IF v_count % 100 = 0 THEN
      RAISE NOTICE 'Processed % records', v_count;
    END IF;
  END LOOP;
  
  RAISE NOTICE 'Total records processed: %', v_count;
END $$;

-- Verify results
SELECT 
  'daily_attendance_summary' as table_name,
  COUNT(*) as total_rows,
  COUNT(DISTINCT date) as unique_dates,
  COUNT(DISTINCT student_id) as unique_students,
  MAX(date) as latest_date,
  MIN(date) as earliest_date
FROM daily_attendance_summary;

-- Show breakdown by status
SELECT 
  computed_status,
  COUNT(*) as count
FROM daily_attendance_summary
GROUP BY computed_status
ORDER BY count DESC;
