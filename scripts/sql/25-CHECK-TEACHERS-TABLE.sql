-- ============================================================================
-- CHECK IF TEACHERS TABLE HAS RECORDS
-- ============================================================================

-- Step 1: Check if teachers table exists and has records
SELECT 
  '=== All Teachers ===' as step,
  id,
  user_id,
  full_name_en,
  full_name_ar,
  email,
  school_id
FROM teachers
ORDER BY id;

-- Step 2: Check if there's a teacher with Mohammed's user_id
SELECT 
  '=== Mohammed in Teachers Table ===' as step,
  id,
  user_id,
  full_name_en,
  full_name_ar,
  email
FROM teachers
WHERE user_id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'::uuid;

-- Step 3: Check class_sessions for Mohammed's UUID
SELECT 
  '=== Mohammed Class Sessions ===' as step,
  COUNT(*) as total_classes,
  day_of_week,
  COUNT(*) as classes_per_day
FROM class_sessions
WHERE teacher_id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'::uuid
  AND is_active = true
GROUP BY day_of_week
ORDER BY day_of_week;

-- Step 4: Check Friday classes specifically
SELECT 
  '=== Friday Classes Detail ===' as step,
  cs.id,
  cs.subject,
  cs.grade,
  cs.section,
  cs.room,
  st.period_number,
  st.start_time,
  st.end_time
FROM class_sessions cs
LEFT JOIN schedule_templates st ON cs.period_id = st.id
WHERE cs.teacher_id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'::uuid
  AND cs.day_of_week = 5
  AND cs.is_active = true
ORDER BY st.period_number;
