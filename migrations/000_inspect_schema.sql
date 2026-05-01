-- Inspect current schema to identify views vs tables

-- Check if classes is a view or table
SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('students', 'teachers', 'classes', 'users', 'exit_destinations', 'schedule_templates', 'health_cards')
ORDER BY table_name;

-- List all views
SELECT 
  table_name as view_name,
  view_definition
FROM information_schema.views
WHERE table_schema = 'public'
ORDER BY table_name;

-- List all actual tables
SELECT 
  tablename,
  schemaname
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;
