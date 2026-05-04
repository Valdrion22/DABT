-- Create test account for youssefmlrnx@gmail.com
-- Password: normal
-- School: Imam Muhanna
-- Copy Majed Al-Hasni's schedule and classes

DO $$
DECLARE
  v_school_id uuid := '62e9ac1a-9c3b-426a-9847-efa0b0c94345'; -- Imam Muhanna
  v_user_id uuid := gen_random_uuid();
  v_person_id bigint;
  v_majed_id bigint;
  v_existing_user_id uuid;
BEGIN
  -- Check if account already exists
  SELECT id INTO v_existing_user_id
  FROM auth.users
  WHERE email = 'youssefmlrnx@gmail.com';

  IF v_existing_user_id IS NOT NULL THEN
    -- Delete existing records
    DELETE FROM public.users WHERE id = v_existing_user_id;
    DELETE FROM public.teachers WHERE user_id = v_existing_user_id;
    DELETE FROM public.class_sessions WHERE teacher_id = v_existing_user_id;
    DELETE FROM auth.users WHERE id = v_existing_user_id;
    RAISE NOTICE '🗑️  Deleted existing account';
  END IF;

  -- Get Majed's teacher ID
  SELECT id INTO v_majed_id
  FROM public.teachers
  WHERE email = 'majed.alhasni@school.om'
  AND school_id = v_school_id;

  -- 1. Create auth.users first
  INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    confirmation_sent_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    recovery_token
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    v_user_id,
    'authenticated',
    'authenticated',
    'youssefmlrnx@gmail.com',
    crypt('normal', gen_salt('bf')),
    NOW(),
    NOW(),
    jsonb_build_object(
      'provider', 'email',
      'providers', ARRAY['email']
    ),
    jsonb_build_object(
      'role', 'teacher',
      'school_id', v_school_id::text,
      'full_name_ar', 'يوسف',
      'full_name_en', 'Youssef',
      'username', 'youssef.test'
    ),
    NOW(),
    NOW(),
    '',
    ''
  );

  -- 2. Create teacher record with user_id
  INSERT INTO public.teachers (
    user_id,
    school_id,
    full_name_ar,
    full_name_en,
    email,
    phone,
    role,
    subject_ar,
    subject_en,
    grade,
    section,
    active
  )
  SELECT
    v_user_id,
    v_school_id,
    'يوسف',
    'Youssef',
    'youssefmlrnx@gmail.com',
    NULL,
    role,
    subject_ar,
    subject_en,
    grade,
    section,
    true
  FROM public.teachers
  WHERE id = v_majed_id
  RETURNING id INTO v_person_id;

  -- Create public.users record
  INSERT INTO public.users (
    id,
    school_id,
    person_id,
    email,
    username,
    full_name_ar,
    full_name_en,
    role,
    person_type,
    is_active
  ) VALUES (
    v_user_id,
    v_school_id,
    v_person_id,
    'youssefmlrnx@gmail.com',
    'youssef.test',
    'يوسف',
    'Youssef',
    'teacher',
    'teacher',
    true
  );

  -- Update auth.users metadata with person_id
  UPDATE auth.users
  SET raw_user_meta_data = raw_user_meta_data || jsonb_build_object('person_id', v_person_id)
  WHERE id = v_user_id;

  -- Copy Majed's class_sessions
  INSERT INTO public.class_sessions (
    school_id,
    teacher_id,
    subject,
    grade,
    section,
    room,
    period_id,
    day_of_week,
    term,
    academic_year,
    is_active
  )
  SELECT
    school_id,
    v_user_id, -- Use new teacher's user_id
    subject,
    grade,
    section,
    room,
    period_id,
    day_of_week,
    term,
    academic_year,
    is_active
  FROM public.class_sessions
  WHERE teacher_id = (SELECT user_id FROM public.teachers WHERE id = v_majed_id)
  AND school_id = v_school_id;

  RAISE NOTICE '✅ Created test account:';
  RAISE NOTICE '   Email: youssefmlrnx@gmail.com';
  RAISE NOTICE '   Username: youssef.test';
  RAISE NOTICE '   Password: normal';
  RAISE NOTICE '   Role: teacher';
  RAISE NOTICE '   User ID: %', v_user_id;
  RAISE NOTICE '   Person ID: %', v_person_id;
  RAISE NOTICE '   Copied schedule from Majed Al-Hasni';
END $$;
