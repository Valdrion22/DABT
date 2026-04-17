-- ============================================================================
-- ADD TEACHER SCHEDULES - Class Sessions and Schedule Templates
-- ============================================================================
-- This script adds:
-- 1. Schedule templates (period timings)
-- 2. Class sessions (teacher assignments to classes)
-- ============================================================================

DO $$
DECLARE
  v_school_id UUID := '550e8400-e29b-41d4-a716-446655440000';
  
  -- Teacher UUIDs
  v_teacher1_uuid UUID := '82cf25c3-2227-46dc-a607-219871d10069'; -- ahmed.harthi (Math)
  v_teacher2_uuid UUID := 'f015a6ef-8d6b-49c8-936d-3ad4958fb9d6'; -- fatima.saeedi (English)
  v_teacher3_uuid UUID := '447552a7-9c45-4dc3-b281-4dfa41a6ea23'; -- mohammed.balushi (Science)
  v_teacher4_uuid UUID := '9e6252bd-0f8c-46a1-bdc9-fb869135891d'; -- noura.shehhi (Arabic)
  v_teacher5_uuid UUID := '8914078b-40b1-4da7-abe4-13fc3e97684b'; -- saeed.maamari (Islamic Studies)
  
  -- Period IDs (will be set after insert)
  v_period1_id INTEGER;
  v_period2_id INTEGER;
  v_period3_id INTEGER;
  v_period4_id INTEGER;
  v_period5_id INTEGER;
  v_period6_id INTEGER;
  v_period7_id INTEGER;
  
BEGIN

-- ============================================================================
-- 1. CREATE SCHEDULE TEMPLATES (Period Timings)
-- ============================================================================

RAISE NOTICE 'Creating schedule templates...';

-- Period 1: 07:30 - 08:15
INSERT INTO schedule_templates (
  school_id, template_name, period_number, period_name,
  start_time, end_time, period_type, is_active, is_default
) VALUES (
  v_school_id, 'Default Schedule', 1, 'الحصة الأولى',
  '07:30:00', '08:15:00', 'class', true, true
) ON CONFLICT (school_id, template_name, period_number, day_of_week) 
DO UPDATE SET is_active = true
RETURNING id INTO v_period1_id;

-- Period 2: 08:20 - 09:05
INSERT INTO schedule_templates (
  school_id, template_name, period_number, period_name,
  start_time, end_time, period_type, is_active, is_default
) VALUES (
  v_school_id, 'Default Schedule', 2, 'الحصة الثانية',
  '08:20:00', '09:05:00', 'class', true, true
) ON CONFLICT (school_id, template_name, period_number, day_of_week) 
DO UPDATE SET is_active = true
RETURNING id INTO v_period2_id;

-- Period 3: 09:10 - 09:55
INSERT INTO schedule_templates (
  school_id, template_name, period_number, period_name,
  start_time, end_time, period_type, is_active, is_default
) VALUES (
  v_school_id, 'Default Schedule', 3, 'الحصة الثالثة',
  '09:10:00', '09:55:00', 'class', true, true
) ON CONFLICT (school_id, template_name, period_number, day_of_week) 
DO UPDATE SET is_active = true
RETURNING id INTO v_period3_id;

-- Break: 09:55 - 10:15
INSERT INTO schedule_templates (
  school_id, template_name, period_number, period_name,
  start_time, end_time, period_type, is_active, is_default
) VALUES (
  v_school_id, 'Default Schedule', 4, 'الاستراحة',
  '09:55:00', '10:15:00', 'break', true, true
) ON CONFLICT (school_id, template_name, period_number, day_of_week) 
DO UPDATE SET is_active = true;

