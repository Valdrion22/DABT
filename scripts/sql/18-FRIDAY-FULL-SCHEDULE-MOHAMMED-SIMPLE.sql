-- ============================================================================
-- FRIDAY FULL SCHEDULE FOR MOHAMMED AL-BALUSHI
-- Give Mohammed Salem Al-Balushi 7 classes on Friday like a normal day
-- 
-- INSTRUCTIONS:
-- 1. Go to your Supabase Dashboard: https://supabase.com/dashboard/project/kgkqegpsfhvvfslodirv/sql
-- 2. Copy and paste this entire script
-- 3. Click "Run" to execute
-- ============================================================================

-- Step 1: Remove existing Friday classes for Mohammed Al-Balushi
DELETE FROM class_sessions 
WHERE teacher_id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23' 
  AND day_of_week = 5 
  AND school_id = '550e8400-e29b-41d4-a716-446655440000';

-- Step 2: Add 7 classes for Friday (all available class periods)
INSERT INTO class_sessions (
  school_id, 
  teacher_id, 
  subject, 
  grade, 
  section, 
  room,
  period_id, 
  day_of_week, 
  academic_year, 
  term, 
  is_active
)
SELECT 
  '550e8400-e29b-41d4-a716-446655440000'::uuid as school_id,
  '447552a7-9c45-4dc3-b281-4dfa41a6ea23'::uuid as teacher_id,
  class_info.subject,
  class_info.grade,
  'A' as section,
  'Lab 1' as room,
  st.id as period_id,
  5 as day_of_week,
  '2025-2026' as academic_year,
  1 as term,
  true as is_active
FROM schedule_templates st
CROSS JOIN LATERAL (
  VALUES 
    (1, 'العلوم', '10'),  -- Period 1: Grade 10A Science
    (2, 'العلوم', '11'),  -- Period 2: Grade 11A Science
    (3, 'العلوم', '12'),  -- Period 3: Grade 12A Science
    (5, 'العلوم', '10'),  -- Period 4 (after break): Grade 10A Science (Lab)
    (6, 'العلوم', '11'),  -- Period 5: Grade 11A Science (Lab)
    (7, 'العلوم', '12'),  -- Period 6: Grade 12A Science (Lab)
    (8, 'العلوم', '10')   -- Period 7: Grade 10A Science (Review)
) AS class_info(period_num, subject, grade)
WHERE st.school_id = '550e8400-e29b-41d4-a716-446655440000'
  AND st.period_number = class_info.period_num
  AND st.template_name = 'Default Schedule';

-- Step 3: Verify the Friday schedule
SELECT 
  st.period_number,
  st.period_name,
  st.start_time::text || ' - ' || st.end_time::text as time_slot,
  cs.subject,
  cs.grade,
  cs.section,
  cs.room
FROM class_sessions cs
JOIN schedule_templates st ON cs.period_id = st.id
WHERE cs.teacher_id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'
  AND cs.day_of_week = 5
  AND cs.is_active = true
ORDER BY st.period_number;

-- Step 4: Show total classes per day for Mohammed Al-Balushi
SELECT 
  CASE cs.day_of_week
    WHEN 0 THEN 'Sunday'
    WHEN 1 THEN 'Monday'
    WHEN 2 THEN 'Tuesday'
    WHEN 3 THEN 'Wednesday'
    WHEN 4 THEN 'Thursday'
    WHEN 5 THEN 'Friday ✅'
    WHEN 6 THEN 'Saturday'
  END as day_name,
  COUNT(*) as class_count
FROM class_sessions cs
WHERE cs.teacher_id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'
  AND cs.is_active = true
GROUP BY cs.day_of_week
ORDER BY cs.day_of_week;
