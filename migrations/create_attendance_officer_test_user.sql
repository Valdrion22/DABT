-- Create Attendance Officer Test User
-- Run this after creating the auth user in Supabase Dashboard

DO $$
DECLARE
  v_auth_user_id UUID;
  v_school_id BIGINT;
  v_person_id BIGINT;
BEGIN
  -- Get the auth user ID (replace with actual UUID from Supabase Dashboard)
  -- You must create the auth user first in Supabase Dashboard > Authentication > Users
  -- Email: attendance.officer@school.om
  -- Password: teacher123 (or your TEST_TEACHER_PASSWORD)
  
  -- STEP 1: Find the auth user by email
  SELECT id INTO v_auth_user_id
  FROM auth.users
  WHERE email = 'attendance.officer@school.om';
  
  IF v_auth_user_id IS NULL THEN
    RAISE EXCEPTION 'Auth user not found. Create user in Supabase Dashboard first with email: attendance.officer@school.om';
  END IF;
  
  -- STEP 2: Get a school_id (use first active school)
  SELECT id INTO v_school_id
  FROM schools
  WHERE active = true
  LIMIT 1;
  
  IF v_school_id IS NULL THEN
    RAISE EXCEPTION 'No active school found. Create a school first.';
  END IF;
  
  -- STEP 3: Get next person_id
  SELECT COALESCE(MAX(person_id), 0) + 1 INTO v_person_id
  FROM users;
  
  -- STEP 4: Insert or update user record
  INSERT INTO users (
    id,
    school_id,
    person_id,
    email,
    username,
    full_name_ar,
    full_name_en,
    role,
    active
  ) VALUES (
    v_auth_user_id,
    v_school_id::TEXT,
    v_person_id,
    'attendance.officer@school.om',
    'attendance_officer',
    'مسؤول الحضور',
    'Attendance Officer',
    'attendance_officer',
    true
  )
  ON CONFLICT (id) DO UPDATE SET
    role = 'attendance_officer',
    full_name_ar = 'مسؤول الحضور',
    full_name_en = 'Attendance Officer',
    active = true,
    updated_at = NOW();
  
  -- Output results
  RAISE NOTICE 'Attendance officer user created/updated successfully';
  RAISE NOTICE 'Auth User ID: %', v_auth_user_id;
  RAISE NOTICE 'School ID: %', v_school_id;
  RAISE NOTICE 'Person ID: %', v_person_id;
  RAISE NOTICE 'Email: attendance.officer@school.om';
  RAISE NOTICE 'Role: attendance_officer';
  
END $$;
