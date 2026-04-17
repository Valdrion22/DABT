-- ============================================================================
-- ADD FRIDAY CLASSES - Complete the week schedule
-- ============================================================================

DO $$
DECLARE
  v_school_id UUID := '550e8400-e29b-41d4-a716-446655440000';
  v_teacher3_uuid UUID := '447552a7-9c45-4dc3-b281-4dfa41a6ea23'; -- mohammed.balushi (Science)
  v_teacher1_uuid UUID := '82cf25c3-2227-46dc-a607-219871d10069'; -- ahmed.harthi (Math)
  v_teacher2_uuid UUID := 'f015a6ef-8d6b-49c8-936d-3ad4958fb9d6'; -- fatima.saeedi (English)
  
  v_period1_id INTEGER;
  v_period2_id INTEGER;
  v_period3_id INTEGER;
  v_period4_id INTEGER;
  v_period5_id INTEGER;
  
BEGIN

-- Get period IDs
SELECT id INTO v_period1_id FROM schedule_templates WHERE school_id = v_school_id AND period_number = 1 LIMIT 1;
SELECT id INTO v_period2_id FROM schedule_templates WHERE school_id = v_school_id AND period_number = 2 LIMIT 1;
SELECT id INTO v_period3_id FROM schedule_templates WHERE school_id = v_school_id AND period_number = 3 LIMIT 1;
SELECT id INTO v_period4_id FROM schedule_templates WHERE school_id = v_school_id AND period_number = 5 LIMIT 1;
SELECT id INTO v_period5_id FROM schedule_templates WHERE school_id = v_school_id AND period_number = 6 LIMIT 1;

-- Friday (5) - Mohammed Al-Balushi (Science)
INSERT INTO class_sessions (
  school_id, teacher_id, subject, grade, section, room,
  period_id, day_of_week, academic_year, term, is_active
) VALUES
  (v_school_id, v_teacher3_uuid, 'العلوم', '10', 'A', 'Lab 1', v_period1_id, 5, '2025-2026', 1, true),
  (v_school_id, v_teacher3_uuid, 'العلوم', '11', 'A', 'Lab 1', v_period2_id, 5, '2025-2026', 1, true),
  (v_school_id, v_teacher3_uuid, 'العلوم', '12', 'A', 'Lab 1', v_period3_id, 5, '2025-2026', 1, true)
ON CONFLICT (teacher_id, period_id, day_of_week, academic_year, term) DO NOTHING;

-- Friday (5) - Ahmed Al-Harthi (Math)
INSERT INTO class_sessions (
  school_id, teacher_id, subject, grade, section, room,
  period_id, day_of_week, academic_year, term, is_active
) VALUES
  (v_school_id, v_teacher1_uuid, 'الرياضيات', '10', 'A', 'Room 201', v_period4_id, 5, '2025-2026', 1, true),
  (v_school_id, v_teacher1_uuid, 'الرياضيات', '11', 'A', 'Room 201', v_period5_id, 5, '2025-2026', 1, true)
ON CONFLICT (teacher_id, period_id, day_of_week, academic_year, term) DO NOTHING;

RAISE NOTICE 'Friday classes added!';

END $$;

-- Verify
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
