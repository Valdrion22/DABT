-- ============================================================================
-- FIX PERIOD ID MISMATCH
-- The class_sessions have period_ids that don't exist in schedule_templates
-- ============================================================================

-- Step 1: Check what period IDs exist in schedule_templates
SELECT 
  '=== Schedule Templates ===' as info,
  id,
  period_number,
  period_name,
  start_time,
  end_time
FROM schedule_templates
WHERE school_id = '550e8400-e29b-41d4-a716-446655440000'::uuid
ORDER BY period_number;

-- Step 2: Check what period_ids are used in Friday class_sessions
SELECT 
  '=== Friday Class Sessions Period IDs ===' as info,
  id,
  period_id,
  subject,
  grade
FROM class_sessions
WHERE teacher_id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'::uuid
  AND day_of_week = 5
ORDER BY id;

-- Step 3: Update Friday class_sessions to use correct period_ids
-- Map the class_sessions to the correct schedule_template ids

UPDATE class_sessions cs
SET period_id = st.id
FROM schedule_templates st
WHERE cs.teacher_id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'::uuid
  AND cs.day_of_week = 5
  AND st.school_id = '550e8400-e29b-41d4-a716-446655440000'::uuid
  AND st.period_number = (
    CASE cs.id
      WHEN 119 THEN 1  -- First Friday class -> Period 1
      WHEN 120 THEN 2  -- Second Friday class -> Period 2
      WHEN 121 THEN 3  -- Third Friday class -> Period 3
      WHEN 122 THEN 5  -- Fourth Friday class -> Period 5 (after break)
      WHEN 123 THEN 6  -- Fifth Friday class -> Period 6
      WHEN 124 THEN 7  -- Sixth Friday class -> Period 7
      WHEN 125 THEN 8  -- Seventh Friday class -> Period 8
    END
  );

-- Step 4: Verify the fix
SELECT 
  '=== After Fix ===' as info,
  cs.id,
  cs.period_id,
  st.period_number,
  st.start_time,
  st.end_time,
  cs.subject,
  cs.grade
FROM class_sessions cs
LEFT JOIN schedule_templates st ON cs.period_id = st.id
WHERE cs.teacher_id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'::uuid
  AND cs.day_of_week = 5
ORDER BY st.period_number;