-- Period 4: 10:15 - 11:00
INSERT INTO schedule_templates (
  school_id, template_name, period_number, period_name,
  start_time, end_time, period_type, is_active, is_default
) VALUES (
  v_school_id, 'Default Schedule', 5, 'الحصة الرابعة',
  '10:15:00', '11:00:00', 'class', true, true
) ON CONFLICT (school_id, template_name, period_number, day_of_week) 
DO UPDATE SET is_active = true
RETURNING id INTO v_period4_id;

-- Period 5: 11:05 - 11:50
INSERT INTO schedule_templates (
  school_id, template_name, period_number, period_name,
  start_time, end_time, period_type, is_active, is_default
) VALUES (
  v_school_id, 'Default Schedule', 6, 'الحصة الخامسة',
  '11:05:00', '11:50:00', 'class', true, true
) ON CONFLICT (school_id, template_name, period_number, day_of_week) 
DO UPDATE SET is_active = true
RETURNING id INTO v_period5_id;

-- Period 6: 11:55 - 12:40
INSERT INTO schedule_templates (
  school_id, template_name, period_number, period_name,
  start_time, end_time, period_type, is_active, is_default
) VALUES (
  v_school_id, 'Default Schedule', 7, 'الحصة السادسة',
  '11:55:00', '12:40:00', 'class', true, true
) ON CONFLICT (school_id, template_name, period_number, day_of_week) 
DO UPDATE SET is_active = true
RETURNING id INTO v_period6_id;

-- Period 7: 12:45 - 13:30
INSERT INTO schedule_templates (
  school_id, template_name, period_number, period_name,
  start_time, end_time, period_type, is_active, is_default
) VALUES (
  v_school_id, 'Default Schedule', 8, 'الحصة السابعة',
  '12:45:00', '13:30:00', 'class', true, true
) ON CONFLICT (school_id, template_name, period_number, day_of_week) 
DO UPDATE SET is_active = true
RETURNING id INTO v_period7_id;

RAISE NOTICE 'Schedule templates created successfully!';

-- Get period IDs if they already existed
IF v_period1_id IS NULL THEN
  SELECT id INTO v_period1_id FROM schedule_templates 
  WHERE school_id = v_school_id AND period_number = 1 AND template_name = 'Default Schedule' LIMIT 1;
END IF;

IF v_period2_id IS NULL THEN
  SELECT id INTO v_period2_id FROM schedule_templates 
  WHERE school_id = v_school_id AND period_number = 2 AND template_name = 'Default Schedule' LIMIT 1;
END IF;

IF v_period3_id IS NULL THEN
  SELECT id INTO v_period3_id FROM schedule_templates 
  WHERE school_id = v_school_id AND period_number = 3 AND template_name = 'Default Schedule' LIMIT 1;
END IF;

IF v_period4_id IS NULL THEN
  SELECT id INTO v_period4_id FROM schedule_templates 
  WHERE school_id = v_school_id AND period_number = 5 AND template_name = 'Default Schedule' LIMIT 1;
END IF;

IF v_period5_id IS NULL THEN
  SELECT id INTO v_period5_id FROM schedule_templates 
  WHERE school_id = v_school_id AND period_number = 6 AND template_name = 'Default Schedule' LIMIT 1;
END IF;

IF v_period6_id IS NULL THEN
  SELECT id INTO v_period6_id FROM schedule_templates 
  WHERE school_id = v_school_id AND period_number = 7 AND template_name = 'Default Schedule' LIMIT 1;
END IF;

IF v_period7_id IS NULL THEN
  SELECT id INTO v_period7_id FROM schedule_templates 
  WHERE school_id = v_school_id AND period_number = 8 AND template_name = 'Default Schedule' LIMIT 1;
END IF;

-- ============================================================================
-- 2. CREATE CLASS SESSIONS (Teacher Assignments)
-- ============================================================================

RAISE NOTICE 'Creating class sessions...';

-- Delete existing class sessions to avoid conflicts
DELETE FROM class_sessions WHERE school_id = v_school_id;

