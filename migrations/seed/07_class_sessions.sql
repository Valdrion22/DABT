-- Seed: Class sessions (Grade 10 Section 7 timetable)

DO $$
DECLARE
  v_school_id UUID;
  v_period_id INTEGER;
  v_user_id UUID;
  v_inserted_sessions INTEGER := 0;
  v_reused_sessions INTEGER := 0;
  session_rec RECORD;
BEGIN
  SELECT id INTO v_school_id
  FROM public.schools
  WHERE name_ar = 'مدرسة الإمام المهنا بن سلطان'
  LIMIT 1;

  IF v_school_id IS NULL THEN
    RAISE EXCEPTION 'School not found. Run 01_school.sql first.';
  END IF;

  FOR session_rec IN
    SELECT *
    FROM (VALUES
      (0, 1, 'كيمياء', 'أحمد أبو الجود'), (0, 2, 'توجيه مهني / عملي', 'عبدالله الصلتي'), (0, 3, 'عربي', 'ماجد الحسيني'), (0, 4, 'عربي', 'ماجد الحسيني'), (0, 5, 'أحياء', 'عبدالعزيز علاق'), (0, 6, 'إسلامية', 'عمر الظاهري'), (0, 7, 'إنجليزي', 'مختار العربي'), (0, 8, 'رياضيات', 'فارس'),
      (1, 1, 'دراسات', 'تيمور حسن'), (1, 2, 'عربي', 'ماجد الحسيني'), (1, 3, 'رياضيات', 'فارس'), (1, 4, 'عربي', 'ماجد الحسيني'), (1, 5, 'أحياء', 'عبدالعزيز علاق'), (1, 6, 'إسلامية', 'عمر الظاهري'), (1, 7, 'إنجليزي', 'مختار العربي'), (1, 8, 'فيزياء', 'فتحي جابر'),
      (2, 1, 'إنجليزي', 'مختار العربي'), (2, 2, 'رياضيات', 'فارس'), (2, 3, 'إسلامية', 'عمر الظاهري'), (2, 4, 'فيزياء', 'فتحي جابر'), (2, 5, 'أحياء', 'عبدالعزيز علاق'), (2, 6, 'فنون', 'خالد الحجري'), (2, 7, 'كيمياء', 'أحمد أبو الجود'), (2, 8, 'عربي', 'ماجد الحسيني'),
      (3, 1, 'عربي', 'ماجد الحسيني'), (3, 2, 'تقنية', 'محمد السيد'), (3, 3, 'رياضيات', 'فارس'), (3, 4, 'فيزياء', 'فتحي جابر'), (3, 5, 'إنجليزي', 'مختار العربي'), (3, 6, 'كيمياء', 'أحمد أبو الجود'), (3, 7, 'إسلامية', 'عمر الظاهري'), (3, 8, 'رياضيات', 'فارس'),
      (4, 1, 'رياضة', 'سعيد الريامي'), (4, 2, 'دراسات', 'تيمور حسن'), (4, 3, 'موسيقى', 'سيد طه'), (4, 4, 'إسلامية', 'عمر الظاهري'), (4, 5, 'مهارات حياتية', 'محمد السالمي'), (4, 6, 'إنجليزي', 'مختار العربي'), (4, 7, 'رياضيات', 'فارس'), (4, 8, 'عربي', 'ماجد الحسيني')
    ) AS t(day_of_week, period_number, subject, teacher_name_ar)
  LOOP
    SELECT st.id INTO v_period_id
    FROM public.schedule_templates st
    WHERE st.school_id = v_school_id
      AND st.template_name = 'Imam Muhanna Regular Day'
      AND st.day_of_week = session_rec.day_of_week
      AND st.period_number = session_rec.period_number
      AND st.period_type = 'class'
    LIMIT 1;

    SELECT u.id INTO v_user_id
    FROM public.users u
    WHERE u.school_id = v_school_id
      AND u.full_name_ar = session_rec.teacher_name_ar
    LIMIT 1;

    IF v_period_id IS NULL OR v_user_id IS NULL THEN
      RAISE EXCEPTION 'Missing period or teacher for day %, period %, teacher %', session_rec.day_of_week, session_rec.period_number, session_rec.teacher_name_ar;
    END IF;

    IF EXISTS (
      SELECT 1 FROM public.class_sessions
      WHERE school_id = v_school_id
        AND grade = '10'
        AND section = '7'
        AND day_of_week = session_rec.day_of_week
        AND period_id = v_period_id
    ) THEN
      UPDATE public.class_sessions
      SET teacher_id = v_user_id,
          subject = session_rec.subject,
          room = '10/7',
          academic_year = '2025-2026',
          term = 'term_1',
          is_active = true,
          updated_at = NOW()
      WHERE school_id = v_school_id
        AND grade = '10'
        AND section = '7'
        AND day_of_week = session_rec.day_of_week
        AND period_id = v_period_id;
      v_reused_sessions := v_reused_sessions + 1;
    ELSE
      INSERT INTO public.class_sessions (
        school_id, teacher_id, grade, section, subject, day_of_week,
        period_id, room, academic_year, term, is_active
      )
      VALUES (
        v_school_id, v_user_id, '10', '7', session_rec.subject, session_rec.day_of_week,
        v_period_id, '10/7', '2025-2026', 'term_1', true
      );
      v_inserted_sessions := v_inserted_sessions + 1;
    END IF;
  END LOOP;

  RAISE NOTICE 'Timetable entries inserted/reused: %/%', v_inserted_sessions, v_reused_sessions;
END $$;
