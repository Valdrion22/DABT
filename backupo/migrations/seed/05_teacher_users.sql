-- Seed: Teacher users
-- Password: Muhana@123 (override with SET app.seed_default_password = 'your-password')

DO $$
DECLARE
  v_password TEXT := COALESCE(NULLIF(current_setting('app.seed_default_password', true), ''), 'Muhana@123');
  v_school_id UUID;
  teacher_rec RECORD;
BEGIN
  IF v_password IS NULL OR length(v_password) < 8 THEN
    RAISE EXCEPTION 'Seed default password must have at least 8 characters.';
  END IF;

  SELECT id INTO v_school_id
  FROM public.schools
  WHERE name_ar = 'مدرسة الإمام المهنا بن سلطان'
  LIMIT 1;

  IF v_school_id IS NULL THEN
    RAISE EXCEPTION 'School not found. Run 01_school.sql first.';
  END IF;

  FOR teacher_rec IN
    SELECT *
    FROM (VALUES
      ('أحمد أبو الجود', 'Ahmed Abu Aljoud', 'ahmed.abualjoud@school.om', 'ahmed.abualjoud', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('عبدالله الصلتي', 'Abdullah Al Salti', 'abdullah.alsalti@school.om', 'abdullah.alsalti', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('ماجد الحسيني', 'Majed Al Husseini', 'majed.alhasni@school.om', 'majed.alhasni', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('عبدالعزيز علاق', 'Abdulaziz Allaq', 'abdulaziz.allaq@school.om', 'abdulaziz.allaq', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('عمر الظاهري', 'Omar Al Dhaheri', 'omar.aldhaheri@school.om', 'omar.aldhaheri', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('مختار العربي', 'Mukhtar Al Arabi', 'mukhtar.alarabi@school.om', 'mukhtar.alarabi', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('فارس', 'Faris', 'faris@school.om', 'faris', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('تيمور حسن', 'Taimour Hasan', 'taimour.hasan@school.om', 'taimour.hasan', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('فتحي جابر', 'Fathi Jaber', 'fathi.jaber@school.om', 'fathi.jaber', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('خالد الحجري', 'Khalid Al Hajri', 'khalid.alhajri@school.om', 'khalid.alhajri', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('محمد السيد', 'Mohammed Al Sayed', 'mohammed.alsayed@school.om', 'mohammed.alsayed', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('سعيد الريامي', 'Saeed Al Riyami', 'saeed.alriyami@school.om', 'saeed.alriyami', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('سيد طه', 'Sayed Taha', 'sayed.taha@school.om', 'sayed.taha', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('محمد السالمي', 'Mohammed Al Salmi', 'mohammed.alsalmi@school.om', 'mohammed.alsalmi', 'teacher'::user_role, ARRAY['teacher'::user_role, 'student_affairs'::user_role])
    ) AS t(full_name_ar, full_name_en, email, username, primary_role, roles)
  LOOP
    PERFORM public.seed_imam_muhanna_upsert_user(
      teacher_rec.email,
      teacher_rec.username,
      teacher_rec.full_name_ar,
      teacher_rec.full_name_en,
      teacher_rec.primary_role,
      teacher_rec.roles,
      v_school_id,
      v_password
    );
  END LOOP;

  RAISE NOTICE 'Seeded 14 teacher users';
END $$;
