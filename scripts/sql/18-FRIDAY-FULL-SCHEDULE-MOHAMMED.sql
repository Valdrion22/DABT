-- ============================================================================
-- FRIDAY FULL SCHEDULE FOR MOHAMMED AL-BALUSHI
-- Give Mohammed Salem Al-Balushi 8 classes on Friday like a normal day
-- ============================================================================

DO $$
DECLARE
  v_school_id UUID := '550e8400-e29b-41d4-a716-446655440000';
  v_teacher3_uuid UUID := '447552a7-9c45-4dc3-b281-4dfa41a6ea23'; -- mohammed.balushi (Science)
  
  v_period1_id INTEGER;
  v_period2_id INTEGER;
  v_period3_id INTEGER;
  v_period4_id INTEGER;
  v_period5_id INTEGER;
  v_period6_id INTEGER;
  v_period7_id INTEGER;
  v_period8_id INTEGER;
  
BEGIN

-- Get all period IDs
SELECT id INTO v_period1_id FROM schedule_templates WHERE school_id = v_school_id AND period_number = 1 LIMIT 1;
SELECT id INTO v_period2_id FROM schedule_templates WHERE school_id = v_school_id AND period_number = 2 LIMIT 1;
SELECT id INTO v_period3_id FROM schedule_templates WHERE school_id = v_school_id AND period_number = 3 LIMIT 1;
SELECT id INTO v_period4_id FROM schedule_templates WHERE school_id = v_school_id AND period_number = 5 LIMIT 1;
SELECT id INTO v_period5_id FROM schedule_templates WHERE school_id = v_school_id AND period_number = 6 LIMIT 1;
SELECT id INTO v_period6_id FROM schedule_templates WHERE school_id = v_school_id AND period_number = 7 LIMIT 1;
SELECT id INTO v_period7_id FROM schedule_templates WHERE school_id = v_school_id AND period_number = 8 LIMIT 1;

RAISE NOTICE 'Removing existing Friday classes for Mohammed Al-Balushi...';

-- Delete existing Friday classes for Mohammed Al-Balushi
DELETE FROM class_sessions 
WHERE teacher_id = v_teacher3_uuid 
  AND day_of_week = 5 
  AND school_id = v_school_id;

RAISE NOTICE 'Adding 7 classes for Friday (all available class periods)...';

-- Friday (5) - Mohammed Al-Balushi (Science) - 7 FULL CLASS PERIODS
INSERT INTO class_sessions (
  school_id, teacher_id, subject, grade, section, room,
  period_id, day_of_week, academic_year, term, is_active
) VALUES
  -- Period 1: Grade 10A Science
  (v_school_id, v_teacher3_uuid, 'العلوم', '10', 'A', 'Lab 1', v_period1_id, 5, '2025-2026', 1, true),
  -- Period 2: Grade 11A Science
  (v_school_id, v_teacher3_uuid, 'العلوم', '11', 'A', 'Lab 1', v_period2_id, 5, '2025-2026', 1, true),
  -- Period 3: Grade 12A Science
  (v_school_id, v_teacher3_uuid, 'العلوم', '12', 'A', 'Lab 1', v_period3_id, 5, '2025-2026', 1, true),
  -- Period 4 (after break): Grade 10A Science (Lab)
  (v_school_id, v_teacher3_uuid, 'العلوم', '10', 'A', 'Lab 1', v_period4_id, 5, '2025-2026', 1, true),
  -- Period 5: Grade 11A Science (Lab)
  (v_school_id, v_teacher3_uuid, 'العلوم', '11', 'A', 'Lab 1', v_period5_id, 5, '2025-2026', 1, true),
  -- Period 6: Grade 12A Science (Lab)
  (v_school_id, v_teacher3_uuid, 'العلوم', '12', 'A', 'Lab 1', v_period6_id, 5, '2025-2026', 1, true),
  -- Period 7: Grade 10A Science (Review)
  (v_school_id, v_teacher3_uuid, 'العلوم', '10', 'A', 'Lab 1', v_period7_id, 5, '2025-2026', 1, true)
ON CONFLICT (teacher_id, period_id, day_of_week, academic_year, term) DO NOTHING;

RAISE NOTICE 'Friday schedule updated successfully!';
RAISE NOTICE '========================================';

END $$;

-- ============================================================================
-- VERIFICATION - Show Mohammed Al-Balushi's Friday Schedule
-- ============================================================================

SELECT 
  st.period_number,
  st.period_name,
  st.start_time || ' - ' || st.end_time as time_slot,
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

-- Show total classes per day for Mohammed Al-Balushi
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
  COUNT(*) as class_count
FROM class_sessions cs
WHERE cs.teacher_id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'
  AND cs.is_active = true
GROUP BY cs.day_of_week
ORDER BY cs.day_of_week;
