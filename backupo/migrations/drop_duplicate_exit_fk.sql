-- Drop duplicate FK on exit_requests.student_id
-- Keeps: exit_requests_student_id_fkey (standard naming)
-- Drops: fk_exit_student (custom naming)

ALTER TABLE exit_requests 
  DROP CONSTRAINT IF EXISTS fk_exit_student;

-- Verify only one FK remains
SELECT 
  conname AS constraint_name,
  conrelid::regclass AS table_name,
  confrelid::regclass AS referenced_table
FROM pg_constraint
WHERE conrelid = 'exit_requests'::regclass
  AND confrelid = 'students'::regclass
  AND contype = 'f';
