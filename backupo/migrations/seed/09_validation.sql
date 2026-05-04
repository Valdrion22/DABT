-- Seed: Validation
-- Verify all data seeded correctly

DO $$
DECLARE
  v_school_id UUID;
  v_student_count INTEGER;
  v_teacher_count INTEGER;
  v_session_count INTEGER;
  v_period_count INTEGER;
  v_class_id TEXT;
BEGIN
  SELECT id INTO v_school_id
  FROM public.schools
  WHERE name_ar = 'مدرسة الإمام المهنا بن سلطان'
  LIMIT 1;

  IF v_school_id IS NULL THEN
    RAISE EXCEPTION 'School not found';
  END IF;

  SELECT COUNT(*) INTO v_student_count
  FROM public.students
  WHERE school_id = v_school_id
    AND grade = '10'
    AND section = '7'
    AND is_active = true
    AND is_deleted = false;

  SELECT COUNT(*) INTO v_teacher_count
  FROM public.users
  WHERE school_id = v_school_id
    AND 'teacher'::user_role = ANY(roles)
    AND is_active = true;

  SELECT COUNT(*) INTO v_session_count
  FROM public.class_sessions
  WHERE school_id = v_school_id
    AND grade = '10'
    AND section = '7'
    AND is_active = true;

  SELECT COUNT(*) INTO v_period_count
  FROM public.schedule_templates
  WHERE school_id = v_school_id
    AND template_name = 'Imam Muhanna Regular Day'
    AND period_type = 'class'
    AND is_active = true;

  IF v_student_count <> 38 OR v_teacher_count <> 14 OR v_session_count <> 40 OR v_period_count <> 40 THEN
    RAISE EXCEPTION 'Validation failed. students=%, teachers=%, timetable=%, teaching_periods=%',
      v_student_count, v_teacher_count, v_session_count, v_period_count;
  END IF;

  v_class_id := v_school_id::text || '|10|7';

  RAISE NOTICE '✓ Seed complete';
  RAISE NOTICE 'School ID: %', v_school_id;
  RAISE NOTICE 'Class ID: %', v_class_id;
  RAISE NOTICE 'Students: %', v_student_count;
  RAISE NOTICE 'Teachers: %', v_teacher_count;
  RAISE NOTICE 'Timetable entries: %', v_session_count;
  RAISE NOTICE 'Teaching periods: %', v_period_count;
  RAISE NOTICE 'Login: @dabt.local emails with password Muhana@123';
END $$;
