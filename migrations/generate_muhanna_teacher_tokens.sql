-- Generate login tokens for all Muhanna school teachers
-- Run once to create permanent QR login tokens

DO $$
DECLARE
  v_school_id UUID;
  v_teacher_record RECORD;
  v_token TEXT;
  v_count INTEGER := 0;
BEGIN
  -- Get Muhanna school ID
  SELECT id INTO v_school_id
  FROM public.schools
  WHERE name_ar = 'مدرسة الإمام المهنا بن سلطان'
  LIMIT 1;
  
  IF v_school_id IS NULL THEN
    RAISE EXCEPTION 'Muhanna school not found';
  END IF;
  
  RAISE NOTICE 'Generating tokens for Muhanna school: %', v_school_id;
  
  -- Generate tokens for all active teachers
  FOR v_teacher_record IN
    SELECT u.id, u.email, u.full_name_ar, u.role
    FROM public.users u
    WHERE u.school_id = v_school_id
      AND u.role = 'teacher'
      AND u.is_active = true
      AND NOT EXISTS (
        SELECT 1 FROM public.user_login_tokens
        WHERE user_id = u.id AND is_active = true
      )
    ORDER BY u.full_name_ar
  LOOP
    -- Generate token
    v_token := public.generate_user_login_token(v_teacher_record.id, NULL);
    v_count := v_count + 1;
    
    RAISE NOTICE 'Generated token for: % (%) - Token: %', 
      v_teacher_record.full_name_ar, 
      v_teacher_record.email,
      v_token;
  END LOOP;
  
  RAISE NOTICE 'Total tokens generated: %', v_count;
  
  -- Show summary
  RAISE NOTICE '---';
  RAISE NOTICE 'Summary of all teacher tokens:';
  FOR v_teacher_record IN
    SELECT 
      u.full_name_ar,
      u.email,
      t.token,
      t.created_at
    FROM public.users u
    JOIN public.user_login_tokens t ON t.user_id = u.id
    WHERE u.school_id = v_school_id
      AND u.role = 'teacher'
      AND t.is_active = true
    ORDER BY u.full_name_ar
  LOOP
    RAISE NOTICE 'Teacher: % | Email: % | Token: %', 
      v_teacher_record.full_name_ar,
      v_teacher_record.email,
      v_teacher_record.token;
  END LOOP;
END $$;
