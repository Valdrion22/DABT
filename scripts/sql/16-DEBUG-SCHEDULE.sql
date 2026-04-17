-- ============================================================================
-- DEBUG SCHEDULE - Check what's in the database
-- ============================================================================

-- What day is today?
SELECT 
  CURRENT_DATE as today,
  TO_CHAR(CURRENT_DATE, 'Day') as day_name,
  EXTRACT(DOW FROM CURRENT_DATE)::INTEGER as day_of_week_number,
  CASE EXTRACT(DOW FROM CURRENT_DATE)::INTEGER
    WHEN 0 THEN 'Sunday'
    WHEN 1 THEN 'Monday'
    WHEN 2 THEN 'Tuesday'
    WHEN 3 THEN 'Wednesday'
    WHEN 4 THEN 'Thursday'
    WHEN 5 THEN 'Friday'
    WHEN 6 THEN 'Saturday'
  END as day_name_en;

-- Check schedule templates
SELECT 
  id,
  period_number,
  period_name,
  start_time,
  end_time,
  period_type,
  is_active
FROM schedule_templates
WHERE school_id = '550e8400-e29b-41d4-a716-446655440000'
ORDER BY period_number;

-- Check class sessions for Mohammed Al-Balushi
SELECT 
  cs.id,
  cs.teacher_id,
  cs.subject,
  cs.grade,
  cs.section,
  cs.room,
  cs.day_of_week,
  cs.period_id,
  st.period_number,
  st.start_time,
  st.end_time,
  cs.is_active
FROM class_sessions cs
LEFT JOIN schedule_templates st ON cs.period_id = st.id
WHERE cs.teacher_id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'
ORDER BY cs.day_of_week, st.period_number;

-- Check if there are classes for TODAY
SELECT 
  cs.id,
  st.period_number,
  st.period_name,
  st.start_time,
  st.end_time,
  cs.subject,
  cs.grade,
  cs.section,
  cs.room
FROM class_sessions cs
JOIN schedule_templates st ON cs.period_id = st.id
WHERE cs.teacher_id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'
  AND cs.day_of_week = EXTRACT(DOW FROM CURRENT_DATE)::INTEGER
  AND cs.is_active = true
ORDER BY st.period_number;

-- Count classes per day for Mohammed
SELECT 
  cs.day_of_week,
  CASE cs.day_of_week
    WHEN 0 THEN 'Sunday'
    WHEN 1 THEN 'Monday'
    WHEN 2 THEN 'Tuesday'
    WHEN 3 THEN 'Wednesday'
    WHEN 4 THEN 'Thursday'
    WHEN 5 THEN 'Friday'
    WHEN 6 THEN 'Saturday'
  END as day_name,
  COUNT(*) as class_count
FROM class_sessions cs
WHERE cs.teacher_id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'
  AND cs.is_active = true
GROUP BY cs.day_of_week
ORDER BY cs.day_of_week;

-- Check all teachers
SELECT 
  u.full_name_en,
  u.id as teacher_id,
  COUNT(cs.id) as total_classes
FROM users u
LEFT JOIN class_sessions cs ON u.id = cs.teacher_id AND cs.is_active = true
WHERE u.role = 'teacher'
  AND u.school_id = '550e8400-e29b-41d4-a716-446655440000'
GROUP BY u.id, u.full_name_en
ORDER BY u.full_name_en;
