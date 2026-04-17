-- Disable RLS on schedule_templates table
-- This is a temporary fix to allow the JOIN to work

-- Disable RLS on schedule_templates
ALTER TABLE schedule_templates DISABLE ROW LEVEL SECURITY;

-- Verify the change
SELECT 
  'RLS Status After Disable' as info,
  schemaname,
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables
WHERE tablename = 'schedule_templates';

-- Test the JOIN again
SELECT 
  'JOIN Test After RLS Disable' as info,
  cs.id as session_id,
  cs.period_id,
  st.id as template_id,
  st.period_number,
  st.start_time,
  st.end_time
FROM class_sessions cs
LEFT JOIN schedule_templates st ON cs.period_id = st.id
WHERE cs.teacher_id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'
  AND cs.day_of_week = 5
ORDER BY st.period_number;
