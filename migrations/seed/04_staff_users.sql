-- Seed: Staff users (principal, vice principal, student affairs, absence officer)
-- Password: Muhana@123 (override with SET app.seed_default_password = 'your-password')

DO $$
DECLARE
  v_password TEXT := COALESCE(NULLIF(current_setting('app.seed_default_password', true), ''), 'Muhana@123');
  v_school_id UUID;
  v_attendance_role user_role;
  v_attendance_role_text TEXT;
  v_vice_role user_role;
  v_vice_role_text TEXT;
  staff_rec RECORD;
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

  SELECT e.enumlabel INTO v_attendance_role_text
  FROM pg_enum e
  JOIN pg_type t ON t.oid = e.enumtypid
  WHERE t.typname = 'user_role'
    AND e.enumlabel IN ('attendance_officer', 'absence_officer')
  ORDER BY CASE e.enumlabel WHEN 'attendance_officer' THEN 1 ELSE 2 END
  LIMIT 1;

  SELECT e.enumlabel INTO v_vice_role_text
  FROM pg_enum e
  JOIN pg_type t ON t.oid = e.enumtypid
  WHERE t.typname = 'user_role'
    AND e.enumlabel IN ('vice_principal', 'assistant_principal')
  ORDER BY CASE e.enumlabel WHEN 'vice_principal' THEN 1 ELSE 2 END
  LIMIT 1;

  IF v_attendance_role_text IS NOT NULL THEN
    v_attendance_role := v_attendance_role_text::user_role;
  END IF;

  IF v_vice_role_text IS NOT NULL THEN
    v_vice_role := v_vice_role_text::user_role;
  END IF;

  IF v_attendance_role IS NULL THEN
    RAISE EXCEPTION 'Neither attendance_officer nor absence_officer exists in user_role enum.';
  END IF;

  IF v_vice_role IS NULL THEN
    RAISE EXCEPTION 'Neither vice_principal nor assistant_principal exists in user_role enum.';
  END IF;

  FOR staff_rec IN
    SELECT *
    FROM (VALUES
      ('سليمان الجابري', 'Suleiman Al Jabri', 'suleiman.aljabri@dabt.local', 'suleiman.aljabri', 'principal'::user_role, ARRAY['principal'::user_role]),
      ('وليد الغافري', 'Waleed Al Ghafri', 'waleed.alghafri@dabt.local', 'waleed.alghafri', v_vice_role, ARRAY[v_vice_role]),
      ('عبدالله', 'Abdullah Student Affairs', 'abdullah.studentaffairs@dabt.local', 'abdullah.studentaffairs', 'student_affairs'::user_role, ARRAY['student_affairs'::user_role]),
      ('سالم الشامسي', 'Salem Al Shamsi', 'salem.alshamsi@dabt.local', 'salem.alshamsi', 'student_affairs'::user_role, ARRAY['student_affairs'::user_role]),
      ('علي', 'Ali Absence Officer', 'ali.absence@dabt.local', 'ali.absence', v_attendance_role, ARRAY[v_attendance_role])
    ) AS t(full_name_ar, full_name_en, email, username, primary_role, roles)
  LOOP
    PERFORM public.seed_imam_muhanna_upsert_user(
      staff_rec.email,
      staff_rec.username,
      staff_rec.full_name_ar,
      staff_rec.full_name_en,
      staff_rec.primary_role,
      staff_rec.roles,
      v_school_id,
      v_password
    );
  END LOOP;

  RAISE NOTICE 'Seeded 5 staff users';
END $$;
