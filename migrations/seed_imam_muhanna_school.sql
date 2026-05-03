-- Idempotent Supabase seed for مدرسة الإمام المهنا بن سلطان.
--
-- Run as an admin/service-role migration.
--
-- Password handling:
--   Default seed-only temporary password: Muhana@123
--   Optional override:
--     SET app.seed_default_password = 'temporary-password-here';
--     \i migrations/seed_imam_muhanna_school.sql
--
-- Seeded accounts use fake @dabt.local emails because Supabase Auth requires an email.
-- Auth metadata marks these accounts with must_change_password and must_update_email.
-- It stores only Supabase Auth password hashes, never a raw password in tables.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

ALTER TABLE public.users ADD COLUMN IF NOT EXISTS roles user_role[] DEFAULT NULL;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS active_role user_role DEFAULT NULL;

CREATE OR REPLACE FUNCTION public.seed_imam_muhanna_upsert_user(
  p_email TEXT,
  p_username TEXT,
  p_full_name_ar TEXT,
  p_full_name_en TEXT,
  p_role user_role,
  p_roles user_role[],
  p_school_id UUID,
  p_password TEXT
) RETURNS UUID AS $$
DECLARE
  v_user_id UUID;
BEGIN
  SELECT id INTO v_user_id
  FROM auth.users
  WHERE email = lower(p_email)
  LIMIT 1;

  IF v_user_id IS NULL THEN
    SELECT id INTO v_user_id
    FROM public.users
    WHERE email = lower(p_email)
    LIMIT 1;
  END IF;

  IF v_user_id IS NULL THEN
    v_user_id := gen_random_uuid();
  END IF;

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, confirmation_sent_at, raw_app_meta_data,
    raw_user_meta_data, created_at, updated_at
  )
  VALUES (
    '00000000-0000-0000-0000-000000000000',
    v_user_id,
    'authenticated',
    'authenticated',
    lower(p_email),
    crypt(p_password, gen_salt('bf')),
    NOW(),
    NOW(),
    jsonb_build_object('provider', 'email', 'providers', ARRAY['email'], 'role', p_role::text, 'roles', p_roles::text[], 'school_id', p_school_id, 'seed_account', true, 'must_change_password', true, 'must_update_email', true),
    jsonb_build_object('role', p_role::text, 'roles', p_roles::text[], 'active_role', p_role::text, 'school_id', p_school_id, 'full_name_ar', p_full_name_ar, 'full_name_en', p_full_name_en, 'seed_account', true, 'seed_email_placeholder', true, 'must_change_password', true, 'must_update_email', true),
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    raw_app_meta_data = EXCLUDED.raw_app_meta_data,
    raw_user_meta_data = EXCLUDED.raw_user_meta_data,
    updated_at = NOW();

  INSERT INTO auth.identities (
    id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
  )
  VALUES (
    gen_random_uuid(),
    v_user_id,
    v_user_id::text,
    jsonb_build_object('sub', v_user_id::text, 'email', lower(p_email), 'email_verified', true, 'seed_email_placeholder', true, 'must_update_email', true),
    'email',
    NOW(),
    NOW(),
    NOW()
  )
  ON CONFLICT (provider, provider_id) DO UPDATE SET
    identity_data = EXCLUDED.identity_data,
    updated_at = NOW();

  INSERT INTO public.users (
    id, school_id, email, username, full_name_ar, full_name_en,
    role, roles, active_role, preferred_language, is_active, is_locked,
    failed_login_attempts, created_at, updated_at
  )
  VALUES (
    v_user_id, p_school_id, lower(p_email), p_username, p_full_name_ar, p_full_name_en,
    p_role, p_roles, p_role, 'ar', true, false, 0, NOW(), NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    school_id = EXCLUDED.school_id,
    email = EXCLUDED.email,
    username = EXCLUDED.username,
    full_name_ar = EXCLUDED.full_name_ar,
    full_name_en = EXCLUDED.full_name_en,
    role = EXCLUDED.role,
    roles = EXCLUDED.roles,
    active_role = CASE
      WHEN public.users.active_role = ANY(EXCLUDED.roles) THEN public.users.active_role
      ELSE EXCLUDED.active_role
    END,
    preferred_language = 'ar',
    is_active = true,
    is_locked = false,
    updated_at = NOW();

  RETURN v_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DO $$
DECLARE
  v_password TEXT := COALESCE(NULLIF(current_setting('app.seed_default_password', true), ''), 'Muhana@123');
  v_school_id UUID;
  v_principal_id UUID;
  v_user_id UUID;
  v_role user_role;
  v_roles user_role[];
  v_active_role user_role;
  v_attendance_role user_role;
  v_attendance_role_text TEXT;
  v_vice_role user_role;
  v_vice_role_text TEXT;
  v_period_id INTEGER;
  v_existing_student_id INTEGER;
  v_existing_card_token TEXT;
  v_inserted_students INTEGER := 0;
  v_reused_students INTEGER := 0;
  v_inserted_periods INTEGER := 0;
  v_reused_periods INTEGER := 0;
  v_inserted_sessions INTEGER := 0;
  v_reused_sessions INTEGER := 0;
  v_created_auth INTEGER := 0;
  v_reused_auth INTEGER := 0;
  v_student_count INTEGER;
  v_teacher_count INTEGER;
  v_session_count INTEGER;
  v_period_count INTEGER;
  v_class_id TEXT;

  teacher_rec RECORD;
  staff_rec RECORD;
  period_rec RECORD;
  session_rec RECORD;
  student_rec RECORD;
BEGIN
  IF v_password IS NULL OR length(v_password) < 8 THEN
    RAISE EXCEPTION 'Seed default password must have at least 8 characters.';
  END IF;

  ALTER TABLE public.users ADD COLUMN IF NOT EXISTS roles user_role[] DEFAULT NULL;
  ALTER TABLE public.users ADD COLUMN IF NOT EXISTS active_role user_role DEFAULT NULL;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'check_active_role_in_roles'
      AND conrelid = 'public.users'::regclass
  ) THEN
    ALTER TABLE public.users
      ADD CONSTRAINT check_active_role_in_roles
      CHECK (active_role = ANY(roles));
  END IF;

  UPDATE public.users
  SET roles = ARRAY[role]::user_role[],
      active_role = role
  WHERE roles IS NULL;

  CREATE OR REPLACE FUNCTION public.switch_user_role(
    p_user_id UUID,
    p_new_role user_role
  ) RETURNS BOOLEAN AS $fn$
  DECLARE
    v_available_roles user_role[];
  BEGIN
    IF p_user_id <> auth.uid() THEN
      RETURN FALSE;
    END IF;

    SELECT roles INTO v_available_roles
    FROM public.users
    WHERE id = p_user_id
      AND is_active = true;

    IF p_new_role = ANY(v_available_roles) THEN
      UPDATE public.users
      SET active_role = p_new_role,
          updated_at = NOW()
      WHERE id = p_user_id;

      RETURN TRUE;
    END IF;

    RETURN FALSE;
  END;
  $fn$ LANGUAGE plpgsql SECURITY DEFINER;

  GRANT EXECUTE ON FUNCTION public.switch_user_role(UUID, user_role) TO authenticated;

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

  SELECT id INTO v_school_id
  FROM public.schools
  WHERE name_ar = 'مدرسة الإمام المهنا بن سلطان'
     OR name_en = 'Al Imam Al Muhanna Bin Sultan School'
  ORDER BY created_at NULLS LAST
  LIMIT 1;

  IF v_school_id IS NULL THEN
    INSERT INTO public.schools (name_ar, name_en, language, timezone, is_active)
    VALUES ('مدرسة الإمام المهنا بن سلطان', 'Al Imam Al Muhanna Bin Sultan School', 'ar', 'Asia/Muscat', true)
    RETURNING id INTO v_school_id;
  ELSE
    UPDATE public.schools
    SET name_ar = 'مدرسة الإمام المهنا بن سلطان',
        name_en = 'Al Imam Al Muhanna Bin Sultan School',
        language = 'ar',
        timezone = 'Asia/Muscat',
        is_active = true,
        updated_at = NOW()
    WHERE id = v_school_id;
  END IF;

  FOR teacher_rec IN
    SELECT *
    FROM (VALUES
      ('أحمد أبو الجود', 'Ahmed Abu Aljoud', 'ahmed.abualjoud@dabt.local', 'ahmed.abualjoud', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('عبدالله الصلتي', 'Abdullah Al Salti', 'abdullah.alsalti@dabt.local', 'abdullah.alsalti', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('ماجد الحسني', 'Majed Al Hasni', 'majed.alhasni@dabt.local', 'majed.alhasni', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('معز علاق', 'Moez Allaq', 'moez.allaq@dabt.local', 'moez.allaq', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('عمر الظاهري', 'Omar Al Dhaheri', 'omar.aldhaheri@dabt.local', 'omar.aldhaheri', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('مختار العربي', 'Mukhtar Al Arabi', 'mukhtar.alarabi@dabt.local', 'mukhtar.alarabi', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('فارس', 'Faris', 'faris@dabt.local', 'faris', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('تيمور حسن', 'Taimour Hasan', 'taimour.hasan@dabt.local', 'taimour.hasan', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('فتحي جابر', 'Fathi Jaber', 'fathi.jaber@dabt.local', 'fathi.jaber', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('خالد الحجري', 'Khalid Al Hajri', 'khalid.alhajri@dabt.local', 'khalid.alhajri', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('محمد السيد', 'Mohammed Al Sayed', 'mohammed.alsayed@dabt.local', 'mohammed.alsayed', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('سعيد الريامي', 'Saeed Al Riyami', 'saeed.alriyami@dabt.local', 'saeed.alriyami', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('سيد طه', 'Sayed Taha', 'sayed.taha@dabt.local', 'sayed.taha', 'teacher'::user_role, ARRAY['teacher'::user_role]),
      ('محمد السالمي', 'Mohammed Al Salmi', 'mohammed.alsalmi@dabt.local', 'mohammed.alsalmi', 'teacher'::user_role, ARRAY['teacher'::user_role, 'student_affairs'::user_role])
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

  SELECT id INTO v_principal_id
  FROM public.users
  WHERE school_id = v_school_id
    AND email = 'suleiman.aljabri@dabt.local';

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

  FOR session_rec IN
    SELECT *
    FROM (VALUES
      (0, 1, 'كيمياء', 'أحمد أبو الجود'), (0, 2, 'توجيه مهني / عملي', 'عبدالله الصلتي'), (0, 3, 'عربي', 'ماجد الحسني'), (0, 4, 'عربي', 'ماجد الحسني'), (0, 5, 'أحياء', 'معز علاق'), (0, 6, 'إسلامية', 'عمر الظاهري'), (0, 7, 'إنجليزي', 'مختار العربي'), (0, 8, 'رياضيات', 'فارس'),
      (1, 1, 'دراسات', 'تيمور حسن'), (1, 2, 'عربي', 'ماجد الحسني'), (1, 3, 'رياضيات', 'فارس'), (1, 4, 'عربي', 'ماجد الحسني'), (1, 5, 'أحياء', 'معز علاق'), (1, 6, 'إسلامية', 'عمر الظاهري'), (1, 7, 'إنجليزي', 'مختار العربي'), (1, 8, 'فيزياء', 'فتحي جابر'),
      (2, 1, 'إنجليزي', 'مختار العربي'), (2, 2, 'رياضيات', 'فارس'), (2, 3, 'إسلامية', 'عمر الظاهري'), (2, 4, 'فيزياء', 'فتحي جابر'), (2, 5, 'أحياء', 'معز علاق'), (2, 6, 'فنون', 'خالد الحجري'), (2, 7, 'كيمياء', 'أحمد أبو الجود'), (2, 8, 'عربي', 'ماجد الحسني'),
      (3, 1, 'عربي', 'ماجد الحسني'), (3, 2, 'تقنية', 'محمد السيد'), (3, 3, 'رياضيات', 'فارس'), (3, 4, 'فيزياء', 'فتحي جابر'), (3, 5, 'إنجليزي', 'مختار العربي'), (3, 6, 'كيمياء', 'أحمد أبو الجود'), (3, 7, 'إسلامية', 'عمر الظاهري'), (3, 8, 'رياضيات', 'فارس'),
      (4, 1, 'رياضة', 'سعيد الريامي'), (4, 2, 'دراسات', 'تيمور حسن'), (4, 3, 'موسيقى', 'سيد طه'), (4, 4, 'إسلامية', 'عمر الظاهري'), (4, 5, 'مهارات حياتية', 'محمد السالمي'), (4, 6, 'إنجليزي', 'مختار العربي'), (4, 7, 'رياضيات', 'فارس'), (4, 8, 'عربي', 'ماجد الحسني')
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
        'in_class', true, false,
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
          current_status = COALESCE(current_status, 'in_class'),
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

  RAISE NOTICE 'Seed complete.';
  RAISE NOTICE 'School ID: %', v_school_id;
  RAISE NOTICE 'Class ID: %', v_class_id;
  RAISE NOTICE 'Students inserted/reused: %/%', v_inserted_students, v_reused_students;
  RAISE NOTICE 'Teachers total: %', v_teacher_count;
  RAISE NOTICE 'Period rows inserted/reused: %/%', v_inserted_periods, v_reused_periods;
  RAISE NOTICE 'Timetable entries inserted/reused: %/%', v_inserted_sessions, v_reused_sessions;
  RAISE NOTICE 'Login format: @dabt.local emails with temporary password Muhana@123 unless app.seed_default_password overrides it';
  RAISE NOTICE 'Seeded auth metadata requires users to update their fake email and change password after login';
END $$;