-- ============================================================================
-- MOHAMMED AL-BALUSHI (Science Teacher) - Grade 10A, 11A, 12A
-- ============================================================================

-- Sunday (0)
INSERT INTO class_sessions (
  school_id, teacher_id, subject, grade, section, room,
  period_id, day_of_week, academic_year, term, is_active
) VALUES
  -- Period 1: Grade 10A Science
  (v_school_id, v_teacher3_uuid, 'العلوم', '10', 'A', 'Lab 1', v_period1_id, 0, '2025-2026', 1, true),
  -- Period 3: Grade 11A Science
  (v_school_id, v_teacher3_uuid, 'العلوم', '11', 'A', 'Lab 1', v_period3_id, 0, '2025-2026', 1, true),
  -- Period 5: Grade 12A Science
  (v_school_id, v_teacher3_uuid, 'العلوم', '12', 'A', 'Lab 1', v_period5_id, 0, '2025-2026', 1, true);

-- Monday (1)
INSERT INTO class_sessions (
  school_id, teacher_id, subject, grade, section, room,
  period_id, day_of_week, academic_year, term, is_active
) VALUES
  -- Period 2: Grade 10A Science
  (v_school_id, v_teacher3_uuid, 'العلوم', '10', 'A', 'Lab 1', v_period2_id, 1, '2025-2026', 1, true),
  -- Period 4: Grade 11A Science
  (v_school_id, v_teacher3_uuid, 'العلوم', '11', 'A', 'Lab 1', v_period4_id, 1, '2025-2026', 1, true),
  -- Period 6: Grade 12A Science
  (v_school_id, v_teacher3_uuid, 'العلوم', '12', 'A', 'Lab 1', v_period6_id, 1, '2025-2026', 1, true);

-- Tuesday (2)
INSERT INTO class_sessions (
  school_id, teacher_id, subject, grade, section, room,
  period_id, day_of_week, academic_year, term, is_active
) VALUES
  -- Period 1: Grade 11A Science
  (v_school_id, v_teacher3_uuid, 'العلوم', '11', 'A', 'Lab 1', v_period1_id, 2, '2025-2026', 1, true),
  -- Period 3: Grade 12A Science
  (v_school_id, v_teacher3_uuid, 'العلوم', '12', 'A', 'Lab 1', v_period3_id, 2, '2025-2026', 1, true),
  -- Period 5: Grade 10A Science
  (v_school_id, v_teacher3_uuid, 'العلوم', '10', 'A', 'Lab 1', v_period5_id, 2, '2025-2026', 1, true);

-- Wednesday (3)
INSERT INTO class_sessions (
  school_id, teacher_id, subject, grade, section, room,
  period_id, day_of_week, academic_year, term, is_active
) VALUES
  -- Period 2: Grade 12A Science
  (v_school_id, v_teacher3_uuid, 'العلوم', '12', 'A', 'Lab 1', v_period2_id, 3, '2025-2026', 1, true),
  -- Period 4: Grade 10A Science
  (v_school_id, v_teacher3_uuid, 'العلوم', '10', 'A', 'Lab 1', v_period4_id, 3, '2025-2026', 1, true),
  -- Period 6: Grade 11A Science
  (v_school_id, v_teacher3_uuid, 'العلوم', '11', 'A', 'Lab 1', v_period6_id, 3, '2025-2026', 1, true);

-- Thursday (4)
INSERT INTO class_sessions (
  school_id, teacher_id, subject, grade, section, room,
  period_id, day_of_week, academic_year, term, is_active
) VALUES
  -- Period 1: Grade 12A Science
  (v_school_id, v_teacher3_uuid, 'العلوم', '12', 'A', 'Lab 1', v_period1_id, 4, '2025-2026', 1, true),
  -- Period 3: Grade 10A Science
  (v_school_id, v_teacher3_uuid, 'العلوم', '10', 'A', 'Lab 1', v_period3_id, 4, '2025-2026', 1, true),
  -- Period 5: Grade 11A Science
  (v_school_id, v_teacher3_uuid, 'العلوم', '11', 'A', 'Lab 1', v_period5_id, 4, '2025-2026', 1, true);

