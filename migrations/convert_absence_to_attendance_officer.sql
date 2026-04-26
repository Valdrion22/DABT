-- Convert existing absence_officer user to attendance_officer
-- Use this if you already have an absence_officer user and want to convert them

DO $$
DECLARE
  v_user_id UUID;
  v_email TEXT;
BEGIN
  -- Find the absence_officer user
  -- Replace email if different
  v_email := 'maryam.balushi@school.om'; -- Change this to your absence officer email
  
  SELECT id INTO v_user_id
  FROM users
  WHERE email = v_email
    AND role = 'absence_officer';
  
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'No absence_officer user found with email: %. Check email or create user first.', v_email;
  END IF;
  
  -- Update role to attendance_officer
  UPDATE users
  SET 
    role = 'attendance_officer',
    full_name_ar = 'مسؤول الحضور',
    full_name_en = 'Attendance Officer',
    updated_at = NOW()
  WHERE id = v_user_id;
  
  RAISE NOTICE 'User converted successfully';
  RAISE NOTICE 'User ID: %', v_user_id;
  RAISE NOTICE 'Email: %', v_email;
  RAISE NOTICE 'Old role: absence_officer';
  RAISE NOTICE 'New role: attendance_officer';
  RAISE NOTICE '';
  RAISE NOTICE 'User can now login and will see Attendance Officer dashboard';
  
END $$;
