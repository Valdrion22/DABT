-- Update absence officer name to Salim Al-Rashidi

DO $$
DECLARE
  v_user_id UUID;
BEGIN
  -- Find absence_officer user
  SELECT id INTO v_user_id
  FROM users
  WHERE role = 'absence_officer'
  LIMIT 1;
  
  IF v_user_id IS NULL THEN
    RAISE NOTICE 'No absence_officer user found';
    RETURN;
  END IF;
  
  -- Update name
  UPDATE users
  SET 
    full_name_ar = 'سليم الراشدي',
    full_name_en = 'Salim Al-Rashidi',
    updated_at = NOW()
  WHERE id = v_user_id;
  
  RAISE NOTICE 'Updated absence officer name';
  RAISE NOTICE 'User ID: %', v_user_id;
  RAISE NOTICE 'Name: Salim Al-Rashidi / سليم الراشدي';
  
END $$;
