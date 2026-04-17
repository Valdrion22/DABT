-- ============================================================================
-- CHECK WHAT DAY OF WEEK THE SYSTEM THINKS IT IS
-- ============================================================================

-- Step 1: Check current date and day of week
SELECT 
  CURRENT_DATE as today,
  EXTRACT(DOW FROM CURRENT_DATE) as day_of_week_number,
  CASE EXTRACT(DOW FROM CURRENT_DATE)::INTEGER
    WHEN 0 THEN 'Sunday'
    WHEN 1 THEN 'Monday'
    WHEN 2 THEN 'Tuesday'
    WHEN 3 THEN 'Wednesday'
    WHEN 4 THEN 'Thursday'
    WHEN 5 THEN 'Friday'
    WHEN 6 THEN 'Saturday'
  END as day_name;

-- Step 2: Check Mohammed's classes for each day
SELECT 
  CASE cs.day_of_week
    WHEN 0 THEN 'Sunday'
    WHEN 1 THEN 'Monday'
    WHEN 2 THEN 'Tuesday'
    WHEN 3 THEN 'Wednesday'
    WHEN 4 THEN 'Thursday'
    WHEN 5 THEN 'Friday'
    WHEN 6 THEN 'Saturday'
  END as day_name,
  cs.day_of_week,
  COUNT(*) as class_count
FROM class_sessions cs
WHERE cs.teacher_id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'::uuid
  AND cs.is_active = true
GROUP BY cs.day_of_week
ORDER BY cs.day_of_week;

-- Step 3: Check if there are classes for TODAY specifically
SELECT 
  'Classes for TODAY' as info,
  cs.id,
  cs.subject,
  cs.grade,
  cs.section,
  st.period_number,
  st.start_time,
  st.end_time
FROM class_sessions cs
LEFT JOIN schedule_templates st ON cs.period_id = st.id
WHERE cs.teacher_id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'::uuid
  AND cs.day_of_week = EXTRACT(DOW FROM CURRENT_DATE)::INTEGER
  AND cs.is_active = true
ORDER BY st.period_number;