-- ============================================================================
-- AHMED AL-HARTHI (Math Teacher) - Grade 10A, 11A, 12A
-- ============================================================================

-- Sunday (0)
INSERT INTO class_sessions (
  school_id, teacher_id, subject, grade, section, room,
  period_id, day_of_week, academic_year, term, is_active
) VALUES
  (v_school_id, v_teacher1_uuid, 'الرياضيات', '10', 'A', 'Room 201', v_period2_id, 0, '2025-2026', 1, true),
  (v_school_id, v_teacher1_uuid, 'الرياضيات', '11', 'A', 'Room 201', v_period4_id, 0, '2025-2026', 1, true),
  (v_school_id, v_teacher1_uuid, 'الرياضيات', '12', 'A', 'Room 201', v_period6_id, 0, '2025-2026', 1, true);

-- Monday (1)
INSERT INTO class_sessions (
  school_id, teacher_id, subject, grade, section, room,
  period_id, day_of_week, academic_year, term, is_active
) VALUES
  (v_school_id, v_teacher1_uuid, 'الرياضيات', '10', 'A', 'Room 201', v_period1_id, 1, '2025-2026', 1, true),
  (v_school_id, v_teacher1_uuid, 'الرياضيات', '11', 'A', 'Room 201', v_period3_id, 1, '2025-2026', 1, true),
  (v_school_id, v_teacher1_uuid, 'الرياضيات', '12', 'A', 'Room 201', v_period5_id, 1, '2025-2026', 1, true);

-- ============================================================================
-- FATIMA AL-SAEEDI (English Teacher) - Grade 10A, 11A, 12A
-- ============================================================================

-- Sunday (0)
INSERT INTO class_sessions (
  school_id, teacher_id, subject, grade, section, room,
  period_id, day_of_week, academic_year, term, is_active
) VALUES
  (v_school_id, v_teacher2_uuid, 'اللغة الإنجليزية', '10', 'A', 'Room 102', v_period7_id, 0, '2025-2026', 1, true);

-- Monday (1)
INSERT INTO class_sessions (
  school_id, teacher_id, subject, grade, section, room,
  period_id, day_of_week, academic_year, term, is_active
) VALUES
  (v_school_id, v_teacher2_uuid, 'اللغة الإنجليزية', '11', 'A', 'Room 102', v_period7_id, 1, '2025-2026', 1, true);

-- Tuesday (2)
INSERT INTO class_sessions (
  school_id, teacher_id, subject, grade, section, room,
  period_id, day_of_week, academic_year, term, is_active
) VALUES
  (v_school_id, v_teacher2_uuid, 'اللغة الإنجليزية', '12', 'A', 'Room 102', v_period2_id, 2, '2025-2026', 1, true),
  (v_school_id, v_teacher2_uuid, 'اللغة الإنجليزية', '10', 'A', 'Room 102', v_period4_id, 2, '2025-2026', 1, true);

-- ============================================================================
-- NOURA AL-SHEHHI (Arabic Teacher) - Grade 10A, 11A, 12A
-- ============================================================================

-- Tuesday (2)
INSERT INTO class_sessions (
  school_id, teacher_id, subject, grade, section, room,
  period_id, day_of_week, academic_year, term, is_active
) VALUES
  (v_school_id, v_teacher4_uuid, 'اللغة العربية', '10', 'A', 'Room 103', v_period6_id, 2, '2025-2026', 1, true),
  (v_school_id, v_teacher4_uuid, 'اللغة العربية', '11', 'A', 'Room 103', v_period7_id, 2, '2025-2026', 1, true);

