-- Check actual exit_requests table schema
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_name = 'exit_requests'
ORDER BY ordinal_position;
