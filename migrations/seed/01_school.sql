-- Seed: School
-- Creates Imam Muhanna school

DO $$
DECLARE
  v_school_id UUID;
BEGIN
  SELECT id INTO v_school_id
  FROM public.schools
  WHERE name_ar = 'مدرسة الإمام المهنا بن سلطان'
     OR name_en = 'Al Imam Al Muhanna Bin Sultan School'
  ORDER BY created_at NULLS LAST
  LIMIT 1;

  IF v_school_id IS NULL THEN
    INSERT INTO public.schools (name_ar, name_en, language, timezone, is_active, min_grade, max_grade)
    VALUES ('مدرسة الإمام المهنا بن سلطان', 'Al Imam Al Muhanna Bin Sultan School', 'ar', 'Asia/Muscat', true, 10, 12)
    RETURNING id INTO v_school_id;
    
    RAISE NOTICE 'Created school: %', v_school_id;
  ELSE
    UPDATE public.schools
    SET name_ar = 'مدرسة الإمام المهنا بن سلطان',
        name_en = 'Al Imam Al Muhanna Bin Sultan School',
        language = 'ar',
        timezone = 'Asia/Muscat',
        is_active = true,
        min_grade = 10,
        max_grade = 12,
        updated_at = NOW()
    WHERE id = v_school_id;
    
    RAISE NOTICE 'Updated school: %', v_school_id;
  END IF;
END $$;
