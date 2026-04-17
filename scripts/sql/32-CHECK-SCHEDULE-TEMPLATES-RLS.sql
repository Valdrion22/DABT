-- Check schedule_templates table and RLS policies
-- This will help diagnose why the JOIN is returning null

-- 1. Check if schedule_templates exist for the period_ids
SELECT 
  'Schedule Templates Check' as info,
  id,
  period_number,
  period_name,
  start_time,
  end_time,
  school_id
FROM schedule_templates
WHERE id IN (19, 20, 21, 23, 24, 25, 26)
ORDER BY period_number;

-- 2. Check RLS status on schedule_templates
SELECT 
  'RLS Status' as info,
  schemaname,
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables
WHERE tablename = 'schedule_templates';

-- 3. Check RLS policies on schedule_templates
SELECT 
  'RLS Policies' as info,
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies
WHERE tablename = 'schedule_templates';

-- 4. Test the JOIN directly
SELECT 
  'Direct JOIN Test' as info,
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