-- Wednesday (3)
INSERT INTO class_sessions (
  school_id, teacher_id, subject, grade, section, room,
  period_id, day_of_week, academic_year, term, is_active
) VALUES
  (v_school_id, v_teacher4_uuid, 'اللغة العربية', '12', 'A', 'Room 103', v_period1_id, 3, '2025-2026', 1, true),
  (v_school_id, v_teacher4_uuid, 'اللغة العربية', '10', 'A', 'Room 103', v_period5_id, 3, '2025-2026', 1, true);

-- ============================================================================
-- SAEED AL-MAAMARI (Islamic Studies Teacher) - Grade 10A, 11A, 12A
-- ============================================================================

-- Wednesday (3)
INSERT INTO class_sessions (
  school_id, teacher_id, subject, grade, section, room,
  period_id, day_of_week, academic_year, term, is_active
) VALUES
  (v_school_id, v_teacher5_uuid, 'التربية الإسلامية', '11', 'A', 'Room 104', v_period7_id, 3, '2025-2026', 1, true);

-- Thursday (4)
INSERT INTO class_sessions (
  school_id, teacher_id, subject, grade, section, room,
  period_id, day_of_week, academic_year, term, is_active
) VALUES
  (v_school_id, v_teacher5_uuid, 'التربية الإسلامية', '10', 'A', 'Room 104', v_period2_id, 4, '2025-2026', 1, true),
  (v_school_id, v_teacher5_uuid, 'التربية الإسلامية', '12', 'A', 'Room 104', v_period4_id, 4, '2025-2026', 1, true),
  (v_school_id, v_teacher5_uuid, 'التربية الإسلامية', '11', 'A', 'Room 104', v_period6_id, 4, '2025-2026', 1, true);

RAISE NOTICE 'Class sessions created successfully!';

-- ============================================================================
-- VERIFICATION
-- ============================================================================

RAISE NOTICE '========================================';
RAISE NOTICE 'SCHEDULE SETUP COMPLETE!';
RAISE NOTICE '========================================';
RAISE NOTICE 'Schedule Templates: %', (SELECT COUNT(*) FROM schedule_templates WHERE school_id = v_school_id);
RAISE NOTICE 'Class Sessions: %', (SELECT COUNT(*) FROM class_sessions WHERE school_id = v_school_id);
RAISE NOTICE '';
RAISE NOTICE 'Mohammed Al-Balushi (Science) classes: %', (SELECT COUNT(*) FROM class_sessions WHERE teacher_id = v_teacher3_uuid);
RAISE NOTICE 'Ahmed Al-Harthi (Math) classes: %', (SELECT COUNT(*) FROM class_sessions WHERE teacher_id = v_teacher1_uuid);
RAISE NOTICE 'Fatima Al-Saeedi (English) classes: %', (SELECT COUNT(*) FROM class_sessions WHERE teacher_id = v_teacher2_uuid);
RAISE NOTICE 'Noura Al-Shehhi (Arabic) classes: %', (SELECT COUNT(*) FROM class_sessions WHERE teacher_id = v_teacher4_uuid);
RAISE NOTICE 'Saeed Al-Maamari (Islamic) classes: %', (SELECT COUNT(*) FROM class_sessions WHERE teacher_id = v_teacher5_uuid);
RAISE NOTICE '========================================';

END $$;

-- ============================================================================
-- SHOW TODAY'S SCHEDULE FOR MOHAMMED AL-BALUSHI
-- ============================================================================

SELECT 
  cs.id,
  st.period_number,
  st.period_name,
  st.start_time,
  st.end_time,
  cs.subject,
  cs.grade,
  cs.section,
  cs.room,
  cs.day_of_week
FROM class_sessions cs
JOIN schedule_templates st ON cs.period_id = st.id
WHERE cs.teacher_id = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'
  AND cs.day_of_week = EXTRACT(DOW FROM CURRENT_DATE)::INTEGER
  AND cs.is_active = true
ORDER BY st.period_number;
