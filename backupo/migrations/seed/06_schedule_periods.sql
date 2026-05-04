-- Seed: Schedule periods (8 class periods, Sunday-Thursday)

DO $$
DECLARE
  v_school_id UUID;
  v_period_id INTEGER;
  v_inserted_periods INTEGER := 0;
  v_reused_periods INTEGER := 0;
  period_rec RECORD;
BEGIN
  SELECT id INTO v_school_id
  FROM public.schools
  WHERE name_ar = 'مدرسة الإمام المهنا بن سلطان'
  LIMIT 1;

  IF v_school_id IS NULL THEN
    RAISE EXCEPTION 'School not found. Run 01_school.sql first.';
  END IF;

  FOR period_rec IN
    SELECT d.day_name, d.day_of_week, p.period_number, p.period_name, p.period_type, p.start_time, p.end_time
    FROM (VALUES
      ('sunday', 0), ('monday', 1), ('tuesday', 2), ('wednesday', 3), ('thursday', 4)
    ) AS d(day_name, day_of_week)
    CROSS JOIN (VALUES
      (1, 'الحصة الأولى / Period 1', 'class'::period_type, '07:25'::time, '08:05'::time),
      (2, 'الحصة الثانية / Period 2', 'class'::period_type, '08:10'::time, '08:50'::time),
      (3, 'الحصة الثالثة / Period 3', 'class'::period_type, '08:55'::time, '09:35'::time),
      (4, 'الحصة الرابعة / Period 4', 'class'::period_type, '09:40'::time, '10:20'::time),
      (5, 'الحصة الخامسة / Period 5', 'class'::period_type, '10:45'::time, '11:25'::time),
      (6, 'الحصة السادسة / Period 6', 'class'::period_type, '11:30'::time, '12:10'::time),
      (7, 'الحصة السابعة / Period 7', 'class'::period_type, '12:15'::time, '12:55'::time),
      (8, 'الحصة الثامنة / Period 8', 'class'::period_type, '13:00'::time, '13:40'::time)
    ) AS p(period_number, period_name, period_type, start_time, end_time)
  LOOP
    SELECT id INTO v_period_id
    FROM public.schedule_templates
    WHERE school_id = v_school_id
      AND template_name = 'Imam Muhanna Regular Day'
      AND day_of_week = period_rec.day_of_week
      AND period_number = period_rec.period_number
      AND period_type = period_rec.period_type
    LIMIT 1;

    IF v_period_id IS NULL THEN
      INSERT INTO public.schedule_templates (
        school_id, template_name, period_number, period_name, period_type,
        start_time, end_time, day_of_week, is_active, is_default
      )
      VALUES (
        v_school_id, 'Imam Muhanna Regular Day', period_rec.period_number, period_rec.period_name,
        period_rec.period_type, period_rec.start_time, period_rec.end_time, period_rec.day_of_week,
        true, true
      );
      v_inserted_periods := v_inserted_periods + 1;
    ELSE
      UPDATE public.schedule_templates
      SET period_name = period_rec.period_name,
          period_type = period_rec.period_type,
          start_time = period_rec.start_time,
          end_time = period_rec.end_time,
          is_active = true,
          is_default = true,
          updated_at = NOW()
      WHERE id = v_period_id;
      v_reused_periods := v_reused_periods + 1;
    END IF;
  END LOOP;

  RAISE NOTICE 'Period rows inserted/reused: %/%', v_inserted_periods, v_reused_periods;
END $$;
