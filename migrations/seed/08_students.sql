-- Seed: Students (Grade 10 Section 7 - 38 students)

-- Drop invalid section constraint if exists (allows any section value)
ALTER TABLE students DROP CONSTRAINT IF EXISTS students_section_check;

DO $$
DECLARE
  v_school_id UUID;
  v_principal_id UUID;
  v_existing_student_id INTEGER;
  v_existing_card_token TEXT;
  v_inserted_students INTEGER := 0;
  v_reused_students INTEGER := 0;
  student_rec RECORD;
BEGIN
  SELECT id INTO v_school_id
  FROM public.schools
  WHERE name_ar = 'مدرسة الإمام المهنا بن سلطان'
  LIMIT 1;

  IF v_school_id IS NULL THEN
    RAISE EXCEPTION 'School not found. Run 01_school.sql first.';
  END IF;

  SELECT id INTO v_principal_id
  FROM public.users
  WHERE school_id = v_school_id
    AND email = 'suleiman.aljabri@dabt.local';

  FOR student_rec IN
    SELECT row_number() OVER () AS n, full_name_ar
    FROM (VALUES
      ('البراء أحمد السيد سمير محمد'), ('اليزن بن محمد بن خالد سيف اليعربي'), ('اليزيد بن سليمان بن خلفان سويد الحبسي'), ('أحمد بن خليفه بن علي هلال الرواحي'), ('أحمد بن طلال بن سعيد محمد الذهلي'), ('أحمد بن ماجد بن ناصر سالم الحسني'), ('أنس بن أحمد بن خليفه نصير السيابي'), ('بشار بن فهد بن حمود سالم المحروقي'), ('بلال ايمن فياض حافظ'), ('تركي بن أحمد بن سعيد الحسني'), ('تيمور بن راشد بن سحلوف قرشوب الحبسي'), ('حمد بن سمير بن حمد ابراهيم الزدجالي'), ('رعد بن بدر بن ناصر علي المعشري'), ('ساجد بن ناجي بن سبيل بخيت الصلتي'), ('سالم بن خميس بن عيسى ناصر العوفي'), ('سالم بن ناصر بن خميس سالم التمتمي'), ('سيف بن أحمد بن خلفان عيسى الجابري'), ('سيف بن سلطان بن سيف ناصر الحسني'), ('شهاب بن خالد بن سالم بدر الفهدي'), ('شهاب بن فهد بن سليمان ناصر القصابي'), ('طارق بن عبدالعزيز بن مسعود راشد الغافري'), ('عبد الرحمن بن عيسى بن علي مرهون البلوشي'), ('عبدالرحيم بن عبداللطيف بن حمد عبدالله الهنائي'), ('عبدالعزيز بن مبارك بن أحمد علي المحرزي'), ('عبدالله بن سيف بن محمد راشد السعيدي'), ('عبدالملك بن سالم بن راشد سيف الشيدي'), ('عثمان بن منصور بن حمدان محمد السيابي'), ('عز بن بدر بن عبدالله ناصر المعشري'), ('عمر بن عيسى بن يحيى سالم البراشدي'), ('ماجد بن سلطان بن محمد أسد الكندي'), ('محمد بن سعيد بن محمد سعيد الشبلي'), ('مسعود بن سعيد بن مسعود راشد البرواني'), ('ناصر بن خلفان بن سعيد ناصر الرقادي'), ('نصر بن ناصر بن سيف حميد الرحبي'), ('نوح بن راشد بن سيف مرهون العامري'), ('ياسين بن مبارك بن فايل سالم العامري'), ('يوسف بن جمال بن حمود سعيد الحديدي'), ('يوسف محمد عبدالمنعم المتولي صبح')
    ) AS s(full_name_ar)
  LOOP
    SELECT id, card_token INTO v_existing_student_id, v_existing_card_token
    FROM public.students
    WHERE school_id = v_school_id
      AND (
        student_id_number = 'IMS-10-7-' || lpad(student_rec.n::text, 2, '0')
        OR (grade = '10' AND section = '7' AND full_name_ar = student_rec.full_name_ar)
      )
    LIMIT 1;

    IF v_existing_student_id IS NULL THEN
      INSERT INTO public.students (
        school_id, full_name_ar, full_name_en, gender, grade, section,
        student_id_number, current_status, is_active, is_deleted,
        card_token, card_issued_at, created_by, updated_by
      )
      VALUES (
        v_school_id, student_rec.full_name_ar, student_rec.full_name_ar, 'male',
        '10', '7', 'IMS-10-7-' || lpad(student_rec.n::text, 2, '0'),
        'in-class', true, false,
        'CARD-' || encode(gen_random_bytes(16), 'hex') || '-IMS-10-7-' || lpad(student_rec.n::text, 2, '0'),
        NOW(), v_principal_id, v_principal_id
      );
      v_inserted_students := v_inserted_students + 1;
    ELSE
      UPDATE public.students
      SET full_name_ar = student_rec.full_name_ar,
          full_name_en = student_rec.full_name_ar,
          gender = 'male',
          grade = '10',
          section = '7',
          student_id_number = 'IMS-10-7-' || lpad(student_rec.n::text, 2, '0'),
          current_status = COALESCE(current_status, 'in-class'),
          is_active = true,
          is_deleted = false,
          card_token = COALESCE(card_token, 'CARD-' || encode(gen_random_bytes(16), 'hex') || '-IMS-10-7-' || lpad(student_rec.n::text, 2, '0')),
          card_issued_at = COALESCE(card_issued_at, NOW()),
          updated_by = v_principal_id,
          updated_at = NOW()
      WHERE id = v_existing_student_id;
      v_reused_students := v_reused_students + 1;
    END IF;
  END LOOP;

  RAISE NOTICE 'Students inserted/reused: %/%', v_inserted_students, v_reused_students;
END $$;
